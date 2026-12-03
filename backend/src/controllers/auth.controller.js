import { z } from 'zod';
import * as auth from '../services/authService.js';

export const registrarSchema = z.object({
  nome: z.string().trim().min(3).max(120),
  email: z.string().trim().toLowerCase().email().max(160),
  senha: z.string().min(8, 'A senha deve ter ao menos 8 caracteres.').max(72),
  telefone: z.string().trim().max(20).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  senha: z.string().min(1),
});

export const registrar = async (req, res) => res.status(201).json(await auth.registrar(req.body));
export const login = async (req, res) => res.json(await auth.login(req.body));
