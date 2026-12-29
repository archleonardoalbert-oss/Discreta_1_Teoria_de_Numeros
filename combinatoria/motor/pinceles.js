// Pinceles de las películas: los seis elementos de la guía de estilo dibujados sobre Canvas 2D, más las curvas y el
// muelle crítico que comparten todas las escenas. Todo es puro: recibe el contexto y dibuja, sin guardar nada.

export const COL = {
  violeta: [180, 140, 255], cian: [95, 212, 232], oro: [244, 211, 69], rosa: [255, 126, 182], rojo: [255, 93, 93],
  gris: [122, 130, 160], texto: [230, 233, 246], tinta: [11, 12, 25],
};
export const TAU = Math.PI * 2;
export const MONO = "'JetBrains Mono', ui-monospace, Menlo, monospace";
export const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a))})`;
export const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const suave = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const cubica = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const mod = (a, n) => ((a % n) + n) % n;

// En un teléfono el lienzo de 1000 unidades se ve a menos de la mitad: antes de pintar, la película fija aquí el tamaño
// mínimo de letra (en unidades del lienzo) y los pinceles agrandan lo que quede por debajo. Cada clase de rótulo (tamaño,
// alineación y peso) puede tener su tope, para que nada se pise: los calcula herramientas/letra-movil.cjs.
const AUMENTO = 1.7;
let minimo = 0, topes = null, clave = '';
export const letraMinima = (u, t = null) => { minimo = u; topes = t; };
export const claveLetra = () => clave;
export function letra(tam, clase = '') {
  clave = `${Math.round(tam)}${clase}`;
  return tam >= minimo ? tam : Math.max(tam, Math.min(minimo, tam * AUMENTO, tope(Math.round(tam), clase)));
}
// Hay rótulos que crecen mientras se mueven: si un tamaño intermedio no tiene tope propio, vale el del vecino.
const tope = (n, clase) => { if (topes) for (const d of [0, 1, -1, 2, -2]) { const t = topes[`${n + d}${clase}`]; if (t !== undefined) return t; } return Infinity; };
const claseDe = (al, peso) => `${al[0]}${peso}`;

/** Halo radial: la luz de la guía. Solo el oro debería brillar fuerte. */
export function brillo(ctx, x, y, r, c, a) {
  if (a <= 0.002 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}

/** Una cuenta: disco oscuro, anillo del color de su papel y su nombre; `luz` enciende el halo dorado. */
export function cuenta(ctx, x, y, r, c, a = 1, nombre = '', luz = 0) {
  if (a <= 0.002 || r <= 0.3) return;
  if (luz > 0) brillo(ctx, x, y, r * 3, COL.oro, 0.4 * luz * a);
  ctx.fillStyle = rgba(COL.tinta, a); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = rgba(c, a); ctx.lineWidth = Math.max(1, r * 0.12); ctx.stroke();
  const s = String(nombre);
  if (s !== '' && r > 5.5) {
    ctx.fillStyle = rgba(c, a);
    const base = r * (s.length > 3 ? 0.62 : s.length > 2 ? 0.72 : 0.92), tope = r * (s.length > 3 ? 0.62 : s.length > 2 ? 0.98 : 1.2);
    ctx.font = `600 ${Math.round(Math.min(Math.max(base, tope), letra(base, 'n')))}px ${MONO}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y + 0.5);
  }
}

/** Un hueco: contorno cian discontinuo. Las posiciones no se mueven. */
export function hueco(ctx, x, y, r, a = 1, c = COL.cian) {
  if (a <= 0.002) return;
  ctx.strokeStyle = rgba(c, 0.6 * a); ctx.lineWidth = 1.3; ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
}

/** Texto en el lienzo (siempre mono, como los números de la escena). */
export function rotulo(ctx, txt, x, y, c = COL.gris, tam = 13, al = 'center', peso = 400, a = 1) { escribe(ctx, txt, x, y, c, letra(tam, claseDe(al, peso)), al, peso, a); }
function escribe(ctx, txt, x, y, c, tam, al, peso, a = 1) {
  if (a <= 0.002) return;
  ctx.globalAlpha = clamp(a); ctx.fillStyle = rgba(c); ctx.font = `${peso} ${tam}px ${MONO}`;
  ctx.textAlign = al; ctx.textBaseline = 'alphabetic'; ctx.fillText(String(txt), x, y); ctx.globalAlpha = 1;
}

/** Texto hecho de trozos de colores, en una línea: [[texto, color, nivel?], …], con nivel 1 para un exponente y −1 para
 *  un subíndice. Devuelve el ancho. */
export function rotuloColores(ctx, trozos, x, y, tam = 15, peso = 600, a = 1, al = 'left') {
  if (a <= 0.002) return 0;
  tam = letra(tam, claseDe(al, peso));
  const fuente = (n) => { ctx.font = `${peso} ${n ? Math.round(tam * 0.7) : tam}px ${MONO}`; };
  const mide = ([t, , n]) => { fuente(n); return ctx.measureText(String(t)).width; };
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  const ancho = trozos.reduce((s, q) => s + mide(q), 0);
  let cx = al === 'center' ? x - ancho / 2 : al === 'right' ? x - ancho : x;
  ctx.globalAlpha = clamp(a);
  for (const q of trozos) { const w = mide(q); ctx.fillStyle = rgba(q[1]); ctx.fillText(String(q[0]), cx, y - (q[2] ?? 0) * tam * (q[2] > 0 ? 0.42 : 0.2)); cx += w; }
  ctx.globalAlpha = 1;
  return ancho;
}

/** Una etiqueta flotante con fondo (para lo que señala el ratón). */
export function globo(ctx, txt, x, y, W = 1000, c = COL.cian) {
  const tam = letra(14);
  ctx.font = `600 ${tam}px ${MONO}`;
  const w = ctx.measureText(txt).width + 18, bx = clamp(x - w / 2, 8, W - 8 - w);
  ctx.fillStyle = 'rgba(8,10,22,.92)'; ctx.strokeStyle = rgba(c, 0.6); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(bx, y - 18, w, 26, 7); ctx.fill(); ctx.stroke();
  escribe(ctx, txt, bx + w / 2, y, COL.texto, tam, 'center', 600);
}

/** Muelle con amortiguamiento crítico: llega sin rebote y conserva la velocidad si se interrumpe. v = { v: 0 }. */
export function muelle(v, x, objetivo, dt, w = 14) {
  const f = 1 + 2 * dt * w, hoo = dt * w * w, hhoo = dt * hoo, d = 1 / (f + hhoo);
  const nx = (f * x + dt * v.v + hhoo * objetivo) * d;
  v.v = (v.v + hoo * (objetivo - x)) * d;
  return nx;
}

/** Distancia de un punto a un segmento, para tocar líneas con el ratón. */
export function distanciaSegmento(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, u = clamp(((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1));
  return Math.hypot(px - (x1 + u * dx), py - (y1 + u * dy));
}

/** Relevo entre dos escenas: la primera se va del todo antes de que entre la segunda. Devuelve [alfa que sale, alfa que entra]. */
export const relevo = (p) => [clamp(1 - 2 * p), clamp(2 * p - 1)];
/** Valor continuo que se detiene un instante en cada entero. */
export const aPasos = (v) => { const n = Math.floor(v), f = clamp((v - n - 0.25) / 0.5); return n + f * f * (3 - 2 * f); };

/** Un número combinatorio escrito como en el papel: n sobre k entre paréntesis. (x, y) es el centro. Devuelve el ancho. */
export function binomio(ctx, n, k, x, y, tam = 22, c = COL.oro, a = 1) {
  if (a <= 0.002) return 0;
  tam = letra(tam, 'b');
  const w = Math.max(String(n).length, String(k).length) * tam * 0.6, h = tam * 1.25, xi = x - w / 2 - tam * 0.12, xd = x + w / 2 + tam * 0.12;
  escribe(ctx, n, x, y - tam * 0.18, c, tam, 'center', 600, a); escribe(ctx, k, x, y + tam * 0.92, c, tam, 'center', 600, a);
  ctx.strokeStyle = rgba(c, a); ctx.lineWidth = Math.max(1.4, tam * 0.08);
  for (const [px, s] of [[xi, -1], [xd, 1]]) { ctx.beginPath(); ctx.moveTo(px, y - h); ctx.quadraticCurveTo(px + s * tam * 0.42, y, px, y + h); ctx.stroke(); }
  return w + tam * 1.1;
}
