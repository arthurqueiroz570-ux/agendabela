import { query } from '../db.js';

const BASE = `SELECT p.id, u.nome, u.email, p.especialidade, p.ativo, p.usuario_id AS "usuarioId"
              FROM profissionais p JOIN usuarios u ON u.id = p.usuario_id`;

export async function listar({ servicoId = null, incluirInativos = false } = {}) {
  const r = await query(
    `${BASE}
     WHERE ($1 OR p.ativo)
       AND ($2::int IS NULL OR EXISTS (
         SELECT 1 FROM profissional_servico ps WHERE ps.profissional_id = p.id AND ps.servico_id = $2))
     ORDER BY u.nome`,
    [incluirInativos, servicoId],
  );
  return r.rows;
}

export async function buscar(id) {
  return (await query(`${BASE} WHERE p.id = $1`, [id])).rows[0];
}

export async function buscarPorUsuario(usuarioId) {
  return (await query(`${BASE} WHERE p.usuario_id = $1`, [usuarioId])).rows[0];
}

export async function expedientes(profissionalId) {
  const r = await query(
    `SELECT dia_semana AS "diaSemana",
            to_char(hora_inicio, 'HH24:MI') AS "horaInicio",
            to_char(hora_fim, 'HH24:MI') AS "horaFim"
     FROM expedientes WHERE profissional_id = $1 ORDER BY dia_semana, hora_inicio`,
    [profissionalId],
  );
  return r.rows;
}

export async function servicoIds(profissionalId) {
  const r = await query('SELECT servico_id FROM profissional_servico WHERE profissional_id = $1', [profissionalId]);
  return r.rows.map((x) => x.servico_id);
}

export async function atende(profissionalId, servicoId) {
  const r = await query(
    'SELECT 1 FROM profissional_servico WHERE profissional_id = $1 AND servico_id = $2',
    [profissionalId, servicoId],
  );
  return r.rowCount > 0;
}

// --- escrita (usam o client da transação) ---
export async function inserir(db, { usuarioId, especialidade }) {
  const r = await db.query(
    'INSERT INTO profissionais (usuario_id, especialidade) VALUES ($1,$2) RETURNING id',
    [usuarioId, especialidade ?? null],
  );
  return r.rows[0].id;
}

export async function atualizarDados(db, id, { especialidade, ativo }) {
  await db.query(
    'UPDATE profissionais SET especialidade = COALESCE($2, especialidade), ativo = COALESCE($3, ativo) WHERE id = $1',
    [id, especialidade ?? null, ativo ?? null],
  );
}

export async function substituirRelacoes(db, id, { servicoIds, expedientes }) {
  if (servicoIds) {
    await db.query('DELETE FROM profissional_servico WHERE profissional_id = $1', [id]);
    for (const sid of servicoIds) {
      await db.query('INSERT INTO profissional_servico (profissional_id, servico_id) VALUES ($1,$2)', [id, sid]);
    }
  }
  if (expedientes) {
    await db.query('DELETE FROM expedientes WHERE profissional_id = $1', [id]);
    for (const e of expedientes) {
      await db.query(
        'INSERT INTO expedientes (profissional_id, dia_semana, hora_inicio, hora_fim) VALUES ($1,$2,$3,$4)',
        [id, e.diaSemana, e.horaInicio, e.horaFim],
      );
    }
  }
}
