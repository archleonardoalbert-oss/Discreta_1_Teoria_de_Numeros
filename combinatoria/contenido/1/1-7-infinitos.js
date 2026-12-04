import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, orbe, tex, texto, trazo, arco } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { factorizar } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('1-7-infinitos');
const PRIMOS = [2, 3, 5, 7, 11, 13];
export const euclidesN = (k) => PRIMOS.slice(0, k).reduce((s, p) => s * p, 1) + 1;

export default {
  id: '1-7-infinitos',
  titulo: 'Hay infinitos primos',
  origen: 'El teorema de la Conferencia 1: hay una cantidad infinita de números primos, con la demostración de Euclides.',
  pregunta: 'Los primos se van haciendo más escasos: entre 1 y 100 hay 25, entre 1000 y 1100 solo 16. ¿Se acaban en algún momento? ¿Hay un primo que sea el último?',
  puente: 'Has terminado el Libro I. La Clase práctica 1 usa todo esto, sobre todo la inducción y la división.',
  escena: {
    id: 'infinitos', W: 1100, H: 620,
    entradas: [{ id: 'k', etiqueta: 'primos en la lista $k$', min: 1, max: 6, valor: 3 }],
    pasos: [
      { dur: 3000, texto: 'Supongamos que esta lista tiene <em>todos</em> los primos: $p_1, p_2, \\ldots, p_k$. Nada más.' },
      { dur: 3000, texto: 'Multiplicamos todos y sumamos 1: $N = p_1 p_2 \\cdots p_k + 1$.' },
      { dur: (e) => 1500 + 1100 * e.k, texto: 'Ahora miramos $N$ con saltos de cada primo de la lista. Los saltos de $p$ caen justo en $N - 1$ (es múltiplo de todos). El siguiente salto ya se pasa: <span class="r">sobra 1</span>. Ningún primo de la lista divide a $N$.' },
      { dur: 4200, texto: 'Pero $N > 1$ tiene algún divisor primo (parada anterior). Ese primo <span class="o">no estaba en la lista</span>. La lista no tenía todos: nunca hay un último primo.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], k = e.k, lista = PRIMOS.slice(0, k), N = euclidesN(k);
      lista.forEach((p, i) => P.push(orbe(550 + (i - (k - 1) / 2) * 80, 90, String(p), { r: 24, color: ORO, alfa: ev(q(0), i * 0.12, i * 0.12 + 0.3), brillo: 14 })));
      P.push(texto(550, 140, paso === 0 ? '«todos los primos»' : '', { tam: 15, color: GRIS }));
      if (paso >= 1) P.push(tex(550, 175, R`N = ${lista.join(R`\cdot`)} + 1 = ${N}`, { clave: `N${k}`, tam: 26, color: VIOLETA, brillo: 8, alfa: Math.max(0.001, paso === 1 ? ev(q(1), 0.2, 0.6) : 1) }));
      if (paso === 2) {
        // una lupa alrededor de N para cada primo: los saltos caen en N − 1 y el siguiente se pasa
        lista.forEach((p, i) => {
          const y = 250 + i * (300 / Math.max(k, 3)), t = ev(q(2), i / k * 0.9, (i + 1) / k * 0.9), u = 52, x0 = 380, xv = (d) => x0 + d * u, lleno = Math.min(p, 8);
          P.push(texto(250, y, `saltos de ${p}`, { tam: 16, color: CIAN, alfa: t > 0 ? 1 : 0.3, ancla: 'r' }));
          P.push(linea([xv(-1.4), y], [xv(8.4), y], { color: GRIS, ancho: 1, alfa: 0.5 }));
          for (let d = -1; d <= 8; d++) { P.push(linea([xv(d), y - 4], [xv(d), y + 4], { color: d === 1 ? VIOLETA : GRIS, ancho: d === 1 ? 2 : 1, alfa: 0.8 })); }
          P.push(texto(xv(0), y + 20, 'N−1', { tam: 12, color: CIAN })); P.push(texto(xv(1), y + 20, 'N', { tam: 13, color: VIOLETA }));
          P.push(luz(xv(1), y, { r: 6, color: VIOLETA, alfa: 0.9, brillo: 10 }));
          P.push(trazo(arco([xv(-1.4), y], [xv(0), y], -0.4), { color: CIAN, ancho: 2, alfa: t > 0 ? 1 : 0.3, hasta: ev(t, 0, 0.3) }));
          P.push(luz(xv(0), y, { r: 6, color: CIAN, alfa: t > 0.3 ? 1 : 0.2, brillo: 10 }));
          P.push(trazo(arco([xv(0), y], [xv(lleno), y], -0.3), { color: ROSA, ancho: 2, alfa: 0.9, hasta: ev(t, 0.35, 0.8) }));
          if (t > 0.8) P.push(texto(xv(lleno), y + 20, p > 8 ? `N−1+${p} →` : `N−1+${p}`, { tam: 11, color: ROSA }));
          if (t > 0.85) P.push(texto(xv(8.8), y, `${N} = ${p}·${(N - 1) / p} + 1`, { tam: 14, color: ROSA, ancla: 'l' }));
        });
      }
      if (paso === 3) {
        const fs = factorizar(N), nuevos = fs.map(([p]) => p), a = ev(q(3), 0.1, 0.5);
        P.push(texto(550, 280, nuevos.length === 1 ? `${N} es primo` : `${N} = ${fs.map(([p, e2]) => (e2 > 1 ? `${p}^${e2}` : p)).join(' · ')}`, { tam: 22, color: TEXTO, alfa: a }));
        nuevos.forEach((p, i) => P.push(orbe(550 + (i - (nuevos.length - 1) / 2) * 140, 380, String(p), { r: 34, color: ORO, alfa: ev(q(3), 0.3 + i * 0.15, 0.6 + i * 0.15), brillo: 26 })));
        P.push(texto(550, 450, nuevos.length === 1 ? 'un primo nuevo, que no estaba en la lista' : 'primos nuevos, que no estaban en la lista', { tam: 18, color: ORO, alfa: ev(q(3), 0.6, 0.9), brillo: 8 }));
        P.push(texto(550, 530, 'ojo: N no tiene por qué ser primo (con k = 6, 30031 = 59 · 509); lo que importa es que sus primos son nuevos', { tam: 14, color: GRIS, alfa: ev(q(3), 0.8, 1) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $k$: con 1 a 5 primos, $N$ resulta primo; con 6, $N = 30031 = 59 \\cdot 509$, que no es primo pero tiene primos nuevos.</li><li>Fíjate en que el argumento nunca necesita saber si $N$ es primo.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Si alguien te diera la lista completa de los primos, podrías fabricar un número $N$ que deja resto 1 al dividirlo por cada uno de ellos. Ese número tiene algún factor primo, y no puede estar en la lista. Así que ninguna lista finita los contiene a todos.' },
    { tipo: 'ejemplo', texto: 'Con las listas más cortas:', tabla: [['{2}', 'N = 3, primo nuevo: 3'], ['{2, 3}', 'N = 7, primo nuevo: 7'], ['{2, 3, 5}', 'N = 31, primo nuevo: 31'], ['{2, 3, 5, 7, 11, 13}', 'N = 30031 = 59 · 509']], cierre: 'En todos los casos aparece algún primo que no estaba.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'n4', tipo: 'calcular', enunciado: 'Con la lista {2, 3, 5, 7}, ¿cuánto vale $N$?', respuesta: 211, pistas: ['$2 \\cdot 3 \\cdot 5 \\cdot 7 + 1$.'], explicacion: '$210 + 1 = 211$, que es primo.' },
    { id: 'resto', tipo: 'calcular', enunciado: '¿Qué resto deja 30031 al dividir entre 11?', respuesta: 1, pistas: ['$30030$ es múltiplo de 11.'], explicacion: '$30031 = 11 \\cdot 2730 + 1$.' },
    { id: 'no-primo', tipo: 'manipular', enunciado: 'En la escena, busca el $k$ con el que $N$ no es primo.', cumple: (e) => factorizar(euclidesN(e.k)).length > 1, pendiente: (e) => `Con k = ${e.k}, N = ${euclidesN(e.k)} es primo.`, pistas: ['Prueba el mayor.'], explicacion: '$k = 6$: $30031 = 59 \\cdot 509$.' },
    { id: 'falacia', tipo: 'elegir', enunciado: '¿Qué afirma de verdad la demostración sobre $N = p_1 \\cdots p_k + 1$?', opciones: ['Que tiene un factor primo fuera de la lista', 'Que $N$ es primo', 'Que $N$ es el siguiente primo', 'Que $N$ es par'], correcta: 0, explicacion: '$N$ puede ser compuesto; lo importante es que sus factores primos no están en la lista.' },
    { id: 'factorial', tipo: 'demostrar', enunciado: 'Demuestra que para todo $n$ existe un primo mayor que $n$ usando $n! + 1$.', pistas: ['¿Qué primos pueden dividir a $n! + 1$?'], solucion: [
      { texto: '$n! + 1 > 1$ tiene un divisor primo $p$.', porque: 'Lema de la parada anterior.' },
      { texto: 'Si $p \\le n$, $p \\mid n!$, y entonces $p \\mid (n! + 1) - n! = 1$. Imposible.', porque: 'Un divisor común de dos números divide a su diferencia.' },
      { texto: 'Así que $p > n$.', porque: 'Y como vale para todo $n$, hay infinitos primos.' },
    ] },
  ],
};
