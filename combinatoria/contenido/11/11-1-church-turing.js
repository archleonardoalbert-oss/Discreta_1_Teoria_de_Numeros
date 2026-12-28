import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { codigo, ovalo } from './dibujos.js';
import RETOS from './retos.js';
import pelicula from './11-1-church-turing.pelicula.js';

const R = String.raw;
const MODELOS = [
  { n: 'Cálculo lambda', q: 'Church', c: VIOLETA, ej: R`\lambda x.\,x+1` },
  { n: 'Funciones recursivas', q: 'Gödel y Kleene', c: CIAN, ej: R`f(n+1) = g(f(n))` },
  { n: 'Reescritura de cadenas', q: 'Post', c: ROSA, ej: R`ab \to ba` },
  { n: 'Máquinas', q: 'Turing, 1936', c: ORO, ej: R`\delta(q, s)` },
];
const MODERNOS = ['RAM', 'C', 'Python', 'C#', 'JavaScript'];
/** Las tuplas (x, y, z) en orden de «tamaño»: así se recorren todas, y una raíz, si existe, aparece algún día. */
const memoT = new Map();
function tuplas(n) {
  if (memoT.has(n)) return memoT.get(n);
  const out = [];
  memoT.set(n, out);
  for (let s = 0; out.length < n; s++) for (let x = -s; x <= s; x++) for (let y = -s; y <= s; y++) for (const z of [s - Math.abs(x) - Math.abs(y), -(s - Math.abs(x) - Math.abs(y))]) {
    if (Math.abs(x) + Math.abs(y) + Math.abs(z) === s && !out.some((t) => t[0] === x && t[1] === y && t[2] === z)) out.push([x, y, z]);
    if (out.length >= n) return out;
  }
  return out;
}
const pol = ([x, y, z]) => 3 * x * x - 2 * x * y - y * y * z;

export default {
  id: '11-1-church-turing',
  titulo: 'La tesis de Church-Turing',
  origen: 'La sección 1 de la Conferencia 10: la equivalencia de los modelos de cómputo, la tesis de Church-Turing, los tres niveles de descripción y el décimo problema de Hilbert.',
  pregunta: '¿De verdad una máquina tan pobre, que solo cambia un símbolo y se mueve una casilla, puede hacer todo lo que hace una computadora? ¿Y cómo se podría demostrar algo así?',
  puente: 'Si las máquinas de Turing son «los algoritmos», tiene sentido preguntar si un algoritmo puede leer a otro. La próxima parada escribe una máquina como una cadena de ceros y unos.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Nadie puede demostrar que las máquinas de Turing capturan «todos los algoritmos», porque «algoritmo» no tiene definición matemática. Pero todo modelo de cálculo razonable que se ha inventado ha resultado equivalente, así que se acepta como definición: algoritmo = máquina de Turing.' },
    { tipo: 'ejemplo', texto: 'Dos consecuencias prácticas:', tabla: [['Describir a alto nivel', 'si un procedimiento es claramente un algoritmo, existe una MT que lo hace'], ['Resultados negativos universales', 'si ninguna MT lo resuelve, ningún programa en ningún lenguaje lo resuelve']], cierre: 'La segunda es la que hará importante el problema de la parada.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Tesis de Church-Turing', tex: 'Todo lo que puede calcularse mediante un algoritmo (un procedimiento mecánico, finito y preciso) puede calcularse con una máquina de Turing.', lee: 'Dicho en una línea: noción intuitiva de algoritmo = máquina de Turing.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: '¿Por qué «tesis» y no «teorema»?', tex: 'Un teorema relaciona objetos matemáticos, y aquí uno de los dos lados (el «algoritmo» en sentido intuitivo) no tiene definición matemática: precisamente es lo que queremos definir. Lo que sí tenemos es evidencia abrumadora: (i) todos los modelos razonables propuestos en noventa años han resultado equivalentes; (ii) nadie ha exhibido jamás un procedimiento que merezca llamarse algoritmo y que una MT no pueda simular. Ojo: la tesis habla de qué se puede calcular, no de cuán rápido.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Tres niveles de descripción', tex: 'Distinguiremos tres niveles de descripción: <b>formal</b> (la tabla o el grafo de transiciones), <b>de implementación</b> (en español: cómo se mueve el cabezal y qué marca en la cinta) y <b>de alto nivel</b> (en español o pseudocódigo: el algoritmo, sin mencionar la cinta). En estas descripciones <em>aceptar</em> significa «detenerse en un estado final» y <em>rechazar</em>, «detenerse en un estado no final». Escribiremos $\\langle O \\rangle$ para la codificación como cadena de un objeto $O$ y $\\langle O_1, \\ldots, O_k \\rangle$ para la codificación conjunta de varios objetos.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Un ejemplo histórico', tex: 'En 1900 David Hilbert pidió «un proceso» para determinar si un polinomio con coeficientes enteros tiene alguna raíz entera; por ejemplo, $3x^2 - 2xy - y^2z = 7$ la tiene: $x = 1$, $y = 2$, $z = -2$. Buscar una raíz probando todas las tuplas de enteros es fácil, y si existe la encontraremos; pero ¿cuándo dejamos de buscar si no existe? En 1970 Yuri Matiyasévich demostró que el proceso que pedía Hilbert no existe. Para demostrar que algo no existe hace falta una definición precisa de ese algo: eso es exactamente lo que aporta la tesis de Church-Turing.' },
    { tipo: 'nota', titulo: 'Ya lo viste en pequeño', texto: 'En el Libro X, añadir cintas o no determinismo no permitía reconocer ni un lenguaje nuevo. Es la misma tesis a escala de juguete: cambiar el modelo no cambia lo que se puede calcular.' },
  ],
  tecnicas: [
    { titulo: 'Describir a alto nivel con permiso', texto: 'En las demostraciones de esta conferencia las máquinas se dan en español: «simular M con w; si se detiene, aceptar». La tesis garantiza que existen; no hace falta su tabla.' },
    { titulo: 'Buscar no es decidir', texto: 'Probar candidatos uno a uno da un procedimiento que dice «sí» cuando encuentra algo, pero puede no decir nunca «no». Es el patrón de todo lo «reconocible pero no decidible».' },
  ],
  retos: RETOS['11-1-church-turing'],
};
