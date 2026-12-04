import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { caja, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { recta, salto } from '../../motor/recta.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('1-5-division');
const Y = 380;
/** El cociente y el resto de la conferencia: a = b·q + r con 0 ≤ r < b (también para a negativo). */
export const division = (a, b) => { const q = Math.floor(a / b); return { q, r: a - b * q }; };

export default {
  id: '1-5-division',
  titulo: 'Algoritmo de la división',
  origen: 'El Algoritmo de la División de la Conferencia 1: a = b·q + r con 0 ≤ r < b, y q y r únicos.',
  pregunta: 'Divide 23 entre 5: «cabe 4 veces y sobran 3». ¿Por qué el resto siempre es más pequeño que 5? ¿Y qué pasa si el número es negativo, como −23?',
  puente: 'Con la división ya se puede hablar de primos: números que solo se dejan medir por 1 y por sí mismos.',
  escena: {
    id: 'division', W: 1100, H: 620,
    entradas: [
      { id: 'a', etiqueta: 'número $a$', min: -24, max: 40, valor: 23 },
      { id: 'b', etiqueta: 'divisor $b > 0$', min: 1, max: 9, valor: 5 },
    ],
    pasos: [
      { dur: 2600, texto: 'Queremos medir $a$ con saltos de tamaño $b$, desde el 0. El número $a$ está en <span class="v">violeta</span>.' },
      { dur: (e) => 800 + 360 * Math.abs(division(e.a, e.b).q), texto: 'Se salta de $b$ en $b$ mientras <em>no se pase</em> de $a$. Si $a$ es negativo, los saltos van hacia la izquierda hasta quedar a la izquierda de $a$, o justo encima. Los saltos son el <b>cociente</b> $q$.' },
      { dur: 3000, texto: 'Lo que falta para llegar a $a$ es el <span class="r">resto</span> $r$. Siempre $0 \\le r < b$: si sobrara $b$ o más, <em>cabría otro salto</em>.' },
      { dur: 3400, texto: 'Así $a = b \\cdot q + r$. Y son únicos: el último múltiplo de $b$ que no pasa de $a$ es solo uno, así que $q$ es uno solo, y con él $r$.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], a = e.a, b = e.b, { q: Q, r } = division(a, b), base = b * Q;
      const desde = Math.min(0, base) - b, hasta = Math.max(0, a) + b, X = recta(P, { desde, hasta, y: Y, cada: hasta - desde > 30 ? 2 : 1, alfa: ev(q(0), 0, 0.3), resaltar: { 0: GRIS } });
      P.push(luz(X(a), Y, { r: 9, color: VIOLETA, brillo: 16, alfa: ev(q(0), 0.2, 0.5) }));
      P.push(texto(X(a), Y + 52, `a = ${a}`, { tam: 16, color: VIOLETA, alfa: ev(q(0), 0.2, 0.5) }));
      if (paso >= 1) {
        const n = Math.abs(Q), dir = Math.sign(Q) || 1;
        for (let k = 0; k < n; k++) salto(P, X, dir * k * b, dir * (k + 1) * b, Y, { t: paso === 1 ? ev(q(1), (k / Math.max(n, 1)) * 0.9, ((k + 1) / Math.max(n, 1)) * 0.9) : 1, color: CIAN });
        if (paso >= 1 && (paso > 1 || q(1) > 0.92)) P.push(texto(X(base / 2), Y - 110, `${n} salto${n === 1 ? '' : 's'} de ${b}${Q < 0 ? ' hacia la izquierda' : ''}: q = ${Q}`, { tam: 17, color: CIAN }));
      }
      if (paso >= 2) {
        const a2 = paso === 2 ? ev(q(2), 0.1, 0.5) : 1;
        P.push(caja(Math.min(X(base), X(a)), Y - 14, Math.abs(X(a) - X(base)) || 3, 28, { color: ROSA, radio: 4, alfa: a2, alfaRelleno: 0.3, brillo: 12 }));
        P.push(texto((X(base) + X(a)) / 2, Y - 34, `r = ${r}`, { tam: 18, color: ROSA, alfa: a2, brillo: 6 }));
        // el salto que ya no cabe
        if (paso === 2) salto(P, X, base, base + b, Y, { t: ev(q(2), 0.4, 0.8), color: ROJO, alfa: 0.6, abajo: true });
        if (paso === 2) P.push(texto(Math.max(160, Math.min(940, X(base + b))), Y + 90, 'otro salto se pasaría', { tam: 14, color: ROJO, alfa: ev(q(2), 0.6, 0.9) }));
      }
      if (paso === 3) P.push(tex(550, 560, R`${a} = ${b} \cdot (${Q}) + ${r}, \qquad 0 \le ${r} < ${b}`, { clave: `div${a}-${b}`, tam: 26, color: ORO, brillo: 10, alfa: Math.max(0.001, ev(q(3), 0.2, 0.6)) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Pon $a$ negativo, por ejemplo −23: los saltos van a la izquierda y se pasan un poco, para que el resto quede positivo: $-23 = 5 \\cdot (-5) + 2$.</li><li>Pon $a$ múltiplo de $b$: el resto es 0 y vuelves a la parada anterior.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Dividir $a$ entre $b$ es medir $a$ con varillas de tamaño $b$: caben $q$ enteras y sobra un trozo $r$ más corto que una varilla. Si el trozo fuera de tamaño $b$ o más, cabría otra.' },
    { tipo: 'ejemplo', texto: 'Con $b = 5$:', tabla: [['a = 23', '23 = 5 · 4 + 3'], ['a = 25', '25 = 5 · 5 + 0'], ['a = −23', '−23 = 5 · (−5) + 2'], ['a = 3', '3 = 5 · 0 + 3']], cierre: 'Con $a$ negativo, el cociente se pasa hacia la izquierda para que el resto siga siendo $\\ge 0$.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'resto-neg', tipo: 'calcular', enunciado: '¿Cuál es el resto $r$ de dividir $-17$ entre $5$ (con $0 \\le r < 5$)?', respuesta: 3, pistas: ['El múltiplo de 5 que no pasa de −17 es −20.'], explicacion: '$-17 = 5 \\cdot (-4) + 3$.' },
    { id: 'cociente', tipo: 'calcular', enunciado: '¿Cuál es el cociente de dividir 100 entre 7?', respuesta: 14, pistas: ['$7 \\cdot 14 = 98$.'], explicacion: '$100 = 7 \\cdot 14 + 2$.' },
    { id: 'resto-cero', tipo: 'manipular', enunciado: 'En la escena, elige un $a$ negativo y un $b$ con resto 0.', cumple: (e) => e.a < 0 && e.a % e.b === 0, pendiente: (e) => `Ahora r = ${division(e.a, e.b).r}${e.a >= 0 ? ' y a no es negativo' : ''}.`, pistas: ['Por ejemplo a = −12, b = 4.'], explicacion: 'Los saltos caen justo en $a$.' },
    { id: 'por-que', tipo: 'elegir', enunciado: '¿Por qué el resto nunca llega a $b$?', opciones: ['Porque entonces cabría otro salto de tamaño $b$', 'Porque $b > 0$', 'Por la definición de primo', 'Porque $q$ es único'], correcta: 0, explicacion: 'Si $r \\ge b$, se podría dar otro salto sin pasarse.' },
    { id: 'paridad', tipo: 'demostrar', enunciado: 'Demuestra que todo entero es de la forma $2k$ o $2k + 1$.', pistas: ['Divide entre 2.'], solucion: [
      { texto: 'Por el algoritmo de la división con $b = 2$: $a = 2q + r$ con $0 \\le r < 2$.', porque: 'Existencia de $q$ y $r$.' },
      { texto: 'Los únicos restos posibles son 0 y 1.', porque: '$r$ es entero y $0 \\le r < 2$.' },
      { texto: 'Si $r = 0$, $a = 2q$; si $r = 1$, $a = 2q + 1$.', porque: 'Y por la unicidad, no puede ser de las dos formas a la vez.' },
    ] },
  ],
};
