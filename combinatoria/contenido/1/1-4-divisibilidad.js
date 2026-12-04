import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { caja, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { recta, salto } from '../../motor/recta.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('1-4-divisibilidad');
const Y = 380;

/** Saltos de tamaño a desde 0 hacia b: cuántos caben y si se cae justo en b. */
export const saltosHasta = (a, b) => ({ q: Math.floor(b / a), exacto: b % a === 0 });

export default {
  id: '1-4-divisibilidad',
  titulo: 'Dividir es saltar',
  origen: 'La definición de divisibilidad de la Conferencia 1 y sus tres primeras propiedades: todo a ≠ 0 divide a 0, un divisor no supera al número, y la transitividad.',
  pregunta: '¿Qué significa de verdad que 3 divida a 12, pero no a 13? ¿Se puede ver sin hacer ninguna división?',
  puente: '¿Y cuando los saltos no caen justo? Siempre sobra un trozo más pequeño que el salto: el algoritmo de la división, en la próxima parada.',
  escena: {
    id: 'divisibilidad', W: 1100, H: 620,
    entradas: [
      { id: 'a', etiqueta: 'salto $a$', min: 1, max: 9, valor: 3 },
      { id: 'b', etiqueta: 'destino $b$', min: 1, max: 36, valor: 12 },
    ],
    pasos: [
      { dur: (e) => 600 + 380 * Math.ceil(e.b / e.a), texto: '$a \\mid b$ significa que existe un entero $q$ con $b = a \\cdot q$. En la recta: saltando de $a$ en $a$ desde el 0, <span class="o">se cae justo en $b$</span>. El número de saltos es $q$.' },
      { dur: 3000, texto: 'Si los saltos <span class="r">se pasan</span> sin caer en $b$, entonces $a \\nmid b$. Mueve $a$ y $b$: el destino se pinta de oro solo cuando los saltos caen justo.' },
      { dur: 2800, texto: 'Todo $a \\neq 0$ divide a $0$: con <b>cero saltos</b> ya estás en el 0. $0 = a \\cdot 0$.' },
      { dur: 3000, texto: 'Si $b \\mid a$ y $a \\neq 0$, hace falta <em>al menos un salto</em> completo de tamaño $|b|$ para llegar a $a$: por eso $|a| \\ge |b|$. Un divisor nunca es más grande que el número.' },
      { dur: 5200, texto: '<b>Transitividad</b>: si los saltos de $a$ caen justo en $b$, y los de $b$ caen justo en $c$, cada salto grande está hecho de saltos pequeños. Los saltos de $a$ caen justo en $c$: $a \\mid c$.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], a = e.a, b = e.b;
      if (paso <= 1) {
        const hasta = Math.max(b + a, 12), X = recta(P, { desde: 0, hasta, y: Y, cada: hasta > 24 ? 2 : 1, resaltar: { [b]: b % a === 0 ? ORO : ROSA } });
        const { q: n, exacto } = saltosHasta(a, b), total = exacto ? n : n + 1;
        for (let k = 0; k < total; k++) {
          const t = paso === 0 ? ev(q(0), (k / total) * 0.9, ((k + 1) / total) * 0.9) : 1, pasa = !exacto && k === total - 1;
          salto(P, X, k * a, (k + 1) * a, Y, { t, color: pasa ? ROSA : ORO });
        }
        P.push(luz(X(b), Y, { r: 9, color: exacto ? ORO : ROSA, brillo: 18 }));
        P.push(texto(X(b), Y + 52, `b = ${b}`, { tam: 16, color: exacto ? ORO : ROSA }));
        const fin = paso === 1 || q(0) > 0.95;
        if (fin) P.push(tex(550, 540, exacto ? R`${b} = ${a} \cdot ${n} \quad\Rightarrow\quad ${a} \mid ${b}` : R`${a} \cdot ${n} = ${a * n} < ${b} < ${a * (n + 1)} = ${a} \cdot ${n + 1} \quad\Rightarrow\quad ${a} \nmid ${b}`, { clave: `d${a}-${b}`, tam: 24, color: exacto ? ORO : ROSA, brillo: 8 }));
        return P;
      }
      if (paso === 2) {
        const X = recta(P, { desde: -6, hasta: 6, y: Y, resaltar: { 0: ORO } });
        P.push(luz(X(0), Y, { r: 10, color: ORO, brillo: 20, alfa: ev(q(2), 0.2, 0.6) }));
        P.push(texto(X(0), Y - 60, 'ya estás aquí: 0 saltos', { tam: 17, color: ORO, alfa: ev(q(2), 0.3, 0.7) }));
        P.push(tex(550, 540, R`0 = a \cdot 0 \quad\Rightarrow\quad a \mid 0`, { clave: 'cero', tam: 26, color: ORO, alfa: Math.max(0.001, ev(q(2), 0.5, 0.9)) }));
        return P;
      }
      if (paso === 3) {
        const X = recta(P, { desde: 0, hasta: 24, y: Y, cada: 2, resaltar: { 18: ORO, 6: CIAN } });
        salto(P, X, 0, 6, Y, { t: ev(q(3), 0.1, 0.4), color: CIAN });
        salto(P, X, 6, 12, Y, { t: ev(q(3), 0.4, 0.6), color: CIAN });
        salto(P, X, 12, 18, Y, { t: ev(q(3), 0.6, 0.8), color: CIAN });
        P.push(texto(X(3), Y - 80, 'el primer salto ya mide |b| = 6', { tam: 16, color: CIAN, alfa: ev(q(3), 0.3, 0.6) }));
        P.push(tex(550, 540, R`6 \mid 18,\ 18 \neq 0 \quad\Rightarrow\quad |18| \ge |6|`, { clave: 'menor', tam: 24, color: ORO, alfa: Math.max(0.001, ev(q(3), 0.8, 1)) }));
        return P;
      }
      // transitividad: 3 | 6 y 6 | 24
      const X = recta(P, { desde: 0, hasta: 25, y: Y, cada: 3, resaltar: { 24: ORO } });
      for (let k = 0; k < 4; k++) salto(P, X, k * 6, (k + 1) * 6, Y - 4, { t: ev(q(4), k * 0.1, k * 0.1 + 0.12), color: CIAN, ancho: 3 });
      for (let k = 0; k < 8; k++) salto(P, X, k * 3, (k + 1) * 3, Y + 4, { t: ev(q(4), 0.45 + k * 0.06, 0.53 + k * 0.06), color: ORO, abajo: true });
      P.push(texto(X(12), Y - 110, 'b = 6 cabe justo en c = 24', { tam: 16, color: CIAN, alfa: ev(q(4), 0.3, 0.5) }));
      P.push(texto(X(12), Y + 110, 'y a = 3 cabe justo en cada salto de 6', { tam: 16, color: ORO, alfa: ev(q(4), 0.5, 0.7) }));
      P.push(tex(550, 560, R`24 = 6 \cdot 4 = (3 \cdot 2)\cdot 4 = 3 \cdot 8 \quad\Rightarrow\quad 3 \mid 24`, { clave: 'trans', tam: 22, color: ORO, brillo: 6, alfa: Math.max(0.001, ev(q(4), 0.9, 1)) }));
      return P;
    },
  },
  manipulacion: '<ul><li>En los pasos 1 y 2 mueve $a$ y $b$: el destino se pinta de oro cuando $a \\mid b$ y de rosa cuando el último salto se pasa.</li><li>Busca un $b$ al que dividan 2, 3 y 4 a la vez.</li></ul>',
  entender: [
    { tipo: 'idea', texto: '$a \\mid b$ quiere decir que $b$ se puede medir exactamente con varillas de longitud $a$: saltando de $a$ en $a$ se cae justo en $b$. Todas las propiedades de la conferencia se leen en esa imagen.' },
    { tipo: 'ejemplo', texto: 'Con saltos de 3:', tabla: [['3 | 12', '12 = 3 · 4: cuatro saltos justos'], ['3 ∤ 13', 'cuatro saltos llegan a 12 y el quinto se pasa'], ['3 | 0', 'cero saltos'], ['3 | −6', 'dos saltos hacia la izquierda']], cierre: 'El número de saltos es el cociente $q$ de la definición.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'divisores-12', tipo: 'calcular', enunciado: '¿Cuántos divisores positivos tiene 12?', respuesta: 6, pistas: ['¿Qué saltos caen justo en 12?'], explicacion: '1, 2, 3, 4, 6 y 12.' },
    { id: 'saltos', tipo: 'calcular', enunciado: '¿Cuántos saltos de 7 hacen falta para llegar exactamente a 91?', respuesta: 13, pistas: ['$91 = 7 \\cdot q$.'], explicacion: '$91 = 7 \\cdot 13$.' },
    { id: 'tres-a-la-vez', tipo: 'manipular', enunciado: 'En la escena, con $a = 4$, elige un $b$ mayor que 20 al que $a$ divida.', cumple: (e) => e.a === 4 && e.b > 20 && e.b % 4 === 0, pendiente: (e) => (e.a !== 4 ? 'Pon a = 4.' : `${e.b} ${e.b % 4 === 0 ? 'es múltiplo de 4, pero no mayor que 20' : 'no es múltiplo de 4'}.`), pistas: ['Múltiplos de 4: 24, 28…'], explicacion: 'Los saltos de 4 caen justo en 24, 28, 32 o 36.' },
    { id: 'falso', tipo: 'elegir', enunciado: '¿Cuál de estas afirmaciones es falsa?', opciones: ['Si $a \\mid b$ entonces $a \\le b$ siempre', 'Si $a \\mid b$ y $b \\mid c$ entonces $a \\mid c$', 'Todo $a \\neq 0$ divide a 0', 'Si $a \\mid b$ y $b \\ne 0$, entonces $|a| \\le |b|$'], correcta: 0, explicacion: 'Con $b = 0$ falla: $5 \\mid 0$ y $5 > 0$. La versión correcta pide $b \\neq 0$ y usa valores absolutos.' },
    { id: 'suma', tipo: 'demostrar', enunciado: 'Demuestra que si $a \\mid b$ y $a \\mid c$, entonces $a \\mid b + c$.', pistas: ['Escribe cada hipótesis como igualdad.'], solucion: [
      { texto: '$b = aq_1$ y $c = aq_2$ con $q_1, q_2 \\in \\mathbb{Z}$.', porque: 'Definición de divide.' },
      { texto: '$b + c = a(q_1 + q_2)$.', porque: 'Factor común.' },
      { texto: '$q_1 + q_2 \\in \\mathbb{Z}$, así que $a \\mid b + c$.', porque: 'Los enteros son cerrados bajo la suma. En la recta: $q_1$ saltos y luego $q_2$ más.' },
    ] },
  ],
};
