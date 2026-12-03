import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import pg from 'pg';
import 'dotenv/config';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

await client.connect();
await client.query(
  'CREATE TABLE IF NOT EXISTS _migracoes (arquivo TEXT PRIMARY KEY, aplicada_em TIMESTAMPTZ DEFAULT now())',
);
const aplicadas = new Set((await client.query('SELECT arquivo FROM _migracoes')).rows.map((r) => r.arquivo));
const arquivos = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort();

for (const arq of arquivos) {
  if (aplicadas.has(arq)) continue;
  console.log('Aplicando', arq);
  await client.query('BEGIN');
  try {
    await client.query(await readFile(path.join(dir, arq), 'utf8'));
    await client.query('INSERT INTO _migracoes (arquivo) VALUES ($1)', [arq]);
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    console.error('Falha em', arq, e.message);
    process.exitCode = 1;
    break;
  }
}
await client.end();
console.log('Migrações concluídas.');
