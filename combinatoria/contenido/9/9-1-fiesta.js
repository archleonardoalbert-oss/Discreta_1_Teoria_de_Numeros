import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import RETOS from './retos.js';
import pelicula from './9-1-fiesta.pelicula.js';

const R = String.raw;
export const D = { x: 420, y: 320, r: 150 }, E = { x: 670, y: 320, r: 210 };
const U = { x0: 60, x1: 1040, y0: 80, y1: 530 };
const dentro = (c, x, y, m = 0) => Math.hypot(x - c.x, y - c.y) < c.r - m;
const fueraDe = (c, x, y, m = 0) => Math.hypot(x - c.x, y - c.y) > c.r + m;

const cache = new Map();
/** Posiciones de los puntos de cada región del diagrama: solo D, ambos, solo E, ninguno. */
export function regiones(ambos) {
  if (cache.has(ambos)) return cache.get(ambos);
  const cuantos = [50 - ambos, ambos, 140 - ambos, 10 + ambos], s = 15, m = 8, libres = [[], [], [], []];
  for (let f = 0, y = U.y0 + 14; y < U.y1 - 10; y += s * 0.866, f++) for (let x = U.x0 + 14 + (f % 2) * s / 2; x < U.x1 - 10; x += s) {
    const r = dentro(D, x, y, m) && fueraDe(E, x, y, m) ? 0 : dentro(D, x, y, m) && dentro(E, x, y, m) ? 1 : dentro(E, x, y, m) && fueraDe(D, x, y, m) ? 2 : fueraDe(D, x, y, m) && fueraDe(E, x, y, m) ? 3 : -1;
    if (r >= 0) libres[r].push([x, y]);
  }
  const centros = [[D.x - 60, D.y], [(D.x + D.r + E.x - E.r) / 2, D.y], [E.x + 60, E.y], [900, 470]];
  const out = libres.map((L, r) => L.sort((a, b) => Math.hypot(a[0] - centros[r][0], a[1] - centros[r][1]) - Math.hypot(b[0] - centros[r][0], b[1] - centros[r][1])).slice(0, cuantos[r]));
  cache.set(ambos, out);
  return out;
}
const COLOR = [VIOLETA, mezcla(VIOLETA, CIAN, 0.5), CIAN, GRIS];

export default {
  id: '9-1-fiesta',
  titulo: 'Inclusión-exclusión',
  origen: 'El principio de inclusión-exclusión de la Conferencia 9, con su ejemplo: los 200 estudiantes y la fiesta.',
  pregunta: 'De 200 estudiantes, 50 toman Discreta, 140 Economía y 24 las dos. Solo van a la fiesta los que no tienen examen mañana, es decir, los que no están en ninguno. ¿Cuántos van?',
  puente: 'Con dos conjuntos se ve a simple vista. ¿Y con tres, o con $n$? La próxima parada demuestra la fórmula general mirando a un solo elemento.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Para contar los elementos de una unión, suma los tamaños de los conjuntos. Pero los que están en varios se cuentan de más, así que se restan las intersecciones de dos. Con eso, los que están en tres se han restado de más, y se suman las intersecciones de tres… Se alterna: incluir, excluir, incluir.' },
    { tipo: 'ejemplo', texto: 'Los 200 estudiantes de la conferencia:', tabla: [['$|A_1| + |A_2|$', '50 + 140 = 190'], ['Menos los contados dos veces', '− 24'], ['$|A_1 \\cup A_2|$', '166'], ['Van a la fiesta', '200 − 166 = 34']], cierre: 'Comprobación por regiones: 26 solo Discreta, 24 las dos, 116 solo Economía, 34 ninguna. Suman 200.' },
    { tipo: 'simbolos', intro: 'La fórmula general, pieza a pieza.', piezas: [
      { tex: R`\Bigl|\bigcup_{i=1}^{n} A_i\Bigr|`, dice: 'Los elementos que están en al menos uno de los $n$ conjuntos.' },
      { tex: R`\sum_{k=1}^{n} (-1)^{k+1}`, dice: 'Una suma por cada tamaño $k$ de intersección: con signo $+$ si $k$ es impar y $-$ si es par.' },
      { tex: R`\sum_{\substack{I \subseteq \{1,\ldots,n\} \\ |I| = k}} \Bigl|\bigcap_{i \in I} A_i\Bigr|`, dice: 'Todas las intersecciones de exactamente $k$ de los conjuntos: hay $\\binom{n}{k}$.' },
    ], todo: R`|A_1 \cup A_2 \cup A_3| = |A_1| + |A_2| + |A_3| - |A_1 \cap A_2| - |A_1 \cap A_3| - |A_2 \cap A_3| + |A_1 \cap A_2 \cap A_3|`, lee: 'Con tres conjuntos: los tres, menos las tres parejas, más el trío.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Principio de inclusión-exclusión', tex: 'Permite calcular la cardinalidad de la unión de varios conjuntos: $$\\Bigl|\\bigcup_{i=1}^{n} A_i\\Bigr| = \\sum_{k=1}^{n} (-1)^{k+1} \\sum_{\\substack{I \\subseteq \\{1, 2, \\ldots, n\\} \\\\ |I| = k}} \\Bigl|\\bigcap_{i \\in I} A_i\\Bigr|$$' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Ejemplo', tex: 'De 200 estudiantes 50 toman el curso de matemáticas discretas, 140 el curso de economía y 24 ambos. Como ambos cursos programaron exámenes para el día siguiente, sólo los estudiantes que no estén en ninguno de estos cursos podrán ir a la fiesta de la noche. Se quiere ver cuántos estudiantes irán a la fiesta.<br>Si $A_1$ es el conjunto que estudia discreta y $A_2$ el de los que estudian economía entonces $|A_1 \\cup A_2| = 50 + 140 - 24 = 166$, por lo que irán a la fiesta $200 - 166 = 34$.' },
    { tipo: 'nota', titulo: 'Contar el complemento', texto: 'La pregunta era por los que <em>no</em> están en ningún conjunto. Es lo habitual: contar «los que no cumplen nada» directamente es difícil; contar la unión con inclusión-exclusión y restarla del total es fácil. La conferencia lo escribe más adelante como $|A_1^c \\cap \\cdots \\cap A_m^c| = S_0 - S_1 + S_2 - \\cdots$.' },
  ],
  tecnicas: [
    { titulo: 'Suma, resta lo repetido', texto: 'Si una suma cuenta algunos elementos varias veces, corrige restando exactamente las veces de más. Inclusión-exclusión es hacerlo de forma sistemática.' },
    { titulo: 'Ninguno = total − al menos uno', texto: '«Los que no cumplen ninguna condición» es el total menos la unión. Es la forma más común de usar el principio.' },
  ],
  retos: RETOS['9-1-fiesta'],
};
