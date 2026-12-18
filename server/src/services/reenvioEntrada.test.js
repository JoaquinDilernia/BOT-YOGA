import { test } from 'node:test';
import assert from 'node:assert/strict';
import { maskEmail, resendEntrada } from './reenvioEntrada.js';

const env = { AGENTE_API_URL: 'https://turnos.test/', AGENTE_SSO_SECRET: 's' };
const rows = [
  { id: 'a1', order_number: 340, email: 'cliente.ejemplo@gmail.com', status: 'sent' },
  { id: 'a2', order_number: 341, email: 'x@y.com', status: 'skipped' },
];

function fakeApi({ listOk = true, resendOk = true } = {}) {
  const calls = [];
  const fetchFn = async (url, opts = {}) => {
    calls.push([url, opts]);
    if (opts.method === 'POST') return { ok: resendOk, status: resendOk ? 200 : 500, json: async () => (resendOk ? {} : { error: 'boom' }) };
    return { ok: listOk, status: listOk ? 200 : 401, json: async () => ({ items: rows }) };
  };
  return { fetchFn, calls };
}

test('enmascara el mail', () => {
  assert.equal(maskEmail('cliente.ejemplo@gmail.com'), 'cl***@gmail.com');
});

test('reenvía al mail de la compra, sin mandar otra dirección', async () => {
  const { fetchFn, calls } = fakeApi();
  const r = await resendEntrada('#340', { env, fetchFn });
  assert.equal(r.ok, true);
  assert.equal(r.enviado_a, 'cl***@gmail.com');
  assert.equal(r.pedido, 340);
  const [url, opts] = calls[1];
  assert.equal(url, 'https://turnos.test/api/entradas/perritos/a1/resend');
  assert.equal(opts.body, '{}');
  assert.match(opts.headers.Authorization, /^Bearer sso\./);
});

test('pedido inexistente o sin entradas → error y derivar', async () => {
  assert.match((await resendEntrada(999, { env, fetchFn: fakeApi().fetchFn })).error, /No encuentro/);
  assert.match((await resendEntrada(341, { env, fetchFn: fakeApi().fetchFn })).error, /no tiene clases/);
});

test('sin configuración o con la API caída no rompe', async () => {
  assert.match((await resendEntrada(340, { env: {}, fetchFn: fakeApi().fetchFn })).error, /no está configurado/);
  assert.match((await resendEntrada(340, { env, fetchFn: fakeApi({ listOk: false }).fetchFn })).error, /401/);
  assert.match((await resendEntrada(340, { env, fetchFn: fakeApi({ resendOk: false }).fetchFn })).error, /boom/);
});

test('con tienda gatitos usa los envíos de Yoga y Gatitos; una tienda rara cae en perritos', async () => {
  const g = fakeApi();
  await resendEntrada(340, { env, fetchFn: g.fetchFn, tienda: 'gatitos' });
  assert.equal(g.calls[0][0], 'https://turnos.test/api/entradas/gatitos');
  assert.equal(g.calls[1][0], 'https://turnos.test/api/entradas/gatitos/a1/resend');
  const x = fakeApi();
  await resendEntrada(340, { env, fetchFn: x.fetchFn, tienda: '../otra' });
  assert.equal(x.calls[0][0], 'https://turnos.test/api/entradas/perritos');
});
