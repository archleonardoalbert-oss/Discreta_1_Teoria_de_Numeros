import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { euclides, mcd } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './2-5-al-reves.pelicula.js';

const R = String.raw;
const D = deParada('2-5-al-reves');

/**
 * El método de la conferencia: A₁ = 1, B₁ = −q_k; A_{i+1} = B_i, B_{i+1} = A_i − q_{k−i}·B_i, con q_k el cociente
 * de la fila cuyo resto es el mcd. Al final, mcd = A·a + B·b.
 */
export function coeficientes(a, b) {
  const filas = euclides(a, b), k = filas.findIndex((f) => f.r === mcd(a, b));
  if (k < 0) return { filas, pasos: [{ A: 0, B: 1 }], k: -1 };            // b | a: el mcd es b = 0·a + 1·b
  const pasos = [{ A: 1, B: -filas[k].q }];
  for (let i = k - 1; i >= 0; i--) { const { A, B } = pasos[pasos.length - 1]; pasos.push({ A: B, B: A - filas[i].q * B }); }
  return { filas, pasos, k };
}

function escena(P, a, b, t, { alfa = 1 } = {}) {
  const { filas, pasos, k } = coeficientes(a, b), g = mcd(a, b), n = filas.length, dy = Math.min(44, 380 / n);
  filas.forEach((f, i) => {
    const y = 120 + i * dy, activa = k >= 0 && i === k - Math.min(pasos.length - 1, Math.floor(t)) ;
    P.push(texto(260, y, `${f.a} = ${f.q} · ${f.b} + ${f.r}`, { tam: Math.min(18, dy * 0.5), mono: true, color: f.r === g && i === k ? ORO : activa ? CIAN : TEXTO, alfa: alfa * (i <= k || k < 0 ? 1 : 0.35), brillo: activa ? 8 : 0 }));
    if (activa) P.push(caja(80, y - dy / 2 + 2, 360, dy - 4, { color: CIAN, radio: 8, alfa: alfa * 0.8, alfaRelleno: 0.06 }));
  });
  P.push(texto(260, 80, 'Euclides, de arriba abajo', { tam: 14, color: GRIS, alfa }));
  P.push(texto(820, 80, 'los coeficientes, de abajo arriba', { tam: 14, color: GRIS, alfa }));
  const vistos = Math.min(pasos.length, Math.floor(t) + 1);
  pasos.slice(0, vistos).forEach((p, i) => {
    const y = 120 + i * Math.min(44, 380 / pasos.length), ult = i === pasos.length - 1, ap = i === vistos - 1 ? ev(t - Math.floor(t), 0, 0.4) || (t >= pasos.length ? 1 : 0) : 1;
    P.push(texto(700, y, `A${i + 1} = ${p.A}`, { tam: 18, mono: true, color: ult ? ORO : CIAN, alfa: alfa * Math.max(ap, 0.001), ancla: 'l' }));
    P.push(texto(860, y, `B${i + 1} = ${p.B}`, { tam: 18, mono: true, color: ult ? ORO : VIOLETA, alfa: alfa * Math.max(ap, 0.001), ancla: 'l' }));
  });
  return { pasos, g };
}

export default {
  id: '2-5-al-reves',
  titulo: 'Euclides al revés',
  origen: 'El método de la Conferencia 2 para obtener, desde el algoritmo de Euclides, la combinación lineal que da el mcd, y su ejemplo con 3088 y 456.',
  pregunta: 'Ya sabemos que $(3088, 456) = 8$ y que el 8 se puede escribir como $3088x + 456y$. Pero ¿con qué $x$ e $y$? No vale probar al azar.',
  puente: 'Con los coeficientes de Bézout se resuelven las ecuaciones diofánticas, la siguiente parada.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'El algoritmo de Euclides baja hasta el mcd. Cada fila dice cómo se escribe un resto con los dos números de la fila anterior. Subiendo y sustituyendo, el mcd queda escrito con los dos números del principio.' },
    { tipo: 'ejemplo', texto: 'Con 45 y 33, cuyo mcd es 3:', tabla: [['12 = 1 · 9 + 3', '3 = 12 − 1 · 9'], ['33 = 2 · 12 + 9', '3 = 12 − (33 − 2 · 12) = 3 · 12 − 33'], ['45 = 1 · 33 + 12', '3 = 3 · (45 − 33) − 33 = 3 · 45 − 4 · 33']], cierre: '$3 \\cdot 45 - 4 \\cdot 33 = 135 - 132 = 3$.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['2-5-al-reves'],
};
const pasos0 = (a, b) => coeficientes(a, b).pasos.length;
