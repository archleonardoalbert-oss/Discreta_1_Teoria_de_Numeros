import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones, subconjuntos } from '../../nucleo/cuentas.js';
import RETOS from './retos.js';
import pelicula from './8-3-simetria.pelicula.js';

const R = String.raw;
const L = 'abcdefgh';
const conj = (s) => `{${s.map((i) => L[i]).join(', ')}}`;

/** Dónde se sienta cada persona según el subconjunto A: dentro de la caja A (oro) o de la caja B (gris). */
function sitios(n, A) {
  const out = [], a = A.length, b = n - a;
  let ia = 0, ib = 0;
  for (let i = 0; i < n; i++) {
    if (A.includes(i)) out.push([290 + (ia++ - (a - 1) / 2) * 52, 300]);
    else out.push([810 + (ib++ - (b - 1) / 2) * 52, 300]);
  }
  return out;
}

export default {
  id: '8-3-simetria',
  titulo: 'Elegir es dejar fuera',
  origen: 'Primera propiedad de los coeficientes en la Conferencia 8, con su demostración por particiones en dos categorías.',
  pregunta: '¿Por qué $\\binom{10}{3}$ y $\\binom{10}{7}$ dan lo mismo, 120, sin hacer ninguna cuenta?',
  puente: 'Aquí se partió en dos según quién entra. En la próxima parada se parte según si un elemento concreto entra o no, y sale el triángulo de Pascal.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Cuando eliges a los $k$ que entran, ya has elegido, sin quererlo, a los $n - k$ que se quedan fuera. Una elección determina la otra. Así que hay tantas formas de elegir $k$ como de elegir $n - k$.' },
    { tipo: 'ejemplo', texto: 'De 5 personas, comités de 2 y lo que dejan fuera:', tabla: [['{a, b}', '{c, d, e}'], ['{a, c}', '{b, d, e}'], ['…', '…'], ['{d, e}', '{a, b, c}']], cierre: 'Hay 10 filas: $\\binom{5}{2} = 10 = \\binom{5}{3}$.' },
    { tipo: 'simbolos', intro: 'Lo que dice la igualdad.', piezas: [
      { tex: R`\binom{n}{k}`, dice: 'Formas de llenar la categoría A con $k$ elementos.' },
      { tex: R`\binom{n}{n-k}`, dice: 'Formas de llenar la categoría B con los $n - k$ restantes.' },
    ], todo: R`\binom{n}{k} = \binom{n}{n-k}`, lee: '«Elegir quién entra es lo mismo que elegir quién se queda fuera».' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Propiedad 1', tex: '$$\\binom{n}{k} = \\binom{n}{n-k}$$' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: '$\\binom{n}{k} = \\binom{n}{n-k}$', plan: 'Contar las particiones en dos categorías de dos formas: llenando primero A o llenando primero B.', pasos: [
      { texto: '$\\binom{n}{k}$ representa la cantidad de formas en que se pueden seleccionar $k$ elementos de un conjunto que posee $n$ elementos.', porque: 'Definición de combinación.' },
      { texto: 'Esto pudiera verse como de cuántas formas puede particionarse el conjunto de $n$ elementos en dos categorías A y B de modo que la categoría A tenga $k$ elementos y B los $n - k$ elementos restantes.', porque: 'Elegido A, la categoría B queda obligada: son los demás. Cada selección da una partición, y cada partición viene de una única selección.' },
      { texto: 'De donde el número de particiones en los conjuntos A y B también se pudiera contar a partir de conocer de cuántas formas podemos poner $n - k$ elementos en el conjunto B y dejar los $k$ restantes en el conjunto A, valor que se obtiene mediante la expresión $\\binom{n}{n-k}$.', porque: 'Es la misma partición, contada desde el otro lado: ahora se elige B y A queda obligada.' },
      { texto: 'Luego $\\binom{n}{k} = \\binom{n}{n-k}$.', porque: 'Las dos expresiones cuentan el mismo conjunto de particiones.' },
    ] },
    { tipo: 'nota', titulo: 'El esquema del doble conteo', texto: 'Esta demostración tiene la forma que vas a ver en toda la conferencia: (1) se inventa un conjunto de objetos, aquí las particiones en A y B; (2) se cuenta de una forma, y sale el lado izquierdo; (3) se cuenta de otra forma, y sale el derecho; (4) como es el mismo conjunto, los dos números son iguales. No hace falta ni una cuenta.' },
  ],
  tecnicas: [
    { titulo: 'Doble conteo', texto: 'Para probar que dos expresiones son iguales, busca un conjunto que cada una cuente de una manera distinta. La igualdad sale sola.' },
    { titulo: 'Elegir el complemento', texto: 'Si elegir $k$ es difícil, elige los $n - k$ que no están. En los cálculos, $\\binom{100}{98} = \\binom{100}{2} = 4950$ se hace de cabeza.' },
  ],
  retos: RETOS['8-3-simetria'],
};
