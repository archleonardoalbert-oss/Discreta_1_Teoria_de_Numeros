import { CIAN, GRIS, ORO, VIOLETA, ROSA, BLANCO } from '../../motor/colores.js';
import { caja, linea, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { combinaciones, subconjuntos } from '../../nucleo/cuentas.js';

const R = String.raw;

export function tablero(m, n) {
  const s = Math.min(460 / n, 340 / m), W = s * n, H = s * m, x0 = 330 - W / 2, y0 = 300 - H / 2;
  return { s, x0, y0, W, H, vx: (j) => x0 + j * s, hy: (i) => y0 + i * s };
}
/** La línea más cercana al clic, si está a menos de 12 px. */
function lineaCercana(T, m, n, [x, y]) {
  const dentroY = y > T.y0 - 14 && y < T.y0 + T.H + 14, dentroX = x > T.x0 - 14 && x < T.x0 + T.W + 14;
  let mejor = null, d = 12;
  if (dentroY) for (let j = 0; j <= n; j++) { const dd = Math.abs(x - T.vx(j)); if (dd < d) { d = dd; mejor = { eje: 'v', k: j }; } }
  if (dentroX) for (let i = 0; i <= m; i++) { const dd = Math.abs(y - T.hy(i)); if (dd < d) { d = dd; mejor = { eje: 'h', k: i }; } }
  return mejor;
}

export default {
  id: '7-7-rectangulos',
  titulo: 'Rectángulos de un tablero',
  origen: 'Ejemplo de la Conferencia 7: ¿cuántos rectángulos hay en un tablero de $m \\times n$?',
  pregunta: 'En un tablero de $m$ filas y $n$ columnas, ¿cuántos rectángulos hay? No solo las casillas: también los de 2 × 3, los que ocupan todo el tablero…',
  puente: 'Ya has visto las tres formas de contar en acción. La siguiente parada las pone una al lado de la otra para que no las vuelvas a confundir.',
  escena: {
    id: 'rectangulos', W: 1100, H: 620,
    entradas: [
      { id: 'm', etiqueta: 'filas $m$', min: 1, max: 6, valor: 3 },
      { id: 'n', etiqueta: 'columnas $n$', min: 1, max: 6, valor: 4 },
    ],
    estadoInicial: () => ({ v: [], h: [] }),
    alCambiarEntrada(e) { e.estado.v = e.estado.v.filter((k) => k <= e.n); e.estado.h = e.estado.h.filter((k) => k <= e.m); },
    alClic(e, pos) {
      const T = tablero(e.m, e.n), l = lineaCercana(T, e.m, e.n, pos);
      if (!l) return false;
      const lista = e.estado[l.eje], i = lista.indexOf(l.k);
      if (i >= 0) lista.splice(i, 1); else { lista.push(l.k); if (lista.length > 2) lista.shift(); }
      return true;
    },
    pasos: [
      { dur: 2400, texto: 'Un tablero de 3 × 4. Tiene <span class="v">5 líneas verticales</span> y <span class="v">4 horizontales</span>: una más que columnas y filas.' },
      { dur: 3000, texto: 'Un rectángulo cualquiera, en <span class="o">oro</span>. Sus cuatro bordes son <em>dos líneas verticales y dos horizontales</em> del tablero.' },
      { dur: 3800, texto: '¿Importa el orden de las dos verticales? Si las intercambias, sale <em>el mismo</em> rectángulo: no importa. Son combinaciones: $\\binom{5}{2} = 10$ pares de verticales.' },
      { dur: 3400, texto: 'Lo mismo con las horizontales: $\\binom{4}{2} = 6$ pares.' },
      { dur: 5200, texto: 'Cada par vertical con cada par horizontal da un rectángulo distinto, y todos salen así. Por el principio del producto: <span class="o">$\\binom{5}{2}\\binom{4}{2} = 60$</span>.' },
    ],
    primitivas({ q, paso, p, e }) {
      const m = paso >= 4 ? e.m : 3, n = paso >= 4 ? e.n : 4, T = tablero(m, n), P = [];
      const ap = ev(q(0), 0, 0.5);
      const paresV = subconjuntos(n + 1, 2), paresH = subconjuntos(m + 1, 2);
      // ¿qué rectángulo se ve ahora?
      let rv = null, rh = null, marcaV = [], marcaH = [];
      const elegidoV = e.estado.v.length === 2 ? [...e.estado.v].sort((a, b) => a - b) : null, elegidoH = e.estado.h.length === 2 ? [...e.estado.h].sort((a, b) => a - b) : null;
      if (paso === 1) { rv = [1, 3]; rh = [0, 2]; }
      if (paso === 2) {
        // primero se intercambian las verticales (y el rectángulo no cambia); después desfilan todos los pares
        const t = q(2);
        if (t < 0.4) { rv = [1, 3]; rh = [0, 2]; }
        else { const k = Math.min(paresV.length - 1, Math.floor(ev(t, 0.42, 0.95) * paresV.length)); marcaV = paresV[k]; }
      }
      if (paso === 3) { const k = Math.min(paresH.length - 1, Math.floor(ev(q(3), 0.05, 0.9) * paresH.length)); marcaH = paresH[k]; }
      let contador = 0;
      if (paso === 4) {
        const total = paresV.length * paresH.length, t = ev(q(4), 0.05, 0.8);
        if (elegidoV && elegidoH && q(4) >= 1) { rv = elegidoV; rh = elegidoH; }
        else if (q(4) < 1 || !(e.estado.v.length || e.estado.h.length)) {
          const k = Math.min(total - 1, Math.floor(t * total));
          rv = paresV[Math.floor(k / paresH.length)]; rh = paresH[k % paresH.length]; contador = q(4) >= 1 ? total : k + 1;
        }
        if (q(4) >= 1 && elegidoV && elegidoH) contador = total;
      }
      if (rv && rh) P.push(caja(T.vx(rv[0]), T.hy(rh[0]), T.vx(rv[1]) - T.vx(rv[0]), T.hy(rh[1]) - T.hy(rh[0]), { color: ORO, relleno: ORO, alfaRelleno: 0.16, radio: 2, brillo: 16, ancho: 2.4 }));
      // líneas del tablero
      for (let j = 0; j <= n; j++) {
        const sel = (rv && rv.includes(j)) || marcaV.includes(j) || (paso === 4 && q(4) >= 1 && e.estado.v.includes(j));
        P.push(linea([T.vx(j), T.y0], [T.vx(j), T.y0 + T.H], { color: sel ? ORO : VIOLETA, ancho: sel ? 3 : 1.4, alfa: ap * (sel ? 1 : 0.6), brillo: sel ? 12 : 4, hasta: ev(q(0), j * 0.05, 0.4 + j * 0.05) }));
        P.push(texto(T.vx(j), T.y0 + T.H + 22, String(j + 1), { tam: 14, color: sel ? ORO : VIOLETA, alfa: ap }));
      }
      for (let i = 0; i <= m; i++) {
        const sel = (rh && rh.includes(i)) || marcaH.includes(i) || (paso === 4 && q(4) >= 1 && e.estado.h.includes(i));
        P.push(linea([T.x0, T.hy(i)], [T.x0 + T.W, T.hy(i)], { color: sel ? ORO : VIOLETA, ancho: sel ? 3 : 1.4, alfa: ap * (sel ? 1 : 0.6), brillo: sel ? 12 : 4, hasta: ev(q(0), 0.2 + i * 0.05, 0.6 + i * 0.05) }));
        P.push(texto(T.x0 - 22, T.hy(i), String(i + 1), { tam: 14, color: sel ? ORO : VIOLETA, alfa: ap }));
      }
      // el intercambio del paso 2: dos flechas que cruzan y el rótulo «el mismo»
      if (paso === 2 && q(2) < 0.42) {
        const t = ev(q(2), 0.05, 0.35), y = T.y0 - 26;
        P.push(texto(T.vx(1) + (T.vx(3) - T.vx(1)) * t, y, '2', { tam: 18, color: ORO }));
        P.push(texto(T.vx(3) - (T.vx(3) - T.vx(1)) * t, y, '4', { tam: 18, color: ORO }));
        P.push(texto(330, T.y0 + T.H + 52, t > 0.95 ? '{2, 4} = {4, 2}: el mismo rectángulo' : '', { tam: 16, color: ORO }));
      }
      // panel de la derecha: las cuentas
      const xP = 820;
      const fV = paso >= 2 ? (paso === 2 ? ev(q(2), 0.42, 0.6) : 1) : 0, fH = paso >= 3 ? (paso === 3 ? ev(q(3), 0, 0.2) : 1) : 0;
      P.push(texto(xP, 150, 'PARES DE VERTICALES', { tam: 12, color: VIOLETA, espaciado: 1.3, alfa: fV }));
      P.push(tex(xP, 188, R`\binom{${n + 1}}{2} = ${combinaciones(n + 1, 2)}`, { clave: 'pv', tam: 26, color: ORO, alfa: Math.max(0.001, fV), brillo: 8 }));
      if (paso === 2 && marcaV.length) P.push(texto(xP, 226, `{${marcaV.map((x) => x + 1).join(', ')}}`, { tam: 18, color: ORO, mono: true }));
      P.push(texto(xP, 280, 'PARES DE HORIZONTALES', { tam: 12, color: VIOLETA, espaciado: 1.3, alfa: fH }));
      P.push(tex(xP, 318, R`\binom{${m + 1}}{2} = ${combinaciones(m + 1, 2)}`, { clave: 'ph', tam: 26, color: ORO, alfa: Math.max(0.001, fH), brillo: 8 }));
      if (paso === 3 && marcaH.length) P.push(texto(xP, 356, `{${marcaH.map((x) => x + 1).join(', ')}}`, { tam: 18, color: ORO, mono: true }));
      if (paso === 4) {
        P.push(texto(xP, 420, contador ? String(contador) : '', { tam: 56, color: ORO, brillo: 14 }));
        P.push(texto(xP, 462, 'rectángulos', { tam: 15, color: GRIS }));
        P.push(tex(xP, 520, R`\binom{${n + 1}}{2}\binom{${m + 1}}{2} = ${combinaciones(n + 1, 2) * combinaciones(m + 1, 2)}`, { clave: 'tot', tam: 24, color: ORO, brillo: 10, alfa: Math.max(0.001, ev(q(4), 0.8, 1)) }));
        if (q(4) >= 1) P.push(texto(330, T.y0 + T.H + 54, elegidoV && elegidoH ? 'tu rectángulo' : 'haz clic en dos líneas verticales y dos horizontales', { tam: 14, color: GRIS }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia filas y columnas: la cuenta se actualiza.</li><li>Haz clic en dos líneas verticales y dos horizontales: se dibuja su rectángulo. Un clic en una línea marcada la desmarca.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Contar rectángulos parece difícil porque los hay de todos los tamaños. El truco es mirarlos de otra forma: un rectángulo <b>es</b> una elección de 2 líneas verticales y 2 horizontales. Y elegir líneas sí sabemos contarlo.' },
    { tipo: 'ejemplo', texto: 'Tablero de 3 × 4:', tabla: [['Líneas verticales', '5', '$\\binom{5}{2} = 10$ pares'], ['Líneas horizontales', '4', '$\\binom{4}{2} = 6$ pares']], cierre: '$10 \\cdot 6 = 60$ rectángulos. Fíjate: las casillas de 1 × 1 son solo 12 de ellos.' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Ejemplo', tex: '¿Cuántos rectángulos hay en un tablero de $m \\times n$? Son $n + 1$ líneas verticales y $m + 1$ líneas horizontales. Entonces hay que <span class="corregido" title="En el PDF: «escojer»">escoger</span> dos líneas verticales y dos líneas horizontales por cada posible rectángulo. En estos casos no importa el orden, por tanto son combinaciones de 2. Entonces sería $\\binom{n+1}{2}\\binom{m+1}{2}$.' },
    { tipo: 'demo', titulo: 'Por qué es una biyección', plan: 'La conferencia lo da por visto. Se comprueba que la correspondencia «rectángulo ↔ dos pares de líneas» es biyectiva.<span class="anadido">Justificación añadida.</span>', pasos: [
      { texto: 'A cada rectángulo le asociamos el par de sus bordes verticales y el par de sus bordes horizontales.', porque: 'Los lados de un rectángulo del tablero siempre van por líneas del tablero.' },
      { texto: 'Dos rectángulos distintos dan pares distintos.', porque: 'Un rectángulo queda determinado por sus cuatro lados: inyectiva.' },
      { texto: 'Dos verticales distintas y dos horizontales distintas cualesquiera encierran un rectángulo.', porque: 'Sobreyectiva. Hacen falta líneas <em>distintas</em>: por eso son subconjuntos de tamaño 2, no pares con repetición.' },
      { texto: 'Por el principio del producto, hay $\\binom{n+1}{2}\\binom{m+1}{2}$ rectángulos.', porque: 'Elegir el par vertical y el horizontal son dos decisiones independientes.' },
    ] },
  ],
  tecnicas: [
    { titulo: 'Describe el objeto con lo que lo determina', texto: 'Un rectángulo, por sus bordes; un camino, por sus giros; un comité, por sus miembros. Si la descripción es única, contar descripciones es contar objetos.' },
    { titulo: 'La prueba del intercambio, otra vez', texto: 'Intercambiar las dos verticales deja el mismo rectángulo: el orden no importa, así que son combinaciones.' },
  ],
  retos: [
    { id: 'ajedrez', tipo: 'calcular', enunciado: '¿Cuántos rectángulos hay en un tablero de ajedrez de 8 × 8?', respuesta: 1296, pistas: ['9 líneas en cada dirección.', '$\\binom{9}{2}^2$.'], explicacion: '$\\binom{9}{2} = 36$, y $36^2 = 1296$.' },
    { id: 'mi-rectangulo', tipo: 'manipular', enunciado: 'En un tablero de 4 × 5, marca con clics el rectángulo de las columnas 2 a 4 y las filas 1 a 3 (es decir, entre las líneas verticales 2 y 5 y las horizontales 1 y 4).', cumple: (e) => e.m === 4 && e.n === 5 && [...e.estado.v].sort().join() === '1,4' && [...e.estado.h].sort().join() === '0,3', pendiente: (e) => (e.m !== 4 || e.n !== 5 ? 'Primero pon 4 filas y 5 columnas.' : 'Marca las líneas verticales 2 y 5, y las horizontales 1 y 4.'), pistas: ['Las líneas están numeradas: las verticales abajo, las horizontales a la izquierda.'], explicacion: 'Un rectángulo, cuatro líneas.' },
    { id: 'casillas', tipo: 'elegir', enunciado: '¿Por qué no basta con contar las $m \\cdot n$ casillas?', opciones: ['Porque las casillas no son rectángulos', 'Porque también hay rectángulos formados por varias casillas', 'Porque hay que dividir entre 2', 'Sí basta'], correcta: 1, explicacion: 'Las casillas son solo los rectángulos de 1 × 1.' },
    { id: 'cuadrados', tipo: 'calcular', enunciado: 'Un reto más: ¿cuántos de los rectángulos de un tablero de 3 × 3 son cuadrados?', respuesta: 14, pistas: ['Cuenta por tamaño: los de 1 × 1, los de 2 × 2 y los de 3 × 3.', '$9 + 4 + 1$.'], explicacion: '9 de 1 × 1, 4 de 2 × 2 y 1 de 3 × 3: 14. Aquí ya no basta con elegir líneas: los lados tienen que medir lo mismo.' },
  ],
};
