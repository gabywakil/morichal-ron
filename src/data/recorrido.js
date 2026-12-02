// ============================================================
// VERSIÓN 2 · EL PRODUCTO VIAJA ENTRE PANTALLAS
// La página baja por 4 pantallas. Cada pantalla tiene su texto a un lado
// y el producto se desplaza al lado libre mientras sigue animándose.
// ============================================================

export const TOTAL_FOTOGRAMAS = 217;
export const rutaFotograma = (i) => `frames/${String(i + 1).padStart(4, '0')}.webp`;
export const FONDO = '#EBE2D5';

const suave = (x) => x * x * (3 - 2 * x);
const clamp = (v) => Math.min(1, Math.max(0, v));

/* Qué parte de la secuencia (0 → 1) se ve en cada punto del scroll */
const TRAMOS = [
  { desde: 0, hasta: 0.12, f0: 0, f1: 0 },
  { desde: 0.12, hasta: 0.37, f0: 0, f1: 1 / 3 },     // corcho
  { desde: 0.37, hasta: 0.62, f0: 1 / 3, f1: 2 / 3 }, // vertido
  { desde: 0.62, hasta: 0.87, f0: 2 / 3, f1: 1 },     // servido
  { desde: 0.87, hasta: 1, f0: 1, f1: 1 },
];
export function secuenciaDesdeScroll(p) {
  const t = TRAMOS.find((x) => p <= x.hasta) ?? TRAMOS[TRAMOS.length - 1];
  const local = t.hasta === t.desde ? 0 : (p - t.desde) / (t.hasta - t.desde);
  return t.f0 + (t.f1 - t.f0) * clamp(local);
}

/* Las 4 pantallas. `producto` es dónde se ubica el producto cuando esa pantalla
   está en el centro: x e y en fracciones de la pantalla, s = escala. */
export const PANTALLAS = [
  {
    num: '01', etiqueta: 'La botella',
    titulo: ['Doce años', 'en silencio'],
    texto: 'Añejado en barricas de roble blanco, sin prisa y sin atajos. Cada botella espera más de lo que tú vas a esperar para abrirla.',
    lado: 'izq',
    producto: { x: 0.2, y: 0.02, s: 1 },
    movil: { x: 0.12, y: 0.2, s: 1 },
  },
  {
    num: '02', etiqueta: 'El corcho',
    titulo: ['Se abre', 'despacio'],
    texto: 'Primero escapan la vainilla y la cáscara de naranja. Después, la panela y un fondo de roble que llena el cuarto.',
    lado: 'der',
    producto: { x: -0.2, y: 0.02, s: 1 },
    movil: { x: 0.12, y: 0.2, s: 1 },
  },
  {
    num: '03', etiqueta: 'El vertido',
    titulo: ['Ámbar', 'sobre hielo'],
    texto: 'Un solo hielo esférico que se derrite lento para no diluir nada. Así se sirve un ron de doce años.',
    lado: 'izq',
    producto: { x: 0.14, y: 0.04, s: 1.08 },
    movil: { x: -0.05, y: 0.2, s: 1 },
  },
  {
    num: '04', etiqueta: 'El brindis',
    titulo: ['Para compartir', 'sin prisa'],
    texto: 'Ron hecho para la sobremesa larga.',
    lado: 'der',
    producto: { x: -0.2, y: 0.04, s: 1 },
    movil: { x: 0.12, y: 0.2, s: 1 },
    cta: { texto: 'Encuentra tu botella', href: '#comprar' },
  },
];

/* Posición del producto: interpola entre los centros de cada pantalla */
export function posicionProducto(p, movil) {
  const n = PANTALLAS.length;
  const pos = PANTALLAS.map((s) => (movil ? s.movil : s.producto));
  const centro = (i) => (i + 0.5) / n;
  if (p <= centro(0)) return pos[0];
  if (p >= centro(n - 1)) return pos[n - 1];
  const i = Math.floor(p * n - 0.5);
  const local = suave(clamp((p - centro(i)) / (centro(i + 1) - centro(i))));
  const a = pos[i], b = pos[i + 1];
  return { x: a.x + (b.x - a.x) * local, y: a.y + (b.y - a.y) * local, s: a.s + (b.s - a.s) * local };
}
