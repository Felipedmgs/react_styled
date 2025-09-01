import oracledb from 'oracledb';
import { getConn } from '../config/oracle';
import { ImagemRow } from '../types/foto';

export async function salvarImagem(
  fotoId: number,
  contentType: string,
  filename: string | null,
  bytes: Buffer,
  sha256?: string
) {
  const conn = await getConn();
  try {
    await conn.execute(
      `INSERT INTO GALERIA_IMAGEM (FOTO_ID, CONTENT_TYPE, FILENAME, BYTES, BYTES_SHA256)
       VALUES (:id, :ct, :fn, :bytes, :sha)`,
      { id: fotoId, ct: contentType, fn: filename, bytes, sha: sha256 ?? null },
      { autoCommit: true }
    );
  } finally {
    await conn.close();
  }
}

export async function obterImagem(fotoId: number): Promise<ImagemRow | null> {
  const conn = await getConn();
  try {
    const r = await conn.execute<ImagemRow>(
      `SELECT CONTENT_TYPE, FILENAME, BYTES, BYTES_SHA256, UPDATED_AT
         FROM GALERIA_IMAGEM WHERE FOTO_ID = :id`,
      { id: fotoId },
      { outFormat: oracledb.OUT_FORMAT_OBJECT, fetchInfo: { BYTES: { type: oracledb.BUFFER } } }
    );
    return r.rows?.[0] ?? null;
  } finally {
    await conn.close();
  }
}
