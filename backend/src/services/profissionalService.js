import bcrypt from 'bcryptjs';
import { transacao } from '../db.js';
import * as usuarios from '../repositories/usuarios.repo.js';
import * as profs from '../repositories/profissionais.repo.js';
import { RegraError } from './regras.js';

export async function criar({ nome, email, senha, telefone, especialidade, servicoIds, expedientes }) {
  if (await usuarios.buscarPorEmail(email)) throw new RegraError('E-mail já cadastrado.', 409, 'EMAIL_DUPLICADO');
  const senhaHash = await bcrypt.hash(senha, 10);
  const id = await transacao(async (db) => {
    const u = await usuarios.criar({ nome, email, senhaHash, telefone, perfil: 'PROFISSIONAL' }, db);
    const pid = await profs.inserir(db, { usuarioId: u.id, especialidade });
    await profs.substituirRelacoes(db, pid, { servicoIds, expedientes });
    return pid;
  });
  return detalhar(id);
}

export async function atualizar(id, { especialidade, ativo, servicoIds, expedientes }) {
  if (!(await profs.buscar(id))) throw new RegraError('Profissional não encontrado.', 404, 'PROFISSIONAL');
  await transacao(async (db) => {
    await profs.atualizarDados(db, id, { especialidade, ativo });
    await profs.substituirRelacoes(db, id, { servicoIds, expedientes });
  });
  return detalhar(id);
}

export async function detalhar(id) {
  const p = await profs.buscar(id);
  if (!p) throw new RegraError('Profissional não encontrado.', 404, 'PROFISSIONAL');
  return { ...p, servicoIds: await profs.servicoIds(id), expedientes: await profs.expedientes(id) };
}
