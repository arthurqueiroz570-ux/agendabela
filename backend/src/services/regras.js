// Regras de negócio puras (RN03, RN04, RN05). Sem acesso a banco.
export const MAX_DIAS_ANTECEDENCIA = 60; // RN04
export const HORAS_MIN_CANCELAR = 2; // RN03
export const FALTAS_PARA_BLOQUEIO = 3; // RN05

export class RegraError extends Error {
  constructor(mensagem, status = 422, codigo = 'REGRA') {
    super(mensagem);
    this.name = 'RegraError';
    this.status = status;
    this.codigo = codigo;
  }
}

/** RN04: somente datas futuras, com no máximo 60 dias de antecedência. */
export function validarJanela(inicio, agora = new Date()) {
  if (Number.isNaN(inicio.getTime()) || inicio <= agora) {
    throw new RegraError('O horário deve estar no futuro.', 422, 'RN04');
  }
  const limite = new Date(agora.getTime() + MAX_DIAS_ANTECEDENCIA * 86_400_000);
  if (inicio > limite) {
    throw new RegraError(`Só é possível agendar com até ${MAX_DIAS_ANTECEDENCIA} dias de antecedência.`, 422, 'RN04');
  }
}

/** RN03: cancelamento sem penalidade com pelo menos 2 horas de antecedência. */
export function podeCancelar(inicio, agora = new Date()) {
  return inicio.getTime() - agora.getTime() >= HORAS_MIN_CANCELAR * 3_600_000;
}

/** RN05: bloqueia cliente cujos 3 últimos atendimentos finalizados foram faltas. */
export function clienteBloqueado(statusRecentesPrimeiro) {
  return (
    statusRecentesPrimeiro.length >= FALTAS_PARA_BLOQUEIO &&
    statusRecentesPrimeiro.slice(0, FALTAS_PARA_BLOQUEIO).every((s) => s === 'FALTA')
  );
}

/** Só é possível registrar conclusão/falta depois do início do atendimento. */
export function podeRegistrarResultado(inicio, agora = new Date()) {
  return inicio <= agora;
}

export const STATUS_ATIVOS = ['PENDENTE', 'CONFIRMADO'];
