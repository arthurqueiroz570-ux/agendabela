import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validarJanela, podeCancelar, clienteBloqueado, podeRegistrarResultado, RegraError,
} from '../src/services/regras.js';

const AGORA = new Date('2026-11-11T12:00:00-03:00');
const emHoras = (h) => new Date(AGORA.getTime() + h * 3_600_000);

test('CT-05: RN04 rejeita data no passado', () => {
  assert.throws(() => validarJanela(emHoras(-1), AGORA), (e) => e instanceof RegraError && e.codigo === 'RN04');
});

test('CT-06: RN04 rejeita data com mais de 60 dias', () => {
  assert.throws(() => validarJanela(emHoras(61 * 24), AGORA), (e) => e.codigo === 'RN04');
});

test('CT-07: RN04 aceita data dentro da janela', () => {
  assert.doesNotThrow(() => validarJanela(emHoras(48), AGORA));
  assert.doesNotThrow(() => validarJanela(emHoras(59 * 24), AGORA));
});

test('RN04 rejeita data inválida', () => {
  assert.throws(() => validarJanela(new Date('lixo'), AGORA), (e) => e.codigo === 'RN04');
});

test('CT-08: RN03 permite cancelar com 2h ou mais de antecedência', () => {
  assert.equal(podeCancelar(emHoras(2), AGORA), true);
  assert.equal(podeCancelar(emHoras(5), AGORA), true);
});

test('CT-09: RN03 impede cancelar com menos de 2h', () => {
  assert.equal(podeCancelar(emHoras(1.9), AGORA), false);
  assert.equal(podeCancelar(emHoras(0), AGORA), false);
});

test('CT-10: RN05 bloqueia cliente com 3 faltas consecutivas', () => {
  assert.equal(clienteBloqueado(['FALTA', 'FALTA', 'FALTA', 'CONCLUIDO']), true);
});

test('CT-11: RN05 não bloqueia com faltas intercaladas ou poucas faltas', () => {
  assert.equal(clienteBloqueado(['FALTA', 'CONCLUIDO', 'FALTA']), false);
  assert.equal(clienteBloqueado(['FALTA', 'FALTA']), false);
  assert.equal(clienteBloqueado([]), false);
});

test('só registra conclusão/falta depois do início do atendimento', () => {
  assert.equal(podeRegistrarResultado(emHoras(-1), AGORA), true);
  assert.equal(podeRegistrarResultado(emHoras(1), AGORA), false);
});
