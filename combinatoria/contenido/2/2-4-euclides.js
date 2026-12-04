import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { euclides, mcd } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('2-4-euclides');
const VISTA = { x0: 50, y0: 70, w: 720, h: 470 };

/**
 * Los cuadrados de Euclides en el rectángulo a × b: en cada fila del algoritmo se quitan q cuadrados de lado igual al
 * lado corto. Devuelve los cuadrados (con su fila) y el rectángulo que queda antes de cada fila.
 */
export function cuadrados(a, b) {
  const filas = euclides(a, b), cs = [], rects = [];
  let x = 0, y = 0, w = a, h = b;
  filas.forEach((f, k) => {
    rects.push({ x, y, w, h });
    const s = Math.min(w, h), horiz = w >= h;
    for (let i = 0; i < f.q; i++) cs.push({ x: horiz ? x + i * s : x, y: horiz ? y : y + i * s, s, k });
    if (horiz) { x += f.q * s; w -= f.q * s; } else { y += f.q * s; h -= f.q * s; }
  });
  rects.push({ x, y, w: Math.max(w, 0), h: Math.max(h, 0) });
  return { filas, cs, rects };
}

/** Cámara: escala y desplazamiento para que el rectángulo r ocupe la vista. */
const encuadre = (r) => { const s = Math.min(VISTA.w / r.w, VISTA.h / r.h) * 0.92; return { s, cx: r.x + r.w / 2, cy: r.y + r.h / 2 }; };
function camara(rects, t) {
  const k = Math.min(rects.length - 2, Math.floor(t)), f = ev(t - k, 0.55, 1);
  const A = encuadre(rects[Math.max(0, k)]), B = encuadre(rects[Math.min(rects.length - 2, k + 1)]);
  return { s: Math.exp(mix(Math.log(A.s), Math.log(B.s), f)), cx: mix(A.cx, B.cx, f), cy: mix(A.cy, B.cy, f) };
}

function dibujar(P, a, b, t, { alfa = 1, final = false } = {}) {
  const { filas, cs, rects } = cuadrados(a, b), cam = final ? encuadre(rects[0]) : camara(rects, t);
  const W = (v) => VISTA.x0 + VISTA.w / 2 + (v - cam.cx) * cam.s, H = (v) => VISTA.y0 + VISTA.h / 2 + (v - cam.cy) * cam.s;
  P.push(caja(W(0), H(0), a * cam.s, b * cam.s, { color: GRIS, radio: 2, alfa: alfa * 0.6, alfaRelleno: 0.02, brillo: 0 }));
  const g = mcd(a, b), n = filas.length;
  cs.forEach((c) => {
    const f = c.k / Math.max(1, n - 1), visible = final ? 1 : ev(t - c.k, 0, 0.4);
    if (visible <= 0) return;
    const x = W(c.x), y = H(c.y), s = c.s * cam.s, col = c.s === g ? ORO : mezcla(CIAN, VIOLETA, f);
    if (x > 1100 || y > 620 || x + s < 0 || y + s < 0) return;
    P.push(caja(x + 1, y + 1, Math.max(1, s - 2), Math.max(1, s - 2), { color: col, radio: Math.min(8, s * 0.1), alfa: alfa * visible, alfaRelleno: c.s === g ? 0.3 : 0.1, brillo: c.s === g ? 16 : 4 }));
    if (s > 34 && x + s / 2 > VISTA.x0 + 20 && x + s / 2 < VISTA.x0 + VISTA.w - 20 && y + s / 2 > VISTA.y0 && y + s / 2 < VISTA.y0 + VISTA.h) P.push(texto(x + s / 2, y + s / 2, String(c.s), { tam: Math.min(22, s * 0.3), color: c.s === g ? ORO : TEXTO, alfa: alfa * visible }));
  });
  // la tabla de divisiones
  filas.forEach((f, k) => {
    const on = final || t >= k, y = 110 + k * Math.min(40, 420 / n);
    P.push(texto(930, y, `${f.a} = ${f.q} · ${f.b} + ${f.r}`, { tam: Math.min(18, 300 / n + 6), mono: true, color: f.r === 0 ? ORO : TEXTO, alfa: on ? alfa : 0.15 }));
  });
  return { g, n };
}

export default {
  id: '2-4-euclides',
  titulo: 'Algoritmo de Euclides',
  origen: 'El Algoritmo de Euclides de la Conferencia 2, el resultado (a, b) = (b, r) en que se apoya, y su ejemplo con 3088 y 456.',
  pregunta: 'Un suelo de 3088 × 456 baldosas pequeñas. Quieres cubrirlo con baldosas cuadradas, todas iguales y lo más grandes posible, sin cortar ninguna. ¿De qué tamaño?',
  puente: 'Euclides da el mcd. Recorrido al revés, da también los coeficientes para escribirlo como combinación de $a$ y $b$.',
  escena: {
    id: 'euclides', W: 1100, H: 620,
    entradas: [{ id: 'a', etiqueta: '$a$', min: 2, max: 90, valor: 45 }, { id: 'b', etiqueta: '$b < a$', min: 1, max: 89, valor: 33, maxDe: (e) => e.a - 1 }],
    pasos: [
      { dur: 2600, texto: 'Un rectángulo de $a \\times b$. A la derecha irá la tabla de divisiones del algoritmo.' },
      { dur: (e) => 1500 * euclides(e.a, Math.min(e.b, e.a - 1)).length + 800, texto: 'Se quitan tantos cuadrados de lado $b$ como quepan: son $q_1$, y queda un rectángulo de $r_1 \\times b$. Con ese se repite. La cámara sigue al rectángulo que queda. <span class="o">Cuando un cuadrado cabe justo</span>, el algoritmo termina.' },
      { dur: 4200, texto: 'El último cuadrado, en <span class="o">oro</span>, mide el mcd. Cabe justo en el anterior, y por tanto en el de antes… y en todo el rectángulo: es el cuadrado más grande que lo cubre sin cortar.' },
      { dur: 4400, texto: 'La clave es $(a, b) = (b, r)$: quitar cuadrados de lado $b$ no cambia lo que miden en común, porque $r = a - qb$. Cada fila de la tabla tiene el mismo mcd que la anterior.' },
      { dur: 12500, texto: 'El ejemplo de la conferencia: $3088 \\times 456$. Los cuadrados se vuelven diminutos, así que la cámara se acerca cada vez más. El último mide <span class="o">8</span>: $(3088, 456) = 8$.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], a = e.a, b = Math.min(e.b, e.a - 1);
      if (paso === 4) { dibujar(P, 3088, 456, q(4) * cuadrados(3088, 456).filas.length); if (q(4) > 0.97) P.push(tex(550, 590, R`(3088, 456) = 8`, { clave: 'c3088', tam: 26, color: ORO, brillo: 10 })); return P; }
      const n = cuadrados(a, b).filas.length, t = paso === 0 ? -1 : paso === 1 ? q(1) * n : n;
      const { g } = dibujar(P, a, b, t, { alfa: ev(q(0), 0, 0.4), final: paso >= 2 });
      if (paso === 2) P.push(tex(550, 590, R`(${a}, ${b}) = ${g}`, { clave: `g${a}-${b}`, tam: 28, color: ORO, brillo: 10, alfa: Math.max(0.001, ev(q(2), 0.3, 0.7)) }));
      if (paso === 3) P.push(tex(550, 590, R`(a, b) = (b, r) = (r_1, r_2) = \cdots = ${g}`, { clave: 'cad', tam: 24, color: ORO, alfa: Math.max(0.001, ev(q(3), 0.2, 0.6)) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $a$ y $b$: con números consecutivos (como 34 y 33) el último cuadrado mide 1.</li><li>Prueba dos números de Fibonacci, como 89 y 55: el algoritmo da el máximo de vueltas, quitando un solo cuadrado cada vez.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Para encontrar la baldosa cuadrada más grande que cubre un rectángulo, quita los cuadrados más grandes posibles y repite con lo que sobra. Lo que mide al rectángulo pequeño mide también al grande, porque el grande es el pequeño más cuadrados. El último cuadrado que cabe justo es el mcd.' },
    { tipo: 'ejemplo', texto: 'Con 45 y 33:', tabla: [['45 = 1 · 33 + 12', 'un cuadrado de 33'], ['33 = 2 · 12 + 9', 'dos de 12'], ['12 = 1 · 9 + 3', 'uno de 9'], ['9 = 3 · 3 + 0', 'tres de 3, justos']], cierre: '$(45, 33) = 3$.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'g', tipo: 'calcular', enunciado: 'Calcula $(252, 198)$ con el algoritmo de Euclides.', respuesta: 18, pistas: ['$252 = 1 \\cdot 198 + 54$.'], explicacion: '$252 = 1 \\cdot 198 + 54$, $198 = 3 \\cdot 54 + 36$, $54 = 1 \\cdot 36 + 18$, $36 = 2 \\cdot 18$.' },
    { id: 'pasos', tipo: 'calcular', enunciado: '¿Cuántas divisiones hace el algoritmo con 3088 y 456?', respuesta: 7, pistas: ['Mira la tabla del último paso.'], explicacion: '3088, 456, 352, 104, 40, 24, 16, 8: siete divisiones.' },
    { id: 'fibonacci', tipo: 'manipular', enunciado: 'En la escena, elige $a$ y $b$ con los que el algoritmo haga al menos 8 divisiones.', cumple: (e) => euclides(e.a, Math.min(e.b, e.a - 1)).length >= 8, pendiente: (e) => `Ahora hace ${euclides(e.a, Math.min(e.b, e.a - 1)).length}.`, pistas: ['Los números de Fibonacci: 89 y 55.'], explicacion: 'Con 89 y 55 hace 9: cada vez cabe un solo cuadrado.' },
    { id: 'resto', tipo: 'elegir', enunciado: '¿Por qué $(a, b) = (b, r)$ si $a = qb + r$?', opciones: ['Porque un divisor común de $a$ y $b$ divide a $r = a - qb$, y uno de $b$ y $r$ divide a $a = qb + r$', 'Porque $r < b$', 'Porque $q$ es único', 'Solo vale si $r = 0$'], correcta: 0, explicacion: 'Tienen exactamente los mismos divisores comunes.' },
    { id: 'termina', tipo: 'demostrar', enunciado: 'Demuestra que el algoritmo de Euclides siempre termina.', pistas: ['Mira la sucesión de restos.'], solucion: [
      { texto: 'Los restos cumplen $b > r_1 > r_2 > \\cdots \\ge 0$.', porque: 'Cada resto es menor que el divisor de su fila.' },
      { texto: 'Una sucesión estrictamente decreciente de enteros no negativos es finita.', porque: 'Buen orden: no hay infinitos enteros entre 0 y $b$.' },
      { texto: 'Así que algún resto es 0, y ahí termina.', porque: 'Como mucho tras $b$ divisiones.' },
    ] },
  ],
};
