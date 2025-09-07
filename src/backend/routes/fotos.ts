// src/backend/routes/fotos.ts
import { Router } from "express";
import multer from "multer";
import { listarFotos, criarFoto, alternarFavorito } from "../repositories/fotos.repo";
import { obterImagem, salvarImagem } from "../repositories/imagens.repo";
import { sha256 } from "../utils/hash";

/**
 * Wrapper simples para capturar rejeições/throws em rotas async
 * (Express 5 trata promises, mas o wrapper garante cobertura para qualquer retorno não-encadeado).
 */
const asyncHandler =
  <T extends (...args: any[]) => Promise<any>>(fn: T) =>
  (req: any, res: any, next: any) =>
    Promise.resolve(fn(req, res, next)).catch(next);

export const router = Router();

// Multer em memória (10MB) — você já está limitando no front também
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

// Utilitário para inteiros positivos
function toPosInt(v: any, def: number) {
  const n = parseInt(String(v ?? def), 10);
  return Number.isFinite(n) && n > 0 ? n : def;
}

// =========================
// GET /api/fotos
// =========================
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const page = toPosInt(req.query.page, 1);
    const limit = toPosInt(req.query.limit, 20);

    const favRaw = String(req.query.favorita ?? "").trim().toUpperCase();
    const favorita: "S" | "N" | undefined = favRaw === "S" || favRaw === "N" ? (favRaw as any) : undefined;

    const q = typeof req.query.q === "string" && req.query.q.trim() ? req.query.q.trim() : undefined;

    const data = await listarFotos(page, limit, favorita, q);

    // Padroniza a URL da imagem via endpoint (independe de /uploads estático)
    const withUrl = data.map((d) => ({ ...d, imageUrl: `/api/fotos/${d.id}/imagem` }));

    res.json({ page, limit, data: withUrl });
  })
);

// =========================
// GET /api/fotos/:id/imagem
// (devolve o BLOB/Buffer com cache HTTP correto)
// =========================
router.get(
  "/:id/imagem",
  asyncHandler(async (req, res) => {
    const id = toPosInt(req.params.id, 0);
    if (!id) return res.status(400).json({ error: "ID inválido" });

    const row = await obterImagem(id);
    if (!row) return res.sendStatus(404);

    // Garanta que seu repositório usa fetchInfo { BYTES: { type: Buffer } }
    const bytes: Buffer =
      row.BYTES ?? row.bytes ?? row.blob ?? row.BLOB ?? null;
    if (!bytes) return res.sendStatus(404);

    const contentType: string =
      row.CONTENT_TYPE ?? row.content_type ?? "application/octet-stream";
    const updatedAt = new Date(row.UPDATED_AT ?? new Date());

    // ETag canônica (entre aspas), use hash se existir
    const hash = row.BYTES_SHA256 ?? row.bytes_sha256 ?? null;
    const etag = `"${hash || `foto-${id}-${Number(updatedAt)}`}"`;

    // Cabeçalhos de cache
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("ETag", etag);
    res.setHeader("Last-Modified", updatedAt.toUTCString());

    // 304 se cliente já tem a mesma versão
    const ifNoneMatch = req.headers["if-none-match"];
    if (ifNoneMatch && ifNoneMatch.replace(/W\/|"/g, "") === etag.replace(/W\/|"/g, "")) {
      return res.sendStatus(304);
    }

    // Envia o Buffer
    return res.status(200).send(bytes);
  })
);

// =========================
// POST /api/fotos
// multipart: file, titulo, descricao
// =========================
router.post(
  "/",
  upload.single("file"),
  asyncHandler(async (req, res) => {
    const file = req.file;
    const { titulo = null, descricao = null } = req.body as {
      titulo?: string;
      descricao?: string;
    };

    if (!file) return res.status(400).json({ error: "Arquivo não enviado" });
    if (!file.mimetype?.startsWith("image/")) {
      return res.status(415).json({ error: "Tipo de arquivo não suportado (esperado image/*)" });
    }

    const id = await criarFoto(titulo, descricao);
    await salvarImagem(id, file.mimetype, file.originalname ?? null, file.buffer, sha256(file.buffer));

    res.status(201).json({ id, imageUrl: `/api/fotos/${id}/imagem` });
  })
);

// =========================
// PUT /api/fotos/:id/favorito
// =========================
router.put(
  "/:id/favorito",
  asyncHandler(async (req, res) => {
    const id = toPosInt(req.params.id, 0);
    if (!id) return res.status(400).json({ error: "ID inválido" });

    const foto = await alternarFavorito(id);
    if (!foto) return res.status(404).json({ error: "Foto não encontrada" });

    res.json({ ...foto, imageUrl: `/api/fotos/${foto.id}/imagem` });
  })
);
