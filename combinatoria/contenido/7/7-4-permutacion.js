import { CIAN, GRIS, ORO, VIOLETA, BLANCO } from '../../motor/colores.js';
import { linea, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { factorial } from '../../nucleo/cuentas.js';
import RETOS from './retos.js';
import pelicula from './7-4-permutacion.pelicula.js';

const R = String.raw;
const CARGOS = ['Presidente', 'Tesorero', 'Secretario'];
const LETRAS = 'abcd';

/** El árbol de decisiones: cada nivel es un puesto, cada rama una persona que aún no está sentada. */
export function arbol(n) {
  const L = LETRAS.slice(0, n).split(''), hojas = [], nodos = [];
  const raiz = { l: '', nivel: 0, hijos: [], camino: [] };
  nodos.push(raiz);
  (function rec(nodo, resto) {
    if (!resto.length) { hojas.push(nodo); return; }
    for (const x of resto) {
      const hijo = { l: x, nivel: nodo.nivel + 1, hijos: [], camino: [...nodo.camino, x], padre: nodo };
      nodo.hijos.push(hijo); nodos.push(hijo);
      rec(hijo, resto.filter((y) => y !== x));
    }
  })(raiz, L);
  const y0 = 96, y1 = 552;
  hojas.forEach((h, i) => { h.y = hojas.length === 1 ? (y0 + y1) / 2 : y0 + ((y1 - y0) * i) / (hojas.length - 1); });
  (function sube(nodo) { if (nodo.hijos.length) { nodo.hijos.forEach(sube); nodo.y = nodo.hijos.reduce((s, x) => s + x.y, 0) / nodo.hijos.length; } })(raiz);
  for (const x of nodos) x.x = 100 + (x.nivel * 700) / Math.max(1, n);
  return { raiz, hojas, nodos, L };
}
const radio = (n, nivel) => (n <= 3 ? 15 : [6, 13, 11, 9, 8][nivel]);
const nombrePuesto = (n, i) => (n === 3 ? CARGOS[i] : `Puesto ${i + 1}`);

/** Cuánto ha crecido el nivel `nv`: el 1 en el paso 1, el 2 en el paso 2 y el resto en el paso 3. */
function crecido(q, n, nv) {
  if (nv === 1) return q(1);
  if (nv === 2) return q(2);
  const tramos = Math.max(1, n - 2), i = nv - 3;
  return ev(q(3), (i / tramos) * 0.6, ((i + 1) / tramos) * 0.6);
}

function hojaBajoRaton(A, raton) {
  if (!raton || raton[0] < 760) return null;
  let mejor = null, d = 14;
  for (const h of A.hojas) { const dd = Math.abs(h.y - raton[1]); if (dd < d) { d = dd; mejor = h; } }
  return mejor;
}

export default {
  id: '7-4-permutacion',
  titulo: 'Permutación',
  origen: 'Ejemplo de la Conferencia 7: el comité de presidente, tesorero y secretario con tres candidatos.',
  pregunta: 'Tres candidatos, <span class="v">a, b y c</span>, y tres cargos. Si se reparten los cargos por sorteo, uno detrás de otro, ¿de cuántas formas puede quedar el comité?',
  puente: 'Has puesto a <em>todos</em> en fila. La siguiente pregunta es natural: ¿y si hay más candidatos que sillas?',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Permutar es <b>poner en fila a todos</b>. Dos filas son distintas si alguien está en otro sitio. Como cada sitio se decide después del anterior, las opciones van bajando: n, luego n − 1, luego n − 2…' },
    { tipo: 'ejemplo', texto: 'El comité de la conferencia, con a, b y c, sorteando presidente, tesorero y secretario:', tabla: [['Presidente', 'a', 'a', 'b', 'b', 'c', 'c'], ['Tesorero', 'b', 'c', 'a', 'c', 'a', 'b'], ['Secretario', 'c', 'b', 'c', 'a', 'b', 'a']], cierre: 'Seis columnas, seis comités: abc, acb, bac, bca, cab, cba. Es justo 3 · 2 · 1.' },
    { tipo: 'simbolos', intro: 'Dos símbolos nuevos.', piezas: [
      { tex: R`n!`, dice: '«n factorial»: el producto $n \\cdot (n-1) \\cdots 2 \\cdot 1$. Por ejemplo, $4! = 24$.' },
      { tex: R`P_n`, dice: 'El número de permutaciones de $n$ objetos. También se escribe $P(n)$.' },
    ], todo: R`P_n = n \cdot (n-1) \cdot (n-2) \cdots 2 \cdot 1 = n!`, lee: '«Las formas de poner $n$ objetos distintos en fila son $n$ factorial».' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Definición', tex: 'Una permutación de $n$ objetos es una ordenación de estos en fila. Se denota por $P(n)$ o por $P_n$.' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Teorema', tex: 'Si se tienen $n$ objetos diferentes entonces $P_n = n!$' },
    { tipo: 'demo', fuente: 'Conferencia 7', titulo: '$P_n = n!$', plan: 'Se cuentan las decisiones una detrás de otra, y se multiplica: es el principio del producto.', pasos: [
      { texto: 'Una permutación de $n$ objetos se puede ver como las diferentes maneras de poner en fila $n$ objetos.', porque: 'Es la definición, dicha como una tarea: llenar $n$ sitios en orden.' },
      { texto: 'El primer objeto a seleccionar se puede escoger de $n$ posibles objetos.', porque: 'Al principio no hay nadie colocado.' },
      { texto: 'El segundo objeto se escoge de los $n - 1$ restantes, el tercero de los $n - 2$, y así sucesivamente hasta que quede el último objeto.', porque: 'Los objetos son diferentes y cada uno ocupa un solo sitio: el que ya está colocado no se puede repetir.' },
      { texto: 'Entonces, por el Principio del Producto, las distintas maneras de escoger estos $n$ objetos serían $n \\cdot (n-1) \\cdot (n-2) \\cdots 2 \\cdot 1$, que es $n!$.', porque: 'El número de opciones en cada paso no depende de <em>quién</em> se eligió antes, solo de <em>cuántos</em>: por eso se puede multiplicar. En el árbol, cada nodo de un mismo nivel tiene el mismo número de hijos.' },
    ] },
    { tipo: 'nota', titulo: '¿Y con cero objetos?', texto: 'Hay exactamente una forma de poner en fila cero objetos: la fila vacía. Por eso se define $0! = 1$, y así la fórmula $V^n_k = \\frac{n!}{(n-k)!}$ que viene después funciona también con $k = n$.<span class="anadido">Esta nota no está en la conferencia: se añade porque la fórmula de las variaciones la necesita.</span>' },
  ],
  tecnicas: [
    { titulo: 'Árbol de decisiones', texto: 'Dibuja las decisiones en orden. Si todos los nodos de un nivel tienen el mismo número de hijos, el total es el producto de esos números.' },
    { titulo: 'Lo que ya se usó, no vuelve', texto: 'En cuanto los objetos son distintos y no se repiten, cada decisión tiene una opción menos que la anterior.' },
  ],
  retos: RETOS['7-4-permutacion'],
};
