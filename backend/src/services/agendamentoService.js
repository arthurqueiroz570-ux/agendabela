import * as agend from '../repositories/agendamentos.repo.js';
import * as servicos from '../repositories/servicos.repo.js';
import * as profs from '../repositories/profissionais.repo.js';
import { gerarHorarios, paraData, dataLocal } from './slots.js';
import {
  RegraError, validarJanela, podeCancelar, clienteBloqueado, podeRegistrarResultado, STATUS_ATIVOS,
} from './regras.js';
import { enviarEmail, textoConfirmacao } from './email.js';

const MS_DIA = 86_400_000;

async function carregarServicoEProfissional(servicoId, profissionalId) {
  const servico = await servicos.buscar(servicoId);
  if (!servico || !servico.ativo) throw new RegraError('Serviço não encontrado.', 404, 'SERVICO');
  const prof = await profs.buscar(profissionalId);
  if (!prof || !prof.ativo) throw new RegraError('Profissional não encontrado.', 404, 'PROFISSIONAL');
  if (!(await profs.atende(profissionalId, servicoId))) {
    throw new RegraError('Este profissional não realiza o serviço escolhido.', 422, 'PROFISSIONAL_SERVICO');
  }
  return { servico, prof };
}

/** RF03 - horários livres de um profissional para um serviço em uma data. */
export async function horariosLivres({ servicoId, profissionalId, data }, excluirId = null) {
  const { servico } = await carregarServicoEProfissional(servicoId, profissionalId);
  const de = paraData(data, '00:00');
  const ate = new Date(de.getTime() + MS_DIA);
  const [exp, ocupados] = await Promise.all([
    profs.expedientes(profissionalId),
    agend.ocupados(profissionalId, de, ate, excluirId),
  ]);
  return gerarHorarios({ data, expedientes: exp, ocupados, duracaoMin: servico.duracaoMin });
}

/** RF04 - cria um agendamento validando RN01, RN02, RN04 e RN05. */
export async function criar(usuario, { servicoId, profissionalId, inicio }) {
  const { servico } = await carregarServicoEProfissional(servicoId, profissionalId);
  const ini = new Date(inicio);
  validarJanela(ini);

  if (clienteBloqueado(await agend.ultimosFinalizados(usuario.id))) {
    throw new RegraError('Seu agendamento precisa de aprovação do salão após 3 faltas consecutivas.', 403, 'RN05');
  }

  const livres = await horariosLivres({ servicoId, profissionalId, data: dataLocal(ini) });
  if (!livres.some((h) => h.inicio === ini.toISOString())) {
    throw new RegraError('Horário indisponível. Escolha outro.', 409, 'HORARIO_INDISPONIVEL');
  }

  const fim = new Date(ini.getTime() + servico.duracaoMin * 60_000);
  const id = await agend.criar({ clienteId: usuario.id, profissionalId, servicoId, inicio: ini, fim });
  const detalhe = await agend.buscarDetalhado(id);

  enviarEmail({ para: detalhe.clienteEmail, assunto: 'Agendamento confirmado', texto: textoConfirmacao(detalhe) })
    .catch((e) => console.error('Falha ao enviar confirmação:', e.message));
  return detalhe;
}

async function carregarDoCliente(usuario, id) {
  const a = await agend.buscarDetalhado(id);
  if (!a) throw new RegraError('Agendamento não encontrado.', 404, 'AGENDAMENTO');
  if (usuario.perfil !== 'ADMIN' && a.clienteId !== usuario.id) {
    throw new RegraError('Acesso negado.', 403, 'PERMISSAO');
  }
  if (!STATUS_ATIVOS.includes(a.status)) {
    throw new RegraError('Este agendamento não está mais ativo.', 422, 'STATUS');
  }
  return a;
}

/** RF05 / RN03 */
export async function cancelar(usuario, id) {
  const a = await carregarDoCliente(usuario, id);
  if (usuario.perfil !== 'ADMIN' && !podeCancelar(new Date(a.inicio))) {
    throw new RegraError('Cancelamento permitido somente com 2 horas ou mais de antecedência.', 422, 'RN03');
  }
  await agend.atualizarStatus(id, 'CANCELADO');
  return agend.buscarDetalhado(id);
}

/** RF05 - reagendar mantendo serviço e profissional. */
export async function reagendar(usuario, id, novoInicio) {
  const a = await carregarDoCliente(usuario, id);
  if (usuario.perfil !== 'ADMIN' && !podeCancelar(new Date(a.inicio))) {
    throw new RegraError('Reagendamento permitido somente com 2 horas ou mais de antecedência.', 422, 'RN03');
  }
  const ini = new Date(novoInicio);
  validarJanela(ini);
  const livres = await horariosLivres(
    { servicoId: a.servicoId, profissionalId: a.profissionalId, data: dataLocal(ini) },
    id,
  );
  if (!livres.some((h) => h.inicio === ini.toISOString())) {
    throw new RegraError('Horário indisponível. Escolha outro.', 409, 'HORARIO_INDISPONIVEL');
  }
  const duracao = new Date(a.fim).getTime() - new Date(a.inicio).getTime();
  await agend.atualizarHorario(id, ini, new Date(ini.getTime() + duracao));
  return agend.buscarDetalhado(id);
}

/** RF11 - profissional (dono do atendimento) ou admin registra conclusão/falta. */
export async function registrarResultado(usuario, id, status) {
  const a = await agend.buscarDetalhado(id);
  if (!a) throw new RegraError('Agendamento não encontrado.', 404, 'AGENDAMENTO');
  if (usuario.perfil === 'PROFISSIONAL' && a.profissionalUsuarioId !== usuario.id) {
    throw new RegraError('Acesso negado.', 403, 'PERMISSAO');
  }
  if (!STATUS_ATIVOS.includes(a.status)) throw new RegraError('Este agendamento já foi finalizado.', 422, 'STATUS');
  if (!podeRegistrarResultado(new Date(a.inicio))) {
    throw new RegraError('Só é possível registrar o resultado depois do horário do atendimento.', 422, 'TEMPO');
  }
  await agend.atualizarStatus(id, status);
  return agend.buscarDetalhado(id);
}

/** RF07 / RF10 */
export async function agendaDoDia(usuario, { data, profissionalId }) {
  let filtro = profissionalId ?? null;
  if (usuario.perfil === 'PROFISSIONAL') {
    const meu = await profs.buscarPorUsuario(usuario.id);
    if (!meu) throw new RegraError('Profissional não encontrado.', 404, 'PROFISSIONAL');
    filtro = meu.id;
  }
  const de = paraData(data, '00:00');
  return agend.agenda({ de, ate: new Date(de.getTime() + MS_DIA), profissionalId: filtro });
}

export const meus = (usuario) => agend.doCliente(usuario.id);

/** RF12 */
export async function relatorio({ inicio, fim }) {
  const de = paraData(inicio, '00:00');
  const ate = new Date(paraData(fim, '00:00').getTime() + MS_DIA);
  return agend.relatorio(de, ate);
}
