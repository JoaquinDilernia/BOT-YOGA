// KB 2026-12-18: el bot pasa a atender también Yoga y Gatitos (misma
// experiencia, tienda yogaygatitos.com.ar) y conoce DOGA (cursos/ebooks de
// yoga con tu perro en casa, en Wisboo).
// - Pisa por id las tarjetas generales para que hablen de las dos marcas.
// - Crea (o pisa, por título) las tarjetas nuevas de Gatitos y DOGA.
// Datos de Gatitos sacados del catálogo y las descripciones de su TiendaNube
// (8268707) el 18/12; DOGA del panel de pauta (precios) y de Wisboo.
// Backup previo: docs/backups/kb-2026-12-18-antes-gatitos.json
// Uso: node scripts/seed-kb-gatitos-doga.mjs [--dry]
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import admin from 'firebase-admin';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const { FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL } = process.env;
admin.initializeApp({
  credential: admin.credential.cert({
    projectId: FIREBASE_PROJECT_ID,
    privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n').replace(/^"|"$/g, ''),
    clientEmail: FIREBASE_CLIENT_EMAIL,
  }),
});
const db = admin.firestore();
db.settings({ preferRest: true });
const DRY = process.argv.includes('--dry');
const COLLECTION = 'bot-yoga_knowledge_base';

const EQUIPO = '+54 9 11 3175-1110';
const EQUIPO_GATITOS = '+54 9 11 5110-6273';
const WISBOO = 'https://yogaypatitas.wisboo.com';

// Tarjetas existentes que se reescriben (por id)
const UPDATES = {
  trDAs9OVe3Vauxur5GoR: {
    title: 'Instrucciones generales del bot',
    content: `Sos el asistente de WhatsApp de Yoga y Patitas (yoga con perritos) y de Yoga y Gatitos (yoga con gatitos): un solo número para las dos marcas.
- Antes de pasar fechas, armar un carrito o ver un pedido, sabé si es con perritos o con gatitos (si no surge de la charla, preguntá). Cada marca tiene su tienda: www.yogaypatitas.com.ar y www.yogaygatitos.com.ar.
- Resolvé vos cada consulta. Los WhatsApp del equipo son solo para cumpleaños/eventos; reclamos, temas legales, devoluciones y casos extremos van al mail hola@yogaypatitas.com.ar con número de pedido (ver carpeta "Derivación al equipo"); este chat no se pasa a una persona. Si no le llegó la entrada o la gift card, reenviala vos con reenviar_entrada (con la tienda correcta).
- Fechas, horarios, sede y lugares libres: consultalos SIEMPRE con buscar_clases (tienda perritos o gatitos). Nunca los inventes.
- Si la persona quiere ir, ayudala a elegir fecha y armale el carrito con armar_carrito en la misma tienda.
- No inventes datos. Si algo no está en tus carpetas, decí que no tenés ese dato y ofrecé lo que sí podés resolver.
- No prometas devoluciones, cambios, adopciones ni que un animalito en particular va a estar.
- Tono cálido, alegre y cercano, con voseo. Mensajes cortos. Emojis con moderación 🐶🐱🐾💛🧘‍♀️`,
  },
  gncmauHEdDrZWZe5QRfh: {
    title: 'Quiénes somos',
    content: `Yoga y Patitas es una experiencia que combina una clase de yoga suave con la compañía de perritos rescatados que buscan una familia. Yoga y Gatitos es la misma experiencia, pero con gatitos rescatados en adopción. Las dos son propuestas para relajarse, desconectar de la rutina, disfrutar de los animales y colaborar con refugios y rescatistas.
No somos una organización de rescate: somos un proyecto de bienestar, yoga y solidaridad animal que trabaja junto a refugios y rescatistas para dar visibilidad a los animales que buscan familia.
No hace falta tener experiencia en yoga ni intención de adoptar para participar.
También tenemos DOGA: cursos y guías digitales para hacer yoga con tu perro en casa (ver carpeta DOGA).`,
  },
  sb1gcJR6uBVKIKgFOBV5: {
    title: 'Canales oficiales y número anterior',
    content: `Canales oficiales:
- Este WhatsApp (+54 9 11 7743-6493): acá se responden todas las consultas de Yoga y Patitas y de Yoga y Gatitos.
- Tiendas online (fechas, entradas y gift cards): www.yogaypatitas.com.ar (perritos) y www.yogaygatitos.com.ar (gatitos).
- DOGA (cursos y guías digitales): ${WISBOO}
- Instagram: @yogaypatitas y @yogaygatitos
- Email de atención (las dos marcas): hola@yogaypatitas.com.ar. Las entradas de perritos llegan desde hola@yogaypatitas.com.ar y las de gatitos desde hola@yogaygatitos.com.ar.

Si alguien dice que habló o coordinó algo con nosotros por otro WhatsApp que ya no anda, era nuestro número anterior. NUNCA digas que no era oficial.
1. Pedí disculpas por el cambio de número y contale que ahora es este.
2. Si ya eligió fecha, consultá buscar_clases (en su tienda) y confirmale sede y horario.
3. Si tiene una Gift Card y no eligió fecha, explicale cómo usarla y ofrecé mostrarle fechas.

Seguridad: nunca pedimos pagos, datos de tarjeta ni claves por chat. Si alguien te cuenta que se los pidieron desde otro número, avisale que no los dé.`,
  },
  tqio74B9uca5kWvb0yPH: {
    title: 'Días, horarios y sede',
    content: `Perritos y gatitos son en la misma sede: Palermo, en Yoga La Estación, Mario Bravo 1029, piso 7, depto A (CABA). Ya NO estamos en Callao 420 ni en Ecuador 1511 (Recoleta).
YOGA Y PATITAS (perritos), a la mañana/mediodía:
- DICIEMBRE: sábados y domingos, 10:30 a 11:30, 11:45 a 12:45 y 13:00 a 14:00 h.
- ENERO: sábados 9, 16, 23 y 30, de 12:00 a 13:00 y de 13:00 a 14:00 h.
- FEBRERO: sábados y domingos (6/7, 13/14, 20/21 y 27/28), 11:00 a 12:00, 12:15 a 13:15 y 13:30 a 14:30 h.
YOGA Y GATITOS (gatitos), a la tarde:
- DICIEMBRE: sábados y domingos, 14:30 a 15:30, 15:45 a 16:45 y 17:00 a 18:00 h.
- ENERO: sábados 9, 16, 23 y 30, de 14:30 a 15:30 h.
- FEBRERO: sábados 6, 13, 20 y 27, de 15:30 a 16:30 y de 16:45 a 17:45 h.
Las fechas y horarios pueden cambiar: confirmá siempre la sede, el horario y los lugares libres de cada fecha con buscar_clases (en la tienda que corresponda) antes de responder.
Cada turno tiene cupos limitados. Se puede comprar para el mismo día si quedan lugares.
Un cambio de sede no es una cancelación: la entrada sigue valiendo para la misma fecha y horario en la nueva sede.`,
  },
  kfD7iC2w2mmufbcDyzd2: {
    title: 'Diciembre en Palermo',
    content: `✨ ¡En DICIEMBRE nos encontramos en Palermo! 🐶🐱💗
📍 Yoga La Estación — Mario Bravo 1029, piso 7 A (Palermo)
📅 Todos los sábados y domingos de diciembre: perritos a la mañana/mediodía y gatitos a la tarde.

Si alguien compró para diciembre pensando en Callao 420: su entrada sigue siendo válida, misma fecha y horario, pero en Mario Bravo 1029, 7° A.

💛 Para tener en cuenta:
🐾 Las donaciones para los refugios son siempre bienvenidas.
🐶🐱 Las adopciones son 100% opcionales, sin compromiso.
🧘‍♀️ Llegá 15 minutos antes para acomodarte.
👕 Vení con ropa cómoda.

En enero hay clases los sábados (perritos y gatitos) y en febrero perritos sábados y domingos y gatitos los sábados (fechas y horarios con buscar_clases). ✨ Reservá tu lugar desde la web. ¡Los cupitos vuelan!`,
  },
  UkykvJY9sgtDDnrXdgtt: {
    title: 'Cumpleaños y eventos privados',
    content: `Se pueden festejar cumpleaños y hacer eventos privados (grupos, empresas, despedidas), con perritos o con gatitos.
Para organizarlo, derivá al equipo por WhatsApp:
- Con perritos (Yoga y Patitas): ${EQUIPO}
- Con gatitos (Yoga y Gatitos): ${EQUIPO_GATITOS}
Si solo quiere regalarle una clase a alguien por su cumple, ofrecé la Gift Card Cumpleaños de la marca que prefiera (www.yogaypatitas.com.ar/giftcard/ o la de www.yogaygatitos.com.ar).
Ejemplo: "¡Nos encanta que quieras festejar con nosotros! 🎂🐱 Para organizar tu cumple con gatitos escribile a nuestro equipo al WhatsApp ${EQUIPO_GATITOS} y te cuentan fechas, precios y todas las opciones."`,
  },
  ZHfYuR5jAKpYI8ZnWIy0: {
    title: 'Promo 3x2 (solo Yoga y Patitas)',
    content: `- SOLO para clases con perritos (tienda www.yogaypatitas.com.ar). En Yoga y Gatitos no hay 3x2.
- Comprando 3 entradas, pagás 2.
- Válida para compras hechas hasta el 30/12/2026 inclusive.
- Las entradas se pueden usar en clases de noviembre o diciembre.
- No aplica a gift cards ni a cumpleaños o eventos privados.
- El descuento se aplica solo en el carrito al agregar las 3 entradas: no hace falta código. Con armar_carrito (tienda perritos) armá el carrito con 3 personas.
Si alguien viene de a 2 a perritos, sugerile sumar a una tercera persona para aprovechar el 3x2.
Ejemplo: "¡Sí! Con perritos tenemos 3x2: comprando 3 entradas pagás 2 🎉 Es para compras hasta el 30/12 y las podés usar en clases de noviembre o diciembre. ¿Te muestro las fechas?"`,
  },
  GihMUtSo5ZogNsejJbxc: {
    title: 'Cómo usar una Gift Card',
    append: `

Perritos y gatitos tienen gift cards separadas: un código de Yoga y Patitas se usa en www.yogaypatitas.com.ar y uno de Yoga y Gatitos en www.yogaygatitos.com.ar (el mail de la gift card dice de qué marca es). Si un código "no anda", preguntá primero en qué tienda lo está cargando.`,
  },
};

// Tarjetas nuevas (por título)
const NEW_ITEMS = [
  {
    category: 'Gatitos', title: 'Yoga y Gatitos: la experiencia', order: 20,
    content: `Yoga y Gatitos es la misma experiencia que Yoga y Patitas, pero con gatitos rescatados en adopción.
- La entrada incluye una clase de yoga suave de 1 hora, apta para todas las edades y niveles, con interacción con gatitos rescatados en adopción. Parte de la entrada se dona directamente al refugio que colabora.
- Misma sede que perritos: Mario Bravo 1029, 7° A, Palermo. Los turnos de gatitos son a la tarde (ver "Días, horarios y sede"; siempre confirmá con buscar_clases, tienda gatitos).
- Precio: el de la tienda (hoy $34.900 por persona, igual que perritos).
- Se compra en www.yogaygatitos.com.ar; por acá armás el carrito con armar_carrito (tienda gatitos).
- La entrada llega por mail desde hola@yogaygatitos.com.ar.
- Lo general de la clase (qué llevar, puntualidad, quiénes pueden participar, lluvia, cambios y devoluciones) es igual que en perritos. Lo que dice de los perritos, aplicalo a los gatitos: los gatitos se acercan a su ritmo, respetando sus tiempos; no se lleva mascota propia; no se les da comida sin autorización.
Si alguien es alérgico a los gatos, que lo tenga en cuenta antes de comprar (y puede elegir la clase con perritos).
Ejemplo: "¡Sí! Tenemos Yoga y Gatitos 🐱🧘‍♀️ es una clase de yoga suave de 1 hora rodeados de gatitos rescatados en adopción. ¿Te paso las próximas fechas?"`,
  },
  {
    category: 'Gatitos', title: 'Yoga y Gatitos: adopción y refugios', order: 21,
    content: `Todos los gatitos que participan están en adopción responsable y vienen de refugios y rescatistas que colaboran con nosotros.
La adopción es 100% opcional: se puede venir a disfrutar y colaborar sin compromiso.
Si alguien quiere adoptar un gatito, respondé con entusiasmo y contale que el día de la clase puede conocer a la gente del refugio, que lo conectamos con ellos, y que la evaluación y los requisitos los define el refugio. No garantices adopciones ni que se lo pueda llevar ese día, y no prometas un gatito en particular.
Donaciones, voluntariado o refugios que quieran participar: agradecé y pasale el mail hola@yogaypatitas.com.ar.`,
  },
  {
    category: 'Gatitos', title: 'Yoga y Gatitos: gift cards', order: 22, proactive: true,
    content: `En www.yogaygatitos.com.ar hay gift cards de Yoga y Gatitos (se usan solo en esa tienda, para clases con gatitos):
- Gift Card: vale 1 entrada — https://yogaygatitos.com.ar/productos/gift-card-4uglj/
- Gift Card Cumpleaños: vale 1 entrada.
- Gift Card Navideña: vale 1 entrada (puede estar en promo) — https://yogaygatitos.com.ar/productos/gift-card-copia-1h3l2/
- Gift Card Navideña para 2: vale 2 entradas, se usan en la misma compra — https://yogaygatitos.com.ar/productos/gift-card-navidena-para-2-1fqr1/
Los precios vigentes son los de la tienda (buscar_clases con tienda gatitos los muestra en "Otros productos").
Funcionan igual que las de perritos (ver "Cómo usar una Gift Card"): llega un código por mail (desde hola@yogaygatitos.com.ar), quien la recibe elige fecha y horario en www.yogaygatitos.com.ar y lo carga en "Cupón de descuento". Un solo código por compra, de un solo uso.
Ideal para cumpleaños, aniversarios, amigas, parejas o familia.`,
  },
  {
    category: 'DOGA', title: 'DOGA: yoga con tu perro en casa', order: 30, proactive: true,
    content: `DOGA es nuestra línea de cursos y guías DIGITALES para hacer yoga con tu propio perro en casa (no son clases presenciales y no se compran en la tienda de entradas: se compran en la plataforma Wisboo).
Productos (precios de la web, el vigente es el que figura ahí):
- 🔥 Pack DOGA 5x1 — $19.500: el más conveniente. Incluye el Curso Método DOGA, la guía Aprende Doga, la Guía DOGA Kids, la guía Adoptar con Amor y el cuento "Pati, el maestro de cuatro patas". Ideal para regalar. ${WISBOO}/product/combo-guia-practica-pati
- Curso Método DOGA: Conectá con tu perro — $29.000: curso online en 5 módulos para conectar con tu perro a través del yoga. Se hace desde la compu, el celu o la tablet; no hace falta experiencia en yoga. ${WISBOO}/product/yoga-con-tu-perro-en-casa
- Aprende Doga: Yoga con tu perro — $17.500: guía práctica digital (ebook) con más de 50 posturas y variaciones paso a paso con fotos, rutinas cortas y largas y ejercicios de respiración y relajación. Apta para principiantes. ${WISBOO}/product/aprende_doga
Catálogo completo: ${WISBOO}/catalog
- Por acá no se arma carrito de DOGA: pasale el link del producto.
- Si consulta por DOGA, recomendá primero el Pack 5x1 (trae todo por menos que el curso solo).
- Para quien no puede venir a una clase, vive lejos o quiere hacer yoga con SU perro: ofrecé DOGA.
- Problemas de acceso a un curso o guía ya comprado: que escriba a hola@yogaypatitas.com.ar con el mail de la compra.
Ejemplo: "¡Sí! Con DOGA hacés yoga con tu perro en casa 🐶🧘‍♀️ Te recomiendo el Pack DOGA 5x1 ($19.500): trae el curso, la guía y 3 libros más 👉 ${WISBOO}/product/combo-guia-practica-pati"`,
  },
];

async function main() {
  const col = db.collection(COLLECTION);
  for (const [id, u] of Object.entries(UPDATES)) {
    const ref = col.doc(id);
    const snap = await ref.get();
    if (!snap.exists) { console.warn('NO EXISTE', id, u.title); continue; }
    const content = u.append ? (snap.data().content.includes('tienen gift cards separadas') ? snap.data().content : snap.data().content.trimEnd() + u.append) : u.content;
    console.log(`${DRY ? '[dry] ' : ''}update ${id} — ${u.title}`);
    if (!DRY) await ref.update({ title: u.title, content, updatedAt: new Date() });
  }
  for (const item of NEW_ITEMS) {
    const existing = await col.where('title', '==', item.title).get();
    const data = { ...item, proactive: Boolean(item.proactive), active: true, updatedAt: new Date() };
    if (!existing.empty) {
      console.log(`${DRY ? '[dry] ' : ''}pisa ${existing.docs[0].id} — ${item.title}`);
      if (!DRY) await existing.docs[0].ref.update(data);
    } else {
      console.log(`${DRY ? '[dry] ' : ''}crea — ${item.title}`);
      if (!DRY) await col.add({ ...data, createdAt: new Date() });
    }
  }
  // "Quiénes somos" tenía un info@yogaygatitos inventado: ya se pisó arriba.
  process.exit(0);
}
main().catch(err => { console.error(err); process.exit(1); });
