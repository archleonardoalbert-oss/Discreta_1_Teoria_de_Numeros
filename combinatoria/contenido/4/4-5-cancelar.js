import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { mcd, mod } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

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
  escena: {
    id: 'cancelar', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: 'horas $n$', min: 2, max: 12, valor: 6 }, { id: 'c', etiqueta: '$c$', min: 1, max: 11, valor: 2 }],
    pasos: [
      { dur: 3000, texto: 'Arriba, las horas $x$ del reloj de $n$. Abajo, a dónde van al multiplicarlas por $c$.' },
      { dur: 5200, texto: 'Si $(c, n) = 1$, cada hora llega a un sitio distinto: es una <span class="o">baraja</span>. Entonces de $cx$ se puede volver a $x$ sin dudas: <b>se puede cancelar</b>. Si $(c, n) = d > 1$, las horas <span class="r">chocan</span> de $d$ en $d$: de $ca \\equiv cb$ no se puede saber si $a \\equiv b$.' },
      { dur: 4400, texto: 'El caso de la pregunta: $2 \\cdot 1$ y $2 \\cdot 4$ chocan en la hora 2. $1 \\not\\equiv 4 \\pmod 6$, pero <span class="o">$1 \\equiv 4 \\pmod 3$</span>: se puede cancelar dividiendo también el módulo entre $d = (2, 6) = 2$.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      const [n, c] = paso === 2 ? [6, 2] : [e.n, Math.min(e.c, e.n - 1) || 1], d = mcd(c, n);
      const k = filas(P, c, n, paso === 0 ? 0 : paso === 1 ? q(1) : 1, { alfa: ev(q(0), 0, 0.4) });
      if (paso === 1 && q(1) > 0.9) P.push(tex(550, 540, d === 1 ? R`(${c}, ${n}) = 1:\ \text{baraja, se cancela}` : R`(${c}, ${n}) = ${d}:\ \text{choques de } ${d} \text{ en } ${d}`, { clave: `b${c}${n}`, tam: 24, color: d === 1 ? ORO : ROJO, brillo: 8 }));
      if (paso === 2) {
        P.push(texto(550, 90, '1 y 4 van a parar a la hora 2', { tam: 18, color: ROJO, alfa: ev(q(2), 0.1, 0.4) }));
        P.push(tex(550, 540, R`2\cdot 1 \equiv 2 \cdot 4 \pmod 6 \;\Rightarrow\; 1 \equiv 4 \pmod{\tfrac{6}{2}}`, { clave: 'c614', tam: 26, color: ORO, brillo: 10, alfa: Math.max(0.001, ev(q(2), 0.4, 0.8)) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Con $n$ primo, cualquier $c$ entre 1 y $n - 1$ da una baraja.</li><li>Con $n = 12$, prueba $c = 5$ (baraja) y $c = 4$ (choques de 4 en 4).</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Multiplicar por $c$ en el reloj de $n$ es una baraja (no se pierde información) cuando $(c, n) = 1$, y entonces se puede cancelar $c$. Si comparten un factor $d$, varias horas van al mismo sitio, y solo se puede cancelar dividiendo el módulo entre $d$.' },
    { tipo: 'ejemplo', texto: 'Módulo 6:', tabla: [['× 5', '0 5 4 3 2 1: baraja'], ['× 2', '0 2 4 0 2 4: choques de 2'], ['2 · 1 ≡ 2 · 4', 'pero 1 ≢ 4 (mod 6)'], ['Cancelando bien', '1 ≡ 4 (mod 3)']], cierre: 'Con $p$ primo y $p \\nmid c$, siempre se puede cancelar.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'cancela', tipo: 'calcular', enunciado: 'De $6x \\equiv 6 \\cdot 5 \\pmod{14}$ se deduce $x \\equiv 5 \\pmod m$. ¿Cuánto vale $m$?', respuesta: 7, pistas: ['$(6, 14) = 2$.'], explicacion: '$m = \\frac{14}{2} = 7$.' },
    { id: 'choques', tipo: 'calcular', enunciado: 'En el reloj de 12, al multiplicar por 9, ¿cuántas horas van a parar a la hora 0?', respuesta: 3, pistas: ['$(9, 12) = 3$.'], explicacion: '0, 4 y 8: $9 \\cdot 4 = 36 \\equiv 0$.' },
    { id: 'baraja', tipo: 'manipular', enunciado: 'En la escena, con $n = 12$, elige un $c > 1$ que dé una baraja.', cumple: (e) => e.n === 12 && e.c > 1 && mcd(e.c, 12) === 1, pendiente: (e) => (e.n !== 12 ? 'Pon $n = 12$.' : `(${e.c}, 12) = ${mcd(e.c, 12)}.`), pistas: ['Tiene que ser primo relativo con 12.'], explicacion: '5, 7 u 11.' },
    { id: 'primo', tipo: 'elegir', enunciado: 'Si $p$ es primo y $p \\nmid c$, de $ca \\equiv cb \\pmod p$ se deduce:', opciones: ['$a \\equiv b \\pmod p$', '$a = b$', '$a \\equiv b \\pmod{p - 1}$', 'Nada'], correcta: 0, explicacion: '$(c, p) = 1$: la multiplicación por $c$ es una baraja.' },
    { id: 'demo', tipo: 'demostrar', enunciado: 'Demuestra que si $ca \\equiv cb \\pmod n$ y $(c, n) = 1$, entonces $a \\equiv b \\pmod n$.', pistas: ['$n \\mid c(a - b)$.'], solucion: [
      { texto: '$n \\mid ca - cb = c(a - b)$.', porque: 'Definición de congruencia.' },
      { texto: 'Como $(n, c) = 1$, $n \\mid a - b$.', porque: 'Teorema de la Conferencia 2: si $a \\mid bc$ y $(a, b) = 1$, $a \\mid c$.' },
      { texto: 'Así que $a \\equiv b \\pmod n$.', porque: 'Definición de congruencia.' },
    ] },
  ],
};
