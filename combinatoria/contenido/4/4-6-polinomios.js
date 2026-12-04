import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO } from '../../motor/colores.js';
import { caja, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { mod } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('4-6-polinomios');
export const POLIS = [
  { tex: 'x^2 + 1', texto: 'x² + 1', f: (x) => x * x + 1 },
  { tex: 'x^2 - 2', texto: 'x² − 2', f: (x) => x * x - 2 },
  { tex: 'x^3 - x', texto: 'x³ − x', f: (x) => x ** 3 - x },
  { tex: 'x^2 + x + 1', texto: 'x² + x + 1', f: (x) => x * x + x + 1 },
  { tex: '2x + 3', texto: '2x + 3', f: (x) => 2 * x + 3 },
];
export const raices = (i, n) => [...Array(n).keys()].filter((x) => mod(POLIS[i].f(x), n) === 0);

export default {
  id: '4-6-polinomios',
  titulo: 'Polinomios en el reloj',
  origen: 'La congruencia polinomial de la Conferencia 4: si a ≡ b (n) entonces f(a) ≡ f(b) (n), qué es una solución de f(x) ≡ 0 (n) y que toda la clase de una solución es solución.',
  pregunta: '¿Para qué enteros $x$ es $x^2 + 1$ múltiplo de 5? Hay infinitos candidatos… ¿hace falta probarlos todos?',
  puente: 'Para terminar el libro, el resultado estrella: el pequeño teorema de Fermat.',
  escena: {
    id: 'polinomios', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: '$n$', min: 2, max: 10, valor: 5 }, { id: 'f', etiqueta: 'polinomio', min: 0, max: POLIS.length - 1, valor: 0, formato: (v) => POLIS[v].texto }],
    pasos: [
      { dur: 4400, texto: 'Para cada $x$ de $-n$ a $3n - 1$, un punto a la altura de $f(x) \\bmod n$: la hora del reloj en la que cae $f(x)$.' },
      { dur: 4200, texto: 'El dibujo <span class="o">se repite cada $n$</span>: cambiar $x$ por $x + n$ (la misma clase) no cambia la hora de $f(x)$. Basta mirar una ventana de $n$ valores.' },
      { dur: 4000, texto: 'Las <b>soluciones</b> de $f(x) \\equiv 0 \\pmod n$ son los puntos en el suelo (oro). Si $a$ es solución, toda su clase lo es: las soluciones vienen en columnas que se repiten.' },
      { dur: 4400, texto: 'Por qué: si $a \\equiv b$, entonces $a^k \\equiv b^k$, $c\\,a^k \\equiv c\\,b^k$, y sumando, $f(a) \\equiv f(b)$. Todo lo que hace un polinomio es sumar y multiplicar.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], n = e.n, pol = POLIS[e.f], desde = -n, hasta = 3 * n - 1, total = hasta - desde + 1;
      const w = Math.min(60, 960 / total), x0 = 550 - ((total - 1) * w) / 2, h = Math.min(44, 330 / n), y0 = 470;
      for (let r = 0; r < n; r++) {
        P.push(linea([x0 - 20, y0 - r * h], [x0 + (total - 1) * w + 20, y0 - r * h], { color: GRIS, ancho: r === 0 ? 1.6 : 0.8, alfa: r === 0 ? 0.8 : 0.3 }));
        P.push(texto(x0 - 30, y0 - r * h, String(r), { tam: 12, color: r === 0 ? ORO : GRIS, ancla: 'r' }));
      }
      if (paso >= 1) for (let k = 0; k < 4; k++) {
        const a = paso === 1 ? ev(q(1), k * 0.2, k * 0.2 + 0.3) : 1;
        P.push(caja(x0 + k * n * w - w / 2, y0 - (n - 1) * h - 24, n * w, (n - 1) * h + 48, { color: k === 1 ? CIAN : VIOLETA, radio: 8, alfa: a * (k === 1 ? 0.9 : 0.4), alfaRelleno: k === 1 ? 0.06 : 0.02 }));
      }
      for (let x = desde; x <= hasta; x++) {
        const i = x - desde, v = mod(pol.f(x), n), a = ev(q(0), (i / total) * 0.8, (i / total) * 0.8 + 0.15) || (paso > 0 ? 1 : 0), sol = v === 0 && paso >= 2;
        P.push(luz(x0 + i * w, y0 - v * h, { r: sol ? 8 : 6, color: sol ? ORO : CIAN, alfa: a, brillo: sol ? 18 : 8 }));
        P.push(texto(x0 + i * w, y0 + 24, String(x), { tam: Math.min(13, w * 0.5), color: x >= 0 && x < n ? TEXTO : GRIS, alfa: a }));
      }
      P.push(tex(550, 60, R`f(x) = ${pol.tex}\quad\text{módulo } ${n}`, { clave: `p${e.f}${n}`, tam: 24, color: CIAN }));
      if (paso >= 2) { const rs = raices(e.f, n); P.push(texto(550, 560, rs.length ? `soluciones en una vuelta: x ≡ ${rs.join(', ')} (mod ${n})` : `ninguna solución: f(x) nunca cae en la hora 0 del reloj de ${n}`, { tam: 18, color: rs.length ? ORO : ROSA, brillo: 6, alfa: ev(q(2), 0.3, 0.6) || (paso > 2 ? 1 : 0) })); }
      if (paso === 3) P.push(tex(550, 600, R`a \equiv b \;\Rightarrow\; f(a) \equiv f(b) \pmod{${n}}`, { clave: 'fab', tam: 22, color: ORO, alfa: Math.max(0.001, ev(q(3), 0.3, 0.6)) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Con $x^2 + 1$ y $n = 5$, las soluciones son 2 y 3. Con $n = 3$ no hay ninguna.</li><li>$x^3 - x$ es múltiplo de 2, 3 y 6 para todo $x$: todos los puntos en el suelo.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Un polinomio con coeficientes enteros solo suma y multiplica, y eso respeta las clases. Por eso $f(x) \\bmod n$ se repite cada $n$, y para resolver $f(x) \\equiv 0 \\pmod n$ basta probar $x = 0, 1, \\ldots, n - 1$.' },
    { tipo: 'ejemplo', texto: '$x^2 + 1 \\equiv 0 \\pmod 5$:', tabla: [['x = 0, 1, 2, 3, 4', 'f(x) = 1, 2, 5, 10, 17'], ['mod 5', '1, 2, 0, 0, 2'], ['Soluciones', 'x ≡ 2 y x ≡ 3 (mod 5)']], cierre: 'Así que $x = 7, 8, 12, 13, \\ldots$ también son soluciones.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'cuantas', tipo: 'calcular', enunciado: '¿Cuántas soluciones tiene $x^2 \\equiv 1 \\pmod 8$ entre 0 y 7?', respuesta: 4, pistas: ['Prueba los impares.'], explicacion: '1, 3, 5, 7: todos los cuadrados impares son $\\equiv 1 \\pmod 8$.' },
    { id: 'valor', tipo: 'calcular', enunciado: 'Si $f(x) = x^3 + 2x + 1$, ¿qué resto deja $f(103)$ al dividir entre 5?', respuesta: 4, pistas: ['$103 \\equiv 3 \\pmod 5$.'], explicacion: '$f(103) \\equiv f(3) = 27 + 6 + 1 = 34 \\equiv 4 \\pmod 5$.' },
    { id: 'sin', tipo: 'manipular', enunciado: 'En la escena, con $f(x) = x^2 + 1$, elige un $n > 2$ sin ninguna solución.', cumple: (e) => e.f === 0 && e.n > 2 && raices(0, e.n).length === 0, pendiente: (e) => (e.f !== 0 ? 'Elige el polinomio $x^2 + 1$.' : `Con ${e.n} hay soluciones: ${raices(0, e.n).join(', ')}.`), pistas: ['Prueba 3, 4, 6, 7.'], explicacion: 'Por ejemplo $n = 3$: los cuadrados módulo 3 son 0 y 1, y nunca $-1 \\equiv 2$.' },
    { id: 'ventana', tipo: 'elegir', enunciado: 'Para resolver $f(x) \\equiv 0 \\pmod{11}$, ¿cuántos valores hay que probar como mucho?', opciones: ['11', 'Infinitos', '10', 'Depende del grado'], correcta: 0, explicacion: 'Uno de cada clase: $0, 1, \\ldots, 10$.' },
    { id: 'clase', tipo: 'demostrar', enunciado: 'Demuestra que si $a$ es solución de $f(x) \\equiv 0 \\pmod n$ y $b \\equiv a$, $b$ también es solución.', pistas: ['Usa $f(a) \\equiv f(b)$.'], solucion: [
      { texto: '$b \\equiv a \\Rightarrow f(b) \\equiv f(a) \\pmod n$.', porque: 'Propiedad fuerte 4: los polinomios respetan las clases.' },
      { texto: '$f(a) \\equiv 0 \\pmod n$.', porque: '$a$ es solución.' },
      { texto: 'Por transitividad, $f(b) \\equiv 0$.', porque: 'La congruencia es transitiva.' },
    ] },
  ],
};
