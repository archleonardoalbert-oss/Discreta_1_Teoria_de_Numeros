import { CIAN, GRIS, ORO, VIOLETA, ROSA, BLANCO, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import RETOS from './retos.js';
import pelicula from './7-8-cual-uso.pelicula.js';

const R = String.raw;

// El diagrama: dos preguntas y tres salidas.
const NODO = {
  orden: { x: 330, y: 150, t: '¿Importa el orden?' },
  todos: { x: 620, y: 150, t: '¿Entran todos?' },
  P: { x: 900, y: 120, t: 'Permutación', f: R`n!`, c: CIAN },
  V: { x: 900, y: 280, t: 'Variación', f: R`\frac{n!}{(n-k)!}`, c: CIAN },
  C: { x: 330, y: 440, t: 'Combinación', f: R`\binom{n}{k} = \frac{n!}{k!\,(n-k)!}`, c: ORO },
};
const CAMINO = { P: ['orden', 'todos', 'P'], V: ['orden', 'todos', 'V'], C: ['orden', 'C'] };
const RAMA = { 'orden-todos': 'sí', 'todos-P': 'sí', 'todos-V': 'no', 'orden-C': 'no' };

/** Problemas que recorren el diagrama: los tres primeros son de la conferencia. */
export const PROBLEMAS = [
  { t: 'Comité con cargos: a, b, c para presidente, tesorero y secretario', r: 'P', por: 'cargos distintos (sí importa); se sientan los 3 de 3', n: 3, k: 3 },
  { t: 'Comité con cargos: 10 candidatos para 3 cargos', r: 'V', por: 'cargos distintos (sí importa); solo 3 de 10', n: 10, k: 3 },
  { t: 'Dos líneas verticales de las 5 de un tablero', r: 'C', por: 'intercambiarlas da el mismo rectángulo', n: 5, k: 2 },
  { t: 'Ordenar 6 libros distintos en un estante', r: 'P', por: 'una fila (sí importa) con todos', n: 6, k: 6 },
  { t: 'Podio de oro, plata y bronce entre 8 corredores', r: 'V', por: 'oro ≠ plata; solo suben 3', n: 8, k: 3 },
  { t: 'Elegir 4 sabores de helado entre 12 para una copa', r: 'C', por: 'la copa es la misma en cualquier orden', n: 12, k: 4 },
];
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const valor = (r, n, k) => (r === 'P' ? fact(n) : r === 'V' ? fact(n) / fact(n - k) : fact(n) / (fact(k) * fact(n - k)));

/** Posición de la ficha a lo largo de su camino, con t ∈ [0, 1]. */
function sobreCamino(r, t) {
  const c = CAMINO[r].map((k) => [NODO[k].x, NODO[k].y]), tramos = c.length - 1, s = Math.min(tramos - 1e-9, t * tramos), i = Math.floor(s), u = s - i;
  return [mix(c[i][0], c[i + 1][0], u), mix(c[i][1], c[i + 1][1], u)];
}

export default {
  id: '7-8-cual-uso',
  titulo: '¿Cuál uso?',
  origen: 'Los tres ejemplos de la Conferencia 7, pasados por las mismas dos preguntas.',
  pregunta: 'Permutación, variación y combinación cuentan cosas parecidas. ¿Cómo sabes, delante de un problema, cuál te toca?',
  puente: 'Ya distingues las tres. La última parada es distinta: en vez de contar formas, demuestra que algo es <em>imposible</em>.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Las tres cuentan <b>selecciones de objetos distintos sin repetir</b>. Lo que cambia es si el orden distingue unas de otras, y si se usan todos los objetos.' },
    { tipo: 'ejemplo', texto: 'Los tres ejemplos de la conferencia:', tabla: [['Problema', '¿Orden?', '¿Todos?', 'Cuenta'], ['a, b, c en 3 cargos', 'sí', 'sí', '$3! = 6$'], ['10 candidatos, 3 cargos', 'sí', 'no', '$\\frac{10!}{7!} = 720$'], ['2 de 5 líneas', 'no', '—', '$\\binom{5}{2} = 10$']], cierre: 'Con «no importa el orden» ya no hace falta la segunda pregunta: elegir a todos sin orden da 1 sola forma.' },
    { tipo: 'simbolos', intro: 'Las tres fórmulas, unidas.', piezas: [
      { tex: R`P_n = V^n_n`, dice: 'La permutación es la variación en la que se sientan todos.' },
      { tex: R`V^n_k = k!\,\binom{n}{k}`, dice: 'Una variación es una combinación, y después ordenar a los elegidos.' },
      { tex: R`\binom{n}{k} = \frac{V^n_k}{P_k}`, dice: 'La combinación es la variación sin los órdenes de los elegidos.' },
    ], todo: R`\underbrace{\frac{n!}{(n-k)!}}_{\text{variación}} = \underbrace{\binom{n}{k}}_{\text{combinación}} \cdot \underbrace{k!}_{\text{permutación de los } k}`, lee: '«Elegir con orden = elegir sin orden, y luego ordenar». Si entiendes esta igualdad, entiendes las tres.' },
    { tipo: 'nota', titulo: 'Las palabras que delatan', texto: 'Suelen indicar orden: <em>cargos, puestos, fila, podio, primero/segundo, contraseña, palabra, número de cifras</em>. Suelen indicar que no importa: <em>comité, grupo, equipo sin cargos, subconjunto, mano de cartas, apretón de manos, elegir k</em>. Son pistas, no reglas: la prueba del intercambio es la que decide.<span class="anadido">Esta guía no está en la conferencia.</span>' },
  ],
  tecnicas: [
    { titulo: 'La prueba del intercambio', texto: 'Toma una solución concreta e intercambia dos elementos. ¿Has obtenido otra solución distinta? Entonces el orden importa.' },
    { titulo: 'Ordenar = elegir y luego ordenar', texto: 'Si dudas entre variación y combinación, recuerda $V^n_k = \\binom{n}{k} \\cdot k!$: la diferencia entre las dos es exactamente el orden de los $k$ elegidos.' },
  ],
  retos: RETOS['7-8-cual-uso'],
};
