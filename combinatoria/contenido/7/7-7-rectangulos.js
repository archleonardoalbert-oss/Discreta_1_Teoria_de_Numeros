import { CIAN, GRIS, ORO, VIOLETA, ROSA, BLANCO } from '../../motor/colores.js';
import { caja, linea, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { combinaciones, subconjuntos } from '../../nucleo/cuentas.js';
import RETOS from './retos.js';
import pelicula from './7-7-rectangulos.pelicula.js';

const R = String.raw;

export function tablero(m, n) {
  const s = Math.min(460 / n, 340 / m), W = s * n, H = s * m, x0 = 330 - W / 2, y0 = 300 - H / 2;
  return { s, x0, y0, W, H, vx: (j) => x0 + j * s, hy: (i) => y0 + i * s };
}
/** La línea más cercana al clic, si está a menos de 12 px. */
function lineaCercana(T, m, n, [x, y]) {
  const dentroY = y > T.y0 - 14 && y < T.y0 + T.H + 14, dentroX = x > T.x0 - 14 && x < T.x0 + T.W + 14;
  let mejor = null, d = 12;
  if (dentroY) for (let j = 0; j <= n; j++) { const dd = Math.abs(x - T.vx(j)); if (dd < d) { d = dd; mejor = { eje: 'v', k: j }; } }
  if (dentroX) for (let i = 0; i <= m; i++) { const dd = Math.abs(y - T.hy(i)); if (dd < d) { d = dd; mejor = { eje: 'h', k: i }; } }
  return mejor;
}

export default {
  id: '7-7-rectangulos',
  titulo: 'Rectángulos de un tablero',
  origen: 'Ejemplo de la Conferencia 7: ¿cuántos rectángulos hay en un tablero de $m \\times n$?',
  pregunta: 'En un tablero de $m$ filas y $n$ columnas, ¿cuántos rectángulos hay? No solo las casillas: también los de 2 × 3, los que ocupan todo el tablero…',
  puente: 'Ya has visto las tres formas de contar en acción. La siguiente parada las pone una al lado de la otra para que no las vuelvas a confundir.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Contar rectángulos parece difícil porque los hay de todos los tamaños. El truco es mirarlos de otra forma: un rectángulo <b>es</b> una elección de 2 líneas verticales y 2 horizontales. Y elegir líneas sí sabemos contarlo.' },
    { tipo: 'ejemplo', texto: 'Tablero de 3 × 4:', tabla: [['Líneas verticales', '5', '$\\binom{5}{2} = 10$ pares'], ['Líneas horizontales', '4', '$\\binom{4}{2} = 6$ pares']], cierre: '$10 \\cdot 6 = 60$ rectángulos. Fíjate: las casillas de 1 × 1 son solo 12 de ellos.' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Ejemplo', tex: '¿Cuántos rectángulos hay en un tablero de $m \\times n$? Son $n + 1$ líneas verticales y $m + 1$ líneas horizontales. Entonces hay que <span class="corregido" title="En el PDF: «escojer»">escoger</span> dos líneas verticales y dos líneas horizontales por cada posible rectángulo. En estos casos no importa el orden, por tanto son combinaciones de 2. Entonces sería $\\binom{n+1}{2}\\binom{m+1}{2}$.' },
    { tipo: 'demo', titulo: 'Por qué es una biyección', plan: 'La conferencia lo da por visto. Se comprueba que la correspondencia «rectángulo ↔ dos pares de líneas» es biyectiva.<span class="anadido">Justificación añadida.</span>', pasos: [
      { texto: 'A cada rectángulo le asociamos el par de sus bordes verticales y el par de sus bordes horizontales.', porque: 'Los lados de un rectángulo del tablero siempre van por líneas del tablero.' },
      { texto: 'Dos rectángulos distintos dan pares distintos.', porque: 'Un rectángulo queda determinado por sus cuatro lados: inyectiva.' },
      { texto: 'Dos verticales distintas y dos horizontales distintas cualesquiera encierran un rectángulo.', porque: 'Sobreyectiva. Hacen falta líneas <em>distintas</em>: por eso son subconjuntos de tamaño 2, no pares con repetición.' },
      { texto: 'Por el principio del producto, hay $\\binom{n+1}{2}\\binom{m+1}{2}$ rectángulos.', porque: 'Elegir el par vertical y el horizontal son dos decisiones independientes.' },
    ] },
  ],
  tecnicas: [
    { titulo: 'Describe el objeto con lo que lo determina', texto: 'Un rectángulo, por sus bordes; un camino, por sus giros; un comité, por sus miembros. Si la descripción es única, contar descripciones es contar objetos.' },
    { titulo: 'La prueba del intercambio, otra vez', texto: 'Intercambiar las dos verticales deja el mismo rectángulo: el orden no importa, así que son combinaciones.' },
  ],
  retos: RETOS['7-7-rectangulos'],
};
