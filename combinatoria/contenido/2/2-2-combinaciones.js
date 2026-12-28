import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { linea, luz, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { recta, salto } from '../../motor/recta.js';
import { bezout, mcd } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './2-2-combinaciones.pelicula.js';

const R = String.raw;
const D = deParada('2-2-combinaciones');
const Y = 340, LIM = 24;
/** Las posiciones alcanzables con saltos ±a y ±b, por rondas (BFS) dentro de [−LIM, LIM]. */
export function rondas(a, b) {
  const vistas = new Map([[0, 0]]), out = [[0]];
  for (let r = 1; r <= 12; r++) {
    const nueva = [];
    for (const v of out[r - 1]) for (const s of [a, -a, b, -b]) { const w = v + s; if (Math.abs(w) <= LIM && !vistas.has(w)) { vistas.set(w, r); nueva.push(w); } }
    if (!nueva.length) break;
    out.push(nueva);
  }
  return out;
}

export default {
  id: '2-2-combinaciones',
  titulo: 'Fabricar el mcd',
  origen: 'Combinaciones lineales y el teorema de la Conferencia 2: el mcd es el menor entero positivo que se puede escribir como combinación lineal.',
  pregunta: 'Una rana solo sabe dar saltos de 6 y de 10, hacia delante o hacia atrás. ¿A qué casillas puede llegar? ¿Puede llegar a la casilla 1? ¿Y a la 2?',
  puente: 'Si todo lo que se fabrica con $a$ y $b$ es múltiplo de $(a, b)$, entonces los divisores comunes y los divisores del mcd son lo mismo. La próxima parada.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Todo lo que se fabrica sumando y restando copias de $a$ y $b$ es múltiplo de cualquier divisor común, en particular del mcd. Y el mcd se puede fabricar. Así que el mcd es lo más pequeño (positivo) que se puede fabricar, y todo lo demás son múltiplos suyos.' },
    { tipo: 'ejemplo', texto: 'Con saltos de 6 y 10:', tabla: [['6 · 2 − 10 · 1', '2'], ['6 · (−3) + 10 · 2', '2'], ['¿1?', 'imposible: 6x + 10y es siempre par'], ['(6, 10)', '2']], cierre: 'La rana pisa todos los pares y ningún impar.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['2-2-combinaciones'],
};
