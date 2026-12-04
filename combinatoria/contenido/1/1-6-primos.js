import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { esPrimo } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('1-6-primos');
/** Los lados a ≤ b de todos los rectángulos posibles con n puntos (a > 1). */
export const rectangulos = (n) => { const out = []; for (let a = 2; a * a <= n; a++) if (n % a === 0) out.push([a, n / a]); return out; };
const menorDivisor = (n) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return d; return n; };

/** n puntos: en fila (t = 0) o en un rectángulo filas × columnas (t = 1). */
function puntos(P, n, filas, cols, t, { cx = 550, cy = 300, col = VIOLETA, alfa = 1 } = {}) {
  const dFila = Math.min(30, 980 / n), d = Math.min(40, 440 / Math.max(filas, cols));
  for (let i = 0; i < n; i++) {
    const [x0, y0] = [cx + (i - (n - 1) / 2) * dFila, cy], f = Math.floor(i / cols), c = i % cols;
    const [x1, y1] = [cx + (c - (cols - 1) / 2) * d, cy + (f - (filas - 1) / 2) * d];
    P.push(luz(mix(x0, x1, t), mix(y0, y1, t), { r: Math.min(8, d * 0.25), color: col, alfa, brillo: 8 }));
  }
}

export default {
  id: '1-6-primos',
  titulo: 'Primos: los que no forman rectángulo',
  origen: 'La definición de número primo y compuesto de la Conferencia 1, su caracterización n = a·b, y el lema de que todo entero mayor que 1 tiene un divisor primo.',
  pregunta: 'Con 12 piedras puedes hacer un rectángulo de 3 × 4, o de 2 × 6. Con 7 piedras solo puedes hacer una fila. ¿Qué tienen de especial los números como el 7?',
  puente: '¿Cuántos primos hay? La conferencia termina con una de las demostraciones más famosas de la historia: son infinitos.',
  escena: {
    id: 'primos', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: 'piedras $n$', min: 2, max: 36, valor: 12 }],
    pasos: [
      { dur: 2400, texto: '$n$ piedras en una fila. Siempre se puede: es el «rectángulo» $1 \\times n$.' },
      { dur: (e) => 1200 + 1600 * Math.max(1, rectangulos(e.n).length), texto: 'Ahora probamos a ponerlas en un rectángulo con los dos lados mayores que 1. Si se puede, $n$ es <b>compuesto</b>: $n = a \\cdot b$ con $1 < a \\le b < n$. Si ninguno funciona, $n$ es <span class="o">primo</span>.' },
      { dur: 3600, texto: 'El lado más corto del primer rectángulo, el menor divisor de $n$ mayor que 1, <span class="o">siempre es primo</span>: si no lo fuera, sus divisores serían divisores más pequeños de $n$. Por eso todo $n > 1$ tiene un divisor primo.' },
      { dur: 4200, texto: 'Del 2 al 49: los primos en <span class="o">oro</span>; los compuestos, con su menor divisor, que siempre es un primo.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], n = e.n, rs = rectangulos(n), primo = esPrimo(n);
      if (paso <= 2) {
        if (paso === 0) puntos(P, n, 1, n, 0, { alfa: ev(q(0), 0, 0.5) });
        else if (paso === 1) {
          if (!rs.length) {
            const tiembla = Math.sin(q(1) * Math.PI * 6) * 0.15 * (1 - ev(q(1), 0.7, 1));
            puntos(P, n, 1, n, 0, { col: q(1) > 0.7 ? ORO : VIOLETA });
            P.push(texto(550, 160, q(1) > 0.7 ? `${n} no forma ningún rectángulo: es primo` : `¿en un rectángulo?${tiembla > 0 ? '' : ''}`, { tam: 20, color: q(1) > 0.7 ? ORO : TEXTO, brillo: q(1) > 0.7 ? 10 : 0 }));
          } else {
            const u = q(1) * rs.length, i = Math.min(rs.length - 1, Math.floor(u)), [a, b] = rs[i], f = ev(u - i, 0.1, 0.6);
            puntos(P, n, a, b, i === 0 ? f : 1, { col: mezcla(VIOLETA, ORO, f) });
            P.push(texto(550, 90, `${n} = ${a} × ${b}`, { tam: 22, color: ORO, alfa: f, brillo: 8 }));
            P.push(texto(550, 560, `compuesto: ${rs.map(([x, y]) => `${x} × ${y}`).join(',  ')}`, { tam: 17, color: TEXTO, alfa: ev(q(1), 0.85, 1) }));
          }
        } else {
          const p = menorDivisor(n);
          if (rs.length) puntos(P, n, rs[0][0], rs[0][1], 1, { col: ORO });
          else puntos(P, n, 1, n, 0, { col: ORO });
          P.push(texto(550, 90, primo ? `${n} es primo: su menor divisor > 1 es él mismo` : `menor divisor de ${n} mayor que 1: ${p}, que es primo`, { tam: 19, color: ORO, alfa: ev(q(2), 0.1, 0.5), brillo: 8 }));
          if (!primo) P.push(texto(550, 560, `si ${p} fuera compuesto, un divisor suyo más pequeño también dividiría a ${n}`, { tam: 15, color: GRIS, alfa: ev(q(2), 0.5, 0.9) }));
        }
        return P;
      }
      for (let v = 2; v <= 49; v++) {
        const i = v - 2, x = 140 + (i % 8) * 116, y = 90 + Math.floor(i / 8) * 80, pr = esPrimo(v), a = ev(q(3), (i / 48) * 0.7, (i / 48) * 0.7 + 0.2);
        P.push(caja(x - 46, y - 28, 92, 56, { color: pr ? ORO : VIOLETA, radio: 10, alfa: a * (pr ? 1 : 0.5), alfaRelleno: pr ? 0.14 : 0.03, brillo: pr ? 12 : 0 }));
        P.push(texto(x, y - 6, String(v), { tam: 20, color: pr ? ORO : TEXTO, alfa: a }));
        if (!pr) P.push(texto(x, y + 16, `${menorDivisor(v)} · ${v / menorDivisor(v)}`, { tam: 11, color: GRIS, alfa: a }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Prueba con 2, 7, 13, 29: solo una fila. Con 12, 24 o 36 hay varios rectángulos.</li><li>En el paso 3, el menor divisor que aparece siempre es primo.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Un número compuesto se puede partir en dos factores más pequeños, como un rectángulo de piedras con los dos lados mayores que 1. Un primo no: solo se deja escribir como $1 \\times p$. Y el factor más pequeño de cualquier número es siempre primo.' },
    { tipo: 'ejemplo', texto: 'Algunos números:', tabla: [['12', '2 × 6, 3 × 4: compuesto'], ['13', 'solo 1 × 13: primo'], ['25', '5 × 5: compuesto'], ['1', 'ni primo ni compuesto: la definición pide n > 1']], cierre: 'El menor divisor de 12 mayor que 1 es 2; el de 25, 5. Los dos son primos.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'primos-30', tipo: 'calcular', enunciado: '¿Cuántos primos hay entre 1 y 30?', respuesta: 10, pistas: ['2, 3, 5, 7, …'], explicacion: '2, 3, 5, 7, 11, 13, 17, 19, 23, 29.' },
    { id: 'menor', tipo: 'calcular', enunciado: '¿Cuál es el menor divisor primo de 91?', respuesta: 7, pistas: ['Prueba 2, 3, 5, 7…'], explicacion: '$91 = 7 \\cdot 13$.' },
    { id: 'rect', tipo: 'manipular', enunciado: 'En la escena, busca un $n$ entre 20 y 36 que forme exactamente tres rectángulos distintos.', cumple: (e) => e.n >= 20 && rectangulos(e.n).length === 3, pendiente: (e) => `${e.n} forma ${rectangulos(e.n).length}.`, pistas: ['Necesita muchos divisores: prueba 24, 30 o 36.'], explicacion: '24 (2×12, 3×8, 4×6), 30 (2×15, 3×10, 5×6) o 36 tiene cuatro (2×18, 3×12, 4×9, 6×6).' },
    { id: 'raiz', tipo: 'elegir', enunciado: 'Para saber si 97 es primo, ¿hasta qué número basta probar divisores?', opciones: ['Hasta 9, porque 10 × 10 > 97', 'Hasta 48', 'Hasta 96', 'Hasta 50'], correcta: 0, explicacion: 'Si $97 = ab$ con $a \\le b$, entonces $a \\cdot a \\le 97$: el lado corto del rectángulo no pasa de $\\sqrt{97}$.' },
    { id: 'divisor-primo', tipo: 'demostrar', enunciado: 'Demuestra que el menor divisor $d > 1$ de un entero $n > 1$ es primo.', pistas: ['Supón que $d$ es compuesto.'], solucion: [
      { texto: 'Si $d$ fuera compuesto, $d = ab$ con $1 < a < d$.', porque: 'Corolario de la conferencia.' },
      { texto: 'Como $a \\mid d$ y $d \\mid n$, $a \\mid n$.', porque: 'Transitividad.' },
      { texto: '$a$ sería un divisor de $n$ mayor que 1 y menor que $d$: contradicción con que $d$ es el menor.', porque: 'Contraejemplo mínimo.' },
    ] },
  ],
};
