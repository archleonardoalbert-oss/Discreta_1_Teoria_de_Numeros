import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { mcd, mod } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './4-5-cancelar.pelicula.js';

const R = String.raw;
const D = deParada('4-5-cancelar');
/** Cuántas horas van a parar a cada destino al multiplicar por c. */
export const choques = (c, n) => { const k = Array(n).fill(0); for (let x = 0; x < n; x++) k[mod(c * x, n)]++; return k; };

function filas(P, c, n, t, { alfa = 1 } = {}) {
  const w = Math.min(80, 940 / n), x0 = 550 - ((n - 1) * w) / 2, k = choques(c, n), r = Math.min(20, w * 0.3);
  for (let x = 0; x < n; x++) {
    const d = mod(c * x, n), u = ev(t, (x / n) * 0.5, (x / n) * 0.5 + 0.4), choca = k[d] > 1;
    if (u > 0) P.push(linea([x0 + x * w, 190], [mix(x0 + x * w, x0 + d * w, u), mix(190, 400, u)], { color: choca ? ROJO : ORO, ancho: 1.8, alfa: alfa * 0.8, brillo: 6 }));
    P.push(orbe(x0 + x * w, 160, String(x), { r, color: CIAN, alfa, brillo: 8 }));
  }
  for (let h = 0; h < n; h++) {
    const llenas = t >= 1 ? k[h] : 0;
    P.push(orbe(x0 + h * w, 430, String(h), { r, color: llenas > 1 ? ROJO : llenas === 1 ? ORO : GRIS, alfa: alfa * (t >= 1 && !k[h] ? 0.35 : 1), brillo: llenas ? 12 : 0 }));
    if (llenas > 1) P.push(texto(x0 + h * w, 470, `×${llenas}`, { tam: 14, color: ROJO, alfa }));
  }
  P.push(texto(x0 - r - 14, 160, 'x', { tam: 18, color: CIAN, ancla: 'r', alfa }));
  P.push(texto(x0 - r - 14, 430, `${c}x`, { tam: 18, color: ORO, ancla: 'r', alfa }));
  return k;
}

export default {
  id: '4-5-cancelar',
  titulo: 'Cancelar: baraja o choque',
  origen: 'El teorema de cancelación de la Conferencia 4 (ca ≡ cb (n) ⇒ a ≡ b (n/d), d = (c, n)), sus corolarios para (c, n) = 1 y p primo, y las propiedades fuertes.',
  pregunta: '$2 \\cdot 1 \\equiv 2 \\cdot 4 \\pmod 6$, porque 2 y 8 caen en la misma hora. ¿Se puede «tachar el 2» y decir que $1 \\equiv 4 \\pmod 6$?',
  puente: 'Si la multiplicación por $a$ es una baraja, se puede comparar el producto de antes y el de después. Es la idea del pequeño teorema de Fermat.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Multiplicar por $c$ en el reloj de $n$ es una baraja (no se pierde información) cuando $(c, n) = 1$, y entonces se puede cancelar $c$. Si comparten un factor $d$, varias horas van al mismo sitio, y solo se puede cancelar dividiendo el módulo entre $d$.' },
    { tipo: 'ejemplo', texto: 'Módulo 6:', tabla: [['× 5', '0 5 4 3 2 1: baraja'], ['× 2', '0 2 4 0 2 4: choques de 2'], ['2 · 1 ≡ 2 · 4', 'pero 1 ≢ 4 (mod 6)'], ['Cancelando bien', '1 ≡ 4 (mod 3)']], cierre: 'Con $p$ primo y $p \\nmid c$, siempre se puede cancelar.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['4-5-cancelar'],
};
