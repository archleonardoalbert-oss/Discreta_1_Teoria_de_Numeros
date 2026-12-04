import { CIAN, GRIS, ORO, VIOLETA, BLANCO } from '../../motor/colores.js';
import { linea, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { factorial } from '../../nucleo/cuentas.js';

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
  escena: {
    id: 'permutacion', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: 'candidatos $n$', min: 1, max: 4, valor: 3 }],
    estadoInicial: () => ({ marcada: null }),
    alClic(e, [x, y]) {
      const h = hojaBajoRaton(arbol(e.n), [x, y]);
      if (!h) return false;
      e.estado.marcada = h.camino.join('');
      return true;
    },
    pasos: [
      { dur: 2200, texto: 'Los tres candidatos, en <span class="v">violeta</span>, y los tres cargos, en <span class="c">cian</span>, en el orden en que se sortean.' },
      { dur: 2600, texto: 'Para <span class="c">presidente</span> puede salir cualquiera: <span class="o">3 ramas</span>.' },
      { dur: 2800, texto: 'De cada rama salen las personas que <em>aún no tienen cargo</em>. Para tesorero quedan 2, en cada una de las 3 ramas: <span class="o">3 · 2 = 6</span>.' },
      { dur: 3400, texto: 'Para secretario solo queda una persona. Al final, cada hoja es una forma de quedar el comité: <span class="o">3 · 2 · 1 = 6</span>.' },
      { dur: 3200, texto: 'Una permutación es <em>un camino de la raíz a una hoja</em>: aquí, <span class="v">b</span> presidente, <span class="v">c</span> tesorero, <span class="v">a</span> secretario. Hay tantas como hojas: <span class="o">3! = 6</span>.' },
    ],
    primitivas({ q, paso, e }) {
      const n = e.n, A = arbol(n), P = [], hover = hojaBajoRaton(A, e.raton);
      const marcada = e.estado.marcada?.length === n ? e.estado.marcada : null;
      const destacado = hover ? hover.camino.join('') : marcada ?? (paso === 4 ? A.hojas[Math.min(A.hojas.length - 1, 3)].camino.join('') : null);
      // cabeceras: puestos y opciones
      for (let i = 0; i < n; i++) {
        const x = 100 + ((i + 1) * 700) / n, a = ev(q(0), 0.2 + i * 0.15, 0.6 + i * 0.15);
        P.push(texto(x, 30, nombrePuesto(n, i).toUpperCase(), { tam: 12, color: CIAN, alfa: a, espaciado: 1.5, brillo: 6 }));
        P.push(texto(x, 52, `${n - i} ${n - i === 1 ? 'opción' : 'opciones'}`, { tam: 15, color: ORO, alfa: crecido(q, n, i + 1) }));
      }
      P.push(orbe(A.raiz.x, A.raiz.y, '', { r: 6, color: BLANCO, alfa: ev(q(0), 0, 0.3), brillo: 14 }));
      // ramas y nodos
      for (const x of A.nodos) {
        if (!x.padre) continue;
        const c = crecido(q, n, x.nivel), enCamino = destacado && destacado.startsWith(x.camino.join(''));
        P.push(linea([x.padre.x, x.padre.y], [x.x, x.y], { color: enCamino ? ORO : CIAN, ancho: enCamino ? 2.4 : 1.3, alfa: enCamino ? 1 : 0.6, hasta: c, brillo: enCamino ? 10 : 4 }));
        if (c > 0.85) P.push(orbe(x.x, x.y, x.l, { r: radio(n, x.nivel), alfa: ev(c, 0.85, 1), color: enCamino ? ORO : VIOLETA }));
      }
      // hojas: la palabra que forma cada camino
      const fh = n >= 3 ? ev(q(3), 0.65, 0.95) : q(n);
      A.hojas.forEach((h, i) => {
        const w = h.camino.join(''), es = destacado === w;
        P.push(texto(880, h.y, n === 0 ? '' : w, { tam: n === 4 ? 15 : 22, ancla: 'l', color: es ? ORO : [244, 211, 69], alfa: fh * (destacado && !es ? 0.45 : 1) * ev(fh, i / A.hojas.length * 0.5, i / A.hojas.length * 0.5 + 0.5), brillo: es ? 14 : 6, mono: true }));
      });
      // el camino que recorre la luz en el último paso
      if (paso === 4 && !hover && !marcada) {
        const h = A.hojas[Math.min(A.hojas.length - 1, 3)], pts = [];
        for (let x = h; x; x = x.padre) pts.unshift([x.x, x.y]);
        P.push(trazo(pts, { color: ORO, ancho: 4, alfa: 0.9, hasta: ev(q(4), 0, 0.7), brillo: 18 }));
      }
      // la cuenta que se va escribiendo
      const factores = Array.from({ length: n }, (_, i) => n - i);
      const visibles = paso === 0 ? 0 : paso === 1 ? 1 : paso === 2 ? Math.min(n, 2) : n;
      if (visibles > 0) {
        const prod = factores.slice(0, visibles).join(R` \cdot `);
        const total = visibles === n ? R` = ${n}! = ${factorial(n)}` : '';
        P.push(tex(490, 596, R`${prod}${total}`, { clave: 'cuenta', tam: 26, color: ORO, brillo: 10, alfa: paso <= 3 ? Math.max(0.001, q(paso)) : 1 }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia el número de candidatos con el deslizador, de 1 a 4. Mira cómo cada nivel tiene una rama menos que el anterior.</li><li>Pasa el ratón por las palabras de la derecha: se ilumina su camino.</li><li>Haz clic en una palabra para dejarla marcada.</li></ul>',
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
  retos: [
    { id: 'libros', tipo: 'calcular', enunciado: '¿De cuántas formas se pueden ordenar 5 libros distintos en un estante?', respuesta: 120, pistas: ['Es poner a todos en fila.', '$5! = 5 \\cdot 4 \\cdot 3 \\cdot 2 \\cdot 1$.'], explicacion: '$P_5 = 5! = 120$.' },
    { id: 'anagramas', tipo: 'calcular', enunciado: '¿Cuántas palabras distintas (con o sin sentido) se forman reordenando las letras de DISCRETA?', respuesta: 40320, pistas: ['Mira si alguna letra se repite: D, I, S, C, R, E, T, A.', 'Son 8 letras distintas: $8!$.'], explicacion: 'Las 8 letras son distintas, así que son $8! = 40\\,320$. Cuando haya letras repetidas, la cuenta cambia: lo verás en la Conferencia 8.' },
    { id: 'marcar', tipo: 'manipular', enunciado: 'En la escena, pon 4 candidatos y haz clic en la hoja que corresponde a <span class="v">d</span> en el puesto 1, <span class="v">a</span> en el 2, <span class="v">c</span> en el 3 y <span class="v">b</span> en el 4.', cumple: (e) => e.n === 4 && e.estado.marcada === 'dacb', pendiente: (e) => (e.n !== 4 ? 'Primero pon 4 candidatos con el deslizador.' : 'Busca la palabra «dacb» en la columna de la derecha.'), pistas: ['Las hojas están en orden alfabético: primero todas las que empiezan por a.', 'Las que empiezan por d son las 6 últimas.'], explicacion: 'Cada hoja es un camino, y cada camino una permutación.' },
    { id: 'por-que', tipo: 'elegir', enunciado: 'Con 4 candidatos y 4 puestos hay 24 formas, no $4 \\cdot 4 \\cdot 4 \\cdot 4 = 256$. ¿Por qué?', opciones: ['Porque el orden no importa', 'Porque una persona no puede ocupar dos puestos: cada puesto tiene una opción menos', 'Porque hay que dividir entre 4', 'Porque el primer puesto tiene 3 opciones'], correcta: 1, explicacion: '$4^4$ contaría filas donde alguien se repite, como «aaab». Sin repetir, quedan $4 \\cdot 3 \\cdot 2 \\cdot 1$.' },
    { id: 'recurrencia', tipo: 'demostrar', enunciado: 'Demuestra que $P_n = n \\cdot P_{n-1}$ para $n \\ge 1$, sin usar la fórmula $n!$: solo pensando en la fila.', pistas: ['Fíjate en quién va primero.', 'Una vez elegido el primero, ¿qué queda por hacer con los otros $n - 1$?'], solucion: [
      { texto: 'Separa las permutaciones según el objeto que va en el primer sitio: hay $n$ grupos, uno por objeto.', porque: 'Toda fila tiene exactamente un primero: los grupos no se solapan y lo cubren todo (principio de la suma).' },
      { texto: 'Dentro de un grupo, el primero está fijo y los otros $n - 1$ objetos se ponen en fila en los sitios restantes, de $P_{n-1}$ formas.', porque: 'Es exactamente una permutación de $n - 1$ objetos distintos.' },
      { texto: 'Sumando los $n$ grupos iguales: $P_n = n \\cdot P_{n-1}$.', porque: 'Principio de la suma con $n$ sumandos iguales. Con $P_1 = 1$, sale $P_n = n!$ por inducción.' },
    ] },
  ],
};
