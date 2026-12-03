import { z } from 'zod';
import * as service from '../services/agendamentoService.js';

const dataStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use o formato AAAA-MM-DD.').refine(
  (d) => !Number.isNaN(new Date(`${d}T12:00:00-03:00`).getTime()),
  'Data inválida.',
);
const idInt = z.coerce.number().int().positive();

export const idSchema = z.object({ id: idInt });
export const horariosSchema = z.object({ servicoId: idInt, profissionalId: idInt, data: dataStr });
export const criarSchema = z.object({
  servicoId: z.number().int().positive(),
  profissionalId: z.number().int().positive(),
  inicio: z.string().datetime({ offset: true }),
});
export const reagendarSchema = z.object({ inicio: z.string().datetime({ offset: true }) });
export const statusSchema = z.object({ status: z.enum(['CONCLUIDO', 'FALTA']) });
export const agendaSchema = z.object({ data: dataStr, profissionalId: idInt.optional() });
export const relatorioSchema = z
  .object({ inicio: dataStr, fim: dataStr })
  .refine((r) => r.fim >= r.inicio, { message: 'fim deve ser maior ou igual a inicio.' });

export const horariosLivres = async (req, res) => res.json(await service.horariosLivres(req.query));
export const criar = async (req, res) => res.status(201).json(await service.criar(req.usuario, req.body));
export const meus = async (req, res) => res.json(await service.meus(req.usuario));
export const cancelar = async (req, res) => res.json(await service.cancelar(req.usuario, req.params.id));
export const reagendar = async (req, res) =>
  res.json(await service.reagendar(req.usuario, req.params.id, req.body.inicio));
export const registrarResultado = async (req, res) =>
  res.json(await service.registrarResultado(req.usuario, req.params.id, req.body.status));
export const agenda = async (req, res) => res.json(await service.agendaDoDia(req.usuario, req.query));
export const relatorio = async (req, res) => res.json(await service.relatorio(req.query));
