import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixBrandEmails } from './mailGuard.js';

const OFFICIAL = 'hola@yogaypatitas.com.ar';

test('reemplaza una casilla inventada por la oficial', () => {
  const r = fixBrandEmails('probá escribir a *info@yogaygatitos.com.ar*, que es otra casilla', OFFICIAL);
  assert.equal(r.text, 'probá escribir a *hola@yogaypatitas.com.ar*, que es otra casilla');
  assert.deepEqual(r.replaced, ['info@yogaygatitos.com.ar']);
});

test('respeta el punto final de la oración', () => {
  assert.equal(fixBrandEmails('Escribí a ventas@yogaypatitas.com.', OFFICIAL).text, 'Escribí a hola@yogaypatitas.com.ar.');
});

test('deja la oficial y los mails de clientes como están', () => {
  const t = 'Lo mandé a cliente.ejemplo@gmail.com; cualquier cosa, hola@yogaypatitas.com.ar.';
  assert.deepEqual(fixBrandEmails(t, OFFICIAL), { text: t, replaced: [] });
});

test('con varias oficiales respeta todas y reemplaza por la primera', () => {
  const both = [OFFICIAL, 'hola@yogaygatitos.com.ar'];
  const ok = 'Las entradas de Gatitos llegan desde hola@yogaygatitos.com.ar.';
  assert.deepEqual(fixBrandEmails(ok, both), { text: ok, replaced: [] });
  assert.equal(fixBrandEmails('escribí a info@yogaygatitos.com.ar', both).text, 'escribí a hola@yogaypatitas.com.ar');
});
