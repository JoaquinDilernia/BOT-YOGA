import { signAgenteToken } from './agenteSso.js';

// Reenvío de la entrada o del código de gift card desde el bot (2026-12-11).
// Caso: orden #340, al cliente "no le llegó" la gift card y el bot lo mandaba a
// escribir a un mail. Ahora el bot la reenvía él mismo por la API del Agente
// (TURNOS-YOGA, Envíos): siempre al mail de la compra, nunca a otra dirección,
// así nadie puede pedir el código de un pedido ajeno a su propio mail.
// Tienda: 'perritos' (default) o 'gatitos' — el Agente tiene Envíos para las dos.
const STORES = ['perritos', 'gatitos'];
const BOT_NAME = 'Bot Patitas'; // sin usuario en USERS de TURNOS-YOGA → ve todas las tiendas

export const REENVIO_TOOL = {
  name: 'reenviar_entrada',
  description: 'Reenvía el mail con la entrada o el código de gift card de un pedido de la tienda, al mail con el que se hizo la compra (no se puede mandar a otra dirección). Usala cuando el cliente dice que no le llegó la entrada o la gift card y te pasó el número de pedido. Devuelve a qué mail se mandó (enmascarado) o por qué no se pudo.',
  input_schema: {
    type: 'object',
    properties: {
      numero_pedido: { type: 'integer', description: 'Número de pedido de la tienda, sin "#"' },
      tienda: { type: 'string', enum: STORES, description: 'perritos = Yoga y Patitas (yogaypatitas.com.ar), gatitos = Yoga y Gatitos (yogaygatitos.com.ar). Los números de pedido se repiten entre tiendas: si no sabés de cuál es, preguntá.' },
    },
    required: ['numero_pedido', 'tienda'],
  },
};

// cliente.ejemplo@gmail.com → cl***@gmail.com
export function maskEmail(email = '') {
  const [user, domain] = String(email).split('@');
  if (!domain) return '';
  return `${user.slice(0, 2)}***@${domain}`;
}

export async function resendEntrada(numeroPedido, { tienda = 'perritos', env = process.env, fetchFn = fetch } = {}) {
  const store = STORES.includes(tienda) ? tienda : 'perritos';
  const { AGENTE_API_URL, AGENTE_SSO_SECRET } = env;
  if (!AGENTE_API_URL || !AGENTE_SSO_SECRET) return { error: 'El reenvío automático no está configurado. Derivá el caso al equipo.' };
  const numero = Number(String(numeroPedido ?? '').replace(/\D/g, ''));
  if (!numero) return { error: 'Falta el número de pedido.' };

  const base = `${AGENTE_API_URL.replace(/\/+$/, '')}/api/entradas/${store}`;
  const headers = { Authorization: `Bearer ${signAgenteToken(BOT_NAME, AGENTE_SSO_SECRET)}`, 'Content-Type': 'application/json' };

  const list = await fetchFn(base, { headers });
  if (!list.ok) return { error: `No pude consultar los envíos (${list.status}). Derivá el caso al equipo.` };
  const { items = [] } = await list.json();
  const row = items.find((r) => Number(r.order_number) === numero);
  if (!row) return { error: `No encuentro el pedido #${numero} entre los envíos de entradas (puede no estar pagado todavía, no tener entradas ni gift cards, o ser de la otra tienda: probá con la otra si el cliente no está seguro). Derivá el caso al equipo.` };
  if (row.status === 'skipped') return { error: `El pedido #${numero} no tiene clases ni gift cards para mandar por mail.` };

  const res = await fetchFn(`${base}/${row.id}/resend`, { method: 'POST', headers, body: '{}' });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { error: `No se pudo reenviar (${data.error || res.status}). Derivá el caso al equipo.` };
  }
  return {
    ok: true,
    enviado_a: maskEmail(row.email),
    pedido: numero,
    nota: 'Decile que lo reenviaste al mail de la compra (enmascarado como está acá), que llega en un par de minutos y que revise también Promociones y Spam.',
  };
}
