import { CIAN, GRIS, ORO, ROSA, VIOLETA, BLANCO, TENUE } from '../../motor/colores.js';
import { circulo, linea, luz, tex, texto, caja } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { anillo } from '../../nucleo/cuentas.js';

const R = String.raw;
const O = [330, 320], U = 52;
const aP = ([x, y]) => [O[0] + x * U, O[1] - y * U];
// un color por anillo: así se ve que los trozos no se mezclan
const TONO = [[244, 211, 69], [180, 140, 255], [95, 212, 232], [255, 126, 182], [140, 230, 160], [255, 170, 90], [200, 200, 255], [255, 220, 150], [150, 200, 255], [255, 140, 200], [180, 255, 220], [230, 180, 255], [255, 200, 120], [160, 220, 255], [220, 255, 160], [255, 160, 160], [190, 190, 255], [255, 230, 190], [170, 255, 255], [255, 190, 230], [210, 230, 150], [200, 170, 255], [255, 210, 140], [150, 240, 210], [255, 180, 180], [190, 210, 255]];

/** Pasos en los que se encienden los anillos 0..5 del ejemplo. */
const ANILLOS = [[0, 1], [2, 3], [4, 5]];
function encendido(q, paso, i, lim) {
  if (paso >= 4 || i > 5) return i <= lim ? 1 : 0;
  for (let s = 0; s < 3; s++) if (ANILLOS[s].includes(i)) { const j = ANILLOS[s].indexOf(i); return ev(q(s + 1), j * 0.45, j * 0.45 + 0.5); }
  return 0;
}

export default {
  id: '7-2-suma',
  titulo: 'Principio de la suma',
  origen: 'Ejemplo de la Conferencia 7: los pares de enteros con $x^2 + y^2 \\le 5$.',
  pregunta: '¿Cuántos pares ordenados de enteros $(x, y)$ cumplen $x^2 + y^2 \\le 5$?',
  puente: 'Sumar sirve cuando los casos son <em>uno u otro</em>. Cuando son <em>uno y después otro</em>, se multiplica: el principio del producto.',
  escena: {
    id: 'suma', W: 1100, H: 620,
    entradas: [{ id: 'lim', etiqueta: 'cota de $x^2 + y^2$', min: 0, max: 13, valor: 5 }],
    pasos: [
      { dur: 2200, texto: 'Cada punto es un par de enteros $(x, y)$. Contarlos «a ojo» es fácil equivocarse; mejor partir el problema en trozos.' },
      { dur: 3000, texto: 'Se agrupan por el valor exacto de $x^2 + y^2$. $S_0$: solo el origen. $S_1$: los 4 puntos a distancia 1. Cada grupo es un anillo.' },
      { dur: 3200, texto: '$S_2$: las 4 diagonales. $S_3$ está <span class="r">vacío</span>: ningún par de cuadrados suma 3. Un trozo vacío no estorba: suma 0.' },
      { dur: 3000, texto: '$S_4$: 4 puntos, y $S_5$: 8 puntos. Los anillos no se cortan: <em>cada punto está en un solo anillo</em>.' },
      { dur: 3000, texto: 'Como los trozos son disjuntos, el total es la suma: <span class="o">1 + 4 + 4 + 0 + 4 + 8 = 21</span>.' },
    ],
    primitivas({ q, paso, e }) {
      const lim = paso >= 4 ? e.lim : 5, P = [], rango = 4;
      const ap = ev(q(0), 0, 0.6);
      P.push(linea(aP([-rango - 0.4, 0]), aP([rango + 0.4, 0]), { color: GRIS, ancho: 1, alfa: 0.6 * ap }));
      P.push(linea(aP([0, -rango - 0.4]), aP([0, rango + 0.4]), { color: GRIS, ancho: 1, alfa: 0.6 * ap }));
      P.push(texto(...aP([rango + 0.65, 0]), 'x', { tam: 16, color: GRIS, alfa: ap, cursiva: true }));
      P.push(texto(...aP([0, rango + 0.65]), 'y', { tam: 16, color: GRIS, alfa: ap, cursiva: true }));
      for (let x = -rango; x <= rango; x++) for (let y = -rango; y <= rango; y++) P.push(luz(...aP([x, y]), { r: 1.6, color: TENUE.map((v) => v * 2), alfa: 0.7 * ap, brillo: 0 }));
      const filas = [];
      const maxI = Math.max(5, lim);
      for (let i = 0; i <= maxI; i++) {
        const f = encendido(q, paso, i, lim), pts = anillo(i);
        if (f <= 0) continue;
        const c = TONO[i % TONO.length];
        if (i > 0) P.push(circulo(O[0], O[1], Math.sqrt(i) * U, { color: pts.length ? c : ROSA, ancho: 1, alfa: 0.35 * f, discontinua: pts.length ? false : [3, 6], desde: -Math.PI / 2, barrido: 6.2832 * f }));
        pts.forEach((pt, k) => P.push(luz(...aP(pt), { r: 5, color: c, alfa: ev(f, 0.3 + (k / pts.length) * 0.5, 0.5 + (k / pts.length) * 0.5), brillo: 10 })));
        if (!pts.length && f > 0.5) P.push(texto(O[0] + Math.sqrt(i) * U * 0.72 + 10, O[1] - Math.sqrt(i) * U * 0.72 - 10, 'vacío', { tam: 14, color: ROSA, alfa: ev(f, 0.5, 1), ancla: 'l' }));
        filas.push({ i, n: pts.length, c, f });
      }
      // la tabla: un trozo por fila, y la suma al final
      const visibles = filas.filter((r) => r.n > 0 || r.i <= 5);
      const x0 = 700, dy = Math.min(40, 400 / Math.max(6, visibles.length));
      visibles.forEach((r, k) => {
        const y = 90 + k * dy;
        P.push(tex(x0, y, R`S_{${r.i}}`, { clave: `s${r.i}`, tam: 20, color: r.c, alfa: Math.max(0.001, r.f), ancla: 'l' }));
        P.push(texto(x0 + 60, y, `${r.n}`, { tam: 20, color: r.n ? r.c : ROSA, alfa: r.f, ancla: 'r' }));
        for (let j = 0; j < r.n; j++) P.push(luz(x0 + 80 + j * 13, y, { r: 3.5, color: r.c, alfa: r.f, brillo: 6 }));
      });
      const total = filas.reduce((s, r) => s + (r.f > 0.5 ? r.n : 0), 0);
      const ft = paso >= 4 ? ev(q(4), 0, 0.5) : 0;
      if (ft > 0) {
        const y = 90 + visibles.length * dy + 14;
        P.push(linea([x0, y - dy / 2], [x0 + 300, y - dy / 2], { color: GRIS, ancho: 1, alfa: ft }));
        P.push(tex(x0 + 150, y + 20, R`${visibles.map((r) => r.n).join(' + ')} = ${total}`, { clave: 'total', tam: visibles.length > 9 ? 17 : 23, color: ORO, brillo: 10, alfa: Math.max(0.001, ft) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Sube la cota: aparecen anillos nuevos y la suma se actualiza.</li><li>Fíjate en los anillos vacíos (3, 6, 7, 11, 12): hay números que no son suma de dos cuadrados.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Si un conjunto se parte en <b>trozos que no se solapan</b>, su tamaño es la suma de los tamaños de los trozos. El truco está en elegir bien cómo partir: aquí, por el valor exacto de $x^2 + y^2$.' },
    { tipo: 'ejemplo', texto: 'Los trozos del ejemplo:', tabla: [['$i$', '0', '1', '2', '3', '4', '5', 'Total'], ['$|S_i|$', '1', '4', '4', '0', '4', '8', '21']], cierre: 'Cada par tiene un único valor de $x^2 + y^2$, así que está en un único $S_i$: los trozos son disjuntos dos a dos.' },
    { tipo: 'simbolos', piezas: [
      { tex: R`A \cap B = \emptyset`, dice: '$A$ y $B$ no tienen elementos en común: son disjuntos.' },
      { tex: R`|A \cup B|`, dice: 'El tamaño de la unión: los elementos que están en uno u otro.' },
      { tex: R`\sum_{i=1}^{n} |A_i|`, dice: 'La suma de los tamaños de $A_1, A_2, \\ldots, A_n$.' },
    ], todo: R`A_i \cap A_j = \emptyset \ (i \ne j) \ \Rightarrow\ \Big|\bigcup_{i=1}^n A_i\Big| = \sum_{i=1}^n |A_i|`, lee: '«Si los trozos son disjuntos dos a dos, el todo mide la suma de los trozos».' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Principio de la Suma', tex: 'Sean $A$ y $B$ conjuntos finitos, si $A \\cap B = \\emptyset$ entonces $|A \\cup B| = |A| + |B|$.' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Teorema', tex: 'Si $A_1, A_2, \\ldots, A_n$ son conjuntos finitos disjuntos por pares entonces $\\left|\\bigcup_{i=1}^n A_i\\right| = |A_1 \\cup A_2 \\cup \\cdots \\cup A_n| = \\sum_{i=1}^n |A_i|$.' },
    { tipo: 'demo', titulo: 'Del principio al teorema', plan: 'La conferencia no lo demuestra. Se hace por inducción en $n$, usando el principio con dos conjuntos.<span class="anadido">Demostración añadida: la conferencia enuncia el teorema sin probarlo.</span>', pasos: [
      { texto: 'Para $n = 1$ no hay nada que probar.', porque: 'La unión de un solo conjunto es él mismo.' },
      { texto: 'Supuesto cierto para $n - 1$, sea $B = A_1 \\cup \\cdots \\cup A_{n-1}$. Entonces $B \\cap A_n = \\bigcup_{i<n} (A_i \\cap A_n) = \\emptyset$.', porque: 'La intersección se distribuye sobre la unión, y cada $A_i \\cap A_n$ es vacío por ser disjuntos por pares.' },
      { texto: '$|B \\cup A_n| = |B| + |A_n| = \\sum_{i<n} |A_i| + |A_n|$.', porque: 'El principio de la suma con dos conjuntos, y la hipótesis de inducción para $|B|$.' },
    ] },
  ],
  tecnicas: [
    { titulo: 'Parte por una cantidad que tenga cada elemento', texto: 'Si cada elemento tiene un único valor de algo (aquí, $x^2 + y^2$), agrupar por ese valor da trozos disjuntos automáticamente.' },
    { titulo: 'Los casos vacíos también cuentan', texto: 'Escríbelos: un trozo vacío suma 0, pero olvidarse de comprobarlo es como se cuelan errores.' },
  ],
  retos: [
    { id: 'cota-diez', tipo: 'calcular', enunciado: '¿Cuántos pares de enteros cumplen $x^2 + y^2 \\le 10$? Usa la escena si quieres comprobarlo después.', respuesta: 37, pistas: ['Además de los 21 que ya tienes, faltan los anillos 6, 7, 8, 9 y 10.', '$S_8$: $(\\pm 2, \\pm 2)$. $S_9$: $(\\pm 3, 0), (0, \\pm 3)$. $S_{10}$: $(\\pm 1, \\pm 3), (\\pm 3, \\pm 1)$.'], explicacion: '$21 + 0 + 0 + 4 + 4 + 8 = 37$.' },
    { id: 'vacios', tipo: 'manipular', enunciado: 'Sube la cota hasta que el total llegue exactamente a 45.', cumple: (e) => [...Array(e.lim + 1).keys()].reduce((s, i) => s + anillo(i).length, 0) === 45, pendiente: (e) => `Con cota ${e.lim} hay ${[...Array(e.lim + 1).keys()].reduce((s, i) => s + anillo(i).length, 0)}.`, pistas: ['Los anillos 11 y 12 están vacíos.'], explicacion: 'Con cota 13: los anillos 11 y 12 están vacíos y el 13 aporta 8, así que 37 + 8 = 45.' },
    { id: 'no-disjuntos', tipo: 'elegir', enunciado: 'En un grupo, 12 personas hablan inglés y 8 francés. ¿Podemos asegurar que el grupo tiene 20 personas?', opciones: ['Sí, por el principio de la suma', 'No: si alguien habla los dos idiomas, se cuenta dos veces', 'Sí, porque son idiomas distintos', 'No, porque 12 y 8 no son iguales'], correcta: 1, explicacion: 'El principio exige trozos disjuntos. Cuando se solapan, hace falta restar lo común: es la inclusión-exclusión de la Conferencia 9.' },
  ],
};
