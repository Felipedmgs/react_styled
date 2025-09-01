import oracledb from 'oracledb';

export async function initPool() {
  // Em Windows/macOS, se necessário: oracledb.initOracleClient({ libDir: 'C:\\oracle\\instantclient_19_24' });
  await oracledb.createPool({
    user: process.env.ORACLE_USER,
    password: process.env.ORACLE_PASSWORD,
    connectString: process.env.ORACLE_CONNECT_STRING,
    poolMin: Number(process.env.POOL_MIN ?? 1),
    poolMax: Number(process.env.POOL_MAX ?? 10),
    poolIncrement: 1
  });
  console.log('Oracle pool created');
}

export function getConn() {
  return oracledb.getConnection();
}
