import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { caja, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { esPrimo } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('3-6-compuestos');
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
/** El primer tramo de n compuestos seguidos (empieza en el número devuelto). */
export const primerTramo = (n) => { let racha = 0; for (let v = 2; ; v++) { racha = esPrimo(v) ? 0 : racha + 1; if (racha === n) return v - n + 1; } };

export default {
  id: '3-6-compuestos',
  titulo: 'Desiertos sin primos',
  origen: 'El lema de la Conferencia 3: para todo n existen n enteros consecutivos compuestos, con la construcción (n + 1)! + 2, …, (n + 1)! + n + 1.',
  pregunta: 'Hay infinitos primos. Pero ¿puede haber, por ejemplo, un millón de números seguidos sin ningún primo?',
  puente: 'Has terminado el Libro III. La Clase práctica 3 trabaja con primos, factorizaciones y estos teoremas.',
  escena: {
    id: 'compuestos', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: 'longitud $n$', min: 2, max: 6, valor: 4 }],
    pasos: [
      { dur: 3200, texto: 'Partimos de $(n + 1)! = 1 \\cdot 2 \\cdots (n + 1)$: es múltiplo de todos los números del 2 al $n + 1$.' },
      { dur: (e) => 1200 + 700 * e.n, texto: 'A su lado, $n$ números seguidos: $(n+1)! + 2$, $(n+1)! + 3$, …, $(n+1)! + (n + 1)$. Al que le sumamos $k$, <span class="r">$k$ lo divide</span>: divide a $(n + 1)!$ y divide a $k$.' },
      { dur: 3600, texto: 'Ninguno es primo: cada uno tiene un divisor entre 2 y él mismo. Un <span class="o">desierto de $n$ compuestos</span>, tan largo como quieras.' },
      { dur: 4200, texto: 'El truco no da el primer desierto: suele haber uno mucho antes. Abajo, el primer tramo de $n$ compuestos seguidos que aparece.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], n = e.n, F = fact(n + 1), w = Math.min(140, 900 / n);
      P.push(tex(550, 100, R`(${n}+1)! = ${[...Array(n + 1).keys()].map((i) => i + 1).join(R`\cdot`)} = ${F}`, { clave: `f${n}`, tam: 26, color: CIAN, alfa: Math.max(0.001, ev(q(0), 0.1, 0.5)) }));
      if (paso >= 1) for (let k = 2; k <= n + 1; k++) {
        const i = k - 2, x = 550 + (i - (n - 1) / 2) * w, a = paso === 1 ? ev(q(1), (i / n) * 0.8, (i / n) * 0.8 + 0.2) : 1;
        P.push(caja(x - w / 2 + 6, 200, w - 12, 90, { color: paso >= 2 ? ORO : VIOLETA, radio: 10, alfa: a, alfaRelleno: 0.08, brillo: paso >= 2 ? 10 : 4 }));
        P.push(texto(x, 230, String(F + k), { tam: Math.min(20, w / 5), color: TEXTO, alfa: a, mono: true }));
        P.push(texto(x, 265, `${k} lo divide`, { tam: 14, color: ROSA, alfa: a }));
      }
      if (paso >= 2) P.push(texto(550, 340, `${n} compuestos seguidos, de ${F + 2} a ${F + n + 1}`, { tam: 19, color: ORO, brillo: 6, alfa: ev(q(2), 0.2, 0.5) || (paso > 2 ? 1 : 0) }));
      if (paso === 3) {
        const s = primerTramo(n), a = ev(q(3), 0.2, 0.6);
        for (let v = s - 1; v <= s + n; v++) {
          const i = v - (s - 1), x = 550 + (i - (n + 1) / 2) * Math.min(90, 900 / (n + 2)), pr = esPrimo(v);
          P.push(caja(x - 34, 440, 68, 60, { color: pr ? CIAN : ROSA, radio: 8, alfa: a, alfaRelleno: 0.08 }));
          P.push(texto(x, 470, String(v), { tam: 18, color: pr ? CIAN : TEXTO, alfa: a }));
        }
        P.push(texto(550, 540, `el primero: de ${s} a ${s + n - 1}, justo después del primo ${s - 1}`, { tam: 16, color: GRIS, alfa: ev(q(3), 0.5, 0.8) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Sube $n$: $(n+1)!$ crece muy rápido, pero el argumento no cambia.</li><li>Compara en el último paso: el primer desierto real aparece mucho antes que el del truco.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Un factorial es múltiplo de todos los números pequeños. Sumándole 2, 3, …, $n + 1$ se obtienen $n$ números seguidos, cada uno con un divisor fabricado a propósito. Ninguno es primo.' },
    { tipo: 'ejemplo', texto: 'Con $n = 4$:', tabla: [['5!', '120'], ['122', 'divisible por 2'], ['123', 'divisible por 3'], ['124', 'divisible por 4'], ['125', 'divisible por 5']], cierre: 'Pero el primer tramo de 4 compuestos es 24, 25, 26, 27, mucho antes.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'inicio', tipo: 'calcular', enunciado: 'Con el truco para $n = 5$, ¿cuál es el primer número del tramo?', respuesta: 722, pistas: ['$6! = 720$.'], explicacion: '$720 + 2 = 722$.' },
    { id: 'primero', tipo: 'calcular', enunciado: '¿Cuál es el primer número de la primera racha de 5 compuestos seguidos?', respuesta: 24, pistas: ['Mira entre 23 y 29.'], explicacion: '24, 25, 26, 27, 28: entre los primos 23 y 29.' },
    { id: 'largo', tipo: 'manipular', enunciado: 'En la escena, elige la longitud para la que el primer desierto real empieza en 90.', cumple: (e) => primerTramo(e.n) === 90, pendiente: (e) => `Con ${e.n}, empieza en ${primerTramo(e.n)}.`, pistas: ['Entre 89 y 97 hay 7 compuestos.'], explicacion: 'Con 6: entre los primos 89 y 97 hay siete compuestos seguidos, y ningún tramo anterior llega a 6.' },
    { id: 'divisor', tipo: 'elegir', enunciado: '¿Por qué $k \\mid (n+1)! + k$ para $2 \\le k \\le n + 1$?', opciones: ['Porque $k$ divide a $(n + 1)!$ y a $k$, y por tanto a la suma', 'Porque $k$ es primo', 'Porque $(n+1)! + k$ es par', 'Por Wilson'], correcta: 0, explicacion: '$k$ es uno de los factores del factorial.' },
    { id: 'demo', tipo: 'demostrar', enunciado: 'Demuestra que $(n + 1)! + k$ es compuesto para $2 \\le k \\le n + 1$.', pistas: ['Encuentra un divisor propio.'], solucion: [
      { texto: '$k \\mid (n + 1)!$, porque $k$ es uno de sus factores.', porque: 'Definición de factorial.' },
      { texto: '$k \\mid (n + 1)! + k$.', porque: 'Suma de dos múltiplos de $k$.' },
      { texto: '$1 < k < (n + 1)! + k$: es un divisor propio, así que el número es compuesto.', porque: 'Definición de compuesto.' },
    ] },
  ],
};
