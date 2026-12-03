import nodemailer from 'nodemailer';
import { config } from '../config/index.js';

const transporte = config.smtp.host
  ? nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
    })
  : null;

export async function enviarEmail({ para, assunto, texto }) {
  if (!transporte) {
    console.log(`[e-mail simulado] Para: ${para} | Assunto: ${assunto}\n${texto}\n`);
    return;
  }
  await transporte.sendMail({ from: config.smtp.from, to: para, subject: assunto, text: texto });
}

const fmt = (d) =>
  new Date(d).toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short', timeZone: 'America/Fortaleza' });

export const textoConfirmacao = (a) =>
  `Olá, ${a.clienteNome}!\n\nSeu agendamento está confirmado:\n- Serviço: ${a.servicoNome}\n- Profissional: ${a.profissionalNome}\n- Quando: ${fmt(a.inicio)}\n\nAgendaBela`;

export const textoLembrete = (a) =>
  `Olá, ${a.clienteNome}!\n\nLembrete: você tem ${a.servicoNome} com ${a.profissionalNome} em ${fmt(a.inicio)}.\n\nAgendaBela`;
