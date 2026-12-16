import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO } from '../../motor/colores.js';
import { luz, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { recta, salto } from '../../motor/recta.js';
import { mcd } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';

const R = String.raw;
const D = deParada('2-7-mcm');
export const mcm = (a, b) => (a * b) / mcd(a, b);
const Y1 = 260, Y2 = 360;

export default {
  id: '2-7-mcm',
  titulo: 'Mínimo común múltiplo',
  origen: 'La definición de mínimo común múltiplo de la Conferencia 2, la forma de los múltiplos comunes, la relación [a, b] = |ab| / (a, b) y que todo múltiplo común es múltiplo del mcm.',
  pregunta: 'Un faro parpadea cada 4 segundos y otro cada 6. Ahora mismo parpadean juntos. ¿Cuándo vuelven a coincidir? ¿Y después?',
  puente: 'Has terminado el Libro II. La Clase práctica 2 combina mcd, Euclides y diofánticas.',
  escena: {
    id: 'mcm', W: 1100, H: 620,
    entradas: [{ id: 'a', etiqueta: '$a$', min: 2, max: 12, valor: 4 }, { id: 'b', etiqueta: '$b$', min: 2, max: 12, valor: 6 }],
    pasos: [
      { dur: 4200, texto: 'Arriba, saltos de $a$ desde el 0; abajo, saltos de $b$. Cada sitio donde cae un salto es un múltiplo.' },
      { dur: 3800, texto: 'Donde los dos caen en el mismo punto hay un <b>múltiplo común</b>. El primero (positivo) es el <span class="o">mínimo común múltiplo</span>, $[a, b]$.' },
      { dur: 4200, texto: 'Los múltiplos comunes se repiten <span class="o">cada $[a, b]$</span>: todo múltiplo común es múltiplo del mcm. Después del primer encuentro, todo vuelve a empezar igual.' },
      { dur: 4400, texto: '¿Cuánto vale? $a$ y $b$ comparten el factor $(a, b)$; para coincidir, basta juntar lo que tiene cada uno sin repetir lo común: $[a, b] = \\frac{ab}{(a, b)}$.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], a = e.a, b = e.b, m = mcm(a, b), hasta = Math.max(3 * m, 24), X = recta(P, { desde: 0, hasta, y: 310, cada: hasta <= 36 ? 2 : hasta <= 72 ? 4 : hasta <= 180 ? 10 : 20, alfa: ev(q(0), 0, 0.3), resaltar: paso >= 1 ? { [m]: ORO } : {} });
      const tA = paso === 0 ? ev(q(0), 0.1, 0.95) : 1;
      for (let k = 0; (k + 1) * a <= hasta; k++) salto(P, X, k * a, (k + 1) * a, 300, { color: CIAN, t: ev(tA * (hasta / a) - k, 0, 1) });
      for (let k = 0; (k + 1) * b <= hasta; k++) salto(P, X, k * b, (k + 1) * b, 320, { color: VIOLETA, abajo: true, t: ev(tA * (hasta / b) - k, 0, 1) });
      P.push(texto(60, Y1 - 60, `saltos de ${a}`, { tam: 16, color: CIAN, ancla: 'l' }));
      P.push(texto(60, Y2 + 60, `saltos de ${b}`, { tam: 16, color: VIOLETA, ancla: 'l' }));
      if (paso >= 1) {
        for (let v = m; v <= hasta; v += m) {
          const on = paso === 1 ? (v === m ? ev(q(1), 0.2, 0.5) : 0) : paso === 2 ? ev(q(2), 0.1 + (v / hasta) * 0.6, 0.3 + (v / hasta) * 0.6) : 1;
          if (on > 0) P.push(luz(X(v), 310, { r: 10, color: ORO, alfa: on, brillo: 22 }));
        }
        P.push(texto(X(m), 470, `[${a}, ${b}] = ${m}`, { tam: 20, color: ORO, brillo: 8, alfa: ev(q(1), 0.4, 0.7) || (paso > 1 ? 1 : 0) }));
      }
      if (paso === 3) P.push(tex(550, 560, R`[${a}, ${b}] = \frac{${a}\cdot${b}}{(${a}, ${b})} = \frac{${a * b}}{${mcd(a, b)}} = ${m}`, { clave: `m${a}-${b}`, tam: 26, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(3), 0.2, 0.6)) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Con $a$ y $b$ primos entre sí, el primer encuentro está en $a \\cdot b$.</li><li>Si $a \\mid b$, se encuentran en el propio $b$.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Los múltiplos comunes son los puntos donde coinciden los saltos de $a$ y los de $b$. El primero es el mcm, y a partir de ahí los encuentros se repiten con ese mismo periodo.' },
    { tipo: 'ejemplo', texto: 'Faros de 4 y 6 segundos:', tabla: [['Múltiplos de 4', '4, 8, 12, 16, 20, 24, …'], ['Múltiplos de 6', '6, 12, 18, 24, …'], ['Comunes', '12, 24, 36, …'], ['Fórmula', '4 · 6 ÷ (4, 6) = 24 ÷ 2 = 12']], cierre: 'Coinciden cada 12 segundos.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['2-7-mcm'],
};
