import { query } from '../db.js';

const COLS = 'id, nome, email, senha_hash AS "senhaHash", telefone, perfil';

export async function criar({ nome, email, senhaHash, telefone = null, perfil = 'CLIENTE' }, db = { query }) {
  const r = await db.query(
    `INSERT INTO usuarios (nome, email, senha_hash, telefone, perfil) VALUES ($1,$2,$3,$4,$5) RETURNING ${COLS}`,
    [nome, email, senhaHash, telefone, perfil],
  );
  return r.rows[0];
}

export async function buscarPorEmail(email) {
  return (await query(`SELECT ${COLS} FROM usuarios WHERE email = $1`, [email])).rows[0];
}

export async function buscarPorId(id) {
  return (await query(`SELECT ${COLS} FROM usuarios WHERE id = $1`, [id])).rows[0];
}
