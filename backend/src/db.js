import pg from 'pg';
import { config } from './config/index.js';

export const pool = new pg.Pool({ connectionString: config.databaseUrl });

export const query = (texto, params) => pool.query(texto, params);

/** Executa fn(client) dentro de uma transação. */
export async function transacao(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const r = await fn(client);
    await client.query('COMMIT');
    return r;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}
