// Cálculo de horários livres (RF03, RN01, RN02). Funções puras, sem acesso a banco.
export const TZ_OFFSET = '-03:00'; // America/Fortaleza (sem horário de verão)
export const PASSO_MIN = 15;
const MS_MIN = 60_000;

const hhmm = (h) => String(h).slice(0, 5);

/** Converte 'YYYY-MM-DD' + 'HH:MM' (horário local) em Date. */
export function paraData(dataStr, hora) {
  return new Date(`${dataStr}T${hhmm(hora)}:00${TZ_OFFSET}`);
}

/** Dia da semana (0=domingo) de uma data local 'YYYY-MM-DD'. */
export function diaSemana(dataStr) {
  return new Date(`${dataStr}T12:00:00${TZ_OFFSET}`).getUTCDay();
}

/** Data local 'YYYY-MM-DD' de um instante. */
export function dataLocal(date) {
  const deslocado = new Date(date.getTime() - 3 * 60 * MS_MIN);
  return deslocado.toISOString().slice(0, 10);
}

/**
 * @param {object} p
 * @param {string} p.data 'YYYY-MM-DD'
 * @param {{diaSemana:number,horaInicio:string,horaFim:string}[]} p.expedientes
 * @param {{inicio:Date|string,fim:Date|string}[]} p.ocupados agendamentos ativos do profissional
 * @param {number} p.duracaoMin duração do serviço
 * @param {Date} [p.agora]
 * @returns {{inicio:string,fim:string}[]} horários livres (ISO UTC)
 */
export function gerarHorarios({ data, expedientes, ocupados, duracaoMin, agora = new Date(), passoMin = PASSO_MIN }) {
  const dia = diaSemana(data);
  const livres = [];
  const faixas = expedientes
    .filter((e) => e.diaSemana === dia)
    .sort((a, b) => hhmm(a.horaInicio).localeCompare(hhmm(b.horaInicio)));

  for (const exp of faixas) {
    const fimExpediente = paraData(data, exp.horaFim).getTime();
    for (
      let t = paraData(data, exp.horaInicio).getTime();
      t + duracaoMin * MS_MIN <= fimExpediente;
      t += passoMin * MS_MIN
    ) {
      const inicio = new Date(t);
      const fim = new Date(t + duracaoMin * MS_MIN);
      if (inicio <= agora) continue;
      const conflito = ocupados.some((o) => inicio < new Date(o.fim) && fim > new Date(o.inicio));
      if (!conflito) livres.push({ inicio: inicio.toISOString(), fim: fim.toISOString() });
    }
  }
  return livres;
}
