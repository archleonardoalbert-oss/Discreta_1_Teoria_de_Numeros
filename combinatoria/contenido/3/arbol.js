// Árboles de factores: cada nodo compuesto se parte en dos hijos; las hojas son primos.
import { GRIS, ORO, VIOLETA } from '../../motor/colores.js';
import { linea, orbe } from '../../motor/primitivas.js';
import { esPrimo } from '../../nucleo/aritmetica.js';
import { ev } from '../../motor/tiempo.js';

const menor = (n) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return d; return n; };
const equilibrado = (n) => { let best = menor(n); for (let d = 2; d * d <= n; d++) if (n % d === 0) best = d; return best; };
/** Partir por el menor primo ('menor') o por el par de divisores más parecido ('equilibrado'). */
export function arbol(n, modo = 'menor') {
  if (esPrimo(n) || n < 4) return { n, hijos: [] };
  const d = modo === 'menor' ? menor(n) : equilibrado(n);
  return { n, hijos: [arbol(d, modo), arbol(n / d, modo)] };
}
export const hojas = (t) => (t.hijos.length ? t.hijos.flatMap(hojas) : [t.n]);
export const profundidad = (t) => (t.hijos.length ? 1 + Math.max(...t.hijos.map(profundidad)) : 0);

/** Dibuja el árbol en la caja [x0, x1] desde y0; `t` revela nivel a nivel (0…profundidad+1). */
export function dibujarArbol(P, raiz, x0, x1, y0, { dy = 70, t = 99, alfa = 1, r = 20 } = {}) {
  const pos = (nodo, a, b, y, nivel) => {
    const x = (a + b) / 2, vis = ev(t - nivel, 0, 0.6) * alfa;
    if (vis <= 0) return;
    const hoja = !nodo.hijos.length;
    if (nodo.hijos.length) {
      const total = hojas(nodo).length; let cur = a;
      nodo.hijos.forEach((h) => {
        const w = ((b - a) * hojas(h).length) / total, xh = cur + w / 2, vh = ev(t - nivel - 1, 0, 0.6) * alfa;
        if (vh > 0) P.push(linea([x, y + r], [xh, y + dy - r], { color: GRIS, ancho: 1.4, alfa: vh * 0.7 }));
        pos(h, cur, cur + w, y + dy, nivel + 1); cur += w;
      });
    }
    P.push(orbe(x, y, String(nodo.n), { r: nodo.n > 99 ? r + 4 : r, color: hoja ? ORO : VIOLETA, alfa: vis, brillo: hoja ? 16 : 8 }));
  };
  pos(raiz, x0, x1, y0, 0);
}
