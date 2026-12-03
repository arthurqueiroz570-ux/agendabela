import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarHorarios, diaSemana, dataLocal, paraData } from '../src/services/slots.js';

// 2026-11-16 é uma segunda-feira (dia_semana = 1)
const DATA = '2026-11-16';
const EXP = [
  { diaSemana: 1, horaInicio: '09:00', horaFim: '12:00' },
  { diaSemana: 1, horaInicio: '14:00', horaFim: '18:00' },
];
const AGORA = new Date('2026-11-11T12:00:00-03:00');
const horas = (slots) =>
  slots.map((s) => new Date(s.inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Fortaleza' }));

test('diaSemana identifica corretamente a segunda-feira', () => {
  assert.equal(diaSemana(DATA), 1);
  assert.equal(diaSemana('2026-11-15'), 0);
});

test('dataLocal converte instante UTC para a data de Fortaleza', () => {
  assert.equal(dataLocal(new Date('2026-11-16T02:30:00Z')), '2026-11-15'); // 23:30 do dia 15 local
  assert.equal(dataLocal(new Date('2026-11-16T12:00:00Z')), '2026-11-16');
});

test('CT-01: gera horários dentro do expediente respeitando a duração (RN02)', () => {
  const r = horas(gerarHorarios({ data: DATA, expedientes: EXP, ocupados: [], duracaoMin: 60, agora: AGORA }));
  assert.equal(r[0], '09:00');
  assert.ok(r.includes('11:00'));
  assert.ok(!r.includes('11:15'), 'um serviço de 60 min às 11:15 passaria do fim do expediente');
  assert.ok(!r.includes('12:00'), 'não deve haver horário no intervalo do almoço');
  assert.ok(r.includes('14:00'));
  assert.ok(r.includes('17:00'));
  assert.ok(!r.includes('17:15'));
});

test('CT-02: horário ocupado por outro agendamento não aparece (RN01)', () => {
  const ocupados = [{ inicio: paraData(DATA, '10:00'), fim: paraData(DATA, '11:00') }];
  const r = horas(gerarHorarios({ data: DATA, expedientes: EXP, ocupados, duracaoMin: 60, agora: AGORA }));
  assert.ok(r.includes('09:00'), 'termina exatamente às 10:00, sem conflito');
  assert.ok(!r.includes('09:15'));
  assert.ok(!r.includes('10:00'));
  assert.ok(!r.includes('10:45'));
  assert.ok(r.includes('11:00'), 'começa exatamente quando o outro termina');
});

test('CT-03: dia sem expediente (domingo) não gera horários', () => {
  const r = gerarHorarios({ data: '2026-11-15', expedientes: EXP, ocupados: [], duracaoMin: 30, agora: AGORA });
  assert.equal(r.length, 0);
});

test('CT-04: horários no passado não são oferecidos (RN04)', () => {
  const agora = new Date('2026-11-16T10:00:00-03:00');
  const r = horas(gerarHorarios({ data: DATA, expedientes: EXP, ocupados: [], duracaoMin: 30, agora }));
  assert.ok(!r.includes('09:00'));
  assert.ok(!r.includes('10:00'));
  assert.ok(r.includes('10:15'));
});

test('aceita horas no formato HH:MM:SS vindas do PostgreSQL', () => {
  const exp = [{ diaSemana: 1, horaInicio: '09:00:00', horaFim: '10:00:00' }];
  const r = horas(gerarHorarios({ data: DATA, expedientes: exp, ocupados: [], duracaoMin: 30, agora: AGORA }));
  assert.deepEqual(r, ['09:00', '09:15', '09:30']);
});
