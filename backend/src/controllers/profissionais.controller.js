import { z } from 'zod';
import * as repo from '../repositories/profissionais.repo.js';
import * as service from '../services/profissionalService.js';

const hora = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use o formato HH:MM.');
const expediente = z
  .object({ diaSemana: z.number().int().min(0).max(6), horaInicio: hora, horaFim: hora })
  .refine((e) => e.horaFim > e.horaInicio, { message: 'horaFim deve ser maior que horaInicio.' });

export const criarSchema = z.object({
  nome: z.string().trim().min(3).max(120),
  email: z.string().trim().toLowerCase().email().max(160),
  senha: z.string().min(8).max(72),
  telefone: z.string().trim().max(20).optional(),
  especialidade: z.string().trim().max(80).optional(),
  servicoIds: z.array(z.number().int().positive()).default([]),
  expedientes: z.array(expediente).default([]),
});
export const atualizarSchema = z.object({
  especialidade: z.string().trim().max(80).optional(),
  ativo: z.boolean().optional(),
  servicoIds: z.array(z.number().int().positive()).optional(),
  expedientes: z.array(expediente).optional(),
});
export const filtroSchema = z.object({ servicoId: z.coerce.number().int().positive().optional() });
export const idSchema = z.object({ id: z.coerce.number().int().positive() });

export async function listar(req, res) {
  const lista = await repo.listar({ servicoId: req.query.servicoId ?? null });
  res.json(lista.map(({ id, nome, especialidade }) => ({ id, nome, especialidade })));
}
export const listarTodos = async (_req, res) => res.json(await repo.listar({ incluirInativos: true }));
export const detalhar = async (req, res) => res.json(await service.detalhar(req.params.id));
export const criar = async (req, res) => res.status(201).json(await service.criar(req.body));
export const atualizar = async (req, res) => res.json(await service.atualizar(req.params.id, req.body));
