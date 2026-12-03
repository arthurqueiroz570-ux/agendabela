import { query } from '../db.js';

const DETALHE = `
  SELECT a.id, a.cliente_id AS "clienteId", a.profissional_id AS "profissionalId", a.servico_id AS "servicoId",
         a.inicio, a.fim, a.status,
         s.nome AS "servicoNome", s.preco::float8 AS preco,
         uc.nome AS "clienteNome", uc.email AS "clienteEmail",
         up.nome AS "profissionalNome", p.usuario_id AS "profissionalUsuarioId"
  FROM agendamentos a
  JOIN servicos s ON s.id = a.servico_id
  JOIN usuarios uc ON uc.id = a.cliente_id
  JOIN profissionais p ON p.id = a.profissional_id
  JOIN usuarios up ON up.id = p.usuario_id`;

export async function buscarDetalhado(id) {
  return (await query(`${DETALHE} WHERE a.id = $1`, [id])).rows[0];
}

export async function ocupados(profissionalId, de, ate, excluirId = null) {
  const r = await query(
    `SELECT inicio, fim FROM agendamentos
     WHERE profissional_id = $1 AND status IN ('PENDENTE','CONFIRMADO')
       AND inicio < $3 AND fim > $2 AND ($4::int IS NULL OR id <> $4)`,
    [profissionalId, de, ate, excluirId],
  );
  return r.rows;
}

export async function criar({ clienteId, profissionalId, servicoId, inicio, fim }) {
  const r = await query(
    `INSERT INTO agendamentos (cliente_id, profissional_id, servico_id, inicio, fim, status)
     VALUES ($1,$2,$3,$4,$5,'CONFIRMADO') RETURNING id`,
    [clienteId, profissionalId, servicoId, inicio, fim],
  );
  return r.rows[0].id;
}

export async function atualizarStatus(id, status) {
  await query('UPDATE agendamentos SET status = $2 WHERE id = $1', [id, status]);
}

export async function atualizarHorario(id, inicio, fim) {
  await query('UPDATE agendamentos SET inicio = $2, fim = $3, lembrete_enviado = false WHERE id = $1', [id, inicio, fim]);
}

export async function doCliente(clienteId) {
  return (await query(`${DETALHE} WHERE a.cliente_id = $1 ORDER BY a.inicio DESC`, [clienteId])).rows;
}

export async function agenda({ de, ate, profissionalId = null }) {
  const r = await query(
    `${DETALHE} WHERE a.inicio >= $1 AND a.inicio < $2 AND ($3::int IS NULL OR a.profissional_id = $3)
     ORDER BY a.inicio`,
    [de, ate, profissionalId],
  );
  return r.rows;
}

/** Status dos atendimentos finalizados do cliente, do mais recente ao mais antigo (RN05). */
export async function ultimosFinalizados(clienteId, limite = 3) {
  const r = await query(
    `SELECT status FROM agendamentos
     WHERE cliente_id = $1 AND status IN ('CONCLUIDO','FALTA') ORDER BY inicio DESC LIMIT $2`,
    [clienteId, limite],
  );
  return r.rows.map((x) => x.status);
}

export async function lembretesPendentes() {
  const r = await query(
    `${DETALHE} WHERE a.status = 'CONFIRMADO' AND a.lembrete_enviado = false
       AND a.inicio > now() AND a.inicio <= now() + interval '24 hours'`,
  );
  return r.rows;
}

export async function marcarLembrete(id) {
  await query('UPDATE agendamentos SET lembrete_enviado = true WHERE id = $1', [id]);
}

export async function relatorio(de, ate) {
  const total = await query(
    `SELECT count(*) FILTER (WHERE a.status = 'CONCLUIDO')::int AS atendimentos,
            count(*) FILTER (WHERE a.status = 'FALTA')::int AS faltas,
            count(*) FILTER (WHERE a.status = 'CANCELADO')::int AS cancelados,
            COALESCE(sum(s.preco) FILTER (WHERE a.status = 'CONCLUIDO'), 0)::float8 AS faturamento
     FROM agendamentos a JOIN servicos s ON s.id = a.servico_id
     WHERE a.inicio >= $1 AND a.inicio < $2`,
    [de, ate],
  );
  const porServico = await query(
    `SELECT s.nome AS servico, count(*)::int AS atendimentos, COALESCE(sum(s.preco), 0)::float8 AS faturamento
     FROM agendamentos a JOIN servicos s ON s.id = a.servico_id
     WHERE a.status = 'CONCLUIDO' AND a.inicio >= $1 AND a.inicio < $2
     GROUP BY s.nome ORDER BY faturamento DESC`,
    [de, ate],
  );
  return { ...total.rows[0], porServico: porServico.rows };
}
