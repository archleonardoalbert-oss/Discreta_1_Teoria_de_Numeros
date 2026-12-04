import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones } from '../../nucleo/cuentas.js';

const R = String.raw;
const W = 10, H = 5, S = 58, X0 = 110, Y0 = 470;
const px = ([c, f]) => [X0 + c * S, Y0 - f * S];
/** Los cuatro segmentos sombreados de la figura de la conferencia. */
export const SEGMENTOS = { AB: [[2, 2], [3, 2]], CD: [[4, 2], [5, 2]], EF: [[6, 2], [6, 3]], GH: [[7, 2], [7, 3]] };
const PUNTOS = { A: [2, 2], B: [3, 2], C: [4, 2], D: [5, 2], E: [6, 2], F: [6, 3], G: [7, 2], H: [7, 3] };
const caminos = (a, b) => (b[0] < a[0] || b[1] < a[1] ? 0 : combinaciones(b[0] - a[0] + b[1] - a[1], b[0] - a[0]));

/** Caminos de O a P que pasan por todos los segmentos de la lista (en orden de la cuadrícula). */
export function porSegmentos(nombres) {
  const segs = nombres.map((n) => SEGMENTOS[n]).sort((u, v) => u[0][0] - v[0][0] || u[0][1] - v[0][1]);
  let r = 1, desde = [0, 0];
  for (const [a, b] of segs) { r *= caminos(desde, a); desde = b; }
  return r * caminos(desde, [W, H]);
}
const subs = (arr, k) => (k === 0 ? [[]] : arr.flatMap((x, i) => subs(arr.slice(i + 1), k - 1).map((s) => [x, ...s])));
export const Sk = (k) => (k === 0 ? caminos([0, 0], [W, H]) : subs(Object.keys(SEGMENTOS), k).reduce((s, t) => s + porSegmentos(t), 0));

/** Puntos de un camino dado por movimientos 'R' (derecha) y 'U' (arriba). */
export function puntos(movs) {
  const out = [[0, 0]];
  for (const m of movs) { const [c, f] = out[out.length - 1]; out.push(m === 'R' ? [c + 1, f] : [c, f + 1]); }
  return out;
}
/** Qué segmentos sombreados usa un camino. */
export function usados(movs) {
  const p = puntos(movs), out = [];
  for (let i = 1; i < p.length; i++) for (const [n, [a, b]] of Object.entries(SEGMENTOS)) if (a.join() === p[i - 1].join() && b.join() === p[i].join()) out.push(n);
  return out;
}
const EJEMPLOS = ['RRUURRRRRRRRUUU', 'RRUURUUURRRRRRR', 'RRRRUURRURRRRUU', 'RRUURRRRURRRRUU'];

export default {
  id: '9-4-caminos',
  titulo: 'Caminos sombreados',
  origen: 'El ejemplo 1 de la Conferencia 9: caminos mínimos en una cuadrícula que pasan por exactamente dos segmentos sombreados.',
  pregunta: 'En una cuadrícula de 10 × 5, ¿cuántos caminos mínimos van de O a P pasando por <em>exactamente dos</em> de los cuatro segmentos sombreados?',
  puente: 'Inclusión-exclusión cuenta con precisión. El palomar, la segunda mitad de la conferencia, no cuenta nada: solo garantiza que algo existe.',
  escena: {
    id: 'caminos', W: 1100, H: 620,
    estadoInicial: () => ({ movs: '' }),
    alClic(e, [x, y], { paso }) {
      if (paso !== 5) return false;
      const c = Math.round((x - X0) / S), f = Math.round((Y0 - y) / S);
      if (Math.hypot(x - (X0 + c * S), y - (Y0 - f * S)) > 22) return false;
      if (c === 0 && f === 0) { e.estado.movs = ''; return true; }
      const p = puntos(e.estado.movs), [uc, uf] = p[p.length - 1];
      if (c === uc + 1 && f === uf && c <= W) { e.estado.movs += 'R'; return true; }
      if (c === uc && f === uf + 1 && f <= H) { e.estado.movs += 'U'; return true; }
      return false;
    },
    pasos: [
      { dur: 4200, texto: 'Un camino mínimo da 10 pasos a la derecha y 5 hacia arriba, en cualquier orden: $\\binom{15}{5} = 3003$ caminos. Cada segmento sombreado es una <b>propiedad</b>: «el camino pasa por él».' },
      { dur: 4600, texto: '¿Cuántos pasan por <span class="c">AB</span>? Los que van de O a A, cruzan AB y van de B a P: $\\binom{4}{2} \\cdot \\binom{10}{3} = 6 \\cdot 120 = 720$. Sumando los cuatro segmentos: <span class="o">$S_1 = 2340$</span>.' },
      { dur: 4600, texto: 'Por dos segmentos a la vez: se encadenan los tramos. Por ejemplo, <span class="c">CD</span> y <span class="c">EF</span>: $\\binom{6}{2} \\cdot 1 \\cdot 15 = 225$. Pero <span class="r">EF y GH a la vez es imposible</span>: tras subir por EF ya no se puede volver a la fila de G. <span class="o">$S_2 = 861$</span>.' },
      { dur: 4200, texto: 'Por tres: solo AB, CD, EF (90) y AB, CD, GH (60). <span class="o">$S_3 = 150$</span>. Por los cuatro, ninguno: $S_4 = 0$.' },
      { dur: 4000, texto: 'Exactamente dos: $N(2) = S_2 - \\binom{3}{1}S_3 + \\binom{4}{2}S_4 = 861 - 450 + 0 =$ <span class="o">411</span>.' },
      { dur: 2000, texto: 'Ahora tú: haz clic en los puntos para construir un camino desde O (derecha o arriba). Un clic en O lo borra. Abajo ves qué segmentos usa.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], ap = ev(q(0), 0, 0.3);
      // la cuadrícula
      for (let c = 0; c <= W; c++) P.push(linea(px([c, 0]), px([c, H]), { color: GRIS, ancho: 1, alfa: ap * 0.55 }));
      for (let f = 0; f <= H; f++) P.push(linea(px([0, f]), px([W, f]), { color: GRIS, ancho: 1, alfa: ap * 0.55 }));
      // regiones resaltadas del paso 1 (O→A y B→P)
      if (paso === 1) {
        const a = Math.sin(ev(q(1), 0, 0.6) * Math.PI) * 0.8 + ev(q(1), 0.6, 1) * 0;
        const [ax, ay] = px([0, 0]), [bx, by] = px([2, 2]), [cx, cy] = px([3, 2]), [dx, dy] = px([W, H]);
        P.push(caja(ax, by, bx - ax, ay - by, { color: VIOLETA, radio: 4, alfa: a, alfaRelleno: 0.12, brillo: 0 }));
        P.push(caja(cx, dy, dx - cx, cy - dy, { color: VIOLETA, radio: 4, alfa: a, alfaRelleno: 0.12, brillo: 0 }));
      }
      // segmentos sombreados
      for (const [n, [a, b]] of Object.entries(SEGMENTOS)) P.push(linea(px(a), px(b), { color: CIAN, ancho: 6, alfa: ap, brillo: 12 }));
      for (const [n, p] of Object.entries(PUNTOS)) {
        const [x, y] = px(p), arriba = n === 'F' || n === 'H';
        P.push(luz(x, y, { r: 5, color: CIAN, alfa: ap }));
        P.push(texto(x + (['A', 'C', 'F'].includes(n) ? -14 : 14), y + (arriba ? -16 : n === 'E' || n === 'G' ? 18 : -16), n, { tam: 15, color: CIAN, alfa: ap, peso: 600 }));
      }
      P.push(luz(...px([0, 0]), { r: 7, color: ORO, alfa: ap, brillo: 14 })); P.push(texto(X0 - 18, Y0 + 18, 'O', { tam: 18, color: ORO, alfa: ap }));
      P.push(luz(...px([W, H]), { r: 7, color: ORO, alfa: ap, brillo: 14 })); P.push(texto(X0 + W * S + 18, Y0 - H * S - 16, 'P', { tam: 18, color: ORO, alfa: ap }));
      // el camino de ejemplo de cada paso
      const ej = paso <= 4 ? EJEMPLOS[Math.min(3, paso)] : e.estado.movs;
      if (ej.length) P.push(trazo(puntos(ej).map(px), { color: ORO, ancho: 3.2, alfa: paso === 5 ? 1 : ev(q(paso), 0, 0.2), hasta: paso <= 3 ? ev(q(paso), 0.05, 0.6) : 1, brillo: 14 }));
      // la tabla de la derecha
      const xT = 760, fila = (i) => 120 + i * 30;
      const lineaTabla = (i, t, v, col, a) => { P.push(texto(xT, fila(i), t, { tam: 16, color: col, alfa: a, ancla: 'l' })); P.push(texto(1060, fila(i), String(v), { tam: 16, color: col, alfa: a, ancla: 'r' })); };
      if (paso === 0) lineaTabla(0, 'S₀: todos', Sk(0), ORO, ev(q(0), 0.5, 0.9));
      if (paso === 1) { ['AB', 'CD', 'EF', 'GH'].forEach((n, i) => lineaTabla(i, `por ${n}`, porSegmentos([n]), CIAN, ev(q(1), 0.4 + i * 0.1, 0.55 + i * 0.1))); lineaTabla(5, 'S₁', Sk(1), ORO, ev(q(1), 0.85, 1)); }
      if (paso === 2) { subs(Object.keys(SEGMENTOS), 2).forEach((t, i) => { const v = porSegmentos(t); lineaTabla(i, `por ${t.join(' y ')}`, v, v ? CIAN : ROSA, ev(q(2), 0.2 + i * 0.1, 0.35 + i * 0.1)); }); lineaTabla(7, 'S₂', Sk(2), ORO, ev(q(2), 0.85, 1)); }
      if (paso === 3) { subs(Object.keys(SEGMENTOS), 3).forEach((t, i) => { const v = porSegmentos(t); lineaTabla(i, `por ${t.join(', ')}`, v, v ? CIAN : ROSA, ev(q(3), 0.2 + i * 0.12, 0.35 + i * 0.12)); }); lineaTabla(5, 'S₃', Sk(3), ORO, ev(q(3), 0.8, 1)); lineaTabla(6, 'S₄', Sk(4), ORO, ev(q(3), 0.9, 1)); }
      if (paso >= 4) [0, 1, 2, 3, 4].forEach((k) => lineaTabla(k, `S${'₀₁₂₃₄'[k]}`, Sk(k), k === 2 ? ORO : TEXTO, paso === 4 ? ev(q(4), k * 0.08, k * 0.08 + 0.3) : 0.6));
      if (paso === 4) P.push(tex(550, 570, R`N(2) = S_2 - \binom{3}{1}S_3 + \binom{4}{2}S_4 = 861 - 3\cdot 150 + 6 \cdot 0 = 411`, { clave: 'n2', tam: 24, color: ORO, brillo: 10, alfa: Math.max(0.001, ev(q(4), 0.4, 0.9)) }));
      if (paso === 5) {
        const u = usados(e.estado.movs), p = puntos(e.estado.movs), fin = p[p.length - 1], completo = fin[0] === W && fin[1] === H;
        P.push(texto(xT, 300, `segmentos usados: ${u.length ? u.join(', ') : 'ninguno'}`, { tam: 17, color: CIAN, ancla: 'l' }));
        P.push(texto(xT, 340, completo ? (u.length === 2 ? 'llegaste a P: es uno de los 411' : `llegaste a P con ${u.length}`) : `${15 - e.estado.movs.length} pasos para llegar a P`, { tam: 17, color: completo && u.length === 2 ? ORO : GRIS, ancla: 'l', brillo: completo && u.length === 2 ? 10 : 0 }));
        if (!completo) { const [x, y] = px(fin); P.push(luz(x, y, { r: 9, color: ORO, alfa: 0.9, brillo: 18 })); }
      }
      return P;
    },
  },
  manipulacion: '<ul><li>En el último paso, construye caminos con clics. Prueba a pasar por EF y luego por GH: no se puede.</li><li>Fíjate en el paso 3: «EF y GH» da 0 caminos y aparece en rosa.</li><li>Un camino que use AB y CD recorre la fila de A en línea recta: pasa por B, C y D.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Cada segmento sombreado es una propiedad de los caminos. Contar caminos por un conjunto de segmentos es fácil: se multiplican los tramos entre ellos. Con eso se calculan los $S_k$, y la fórmula de «exactamente $R$» hace el resto.' },
    { tipo: 'ejemplo', texto: 'Los caminos por AB: hay que llegar a A, cruzar AB y seguir de B a P.', tabla: [['De O a A (2 derecha, 2 arriba)', 'C(4, 2) = 6'], ['Cruzar AB', '1'], ['De B a P (7 derecha, 3 arriba)', 'C(10, 3) = 120'], ['Total', '6 · 1 · 120 = 720']], cierre: 'Es el principio del producto aplicado a tramos.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Ejemplo 1', tex: '¿Cuántos caminos hay desde O hasta P que sean mínimos y que pasen por exactamente dos segmentos sombreados? <br><span class="anadido">La conferencia deja el ejemplo sin resolver, solo con la figura. La resolución de abajo es nuestra y está comprobada contando los 3003 caminos uno a uno.</span>' },
    { tipo: 'demo', titulo: 'Exactamente dos segmentos', plan: 'Propiedades: $P_1$ = pasa por AB, $P_2$ = por CD, $P_3$ = por EF, $P_4$ = por GH. Se calcula cada $S_k$ y se aplica $N(2)$.', pasos: [
      { texto: 'Un camino mínimo de O a P es una palabra con 10 letras R (derecha) y 5 U (arriba): $S_0 = \\binom{15}{5} = 3003$.', porque: 'Permutaciones con repetición, o elegir las 5 posiciones de las U.' },
      { texto: '$S_1$: por AB, $6 \\cdot 120 = 720$; por CD, $\\binom{6}{2}\\binom{8}{3} = 15 \\cdot 56 = 840$; por EF, $\\binom{8}{2}\\binom{6}{2} = 28 \\cdot 15 = 420$; por GH, $\\binom{9}{2}\\binom{5}{2} = 36 \\cdot 10 = 360$. $S_1 = 2340$.', porque: 'Tramo de O al principio del segmento, por el tramo del final del segmento a P.' },
      { texto: '$S_2$: AB y CD, $6 \\cdot 1 \\cdot 56 = 336$; AB y EF, $6 \\cdot 1 \\cdot 15 = 90$; AB y GH, $6 \\cdot 1 \\cdot 10 = 60$; CD y EF, $15 \\cdot 15 = 225$; CD y GH, $15 \\cdot 1 \\cdot 10 = 150$; EF y GH, 0. $S_2 = 861$.', porque: 'Se encadenan los tramos: O → primer segmento → segundo segmento → P. EF y GH son incompatibles: tras subir por EF el camino está en la fila 3, y GH empieza en la fila 2.' },
      { texto: '$S_3$: AB, CD, EF da $6 \\cdot 1 \\cdot 1 \\cdot 15 = 90$; AB, CD, GH da $6 \\cdot 1 \\cdot 1 \\cdot 10 = 60$; los que incluyen EF y GH, 0. $S_3 = 150$, y $S_4 = 0$.', porque: 'De B a C y de D a E hay un solo camino: seguir recto.' },
      { texto: '$N(2) = S_2 - \\binom{3}{1}S_3 + \\binom{4}{2}S_4 = 861 - 450 + 0 = 411$.', porque: 'Teorema de «exactamente $R$» con $R = 2$, $m = 4$.' },
    ] },
    { tipo: 'nota', titulo: 'Comprobación', texto: 'Repartiendo los 3003 caminos según cuántos segmentos sombreados usan: 1374 no usan ninguno, 1068 usan uno, 411 usan dos, 150 usan tres y ninguno usa los cuatro. La suma da 3003, y $S_1 = 1068 + 2 \\cdot 411 + 3 \\cdot 150 = 2340$, como debe ser.' },
  ],
  tecnicas: [
    { titulo: 'Caminos por puntos obligados', texto: 'Los caminos mínimos que pasan por un punto o un segmento se cuentan multiplicando los caminos de cada tramo.' },
    { titulo: 'Propiedades incompatibles', texto: 'Si dos propiedades no pueden darse a la vez, sus intersecciones valen 0 y la fórmula se simplifica mucho.' },
  ],
  retos: [
    { id: 'por-cd', tipo: 'calcular', enunciado: '¿Cuántos caminos mínimos de O a P pasan por CD?', respuesta: 840, pistas: ['De O a C: 4 derecha, 2 arriba. De D a P: 5 derecha, 3 arriba.'], explicacion: '$\\binom{6}{2}\\binom{8}{3} = 15 \\cdot 56 = 840$.' },
    { id: 'ninguno', tipo: 'calcular', enunciado: '¿Cuántos caminos mínimos no pasan por ningún segmento sombreado?', respuesta: 1374, pistas: ['$N(0) = S_0 - S_1 + S_2 - S_3 + S_4$.'], explicacion: '$3003 - 2340 + 861 - 150 + 0 = 1374$.' },
    { id: 'construye', tipo: 'manipular', enunciado: 'En el último paso de la escena, construye un camino completo de O a P que pase exactamente por dos segmentos sombreados.', cumple: (e) => { const p = puntos(e.estado.movs), f = p[p.length - 1]; return f[0] === W && f[1] === H && usados(e.estado.movs).length === 2; }, pendiente: (e) => `Ahora usa ${usados(e.estado.movs).length} y te faltan ${15 - e.estado.movs.length} pasos.`, pistas: ['Ir recto por la fila 2 desde A pasa por AB y CD.'], explicacion: 'Es uno de los 411.' },
    { id: 'incompatibles', tipo: 'elegir', enunciado: '¿Por qué ningún camino mínimo pasa a la vez por EF y GH?', opciones: ['Porque tras subir por EF el camino está en la fila 3 y no puede bajar a la fila 2', 'Porque EF y GH son paralelos', 'Porque están demasiado lejos', 'Sí que hay caminos así'], correcta: 0, explicacion: 'Un camino mínimo nunca baja. GH empieza en G, en la fila 2.' },
    { id: 'al-menos-uno', tipo: 'demostrar', enunciado: 'Calcula los caminos que pasan por al menos un segmento sombreado de dos formas distintas y comprueba que coinciden.', pistas: ['Una: $S_1 - S_2 + S_3 - S_4$. Otra: $S_0 - N(0)$.'], solucion: [
      { texto: 'Por inclusión-exclusión: $S_1 - S_2 + S_3 - S_4 = 2340 - 861 + 150 - 0 = 1629$.', porque: 'Fórmula de la unión.' },
      { texto: 'Por complemento: $3003 - 1374 = 1629$.', porque: '$N(0)$ cuenta los que no pasan por ninguno.' },
      { texto: 'También $N(1) + N(2) + N(3) + N(4) = 1068 + 411 + 150 + 0 = 1629$.', porque: 'Principio de la suma por número exacto de segmentos.' },
    ] },
  ],
};
