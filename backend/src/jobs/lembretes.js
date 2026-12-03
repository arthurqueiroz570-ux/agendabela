import cron from 'node-cron';
import * as agend from '../repositories/agendamentos.repo.js';
import { enviarEmail, textoLembrete } from '../services/email.js';

/** RF06 / RN07 - roda a cada hora e envia lembretes dos atendimentos nas próximas 24 h. */
export async function enviarLembretes() {
  const pendentes = await agend.lembretesPendentes();
  for (const a of pendentes) {
    try {
      await enviarEmail({ para: a.clienteEmail, assunto: 'Lembrete do seu agendamento', texto: textoLembrete(a) });
      await agend.marcarLembrete(a.id);
    } catch (e) {
      console.error(`Falha ao enviar lembrete do agendamento ${a.id}:`, e.message);
    }
  }
  return pendentes.length;
}

export function iniciarJobLembretes() {
  cron.schedule('0 * * * *', () => {
    enviarLembretes().catch((e) => console.error('Job de lembretes falhou:', e.message));
  });
  console.log('Job de lembretes agendado (a cada hora).');
}
