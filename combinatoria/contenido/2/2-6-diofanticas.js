import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { mcd } from '../../nucleo/aritmetica.js';
import { salto } from '../../motor/recta.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';

const R = String.raw;
const D = deParada('2-6-diofanticas');
const L = 9, U = 30, CX = 400, CY = 320;
const px = (x, y) => [CX + x * U, CY - y * U];
/** Los puntos enteros de ax + by = c dentro de la cuadrícula. */
export const enteros = (a, b, c) => { const out = []; for (let x = -L; x <= L; x++) { const n = c - a * x; if (n % b === 0 && Math.abs(n / b) <= L) out.push([x, n / b]); } return out; };

export default {
  id: '2-6-diofanticas',
  titulo: 'Ecuaciones diofánticas',
  origen: 'Las ecuaciones lineales diofánticas de la Conferencia 2: cuándo tienen solución, ((a, b) | c), y su solución general.',
  pregunta: 'Tienes sellos de 4 y de 6 céntimos. ¿Puedes franquear exactamente 10 céntimos? ¿Y 11? ¿De cuántas formas?',
  puente: 'Las soluciones van de $\\frac{b}{(a,b)}$ en $\\frac{b}{(a,b)}$: los múltiplos comunes aparecen solos. La última parada del libro: el mínimo común múltiplo.',
  escena: {
    id: 'diofanticas', W: 1100, H: 620,
    entradas: [
      { id: 'a', etiqueta: '$a$', min: 1, max: 9, valor: 4 },
      { id: 'b', etiqueta: '$b$', min: 1, max: 9, valor: 6 },
      { id: 'c', etiqueta: '$c$', min: 0, max: 24, valor: 10 },
    ],
    pasos: [
      { dur: 3000, texto: 'Las soluciones reales de $ax + by = c$ forman una recta. Una solución <b>diofántica</b> es un punto de la recta con las dos coordenadas enteras: un punto de la cuadrícula.' },
      { dur: 5200, texto: 'Recorremos la recta buscando puntos de la cuadrícula. A veces aparecen, <span class="o">repartidos a distancias iguales</span>; a veces la recta pasa entre todos sin tocar ninguno.' },
      { dur: 4200, texto: 'Hay puntos si y solo si $(a, b) \\mid c$: todo $ax + by$ es múltiplo de $(a, b)$ (la rana de la parada 2), y todos los múltiplos se alcanzan. Mueve $c$: solo los múltiplos de $(a, b)$ dan puntos.' },
      { dur: 4600, texto: 'De un punto al siguiente se avanza siempre lo mismo: $\\frac{b}{(a,b)}$ en $x$ y $-\\frac{a}{(a,b)}$ en $y$. Esa es la <b>solución general</b>: $x = x_0 + k\\frac{b}{(a,b)}$, $y = y_0 - k\\frac{a}{(a,b)}$.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], a = e.a, b = e.b, c = e.c, d = mcd(a, b), pts = enteros(a, b, c);
      const ap = ev(q(0), 0, 0.4);
      for (let x = -L; x <= L; x++) for (let y = -L; y <= L; y++) P.push(luz(...px(x, y), { r: x === 0 || y === 0 ? 2 : 1.4, color: GRIS, alfa: ap * 0.6, brillo: 0 }));
      P.push(linea(px(-L - 0.5, 0), px(L + 0.5, 0), { color: GRIS, ancho: 1, alfa: ap * 0.5 }));
      P.push(linea(px(0, -L - 0.5), px(0, L + 0.5), { color: GRIS, ancho: 1, alfa: ap * 0.5 }));
      // la recta, recortada a la cuadrícula
      const y1 = (c + a * L) / b, y2 = (c - a * L) / b;
      const [xa, ya] = px(-L, y1), [xb, yb] = px(L, y2);
      P.push({ tipo: 'linea', de: [xa, Math.max(CY - L * U - 20, Math.min(CY + L * U + 20, ya))], a: [xb, Math.max(CY - L * U - 20, Math.min(CY + L * U + 20, yb))], color: CIAN, ancho: 2, alfa: ap, brillo: 8 });
      P.push(texto(720, 120, `${a}x + ${b}y = ${c}`, { tam: 24, color: CIAN, alfa: ap, ancla: 'l' }));
      if (paso >= 1) {
        const barrido = paso === 1 ? mix(-L, L, ev(q(1), 0.05, 0.95)) : L + 1;
        if (paso === 1) P.push(linea(px(barrido, -L), px(barrido, L), { color: VIOLETA, ancho: 1, alfa: 0.5 }));
        pts.filter(([x]) => x <= barrido).forEach(([x, y]) => P.push(luz(...px(x, y), { r: 8, color: ORO, brillo: 18 })));
        if (paso >= 1 && (paso > 1 || q(1) > 0.95)) P.push(texto(720, 170, pts.length ? `${pts.length} soluciones a la vista` : 'ningún punto entero', { tam: 18, color: pts.length ? ORO : ROJO, ancla: 'l', brillo: 6 }));
      }
      if (paso >= 2) P.push(tex(720, 240, c % d === 0 ? R`(${a}, ${b}) = ${d} \mid ${c}` : R`(${a}, ${b}) = ${d} \nmid ${c}`, { clave: `cond${a}${b}${c}`, tam: 24, color: c % d === 0 ? ORO : ROJO, ancla: 'l', alfa: Math.max(0.001, paso === 2 ? ev(q(2), 0.2, 0.5) : 1) }));
      if (paso === 3 && pts.length >= 2) {
        const orden = [...pts].sort((u, v) => Math.abs(u[0]) - Math.abs(v[0])), p0 = orden[0], p1 = pts[pts.indexOf(p0) + 1] ?? pts[pts.indexOf(p0) - 1], t = ev(q(3), 0.1, 0.6);
        P.push({ tipo: 'linea', de: px(...p0), a: px(mix(p0[0], p1[0], t), p0[1]), color: VIOLETA, ancho: 2.5, alfa: 0.9 });
        P.push({ tipo: 'linea', de: px(p1[0], p0[1]), a: px(p1[0], mix(p0[1], p1[1], ev(q(3), 0.5, 0.9))), color: ROSA, ancho: 2.5, alfa: ev(q(3), 0.5, 0.6) });
        P.push(texto(720, 320, `paso: +${b / d} en x, −${a / d} en y`, { tam: 18, color: VIOLETA, ancla: 'l' }));
        P.push(tex(720, 400, R`x = ${p0[0]} + ${b / d}k,\quad y = ${p0[1]} - ${a / d}k`, { clave: `gen${a}${b}${c}`, tam: 22, color: ORO, ancla: 'l', alfa: Math.max(0.001, ev(q(3), 0.7, 1)) }));
      }
      if (paso === 3 && pts.length < 2) P.push(texto(720, 320, pts.length ? 'solo cabe uno en la cuadrícula' : 'mueve c a un múltiplo del mcd', { tam: 16, color: GRIS, ancla: 'l' }));
      return P;
    },
  },
  manipulacion: '<ul><li>Con $a = 4$, $b = 6$, mueve $c$: solo los pares dan puntos, porque $(4, 6) = 2$.</li><li>Pon $a$ y $b$ primos entre sí: cualquier $c$ da puntos.</li><li>Fíjate en que la distancia entre puntos depende de $a$, $b$ y su mcd, pero no de $c$.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Resolver $ax + by = c$ en enteros es buscar puntos de la cuadrícula sobre una recta. Existen exactamente cuando $c$ es múltiplo del mcd, y entonces aparecen a intervalos regulares: de uno se pasa al siguiente sumando $\\frac{b}{(a,b)}$ a $x$ y restando $\\frac{a}{(a,b)}$ a $y$.' },
    { tipo: 'ejemplo', texto: 'Sellos de 4 y 6:', tabla: [['4x + 6y = 10', 'x = 1, y = 1 (y muchas más)'], ['4x + 6y = 11', 'imposible: 11 es impar y (4, 6) = 2'], ['General para 10', 'x = 1 + 3k, y = 1 − 2k']], cierre: 'Con $k = 1$: $x = 4$, $y = -1$: $16 - 6 = 10$.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['2-6-diofanticas'],
};
