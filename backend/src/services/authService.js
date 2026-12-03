import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import * as usuarios from '../repositories/usuarios.repo.js';
import { RegraError } from './regras.js';

const gerarToken = (u) => jwt.sign({ sub: u.id, perfil: u.perfil }, config.jwtSecret, { expiresIn: config.jwtExpires });
const publico = (u) => ({ id: u.id, nome: u.nome, email: u.email, perfil: u.perfil });

export async function registrar({ nome, email, senha, telefone }) {
  if (await usuarios.buscarPorEmail(email)) throw new RegraError('E-mail já cadastrado.', 409, 'EMAIL_DUPLICADO');
  const u = await usuarios.criar({ nome, email, senhaHash: await bcrypt.hash(senha, 10), telefone, perfil: 'CLIENTE' });
  return { token: gerarToken(u), usuario: publico(u) };
}

export async function login({ email, senha }) {
  const u = await usuarios.buscarPorEmail(email);
  const ok = u && (await bcrypt.compare(senha, u.senhaHash));
  if (!ok) throw new RegraError('E-mail ou senha inválidos.', 401, 'CREDENCIAIS');
  return { token: gerarToken(u), usuario: publico(u) };
}
