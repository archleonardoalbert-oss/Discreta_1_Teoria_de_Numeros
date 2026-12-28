import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO, mezcla } from '../../motor/colores.js';
import { circulo, linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import RETOS from './retos.js';
import pelicula from './8-10-particiones.pelicula.js';

const R = String.raw;

/** Todas las particiones de {1, …, n}, como listas de bloques (cadenas de crecimiento restringido). */
export function particiones(n) {
  const out = [], a = [];
  (function rec(i, max) {
    if (i === n) { const b = []; a.forEach((g, j) => { (b[g] ??= []).push(j + 1); }); out.push(b); return; }
    for (let g = 0; g <= max + 1; g++) { a[i] = g; rec(i + 1, Math.max(max, g)); }
  })(0, -1);
  return out;
}
export function stirling(n, k) { if (n === 0 && k === 0) return 1; if (n === 0 || k === 0) return 0; return stirling(n - 1, k - 1) + k * stirling(n - 1, k); }
export const bell = (n) => { let s = 0; for (let k = 0; k <= n; k++) s += stirling(n, k); return s; };
const escribir = (p) => p.map((b) => `{${b.join(',')}}`).join(' ');
/** La partición de ejemplo: {1,3} {2} {4}, ampliada con lo que sobre. */
export function ejemplo(n) {
  if (n === 1) return [[1]];
  if (n === 2) return [[1], [2]];
  const b = [[1, 3], [2], ...Array.from({ length: n - 3 }, (_, i) => [i + 4])];
  if (n === 5) return [[1, 3], [2, 5], [4]];
  return b;
}

export default {
  id: '8-10-particiones',
  titulo: 'Stirling y Bell',
  origen: 'Las dos últimas definiciones de la Conferencia 8: particiones de un conjunto, números de Stirling de segundo tipo y números de Bell.',
  pregunta: 'Hay 4 amigos y quieren repartirse en grupos para trabajar, sin que los grupos tengan nombre ni orden. ¿De cuántas formas? ¿Y si tienen que ser exactamente 2 grupos?',
  puente: 'Has terminado el Libro VIII. La Clase práctica 8 mezcla todo: estrellas y barras, palabras con repetición y demostraciones por doble conteo.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Partir un conjunto es meter sus elementos en cajas <em>idénticas</em>, sin dejar ninguna vacía. Lo que distingue una partición de otra es quién va con quién, no qué caja es cuál.' },
    { tipo: 'ejemplo', texto: 'Las particiones de $\\{1, 2, 3\\}$:', tabla: [['1 grupo', '{1,2,3}'], ['2 grupos', '{1,2}{3}  {1,3}{2}  {1}{2,3}'], ['3 grupos', '{1}{2}{3}']], cierre: '$S(3,1) = 1$, $S(3,2) = 3$, $S(3,3) = 1$ y $B(3) = 5$.' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Definición', tex: 'Una <b>partición</b> de $\\mathbb{N}_n$ es una colección de conjuntos no vacíos tales que cada elemento de $\\mathbb{N}_n$ pertenezca a exactamente un conjunto de la colección. El número de particiones de $\\mathbb{N}_n$ en $k$ conjuntos no vacíos se denota por $S(n, k)$ y es llamado <b>número de Stirling de segundo tipo</b>.' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Definición', tex: 'El número de todas las particiones de $\\mathbb{N}_n$ es denotado como $B(n)$ y conocido como $n$-ésimo <b>número de Bell</b>.', lee: 'Por tanto $B(n) = \\sum_{k=1}^{n} S(n, k)$.' },
    { tipo: 'simbolos', intro: 'Qué cuenta cada uno, comparado con lo que ya conoces.', piezas: [
      { tex: R`k^n`, dice: '$n$ objetos distintos en $k$ cajas <em>distintas</em>, se permiten vacías (parada 1).' },
      { tex: R`k!\,S(n,k)`, dice: '$n$ objetos distintos en $k$ cajas distintas, <em>sin</em> vacías: se hace la partición y luego se da nombre a los $k$ grupos.' },
      { tex: R`S(n,k)`, dice: '$n$ objetos distintos en $k$ cajas <em>idénticas</em>, sin vacías.' },
    ], todo: R`B(n) = \sum_{k=1}^{n} S(n,k)`, lee: '«Todas las particiones, sumando por número de grupos».' },
    { tipo: 'demo', titulo: 'Una fórmula para calcularlos', plan: 'La conferencia solo define estos números. Esta recurrencia se demuestra con la misma idea de Pascal: fijarse en un elemento.<span class="anadido">La recurrencia y su demostración no están en la conferencia. La Clase práctica 9 pide otra fórmula para $S(n, m)$, con inclusión-exclusión.</span>', pasos: [
      { texto: 'Clasifiquemos las particiones de $\\mathbb{N}_n$ en $k$ grupos según dónde está el elemento $n$.', porque: 'Igual que en Pascal: con él o sin él.' },
      { texto: 'Si $n$ está solo, $\\{n\\}$ es un grupo y el resto es una partición de $\\mathbb{N}_{n-1}$ en $k - 1$ grupos: $S(n-1, k-1)$ casos.', porque: 'Quitar el grupo $\\{n\\}$ es una biyección.' },
      { texto: 'Si $n$ no está solo, al quitarlo queda una partición de $\\mathbb{N}_{n-1}$ en $k$ grupos, y $n$ estaba en uno de esos $k$: $k\\,S(n-1, k)$ casos.', porque: 'Cada partición de $n - 1$ en $k$ grupos se extiende de $k$ formas distintas, una por grupo.' },
      { texto: '$S(n, k) = S(n-1, k-1) + k\\,S(n-1, k)$.', porque: 'Principio de la suma.' },
    ] },
  ],
  tecnicas: [
    { titulo: 'Cajas idénticas: divide entre los nombres', texto: 'Si sabes contar con cajas distintas y sin vacías, divide entre $k!$ para pasar a cajas idénticas: cada partición se puede nombrar de $k!$ formas.' },
    { titulo: 'Las cuatro preguntas del reparto', texto: '¿Objetos distintos o iguales? ¿Cajas distintas o idénticas? ¿Se permiten vacías? Con esas tres respuestas sabes qué fórmula usar: $k^n$, $\\binom{n+k-1}{k-1}$, $\\binom{n-1}{k-1}$, $S(n,k)$…' },
  ],
  retos: RETOS['8-10-particiones'],
};
