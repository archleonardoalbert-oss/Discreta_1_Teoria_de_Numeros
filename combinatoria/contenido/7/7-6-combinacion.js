import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones, factorial, permutaciones, subconjuntos, variaciones } from '../../nucleo/cuentas.js';
import { candidato, elegidos, silla } from './7-5-variacion.js';

const R = String.raw;
const L = 'abcdefghij';
const CARGOS = ['Presidente', 'Tesorero', 'Secretario'];
const FORMA = { 1: [1, 1], 2: [2, 1], 3: [2, 3] };

/** La rejilla de las variaciones: un grupito por subconjunto, con sus k! órdenes juntos. */
export function rejilla(n, k) {
  const grupos = subconjuntos(n, k).map((s) => permutaciones(s)), C = grupos.length;
  const [cw, ch] = FORMA[k], AW = 540, AH = 300;
  let mejor = null;
  for (let cols = 1; cols <= C; cols++) {
    const filas = Math.ceil(C / cols);
    const d = Math.min(18, AW / (cols * cw + 0.9 * (cols - 1)), AH / (filas * ch + 0.9 * (filas - 1)));
    if (!mejor || d > mejor.d) mejor = { cols, filas, d };
  }
  return { grupos, C, cw, ch, ...mejor };
}
/** Posición del orden j del grupo g, con los grupos separados por `hueco` (0 = rejilla uniforme). */
export function posicion(G, g, j, hueco) {
  const { cols, filas, cw, ch, d } = G, gap = hueco * 0.9 * d;
  const W = cols * cw * d + (cols - 1) * gap, H = filas * ch * d + (filas - 1) * gap;
  const x0 = 790 - W / 2 + d / 2, y0 = 425 - H / 2 + d / 2;
  const col = g % cols, fil = Math.floor(g / cols);
  return [x0 + col * (cw * d + gap) + (j % cw) * d, y0 + fil * (ch * d + gap) + Math.floor(j / cw) * d];
}
export function centro(G, g, hueco) {
  const [x, y] = posicion(G, g, 0, hueco);
  return [x + ((G.cw - 1) * G.d) / 2, y + ((G.ch - 1) * G.d) / 2];
}

function grupoBajoRaton(G, raton, hueco) {
  if (!raton) return -1;
  let mejor = -1, md = (G.d * 2.2) ** 2;
  for (let g = 0; g < G.C; g++) { const [x, y] = centro(G, g, hueco), dd = (x - raton[0]) ** 2 + (y - raton[1]) ** 2; if (dd < md) { md = dd; mejor = g; } }
  return mejor;
}

export default {
  id: '7-6-combinacion',
  titulo: 'Combinación',
  origen: 'La demostración de la Conferencia 7, hecha visible: contar las variaciones y quitar los órdenes repetidos.',
  pregunta: 'De los 10 candidatos hay que elegir un comité de 3, pero <em>sin cargos</em>: solo importa quién entra. ¿Cuántos comités distintos hay?',
  puente: 'Ya tienes las tres. En la próxima parada las usarás en un problema donde no se ve a primera vista que el orden no importa: los rectángulos de un tablero.',
  escena: {
    id: 'combinacion', W: 1100, H: 620,
    entradas: [
      { id: 'n', etiqueta: 'candidatos $n$', min: 3, max: 10, valor: 10 },
      { id: 'k', etiqueta: 'tamaño $k$', min: 1, max: 3, valor: 3, maxDe: (e) => Math.min(3, e.n) },
    ],
    pasos: [
      { dur: 3200, texto: 'Venimos de las variaciones: <span class="o">720 comités con cargos</span>, uno por punto. El brillante es <span class="v">d</span> presidente, <span class="v">a</span> tesorero, <span class="v">h</span> secretario.' },
      { dur: 3000, texto: 'Cada grupito tiene <em>las mismas tres personas</em> en sus $3! = 6$ órdenes. Abajo a la izquierda, los 6 del grupito de <span class="v">a, d, h</span>. Pasa el ratón por otros grupitos.' },
      { dur: 2400, texto: 'Ahora <span class="r">se borran los cargos</span>. Ya no hay presidente ni tesorero: solo un comité.' },
      { dur: 4200, texto: 'Sin cargos, los 6 puntos de un grupito son <em>el mismo comité</em>, y se funden en uno. <span class="o">720 ÷ 3! = 120</span>. Eso es una <b>combinación</b>.' },
      { dur: 2800, texto: 'Por eso la combinación es la variación dividida entre los órdenes de cada grupo: $\\binom{n}{k} = \\frac{V^n_k}{k!} = \\frac{n!}{k!\\,(n-k)!}$.' },
    ],
    primitivas({ q, paso, e }) {
      const n = e.n, k = Math.min(e.k, n), G = rejilla(n, k), P = [], ele = elegidos(n, k);
      const objetivo = G.grupos.findIndex((perms) => perms[0].join() === [...ele].sort((a, b) => a - b).join());
      const ordenObj = G.grupos[objetivo].findIndex((o) => o.join() === ele.join());
      const borra = ev(q(2), 0, 0.6), hueco = ev(q(3), 0, 0.3), funde = ev(q(3), 0.35, 0.8);
      // sillas que se convierten en un comité
      for (let i = 0; i < k; i++) {
        const s = silla(k, i);
        P.push(caja(s.x - s.w / 2, s.y - 30, s.w, 60, { color: CIAN, alfa: 1 - borra }));
        P.push(texto(s.x, s.y - 46, (k === 3 ? CARGOS[i] : `Puesto ${i + 1}`).toUpperCase(), { tam: 12, color: CIAN, espaciado: 1.2, alfa: 1 - borra, brillo: 6 }));
        if (borra > 0 && borra < 1) P.push(linea([s.x - 40, s.y - 46], [s.x + 40, s.y - 46], { color: ROSA, ancho: 1.8, alfa: Math.sin(borra * Math.PI), hasta: ev(borra, 0, 0.5) }));
      }
      const s0 = silla(k, 0), s1 = silla(k, k - 1);
      P.push(caja(s0.x - s0.w / 2, 90, s1.x + s1.w / 2 - (s0.x - s0.w / 2), 60, { color: ORO, relleno: ORO, alfa: borra }));
      P.push(texto(760, 74, 'COMITÉ · SIN CARGOS', { tam: 12, color: ORO, espaciado: 1.2, alfa: borra, brillo: 6 }));
      // candidatos: los elegidos ya están sentados
      for (let j = 0; j < n; j++) {
        const i = ele.indexOf(j);
        const [x, y] = i >= 0 ? [silla(k, i).x, 120] : candidato(n, j);
        P.push(orbe(x, y, L[j], { color: i >= 0 ? mezcla(VIOLETA, ORO, borra) : VIOLETA, alfa: i >= 0 ? 1 : 0.8 }));
      }
      // la rejilla
      const raton = paso >= 1 ? grupoBajoRaton(G, e.raton, hueco) : -1;
      for (let g = 0; g < G.C; g++) {
        const [cx, cy] = centro(G, g, hueco), esObj = g === objetivo, marcado = g === raton || (esObj && paso === 1);
        G.grupos[g].forEach((_, j) => {
          const idx = g * G.grupos[g].length + j, tot = G.C * G.grupos[g].length;
          const ap = paso === 0 ? ev(q(0), (idx / tot) * 0.55, (idx / tot) * 0.55 + 0.15) : 1;
          let [x, y] = posicion(G, g, j, hueco);
          x = mix(x, cx, funde); y = mix(y, cy, funde);
          const brilla = esObj && j === ordenObj && funde < 1;
          const r = mix(G.d * 0.22, G.d * 0.4, funde);
          if (funde > 0.98 && j > 0) return;
          P.push(luz(x, y, { r: brilla ? Math.max(r, G.d * 0.36) : r, color: brilla ? ORO : marcado ? mezcla(VIOLETA, ORO, 0.6) : mezcla(VIOLETA, ORO, funde), alfa: ap * 0.95, brillo: brilla ? 14 : funde * 6 + (marcado ? 6 : 0) }));
        });
        if (marcado && paso >= 1) {
          const w = G.cw * G.d + 6, hgt = G.ch * G.d + 6;
          P.push(caja(cx - w / 2, cy - hgt / 2, w, hgt, { color: ORO, radio: 5, ancho: 1.2, brillo: 6, alfaRelleno: 0, alfa: 0.9 }));
        }
      }
      P.push(texto(790, 600, `${variaciones(n, k)} comités con cargos`, { tam: 14, color: GRIS, alfa: (paso === 0 ? ev(q(0), 0.6, 1) : 1) * (1 - funde) }));
      P.push(texto(790, 600, `${combinaciones(n, k)} comités`, { tam: 14, color: ORO, alfa: funde }));
      // los órdenes del grupito elegido (o del que está bajo el ratón) a la izquierda, que se funden en un conjunto
      const gMostrar = raton >= 0 ? raton : objetivo;
      const palabras = G.grupos[gMostrar].map((o) => o.map((x) => L[x]).join(''));
      const apL = paso === 0 ? 0 : paso === 1 ? ev(q(1), 0.2, 0.6) : 1;
      const xs = palabras.map((_, i) => 250 + (i - (palabras.length - 1) / 2) * 62);
      palabras.forEach((w, i) => P.push(texto(mix(xs[i], 250, funde), 560, w, { tam: 20, mono: true, color: mezcla(VIOLETA, ORO, funde), alfa: apL * (1 - ev(funde, 0.85, 1)), brillo: 6 })));
      const conjunto = `{${G.grupos[gMostrar][0].map((x) => L[x]).join(', ')}}`;
      P.push(texto(250, 560, conjunto, { tam: 24, color: ORO, alfa: ev(funde, 0.85, 1), brillo: 14 }));
      P.push(texto(250, 590, raton >= 0 && raton !== objetivo ? 'el grupito bajo el ratón' : '', { tam: 13, color: GRIS, alfa: apL }));
      // la cuenta
      const t = paso <= 2 ? R`V^{${n}}_{${k}} = ${variaciones(n, k)}`
        : paso === 3 ? R`${variaciones(n, k)} \div ${k}! = ${combinaciones(n, k)}`
          : R`\binom{${n}}{${k}} = \frac{${n}!}{${k}!\,${n - k}!} = ${combinaciones(n, k)}`;
      P.push(tex(760, 222, t, { clave: `cuenta${paso <= 2 ? 0 : paso}`, tam: 26, color: ORO, brillo: 10, alfa: paso === 3 ? Math.max(0.001, ev(q(3), 0.5, 0.8)) : paso === 4 ? Math.max(0.001, ev(q(4), 0, 0.4)) : 1 }));
      if (paso === 3 && q(3) < 0.5) P.push(tex(760, 222, R`V^{${n}}_{${k}} = ${variaciones(n, k)}`, { clave: 'cuenta0', tam: 26, color: ORO, brillo: 10, alfa: 1 - ev(q(3), 0.3, 0.5) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $n$ y $k$: cada grupito tiene siempre $k!$ puntos, y tras la fusión queda un punto por grupito.</li><li>Pasa el ratón por un grupito: abajo a la izquierda aparecen sus órdenes, o su conjunto si ya se fundió.</li><li>Con $k = 1$ no hay nada que fundir: elegir uno es lo mismo con cargo o sin él.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Una combinación es <b>elegir k de n, sin orden</b>: un grupo, un comité, un subconjunto. Se cuenta con un truco: primero se cuentan las variaciones, que sí tienen orden, y después se divide entre las veces que cada grupo aparece repetido, que son sus k! órdenes.' },
    { tipo: 'ejemplo', texto: 'Elegir un comité de 3 entre los 10 candidatos:', tabla: [['Con cargos (variaciones)', '720'], ['Órdenes de cada trío', '3! = 6'], ['Sin cargos (combinaciones)', '720 ÷ 6 = 120']], cierre: 'Cada comité {a, d, h} aparecía 6 veces entre las 720: dah, dha, adh, ahd, hda y had.' },
    { tipo: 'simbolos', intro: 'La conferencia da tres nombres para el mismo número.', piezas: [
      { tex: R`\binom{n}{k}`, dice: '«$n$ sobre $k$», o «combinaciones de $n$ en $k$». También $C(n, k)$ o $C^n_k$.' },
      { tex: R`k!\,\binom{n}{k}`, dice: 'Cada comité, multiplicado por sus $k!$ órdenes: da todas las variaciones.' },
      { tex: R`V^n_k = \frac{n!}{(n-k)!}`, dice: 'Las variaciones, que ya sabes contar.' },
    ], todo: R`\binom{n}{k} = \frac{n!}{k!\,(n-k)!}`, lee: '«Las variaciones, divididas entre los órdenes de cada grupo».' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Definición', tex: 'Sean $n$ objetos, una combinación de $n$ en $k$ es un subconjunto de $k$ objetos tomados de los $n$. Se denota por $C(n, k)$ o $C^n_k$ o $\\binom{n}{k}$.' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Teorema', tex: '$\\dbinom{n}{k} = \\dfrac{n!}{k!\\,(n-k)!}$' },
    { tipo: 'demo', fuente: 'Conferencia 7', titulo: '$\\binom{n}{k} = \\frac{n!}{k!(n-k)!}$', plan: 'Es la fusión de la escena: contar de más, a propósito, y dividir.', pasos: [
      { texto: 'Con las variaciones de $n$ en $k$ se tendrían todas las formas ordenadas de elegir $k$ objetos, lo que sería $\\frac{n!}{(n-k)!}$.', porque: 'Teorema de las variaciones.' },
      { texto: 'Pero aquí se están contando varias veces las variaciones donde aparecen los mismos objetos pero que están ordenados de distinta forma. Cada subconjunto se está repitiendo la cantidad de ordenaciones diferentes.', porque: 'En la escena: los 6 puntos de un grupito son el mismo comité.' },
      { texto: 'Pero todos los posibles ordenamientos de $k$ objetos no es más que sus posibles permutaciones, que es $k!$.', porque: 'Teorema de las permutaciones, aplicado a los $k$ elegidos. Y es el mismo número para todos los subconjuntos: todos los grupitos tienen el mismo tamaño.' },
      { texto: 'Entonces se tiene $k! \\cdot \\binom{n}{k} = \\frac{n!}{(n-k)!}$. Por tanto $\\binom{n}{k} = \\frac{n!}{k!\\,(n-k)!}$.', porque: 'Las variaciones se reparten en $\\binom{n}{k}$ grupos de $k!$ cada uno (principio del producto, o de la suma con sumandos iguales). Despejando, se divide entre $k!$.' },
    ] },
    { tipo: 'nota', titulo: 'La regla que hay debajo', texto: 'Si cada objeto que quieres contar aparece exactamente $m$ veces en una lista que sabes contar, entonces hay (tamaño de la lista) ÷ $m$ objetos. Es el principio que hay detrás de la combinación, y lo volverás a usar en la Conferencia 8, con las permutaciones con repetición.<span class="anadido">El nombre «regla de la división» no aparece en la conferencia; la idea sí.</span>' },
  ],
  tecnicas: [
    { titulo: 'Cuenta de más y divide', texto: 'Si no sabes contar algo sin orden, cuéntalo con orden y divide entre los órdenes de cada caso. Funciona solo si todos los casos se repiten el mismo número de veces.' },
    { titulo: 'La prueba del intercambio', texto: 'Para saber si el orden importa, intercambia dos elementos de una solución. Si sale una solución <em>distinta</em>, el orden importa (variación); si sale la misma, no importa (combinación).' },
  ],
  retos: [
    { id: 'comision', tipo: 'calcular', enunciado: 'Un grupo de 12 estudiantes debe enviar una comisión de 4 a una reunión. ¿Cuántas comisiones posibles hay?', respuesta: 495, pistas: ['En una comisión no hay cargos.', '$\\binom{12}{4} = \\frac{12 \\cdot 11 \\cdot 10 \\cdot 9}{4!}$.'], explicacion: '$\\binom{12}{4} = \\frac{11\\,880}{24} = 495$.' },
    { id: 'apretones', tipo: 'calcular', enunciado: 'En una fiesta hay 9 personas y cada una da la mano una vez a cada una de las demás. ¿Cuántos apretones de manos hay?', respuesta: 36, pistas: ['Un apretón es un par de personas. ¿Importa quién empieza?', '$\\binom{9}{2}$.'], explicacion: 'Cada apretón es un subconjunto de 2 personas: $\\binom{9}{2} = 36$.' },
    { id: 'treinta-y-cinco', tipo: 'manipular', enunciado: 'En la escena, busca $n$ y $k$ tales que queden exactamente <span class="o">35</span> comités tras la fusión.', cumple: (e) => combinaciones(e.n, Math.min(e.k, e.n)) === 35, pendiente: (e) => `Ahora quedan ${combinaciones(e.n, Math.min(e.k, e.n))}.`, pistas: ['Con $k = 3$, prueba con valores de $n$ pequeños.'], explicacion: '$\\binom{7}{3} = 35$. Fíjate: $\\binom{7}{4}$ también es 35. En la Conferencia 8 verás por qué.' },
    { id: 'divide', tipo: 'elegir', enunciado: '¿Por qué se divide entre $k!$ y no entre $(n-k)!$?', opciones: ['Porque $k!$ es más pequeño', 'Porque cada comité aparece una vez por cada orden de <em>sus</em> $k$ miembros', 'Porque los $n - k$ de fuera no existen', 'Es indiferente'], correcta: 1, explicacion: 'Lo que se repite es el orden de los elegidos. Los $(n-k)!$ ya se dividieron al pasar de $n!$ a $V^n_k$.' },
    { id: 'simetria', tipo: 'demostrar', enunciado: 'Demuestra sin cuentas que $\\binom{n}{k} = \\binom{n}{n-k}$.', pistas: ['Elegir quién entra en el comité, ¿no es lo mismo que elegir quién se queda fuera?'], solucion: [
      { texto: 'A cada subconjunto $S$ de $k$ elementos le asociamos su complemento, $\\overline{S}$, que tiene $n - k$ elementos.', porque: 'Quitar $k$ de $n$ deja $n - k$.' },
      { texto: 'La asociación es biyectiva: el complemento del complemento es el propio $S$.', porque: 'Una función que es su propia inversa es biyectiva.' },
      { texto: 'Los subconjuntos de tamaño $k$ y los de tamaño $n - k$ son coordinables, luego tienen el mismo cardinal.', porque: 'El teorema de la primera parada: contar es emparejar.' },
    ] },
  ],
};
