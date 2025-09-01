import oracledb from 'oracledb';
import { getConn } from '../config/oracle';
import { Foto, FotoRow } from '../types/foto';

function mapRow(r: FotoRow): Foto {
  return {
    id: r.ID,
    titulo: r.TITULO,
    descricao: r.DESCRICAO,
    favorita: r.FAVORITA === 'S',
    createdAt: r.CREATED_AT,
    updatedAt: r.UPDATED_AT
  };
}

export async function listarFotos(
  page = 1, limit = 20, favorita?: 'S' | 'N', q?: string
): Promise<Foto[]> {
  const offset = (page - 1) * limit;
  const sql = `
    SELECT * FROM (
      SELECT f.*, ROW_NUMBER() OVER (ORDER BY f.CREATED_AT DESC, f.ID DESC) AS rn
      FROM GALERIA_FOTO f
      WHERE (:favorita IS NULL OR f.FAVORITA = :favorita)
        AND (:q IS NULL OR LOWER(f.TITULO) LIKE '%' || LOWER(:q) || '%')
    )
    WHERE rn > :offset AND rn <= :offset + :limit
    ORDER BY rn
  `;
  const binds = { favorita: favorita ?? null, q: q ?? null, offset, limit };

  const conn = await getConn();
  try {
    const r = await conn.execute<FotoRow>(sql, binds, { outFormat: oracledb.OUT_FORMAT_OBJECT });
    return (r.rows ?? []).map(mapRow);
  } finally {
    await conn.close();
  }
}

export async function criarFoto(titulo: string | null, descricao: string | null): Promise<number> {
  const conn = await getConn();
  try {
    const outId = { dir: oracledb.BIND_OUT, type: oracledb.NUMBER };
    const r = await conn.execute(
      `INSERT INTO GALERIA_FOTO (TITULO, DESCRICAO) VALUES (:t, :d) RETURNING ID INTO :id`,
      { t: titulo, d: descricao, id: outId },
      { autoCommit: true }
    );
    // @ts-ignore
    return r.outBinds.id[0];
  } finally {
    await conn.close();
  }
}

export async function alternarFavorito(id: number): Promise<Foto | null> {
  const conn = await getConn();
  try {
    const up = await conn.execute(
      `UPDATE GALERIA_FOTO
         SET FAVORITA = CASE WHEN FAVORITA = 'S' THEN 'N' ELSE 'S' END,
             UPDATED_AT = SYSTIMESTAMP
       WHERE ID = :id`,
      { id },
      { autoCommit: true }
    );
    if ((up.rowsAffected ?? 0) === 0) return null;

    const sel = await conn.execute<FotoRow>(
      `SELECT * FROM GALERIA_FOTO WHERE ID = :id`,
      { id }, { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    const row = sel.rows?.[0];
    return row ? mapRow(row) : null;
  } finally {
    await conn.close();
  }
}
