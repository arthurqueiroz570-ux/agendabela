const BASE = import.meta.env.VITE_API_URL || '/api';
const FUSO = 'America/Fortaleza';

export const getToken = () => localStorage.getItem('token');

export async function api(caminho, { metodo = 'GET', corpo } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const r = await fetch(BASE + caminho, {
    method: metodo,
    headers,
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const dados = await r.json().catch(() => null);
  if (!r.ok) {
    const e = new Error(dados?.erro || 'Erro na requisição.');
    e.status = r.status;
    e.detalhes = dados?.detalhes;
    throw e;
  }
  return dados;
}

export const fmtHora = (iso) =>
  new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: FUSO });
export const fmtDataHora = (iso) =>
  new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: FUSO });
export const moeda = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/** Data local 'AAAA-MM-DD' (fuso de Fortaleza), com deslocamento opcional em dias. */
export function hojeLocal(deslocDias = 0) {
  const d = new Date(Date.now() + deslocDias * 86_400_000);
  return d.toLocaleDateString('en-CA', { timeZone: FUSO });
}

export const STATUS_TXT = {
  PENDENTE: 'Pendente', CONFIRMADO: 'Confirmado', CONCLUIDO: 'Concluído', CANCELADO: 'Cancelado', FALTA: 'Faltou',
};
