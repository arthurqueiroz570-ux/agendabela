import { query } from '../db.js';

const COLS = 'id, nome, descricao, duracao_min AS "duracaoMin", preco::float8 AS preco, ativo';

export async function listar({ incluirInativos = false } = {}) {
  const r = await query(`SELECT ${COLS} FROM servicos WHERE ($1 OR ativo) ORDER BY nome`, [incluirInativos]);
  return r.rows;
}

export async function buscar(id) {
  return (await query(`SELECT ${COLS} FROM servicos WHERE id = $1`, [id])).rows[0];
}

export async function criar({ nome, descricao = null, duracaoMin, preco }) {
  const r = await query(
    `INSERT INTO servicos (nome, descricao, duracao_min, preco) VALUES ($1,$2,$3,$4) RETURNING ${COLS}`,
    [nome, descricao, duracaoMin, preco],
  );
  return r.rows[0];
}

export async function atualizar(id, { nome, descricao, duracaoMin, preco, ativo }) {
  const r = await query(
    `UPDATE servicos SET
       nome = COALESCE($2, nome), descricao = COALESCE($3, descricao),
       duracao_min = COALESCE($4, duracao_min), preco = COALESCE($5, preco), ativo = COALESCE($6, ativo)
     WHERE id = $1 RETURNING ${COLS}`,
    [id, nome ?? null, descricao ?? null, duracaoMin ?? null, preco ?? null, ativo ?? null],
  );
  return r.rows[0];
}
