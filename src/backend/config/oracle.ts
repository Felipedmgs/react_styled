// src/backend/config/oracle.ts
import oracledb from 'oracledb';

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

export async function initPool() {
  // Para thin mode (v6+), NÃO chame initOracleClient. Só use se precisar de thick mode:
  // oracledb.initOracleClient({ libDir: 'C:\\oracle\\instantclient_19_24' });

  // ⚠️ Falhe cedo se faltar variável obrigatória
  for (const k of ['ORACLE_USER','ORACLE_PASSWORD','ORACLE_CONNECT_STRING'] as const) {
    if (!process.env[k]) {
      throw new Error(`Variável de ambiente ausente: ${k}`);
    }
  }

  await oracledb.createPool({
    poolAlias: 'default',
    user: process.env.ORACLE_USER,
    password: process.env.ORACLE_PASSWORD,
    connectString: process.env.ORACLE_CONNECT_STRING,
    poolMin: Number(process.env.POOL_MIN ?? 1),
    poolMax: Number(process.env.POOL_MAX ?? 10),
    poolIncrement: 1,
  });
  console.log('✅ Oracle pool created');
}

export function getConn() {
  // ✅ pegar do pool (correto)
  return oracledb.getPool('default').getConnection();
  // ❌ NÃO use: return oracledb.getConnection();
}
