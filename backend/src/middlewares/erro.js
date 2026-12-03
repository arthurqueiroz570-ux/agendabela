import { ZodError } from 'zod';
import { RegraError } from '../services/regras.js';

export function naoEncontrado(_req, res) {
  res.status(404).json({ erro: 'Rota não encontrada.', codigo: 'NAO_ENCONTRADO' });
}

// eslint-disable-next-line no-unused-vars
export function tratarErros(err, _req, res, _next) {
  if (err instanceof RegraError) {
    return res.status(err.status).json({ erro: err.message, codigo: err.codigo });
  }
  if (err instanceof ZodError) {
    return res.status(400).json({
      erro: 'Dados inválidos.',
      codigo: 'VALIDACAO',
      detalhes: err.issues.map((i) => ({ campo: i.path.join('.'), mensagem: i.message })),
    });
  }
  if (err?.code === '23P01') {
    return res.status(409).json({ erro: 'Este horário acabou de ser ocupado. Escolha outro.', codigo: 'CONFLITO_HORARIO' });
  }
  if (err?.code === '23505') {
    return res.status(409).json({ erro: 'Registro duplicado.', codigo: 'DUPLICADO' });
  }
  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor.', codigo: 'INTERNO' });
}
