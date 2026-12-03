import { z } from 'zod';
import * as repo from '../repositories/servicos.repo.js';
import { RegraError } from '../services/regras.js';

export const criarSchema = z.object({
  nome: z.string().trim().min(2).max(100),
  descricao: z.string().trim().max(500).optional(),
  duracaoMin: z.number().int().min(5).max(480),
  preco: z.number().min(0).max(100000),
});
export const atualizarSchema = criarSchema.partial().extend({ ativo: z.boolean().optional() });
export const idSchema = z.object({ id: z.coerce.number().int().positive() });

export const listar = async (_req, res) => res.json(await repo.listar());
export const listarTodos = async (_req, res) => res.json(await repo.listar({ incluirInativos: true }));
export const criar = async (req, res) => res.status(201).json(await repo.criar(req.body));
export async function atualizar(req, res) {
  const s = await repo.atualizar(req.params.id, req.body);
  if (!s) throw new RegraError('Serviço não encontrado.', 404, 'SERVICO');
  res.json(s);
}
