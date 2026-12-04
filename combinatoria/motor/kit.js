// Piezas comunes de las animaciones de las clases prácticas: aparecer en cascada, rótulos, fórmulas y filas.
// Todo es puro: recibe el progreso y devuelve primitivas.
import { GRIS, ORO, BLANCO } from './colores.js';
import { caja, tex, texto } from './primitivas.js';
import { ev } from './tiempo.js';

/** Aparición escalonada del elemento i de n dentro de un tramo [a, b] del paso. */
export const cascada = (t, i, n, a = 0, b = 0.7) => { const d = (b - a) / Math.max(1, n); return ev(t, a + i * d * 0.6, a + i * d * 0.6 + Math.max(0.15, d * 2)); };

/** Rótulo en versalitas espaciadas, para nombrar zonas del dibujo. */
export const rotulo = (x, y, t, color = GRIS, op = {}) => texto(x, y, t.toUpperCase(), { tam: 13, color, espaciado: 1.4, ...op });

/** Fórmula KaTeX que nace con alfa a (nunca 0 exacto, para que KaTeX la componga una vez). */
export const formula = (x, y, t, clave, a, op = {}) => tex(x, y, t, { clave, tam: 24, color: ORO, brillo: 8, ...op, alfa: Math.max(0.001, a) });

/** Coordenadas x de n elementos centrados en cx con separación d. */
export const filaX = (n, cx, d) => Array.from({ length: n }, (_, i) => cx + (i - (n - 1) / 2) * d);

/** Casilla con número dentro: la unidad de las filas de posiciones. */
export function casilla(x, y, w, h, t, color = GRIS, op = {}) {
  return [caja(x - w / 2, y - h / 2, w, h, { color, radio: 8, alfa: op.alfa ?? 0.7, brillo: op.brillo ?? 0, alfaRelleno: op.alfaRelleno ?? 0.03 }), t === '' || t == null ? null : texto(x, y, String(t), { tam: op.tam ?? 17, color: op.colorTexto ?? color, alfa: op.alfa ?? 1, mono: op.mono })];
}

/** Contador grande que sube de 0 al valor final según t. */
export const contador = (x, y, valor, t, color = ORO, op = {}) => texto(x, y, `${op.prefijo ?? ''}${nf(Math.round(valor * Math.min(1, t)))}${op.sufijo ?? ''}`, { tam: op.tam ?? 30, color, brillo: 10, alfa: op.alfa ?? Math.min(1, t * 3) });

/** Número con espacio fino cada tres cifras, solo a partir de cinco cifras (como en el resto del curso). */
export const nf = (v) => { const s = String(v); return s.replace(/^-/, '').length >= 5 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009') : s; };
export const BL = BLANCO;
