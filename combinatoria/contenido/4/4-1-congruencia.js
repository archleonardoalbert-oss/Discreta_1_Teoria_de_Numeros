import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO, mezcla } from '../../motor/colores.js';
import { linea, luz, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { hora, reloj } from '../../motor/reloj.js';
import { mod } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('4-1-congruencia');
const DESDE = -12, HASTA = 36, C = { x: 360, y: 320 };
/** Posición de v en la espiral: el ángulo es su hora, el radio crece una vuelta cada n. */
const espiral = (v, n) => hora(C.x, C.y, 50 + ((v - DESDE) / (HASTA - DESDE)) * 160, n, mod(v, n) + (v - Math.floor(v)));
const enRecta = (v) => [70 + ((v - DESDE) / (HASTA - DESDE)) * 960, 560];

export default {
  id: '4-1-congruencia',
  titulo: 'Congruencia: enrollar la recta',
  origen: 'La definición de congruencia de la Conferencia 4 (mismo resto al dividir entre n) y el teorema a ≡ b (mod n) si y solo si n | a − b.',
  pregunta: 'Si hoy es lunes, ¿qué día será dentro de 100 días? Para contestar no hace falta contar los 100: basta saber qué resto deja 100 al dividir entre 7.',
  puente: 'Todos los números que caen en la misma hora forman un grupo: una clase. La próxima parada.',
  escena: {
    id: 'congruencia', W: 1100, H: 620,
    entradas: [
      { id: 'n', etiqueta: 'horas $n$', min: 2, max: 12, valor: 7 },
      { id: 'a', etiqueta: '$a$', min: DESDE, max: HASTA, valor: 3 },
      { id: 'b', etiqueta: '$b$', min: DESDE, max: HASTA, valor: 24 },
    ],
    pasos: [
      { dur: 2600, texto: 'La recta de los enteros, con $a$ y $b$ marcados.' },
      { dur: 6000, texto: 'Ahora la <b>enrollamos</b> alrededor de un reloj de $n$ horas: cada $n$ números se da una vuelta completa. Cada entero cae en una hora: su <b>resto</b> al dividir entre $n$.' },
      { dur: 3800, texto: 'Si $a$ y $b$ caen en <span class="o">la misma hora</span>, son <b>congruentes módulo $n$</b>: $a \\equiv b \\pmod n$. Mismo resto, misma hora.' },
      { dur: 4400, texto: 'Ir de $a$ a $b$ por la espiral es dar vueltas completas: $b - a$ es un número entero de vueltas de $n$. Por eso $a \\equiv b \\pmod n$ si y solo si <span class="o">$n \\mid a - b$</span>.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], n = e.n, a = e.a, b = e.b, igual = mod(a, n) === mod(b, n);
      const u = paso === 0 ? 0 : paso === 1 ? ev(q(1), 0.05, 0.85) : 1;
      if (u > 0.3) reloj(P, C.x, C.y, 262, n, { alfa: ev(u, 0.3, 0.8), marcar: paso >= 2 ? { [mod(a, n)]: igual ? ORO : CIAN, [mod(b, n)]: igual ? ORO : VIOLETA } : {} });
      // el hilo: la recta que se enrolla
      const pts = [];
      for (let v = DESDE; v <= HASTA; v += 0.25) { const [x1, y1] = enRecta(v), [x2, y2] = espiral(v, n); pts.push([mix(x1, x2, u), mix(y1, y2, u)]); }
      P.push(trazo(pts, { color: GRIS, ancho: 1.2, alfa: 0.6 }));
      for (let v = DESDE; v <= HASTA; v++) {
        const [x1, y1] = enRecta(v), [x2, y2] = espiral(v, n), x = mix(x1, x2, u), y = mix(y1, y2, u);
        const esA = v === a, esB = v === b;
        if (esA || esB) continue;
        P.push(luz(x, y, { r: 2.6, color: v === 0 ? TEXTO : GRIS, alfa: 0.8, brillo: 0 }));
        if (u === 0 && v % 4 === 0) P.push(texto(x, y + 18, String(v), { tam: 11, color: GRIS }));
      }
      [[a, CIAN, 'a'], [b, VIOLETA, 'b']].forEach(([v, col, nom]) => {
        const [x1, y1] = enRecta(v), [x2, y2] = espiral(v, n);
        P.push(orbe(mix(x1, x2, u), mix(y1, y2, u), String(v), { r: 16, color: paso >= 2 && igual ? ORO : col, brillo: 16 }));
      });
      if (u === 0) P.push(texto(550, 600, 'la recta de los enteros', { tam: 14, color: GRIS }));
      const xT = 760;
      if (paso >= 1 && u >= 1) {
        P.push(texto(xT, 140, `${a} cae en la hora ${mod(a, n)}`, { tam: 18, color: CIAN, ancla: 'l' }));
        P.push(texto(xT, 175, `${b} cae en la hora ${mod(b, n)}`, { tam: 18, color: VIOLETA, ancla: 'l' }));
      }
      if (paso >= 2) P.push(tex(xT, 250, igual ? R`${a} \equiv ${b} \pmod{${n}}` : R`${a} \not\equiv ${b} \pmod{${n}}`, { clave: `c${a}${b}${n}`, tam: 26, color: igual ? ORO : ROSA, ancla: 'l', brillo: igual ? 10 : 0, alfa: Math.max(0.001, paso === 2 ? ev(q(2), 0.2, 0.5) : 1) }));
      if (paso === 3) {
        const d = b - a;
        P.push(tex(xT, 330, R`${b} - ${a < 0 ? `(${a})` : a} = ${d} ${igual ? '=' : R`\ne`} ${igual ? R`${d / n}\cdot ${n}` : R`k \cdot ${n}`}`, { clave: `d${a}${b}${n}`, tam: 22, color: TEXTO, ancla: 'l', alfa: Math.max(0.001, ev(q(3), 0.2, 0.5)) }));
        P.push(texto(xT, 390, igual ? `${Math.abs(d / n)} vueltas completas: ${n} | ${d}` : `no son vueltas completas: ${n} ∤ ${d}`, { tam: 17, color: igual ? ORO : ROSA, ancla: 'l', alfa: ev(q(3), 0.5, 0.8) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Con $n = 7$ (los días de la semana), mueve $b$: cae en la hora de $a$ cada 7 pasos.</li><li>Prueba con $a$ negativo: $-4$ cae en la misma hora que $3$ en el reloj de 7.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Enrollar la recta en un reloj de $n$ horas hace que cada entero caiga en la hora de su resto. Dos números son congruentes si caen en la misma hora. Ir de uno a otro es dar vueltas completas, así que su diferencia es múltiplo de $n$.' },
    { tipo: 'ejemplo', texto: 'En el reloj de 7:', tabla: [['3, 10, 17, 24', 'todos caen en la hora 3'], ['−4', 'también: −4 = 7 · (−1) + 3'], ['24 − 3 = 21', '= 3 · 7: tres vueltas'], ['100', '100 = 14 · 7 + 2: hora 2']], cierre: 'Dentro de 100 días, dos días después del de hoy en la semana.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'hora', tipo: 'calcular', enunciado: '¿En qué hora del reloj de 12 cae 100?', respuesta: 4, pistas: ['$100 = 8 \\cdot 12 + 4$.'], explicacion: '$100 \\equiv 4 \\pmod{12}$.' },
    { id: 'negativo', tipo: 'calcular', enunciado: '¿En qué hora del reloj de 5 cae $-13$?', respuesta: 2, pistas: ['$-13 = 5 \\cdot (-3) + 2$.'], explicacion: 'El resto tiene que estar entre 0 y 4: es 2.' },
    { id: 'misma', tipo: 'manipular', enunciado: 'En la escena, con $n = 9$, coloca $a$ y $b$ en la misma hora con $b - a \\ge 27$.', cumple: (e) => e.n === 9 && e.b - e.a >= 27 && mod(e.a, 9) === mod(e.b, 9), pendiente: (e) => (e.n !== 9 ? 'Pon $n = 9$.' : `Ahora ${e.a} y ${e.b} están en las horas ${mod(e.a, 9)} y ${mod(e.b, 9)}.`), pistas: ['Tres vueltas o más.'], explicacion: 'Por ejemplo $a = 0$, $b = 27$.' },
    { id: 'def', tipo: 'elegir', enunciado: '¿Cuál de estas es equivalente a $a \\equiv b \\pmod n$?', opciones: ['$n \\mid a - b$', '$a \\mid b$', '$n \\mid a + b$', '$a - b < n$'], correcta: 0, explicacion: 'Mismo resto si y solo si la diferencia es múltiplo de $n$.' },
    { id: 'demo', tipo: 'demostrar', enunciado: 'Demuestra que si $a$ y $b$ dejan el mismo resto $r$ al dividir entre $n$, entonces $n \\mid a - b$.', pistas: ['Escribe las dos divisiones.'], solucion: [
      { texto: '$a = q_1 n + r$ y $b = q_2 n + r$.', porque: 'Algoritmo de la división, con el mismo $r$.' },
      { texto: '$a - b = (q_1 - q_2) n$.', porque: 'Los restos se cancelan.' },
      { texto: 'Así que $n \\mid a - b$.', porque: 'Es un múltiplo de $n$: vueltas completas.' },
    ] },
  ],
};
