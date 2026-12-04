import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { euclides, mcd } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('2-5-al-reves');

/**
 * El método de la conferencia: A₁ = 1, B₁ = −q_k; A_{i+1} = B_i, B_{i+1} = A_i − q_{k−i}·B_i, con q_k el cociente
 * de la fila cuyo resto es el mcd. Al final, mcd = A·a + B·b.
 */
export function coeficientes(a, b) {
  const filas = euclides(a, b), k = filas.findIndex((f) => f.r === mcd(a, b));
  if (k < 0) return { filas, pasos: [{ A: 0, B: 1 }], k: -1 };            // b | a: el mcd es b = 0·a + 1·b
  const pasos = [{ A: 1, B: -filas[k].q }];
  for (let i = k - 1; i >= 0; i--) { const { A, B } = pasos[pasos.length - 1]; pasos.push({ A: B, B: A - filas[i].q * B }); }
  return { filas, pasos, k };
}

function escena(P, a, b, t, { alfa = 1 } = {}) {
  const { filas, pasos, k } = coeficientes(a, b), g = mcd(a, b), n = filas.length, dy = Math.min(44, 380 / n);
  filas.forEach((f, i) => {
    const y = 120 + i * dy, activa = k >= 0 && i === k - Math.min(pasos.length - 1, Math.floor(t)) ;
    P.push(texto(260, y, `${f.a} = ${f.q} · ${f.b} + ${f.r}`, { tam: Math.min(18, dy * 0.5), mono: true, color: f.r === g && i === k ? ORO : activa ? CIAN : TEXTO, alfa: alfa * (i <= k || k < 0 ? 1 : 0.35), brillo: activa ? 8 : 0 }));
    if (activa) P.push(caja(80, y - dy / 2 + 2, 360, dy - 4, { color: CIAN, radio: 8, alfa: alfa * 0.8, alfaRelleno: 0.06 }));
  });
  P.push(texto(260, 80, 'Euclides, de arriba abajo', { tam: 14, color: GRIS, alfa }));
  P.push(texto(820, 80, 'los coeficientes, de abajo arriba', { tam: 14, color: GRIS, alfa }));
  const vistos = Math.min(pasos.length, Math.floor(t) + 1);
  pasos.slice(0, vistos).forEach((p, i) => {
    const y = 120 + i * Math.min(44, 380 / pasos.length), ult = i === pasos.length - 1, ap = i === vistos - 1 ? ev(t - Math.floor(t), 0, 0.4) || (t >= pasos.length ? 1 : 0) : 1;
    P.push(texto(700, y, `A${i + 1} = ${p.A}`, { tam: 18, mono: true, color: ult ? ORO : CIAN, alfa: alfa * Math.max(ap, 0.001), ancla: 'l' }));
    P.push(texto(860, y, `B${i + 1} = ${p.B}`, { tam: 18, mono: true, color: ult ? ORO : VIOLETA, alfa: alfa * Math.max(ap, 0.001), ancla: 'l' }));
  });
  return { pasos, g };
}

export default {
  id: '2-5-al-reves',
  titulo: 'Euclides al revés',
  origen: 'El método de la Conferencia 2 para obtener, desde el algoritmo de Euclides, la combinación lineal que da el mcd, y su ejemplo con 3088 y 456.',
  pregunta: 'Ya sabemos que $(3088, 456) = 8$ y que el 8 se puede escribir como $3088x + 456y$. Pero ¿con qué $x$ e $y$? No vale probar al azar.',
  puente: 'Con los coeficientes de Bézout se resuelven las ecuaciones diofánticas, la siguiente parada.',
  escena: {
    id: 'al-reves', W: 1100, H: 620,
    entradas: [{ id: 'a', etiqueta: '$a$ (paso 5)', min: 2, max: 90, valor: 45 }, { id: 'b', etiqueta: '$b < a$', min: 1, max: 89, valor: 33, maxDe: (e) => e.a - 1 }],
    pasos: [
      { dur: 3000, texto: 'La tabla de Euclides para 3088 y 456. La fila en <span class="o">oro</span> es la última con resto distinto de cero: su resto es el mcd, 8.' },
      { dur: 3400, texto: 'De esa fila se despeja el mcd: $8 = 24 - 1 \\cdot 16$. Es una combinación de los dos números de la fila: $A_1 = 1$, $B_1 = -q_k = -1$.' },
      { dur: 7200, texto: 'Ahora se sube: el número más pequeño de la combinación (el 16) se sustituye por lo que vale según la fila de arriba. Los coeficientes cambian con la regla $A_{i+1} = B_i$, $B_{i+1} = A_i - q\\,B_i$. La fila activa sube una cada vez.' },
      { dur: 3600, texto: 'Al llegar arriba, la combinación es de los números originales: <span class="o">$8 = -22 \\cdot 3088 + 149 \\cdot 456$</span>. Compruébalo: $67944 - 67936 = 8$.' },
      { dur: (e) => 1200 * (coeficientes(e.a, Math.min(e.b, e.a - 1)).pasos.length + 1), texto: 'Con tus números: el mismo recorrido, de abajo arriba.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      if (paso <= 3) {
        const { pasos } = coeficientes(3088, 456), t = paso === 0 ? -1 : paso === 1 ? 0.9 : paso === 2 ? q(2) * (pasos.length - 1) : pasos.length;
        escena(P, 3088, 456, Math.max(t, 0), { alfa: ev(q(0), 0, 0.4) });
        if (paso === 1) P.push(tex(550, 560, R`8 = 24 - 1 \cdot 16`, { clave: 'desp', tam: 26, color: ORO, alfa: Math.max(0.001, ev(q(1), 0.3, 0.7)) }));
        if (paso === 3) P.push(tex(550, 560, R`8 = (-22) \cdot 3088 + 149 \cdot 456`, { clave: 'final', tam: 30, color: ORO, brillo: 12, alfa: Math.max(0.001, ev(q(3), 0.2, 0.6)) }));
        return P;
      }
      const a = e.a, b = Math.min(e.b, e.a - 1), { pasos, g } = escena(P, a, b, q(4) * pasos0(a, b));
      const f = pasos[pasos.length - 1];
      if (q(4) > 0.97) P.push(tex(550, 560, R`${g} = (${f.A}) \cdot ${a} + (${f.B}) \cdot ${b}`, { clave: `f${a}-${b}`, tam: 26, color: ORO, brillo: 10 }));
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 5, cambia $a$ y $b$ y comprueba la combinación final con una calculadora.</li><li>Si $b \\mid a$, no hay nada que subir: $(a, b) = b = 0 \\cdot a + 1 \\cdot b$.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'El algoritmo de Euclides baja hasta el mcd. Cada fila dice cómo se escribe un resto con los dos números de la fila anterior. Subiendo y sustituyendo, el mcd queda escrito con los dos números del principio.' },
    { tipo: 'ejemplo', texto: 'Con 45 y 33, cuyo mcd es 3:', tabla: [['12 = 1 · 9 + 3', '3 = 12 − 1 · 9'], ['33 = 2 · 12 + 9', '3 = 12 − (33 − 2 · 12) = 3 · 12 − 33'], ['45 = 1 · 33 + 12', '3 = 3 · (45 − 33) − 33 = 3 · 45 − 4 · 33']], cierre: '$3 \\cdot 45 - 4 \\cdot 33 = 135 - 132 = 3$.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'x', tipo: 'calcular', enunciado: 'Escribe $(26, 7) = 1$ como $26x + 7y$. ¿Cuánto vale $y$ si $x = 3$?', respuesta: -11, pistas: ['$26 \\cdot 3 = 78$, y hace falta llegar a 1.'], explicacion: '$78 + 7y = 1 \\Rightarrow y = -11$.' },
    { id: 'comprueba', tipo: 'calcular', enunciado: '¿Cuánto vale $-22 \\cdot 3088 + 149 \\cdot 456$?', respuesta: 8, pistas: ['$149 \\cdot 456 = 67944$.'], explicacion: '$67944 - 67936 = 8$.' },
    { id: 'largo', tipo: 'manipular', enunciado: 'En el paso 5, elige $a$ y $b$ con los que el método necesite al menos 6 filas de coeficientes.', cumple: (e) => coeficientes(e.a, Math.min(e.b, e.a - 1)).pasos.length >= 6, pendiente: (e) => `Ahora son ${coeficientes(e.a, Math.min(e.b, e.a - 1)).pasos.length}.`, pistas: ['Fibonacci otra vez: 89 y 55.'], explicacion: 'Cuantas más divisiones hace Euclides, más filas hay que subir.' },
    { id: 'por-que-sustituir', tipo: 'elegir', enunciado: 'En cada paso hacia arriba, ¿qué número se sustituye?', opciones: ['El más pequeño de la combinación, usando la fila donde aparece como resto', 'El más grande', 'El mcd', 'El cociente'], correcta: 0, explicacion: 'Así la combinación pasa a usar los dos números de una fila más arriba.' },
    { id: 'no-unica', tipo: 'demostrar', enunciado: 'Demuestra que si $d = ax_0 + by_0$, también $d = a(x_0 + b) + b(y_0 - a)$: los coeficientes no son únicos.', pistas: ['Desarrolla.'], solucion: [
      { texto: '$a(x_0 + b) + b(y_0 - a) = ax_0 + ab + by_0 - ab$.', porque: 'Distributiva.' },
      { texto: '$= ax_0 + by_0 = d$.', porque: 'Se cancela $ab$.' },
      { texto: 'Así hay infinitas parejas $(x, y)$: es la idea de la solución general de las diofánticas.', porque: 'Sumar $b$ a $x$ y restar $a$ a $y$ no cambia nada.' },
    ] },
  ],
};
const pasos0 = (a, b) => coeficientes(a, b).pasos.length;
