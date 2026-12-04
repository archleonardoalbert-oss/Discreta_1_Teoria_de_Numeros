import { CIAN, GRIS, ORO, VIOLETA, ROSA, BLANCO } from '../../motor/colores.js';
import { linea, luz, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';

const R = String.raw;
const LET = 'abcde';

/** El árbol de «¿está o no está?»: cada nivel es un elemento, rama de arriba = sí, de abajo = no. */
export function arbolBits(n) {
  const hojas = [], nodos = [];
  const raiz = { nivel: 0, bits: '', hijos: [] };
  nodos.push(raiz);
  (function rec(nd) {
    if (nd.nivel === n) { hojas.push(nd); return; }
    for (const b of ['1', '0']) { const h = { nivel: nd.nivel + 1, bits: nd.bits + b, hijos: [], padre: nd }; nd.hijos.push(h); nodos.push(h); rec(h); }
  })(raiz);
  const y0 = 92, y1 = 560;
  hojas.forEach((h, i) => { h.y = hojas.length === 1 ? 326 : y0 + ((y1 - y0) * i) / (hojas.length - 1); });
  (function sube(nd) { if (nd.hijos.length) { nd.hijos.forEach(sube); nd.y = (nd.hijos[0].y + nd.hijos[1].y) / 2; } })(raiz);
  for (const x of nodos) x.x = 90 + (x.nivel * 600) / Math.max(1, n);
  return { hojas, nodos };
}
const subconjunto = (bits) => `{${[...bits].map((b, i) => (b === '1' ? LET[i] : '')).filter(Boolean).join(', ')}}`.replace('{}', '∅');

function hojaBajo(A, raton) {
  if (!raton || raton[0] < 700) return null;
  let m = null, d = 12;
  for (const h of A.hojas) { const dd = Math.abs(h.y - raton[1]); if (dd < d) { d = dd; m = h; } }
  return m;
}

export default {
  id: '7-3-producto',
  titulo: 'Principio del producto',
  origen: 'Ejemplo de la Conferencia 7: ¿cuántos elementos tiene el conjunto potencia?',
  pregunta: 'Un conjunto $A$ tiene 4 elementos. ¿Cuántos subconjuntos tiene, contando el vacío y el propio $A$?',
  puente: 'Con suma y producto ya puedes contar casi todo. Ahora, el caso más famoso del producto: poner a todos en fila.',
  escena: {
    id: 'producto', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: 'elementos de $A$', min: 1, max: 5, valor: 4 }],
    estadoInicial: () => ({ marcada: null }),
    alClic(e, pos) { const h = hojaBajo(arbolBits(e.n), pos); if (!h) return false; e.estado.marcada = h.bits; return true; },
    pasos: [
      { dur: 3000, texto: 'Primero, la idea: los pares $(x, y)$ con $x$ en $A = \\{a, b, c\\}$ e $y$ en $B = \\{1, 2, 3, 4\\}$ forman un rectángulo: <span class="o">3 · 4 = 12</span>. Eso es $|A \\times B| = |A| \\cdot |B|$.' },
      { dur: 2800, texto: 'Ahora los subconjuntos de $A = \\{a, b, c, d\\}$. Un subconjunto queda decidido respondiendo, elemento por elemento, <em>¿está o no está?</em>' },
      { dur: 3400, texto: 'Cada pregunta tiene 2 respuestas: <span class="o">sí</span> (rama de arriba) o <span class="r">no</span> (rama de abajo). El árbol se duplica en cada nivel: 2, 4, 8, 16.' },
      { dur: 3000, texto: 'Cada hoja es un subconjunto. Escribiendo 1 por «sí» y 0 por «no», es una cadena binaria de 4 cifras: <span class="o">1010</span> es $\\{a, c\\}$.' },
      { dur: 3000, texto: 'Por el principio del producto: <span class="o">2 · 2 · 2 · 2 = 2⁴ = 16</span>. Subconjuntos y cadenas binarias de longitud $|A|$ están en biyección: $|2^A| = 2^{|A|}$.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      // paso 0: el rectángulo A × B
      const f0 = paso === 0 ? 1 : 1 - ev(q(1), 0, 0.35);
      if (f0 > 0) {
        const xs = [380, 480, 580, 680], ys = [220, 320, 420];
        ['a', 'b', 'c'].forEach((l, i) => P.push(orbe(260, ys[i], l, { alfa: f0 * ev(q(0), 0, 0.3) })));
        xs.forEach((x, j) => P.push(orbe(x, 110, String(j + 1), { color: CIAN, alfa: f0 * ev(q(0), 0.05, 0.35) })));
        ys.forEach((y, i) => xs.forEach((x, j) => {
          const k = i * 4 + j, a = f0 * ev(q(0), 0.35 + k * 0.04, 0.45 + k * 0.04);
          P.push(luz(x, y, { r: 6, color: ORO, alfa: a, brillo: 12 }));
          P.push(texto(x, y + 22, `(${'abc'[i]},${j + 1})`, { tam: 12, color: GRIS, alfa: a, mono: true }));
        }));
        P.push(tex(860, 320, R`|A \times B| = 3 \cdot 4 = 12`, { clave: 'axb', tam: 24, color: ORO, brillo: 10, alfa: Math.max(0.001, f0 * ev(q(0), 0.85, 1)) }));
      }
      if (paso === 0) return P;
      // pasos 1–4: el árbol de bits
      const n = paso >= 4 ? e.n : 4, A = arbolBits(n), hov = hojaBajo(A, e.raton);
      const marcada = paso >= 4 && e.estado.marcada?.length === n ? e.estado.marcada : null;
      const destacado = hov?.bits ?? marcada ?? (paso >= 3 ? '1010'.slice(0, n).padEnd(n, '0') : null);
      const crece = (nv) => (paso >= 3 ? 1 : paso === 2 ? ev(q(2), ((nv - 1) / n) * 0.9, (nv / n) * 0.9) : 0);
      const ap = ev(q(1), 0.3, 0.8);
      for (let i = 0; i < n; i++) {
        const x = 90 + ((i + 1) * 600) / n;
        P.push(texto(x, 34, `¿${LET[i]}?`, { tam: 18, color: VIOLETA, alfa: ap, brillo: 6 }));
        P.push(texto(x, 58, '2 opciones', { tam: 13, color: ORO, alfa: crece(i + 1) }));
      }
      P.push(luz(90, A.nodos[0].y, { r: 5, color: BLANCO, alfa: ap, brillo: 12 }));
      for (const nd of A.nodos) {
        if (!nd.padre) continue;
        const si = nd.bits.endsWith('1'), en = destacado && destacado.startsWith(nd.bits);
        P.push(linea([nd.padre.x, nd.padre.y], [nd.x, nd.y], { color: en ? ORO : si ? [190, 170, 110] : ROSA, ancho: en ? 2.6 : 1.2, alfa: en ? 1 : 0.5, hasta: crece(nd.nivel), brillo: en ? 10 : 0 }));
        if (crece(nd.nivel) > 0.9 && n <= 4) P.push(luz(nd.x, nd.y, { r: 3, color: en ? ORO : si ? ORO : ROSA, alfa: 0.8, brillo: 4 }));
      }
      const fh = paso >= 3 ? (paso === 3 ? ev(q(3), 0, 0.6) : 1) : 0;
      A.hojas.forEach((h, i) => {
        const es = h.bits === destacado, a = fh * ev(fh, (i / A.hojas.length) * 0.4, (i / A.hojas.length) * 0.4 + 0.6) * (destacado && !es ? 0.5 : 1);
        const tam = n === 5 ? 12 : 16;
        P.push(texto(720, h.y, h.bits, { tam, mono: true, ancla: 'l', color: es ? ORO : BLANCO, alfa: a, brillo: es ? 10 : 0 }));
        P.push(texto(830, h.y, subconjunto(h.bits), { tam, ancla: 'l', color: es ? ORO : VIOLETA, alfa: a, brillo: es ? 10 : 0 }));
      });
      const ff = paso >= 4 ? ev(q(4), 0.2, 0.7) : 0;
      P.push(tex(390, 598, R`${Array(n).fill('2').join(R` \cdot `)} = 2^{${n}} = ${2 ** n}`, { clave: 'pot', tam: 24, color: ORO, brillo: 10, alfa: Math.max(0.001, ff) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia el número de elementos: cada uno más duplica las hojas.</li><li>Pasa el ratón por las cadenas de la derecha para ver su camino y su subconjunto; con un clic, se queda marcada.</li><li>Busca la cadena del vacío y la del conjunto entero.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Cuando una elección se hace <b>en etapas</b>, y cada etapa tiene el mismo número de opciones pase lo que pase antes, el total es el <b>producto</b> de las opciones de cada etapa.' },
    { tipo: 'ejemplo', texto: 'Los subconjuntos de $\\{a, b, c, d\\}$:', tabla: [['Elemento', 'a', 'b', 'c', 'd'], ['¿Está?', 'sí / no', 'sí / no', 'sí / no', 'sí / no'], ['Opciones', '2', '2', '2', '2']], cierre: '$2 \\cdot 2 \\cdot 2 \\cdot 2 = 16$, desde $\\emptyset$ (0000) hasta $\\{a, b, c, d\\}$ (1111).' },
    { tipo: 'simbolos', piezas: [
      { tex: R`A \times B`, dice: 'El producto cartesiano: todos los pares $(x, y)$ con $x \\in A$, $y \\in B$.' },
      { tex: R`\prod_{i=1}^n |A_i|`, dice: 'El producto $|A_1| \\cdot |A_2| \\cdots |A_n|$.' },
      { tex: R`2^A`, dice: 'El conjunto potencia: el conjunto de todos los subconjuntos de $A$.' },
    ], todo: R`|2^A| = 2^{|A|}`, lee: '«Un conjunto de $n$ elementos tiene $2^n$ subconjuntos».' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Principio del Producto', tex: 'Si $A$ y $B$ son conjuntos finitos entonces la cardinalidad del conjunto producto es $|A \\times B| = |A| \\cdot |B|$.' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Teorema', tex: 'Si $A_1, A_2, \\ldots, A_n$ son conjuntos finitos entonces la cardinalidad del conjunto producto de todos ellos es $\\left|\\prod_{i=1}^n A_i\\right| = |A_1 \\times A_2 \\times \\cdots \\times A_n| = \\prod_{i=1}^n |A_i|$.' },
    { tipo: 'demo', fuente: 'Conferencia 7', titulo: '$|2^A| = 2^{|A|}$', plan: 'Cada subconjunto es una respuesta a $|A|$ preguntas de sí o no.', pasos: [
      { texto: '<span class="corregido" title="En el PDF: «Cómo hay»">Como</span> hay $|A|$ elementos, cada uno de estos puede aparecer o no en cada subconjunto de $A$, que son los elementos de $2^A$.', porque: 'Un subconjunto queda determinado por qué elementos contiene.' },
      { texto: 'Luego la cantidad de subconjuntos sería $2 \\cdot 2 \\cdots 2$, donde se <span class="corregido" title="En el PDF: «múltiplican»">multiplican</span> $|A|$ veces; por tanto $|2^A| = 2^{|A|}$.', porque: 'Principio del producto: son $|A|$ decisiones de 2 opciones cada una, y las opciones de una no dependen de las otras.' },
      { texto: 'También nótese la biyección con las cadenas binarias de longitud $|A|$, donde cada bit indica si el elemento correspondiente está o no en el subconjunto.', porque: 'Y las cadenas binarias de longitud $n$ son $\\{0, 1\\}^n$, un producto cartesiano de $n$ copias de $\\{0, 1\\}$.' },
    ] },
  ],
  tecnicas: [
    { titulo: 'Codifica como una cadena', texto: 'Si cada objeto se describe con una cadena de longitud fija, con un número fijo de opciones por posición, contar objetos es multiplicar.' },
    { titulo: '¿Suma o producto?', texto: '«Uno <em>u</em> otro caso» → suma. «Una decisión <em>y luego</em> otra» → producto.' },
  ],
  retos: [
    { id: 'menu', tipo: 'calcular', enunciado: 'Un menú tiene 4 entrantes, 5 platos fuertes y 3 postres. ¿Cuántas comidas distintas de entrante, plato y postre hay?', respuesta: 60, pistas: ['Tres decisiones, una detrás de otra.'], explicacion: '$4 \\cdot 5 \\cdot 3 = 60$.' },
    { id: 'diez', tipo: 'calcular', enunciado: '¿Cuántos subconjuntos tiene un conjunto de 10 elementos?', respuesta: 1024, pistas: ['$2^{10}$.'], explicacion: '$2^{10} = 1024$.' },
    { id: 'treinta-y-dos', tipo: 'manipular', enunciado: 'Pon en la escena un conjunto con 32 subconjuntos y haz clic en la hoja que es $\\{a, c, e\\}$.', cumple: (e) => e.n === 5 && e.estado.marcada === '10101', pendiente: (e) => (e.n !== 5 ? 'Primero ajusta el número de elementos.' : 'Busca la cadena que corresponde a {a, c, e} y haz clic en ella.'), pistas: ['$2^5 = 32$.', '$\\{a, c, e\\}$ es 1 0 1 0 1.'], explicacion: 'Cinco preguntas, la cadena 10101.' },
    { id: 'suma-producto', tipo: 'elegir', enunciado: 'Para viajar de La Habana a Matanzas hay 3 guaguas y 2 trenes. ¿Cuántas formas hay de hacer el viaje en un solo transporte?', opciones: ['$3 \\cdot 2 = 6$', '$3 + 2 = 5$', '$2^5$', '$3^2$'], correcta: 1, explicacion: 'Es guagua <em>o</em> tren, no las dos cosas: se suma.' },
  ],
};
