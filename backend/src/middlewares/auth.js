import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { RegraError } from '../services/regras.js';

/** Exige token JWT válido. Preenche req.usuario = { id, perfil }. */
export function autenticar(req, _res, next) {
  const cab = req.headers.authorization || '';
  const [tipo, token] = cab.split(' ');
  if (tipo !== 'Bearer' || !token) throw new RegraError('Autenticação necessária.', 401, 'AUTH');
  try {
    const dados = jwt.verify(token, config.jwtSecret);
    req.usuario = { id: Number(dados.sub), perfil: dados.perfil };
    next();
  } catch {
    throw new RegraError('Sessão inválida ou expirada.', 401, 'AUTH');
  }
}

/** Controle de acesso por perfil (RBAC) - RN06. */
export const exigirPerfil = (...perfis) => (req, _res, next) => {
  if (!perfis.includes(req.usuario.perfil)) throw new RegraError('Acesso negado.', 403, 'PERMISSAO');
  next();
};
