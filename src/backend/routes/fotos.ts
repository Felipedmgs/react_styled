import { Router } from 'express';
import multer from 'multer';
import { listarFotos, criarFoto, alternarFavorito } from '../repositories/fotos.repo';
import { obterImagem, salvarImagem } from '../repositories/imagens.repo';
import { sha256 } from '../utils/hash';

export const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB

// GET /api/fotos
router.get('/', async (req, res) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 20);
  const favorita = req.query.favorita === 'S' || req.query.favorita === 'N' ? (req.query.favorita as 'S'|'N') : undefined;
  const q = typeof req.query.q === 'string' ? req.query.q : undefined;

  const data = await listarFotos(page, limit, favorita, q);
  const withUrl = data.map(d => ({ ...d, imageUrl: `/api/fotos/${d.id}/imagem` }));
  res.json({ page, limit, data: withUrl });
});

// GET /api/fotos/:id/imagem
router.get('/:id/imagem', async (req, res) => {
  const id = Number(req.params.id);
  const row = await obterImagem(id);
  if (!row) return res.sendStatus(404);

  const etag = row.BYTES_SHA256 ?? `"foto-${id}-${Number(new Date(row.UPDATED_AT ?? new Date()))}"`;
  res.setHeader('Content-Type', row.CONTENT_TYPE);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('ETag', etag);
  res.setHeader('Last-Modified', new Date(row.UPDATED_AT ?? new Date()).toUTCString());

  if (req.headers['if-none-match'] === etag) return res.sendStatus(304);
  return res.status(200).send(row.BYTES);
});

// POST /api/fotos  (multipart: file, titulo, descricao)
router.post('/', upload.single('file'), async (req, res) => {
  const file = req.file;
  const { titulo = null, descricao = null } = req.body as { titulo?: string; descricao?: string };

  if (!file) return res.status(400).json({ error: 'Arquivo não enviado' });

  const id = await criarFoto(titulo, descricao);
  await salvarImagem(id, file.mimetype, file.originalname ?? null, file.buffer, sha256(file.buffer));
  res.status(201).json({ id, imageUrl: `/api/fotos/${id}/imagem` });
});

// PUT /api/fotos/:id/favorito
router.put('/:id/favorito', async (req, res) => {
  const id = Number(req.params.id);
  const foto = await alternarFavorito(id);
  if (!foto) return res.status(404).json({ error: 'Foto não encontrada' });
  res.json({ ...foto, imageUrl: `/api/fotos/${foto.id}/imagem` });
});
