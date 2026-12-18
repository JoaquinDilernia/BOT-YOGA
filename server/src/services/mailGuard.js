// El bot inventó "info@yogaygatitos.com.ar" (orden #340, 2026-12-10) y el
// cliente terminó en un reclamo de Mercado Pago. Cualquier casilla de la marca
// que no sea la oficial se reemplaza por la oficial antes de mandar el mensaje.
// Los mails de los clientes (gmail, hotmail, etc.) no se tocan.
// official puede ser una lista (2026-12-18, se suma Gatitos: las entradas de
// esa tienda salen de hola@yogaygatitos.com.ar): se respetan todas y lo
// inventado se reemplaza por la primera.
const BRAND_DOMAIN = /yoga\s*y?\s*(patitas|gatitos)/i;
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;

export function fixBrandEmails(text, official) {
  if (!text) return { text, replaced: [] };
  const officials = (Array.isArray(official) ? official : [official]).map(m => m.toLowerCase());
  const replaced = [];
  const out = text.replace(EMAIL, (email) => {
    const clean = email.replace(/[.]+$/, '');
    const tail = email.slice(clean.length);
    if (!BRAND_DOMAIN.test(clean.split('@')[1]) || officials.includes(clean.toLowerCase())) return email;
    replaced.push(clean);
    return officials[0] + tail;
  });
  return { text: out, replaced };
}
