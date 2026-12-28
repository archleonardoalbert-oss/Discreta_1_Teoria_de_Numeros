import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { factorial, permutaciones } from '../../nucleo/cuentas.js';
import RETOS from './retos.js';
import pelicula from './8-7-repeticion.pelicula.js';

const R = String.raw;
const L = 'abcd';
const SUB = '₀₁₂₃₄₅';
/** Multiconjuntos de 6 objetos: el primero es el ejemplo de la conferencia con k = 3 (dos tipos, 3 de cada uno). */
export const MULTIS = [[3, 3], [4, 2], [2, 2, 2], [3, 2, 1], [5, 1], [2, 2, 1, 1]];
const FORMA = { 36: [6, 6], 48: [8, 6], 8: [4, 2], 12: [4, 3], 120: [12, 10], 4: [2, 2] };

const cache = new Map();
/** Las 720 filas de los 6 objetos con subíndice, agrupadas por la palabra que queda al borrar los subíndices. */
export function grupos(mult) {
  const clave = mult.join();
  if (cache.has(clave)) return cache.get(clave);
  const tipo = mult.flatMap((m, t) => Array(m).fill(t)), copia = mult.flatMap((m) => [...Array(m).keys()].map((c) => c + 1));
  const porPalabra = new Map();
  for (const p of permutaciones([0, 1, 2, 3, 4, 5])) {
    const w = p.map((i) => L[tipo[i]]).join('');
    if (!porPalabra.has(w)) porPalabra.set(w, []);
    porPalabra.get(w).push(p);
  }
  const out = { tipo, copia, palabras: [...porPalabra.keys()].sort(), filas: null };
  out.filas = out.palabras.map((w) => porPalabra.get(w));
  cache.set(clave, out);
  return out;
}
const etiqueta = (G, i) => `${L[G.tipo[i]]}${SUB[G.copia[i]]}`;
const tam = (mult) => mult.reduce((s, m) => s * factorial(m), 1);
/** La palabra de ejemplo: la del grupo que cae hacia la mitad. */
const ejemplo = (G) => G.palabras[Math.floor(G.palabras.length * 0.42)];

function rejilla(mult) {
  const s = tam(mult), [cw, ch] = FORMA[s], C = 720 / s, AW = 520, AH = 330;
  let mejor = null;
  for (let cols = 1; cols <= C; cols++) {
    const filas = Math.ceil(C / cols), d = Math.min(16, AW / (cols * cw + 0.9 * (cols - 1)), AH / (filas * ch + 0.9 * (filas - 1)));
    if (!mejor || d > mejor.d) mejor = { cols, filas, d };
  }
  return { C, cw, ch, ...mejor };
}
function posicion(Gr, g, j, hueco) {
  const { cols, filas, cw, ch, d } = Gr, gap = hueco * 0.9 * d;
  const W = cols * cw * d + (cols - 1) * gap, H = filas * ch * d + (filas - 1) * gap;
  const col = g % cols, fil = Math.floor(g / cols);
  return [800 - W / 2 + d / 2 + col * (cw * d + gap) + (j % cw) * d, 330 - H / 2 + d / 2 + fil * (ch * d + gap) + Math.floor(j / cw) * d];
}
const centro = (Gr, g, hueco) => { const [x, y] = posicion(Gr, g, 0, hueco); return [x + ((Gr.cw - 1) * Gr.d) / 2, y + ((Gr.ch - 1) * Gr.d) / 2]; };

export default {
  id: '8-7-repeticion',
  titulo: 'Letras repetidas',
  origen: 'Multiconjuntos y permutaciones con repetición de la Conferencia 8, con su ejemplo $k!^{(k-1)!} \\mid (k!)!$, y el teorema de las particiones en categorías con tamaños fijos.',
  pregunta: '¿Cuántas palabras distintas se forman reordenando <span class="v">a a a b b b</span>? Si las seis letras fueran distintas serían $6! = 720$. Pero intercambiar dos a no cambia nada…',
  puente: 'Ahora los objetos que se reparten son todos iguales: solo importa cuántos van a cada caja. La próxima parada lo resuelve con estrellas y barras.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Si hay letras repetidas, cuenta como si fueran distintas (con subíndices) y luego divide. Cada palabra aparece una vez por cada forma de permutar entre sí las letras iguales, y ese número es el mismo para todas las palabras.' },
    { tipo: 'ejemplo', texto: 'Con <b>a a a b b b</b>:', tabla: [['Con subíndices', '6! = 720'], ['Copias de cada palabra', '3! · 3! = 36'], ['Palabras distintas', '720 ÷ 36 = 20']], cierre: 'Comprobación: elegir las 3 posiciones de las a es $\\binom{6}{3} = 20$. Coincide.' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Definición (multiconjunto)', tex: 'Un <b>multiconjunto</b> es el par $\\langle A, m \\rangle$ donde $A$ es un conjunto y $m$ es una función $m : A \\to \\mathbb{N}$. Se dice que para cada $a$ de $A$ la <b>multiplicidad</b> de $a$ es el número $m(a)$. Si el conjunto $A$ es finito entonces el tamaño o longitud del multiconjunto $\\langle A, m \\rangle$ es la suma de todas las multiplicidades de los elementos de $A$, o sea, $\\sum_{a \\in A} m(a)$. Un submulticonjunto $\\langle B, n \\rangle$ del multiconjunto $\\langle A, m \\rangle$ cumple que $B \\subseteq A$ y $n : B \\to \\mathbb{N}$ tal que $n(x) \\le m(x)$ para todo $x \\in B$.', lee: 'En el ejemplo: $A = \\{a, b\\}$, $m(a) = 3$, $m(b) = 3$, tamaño 6.' },
    { tipo: 'simbolos', intro: 'La fórmula de las permutaciones con repetición.', piezas: [
      { tex: R`n!`, dice: 'Las filas si todas las letras fueran distintas.' },
      { tex: R`n_1!\,n_2!\cdots n_k!`, dice: 'Cuántas filas dan la misma palabra: se permutan las $n_1$ letras del tipo 1 entre sí, las $n_2$ del tipo 2… y se multiplica.' },
    ], todo: R`\frac{n!}{n_1!\,n_2!\cdots n_k!}`, lee: '«Las filas, divididas entre las copias de cada palabra».' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Teorema', tex: 'Sea un multiconjunto $N$ con $n$ objetos donde hay $n_1$ objetos de tipo 1, $n_2$ objetos de tipo 2 y así hasta $n_k$ objetos de tipo $k$, donde $n = \\sum_{i=1}^{k}$<span class="corregido" title="En el PDF: a_i. Son los n_i.">$n_i$</span>. Entonces el número de permutaciones distintas de $N$ es $$\\frac{n!}{n_1!\\,n_2! \\cdots n_k!}$$' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Permutaciones con repetición', plan: 'Es la fusión de la escena: contar las filas con subíndices de dos formas.', pasos: [
      { texto: 'Sea $P$ el número total de permutaciones de un conjunto de $n$ elementos; sabemos que $P = n!$. Luego sea $X$ el número total de permutaciones sin repeticiones.', porque: '$P$: las filas con subíndices. $X$: las palabras distintas, lo que se quiere contar.' },
      { texto: 'Por cada permutación que se haya contado en $X$, si en dicha permutación intercambiamos los $n_1$ objetos de tipo 1 seguimos obteniendo permutaciones iguales, pero que en $P$ se cuentan como diferentes; lo mismo con los $n_2$ objetos de tipo 2 y en general con los $n_i$ objetos de tipo $i$.', porque: 'Cada palabra tiene detrás un grupito de filas con subíndices: las que se obtienen permutando los subíndices de cada tipo.' },
      { texto: 'Esto por principio de la multiplicación sería $X\\,n_1!\\,n_2! \\cdots n_k!$.', porque: 'Los subíndices de las a se ordenan de $n_1!$ formas, los de las b de $n_2!$, independientemente.' },
      { texto: 'Y aquí como por cada permutación diferente estamos contando todas sus réplicas que se generan al permutar los objetos iguales entre sí, en general estamos contando todas las permutaciones del conjunto de $n$ elementos.', porque: 'Cada fila con subíndices está en el grupito de exactamente una palabra: la que sale al borrarlos.' },
      { texto: 'Luego $P = X\\,n_1!\\,n_2! \\cdots n_k!$, de donde $X = \\frac{n!}{n_1!\\,n_2! \\cdots n_k!}$.', porque: 'Despejando.' },
    ] },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Ejemplo', tex: 'Pruebe que $k!^{(k-1)!} \\mid (k!)!$.<br>Si se tiene un conjunto de $k!$ elementos donde hay $(k-1)!$ tipos diferentes y de cada tipo hay $k$ elementos, entonces la cantidad de permutaciones distintas de este conjunto es $$\\frac{(k!)!}{k!\\,k! \\cdots k!} = \\frac{(k!)!}{k!^{(k-1)!}}$$ luego como el número de permutaciones es un número entero entonces $k!^{(k-1)!} \\mid (k!)!$.', lee: 'Hay que comprobar que caben: $(k - 1)!$ tipos de $k$ elementos son $k \\cdot (k-1)! = k!$ elementos. Con $k = 3$: 2 tipos de 3, el a a a b b b de la escena.' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Teorema (particiones con tamaños fijos)', tex: 'El número de formas de particionar un conjunto de $n$ elementos distintos en $k$ categorías diferentes de forma que haya $n_1$ objetos en la categoría 1, $n_2$ objetos en la categoría 2 y así hasta llegar a $n_k$ objetos en la categoría $k$, donde $n = \\sum_{i=1}^{k} n_i$, es $\\frac{n!}{n_1!\\,n_2! \\cdots n_k!}$.' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Repartos con tamaños fijos', plan: 'Una biyección con las palabras: es el paso 6 de la escena.', pasos: [
      { texto: 'Podemos contar las palabras de tamaño $n$ donde haya $n_i$ letras del tipo $i$ y que la suma de los $n_i$ sea $n$.', porque: 'Son las permutaciones del multiconjunto con $n_i$ copias de la letra $i$: $\\frac{n!}{n_1! \\cdots n_k!}$.' },
      { texto: 'Y asociar cada palabra a una distribución de los $n$ objetos asignando el objeto $j$ a la letra que le corresponde y tratando dicha letra como una categoría.', porque: 'La letra en la posición $j$ dice la categoría del objeto $j$. La categoría $i$ recibe tantos objetos como letras $i$ hay: $n_i$. Y cada reparto da una única palabra, así que es una biyección.' },
    ] },
  ],
  tecnicas: [
    { titulo: 'Etiqueta, cuenta y quita las etiquetas', texto: 'Si hay objetos iguales, ponles subíndices para que sean distintos, cuenta, y divide entre las formas de permutar los subíndices. Es la misma fusión de la combinación.' },
    { titulo: 'Un número de algo es un entero', texto: 'Para probar que $a \\mid b$, busca algo que se cuente con $\\frac{b}{a}$. Si cuenta objetos, es entero.' },
  ],
  retos: RETOS['8-7-repeticion'],
};
