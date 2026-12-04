import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { mcd, mod } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('5-2-ecuacion');
export const soluciones = (a, b, n) => [...Array(n).keys()].filter((x) => mod(a * x - b, n) === 0);

export default {
  id: '5-2-ecuacion',
  titulo: 'La ecuación ax ≡ b (mod n)',
  origen: 'Las ecuaciones lineales congruenciales de la Conferencia 5: son solubles si y solo si (a, n) | b, y entonces tienen exactamente d = (a, n) soluciones; con los ejemplos 3x ≡ 9 (7) y 18x ≡ 30 (42).',
  pregunta: '¿Qué número multiplicado por 4 deja resto 2 al dividir entre 6? ¿Y resto 3? ¿Cuántos hay de cada uno?',
  puente: 'Una ecuación tiene solución única cuando $(a, n) = 1$. ¿Y un sistema de varias ecuaciones con módulos distintos? El Teorema Chino del Resto.',
  escena: {
    id: 'ecuacion', W: 1100, H: 620,
    entradas: [
      { id: 'n', etiqueta: '$n$', min: 2, max: 14, valor: 6 },
      { id: 'a', etiqueta: '$a$', min: 1, max: 13, valor: 4, maxDe: (e) => e.n - 1 },
      { id: 'b', etiqueta: '$b$', min: 0, max: 13, valor: 2, maxDe: (e) => e.n - 1 },
    ],
    pasos: [
      { dur: 3600, texto: 'Arriba, las horas $x$. Abajo, a dónde va cada una al multiplicarla por $a$. Resolver $ax \\equiv b$ es buscar las flechas que llegan a $b$.' },
      { dur: 4200, texto: 'Las flechas solo llegan a los <b>múltiplos de $d = (a, n)$</b> (en cian); las demás horas no las toca nadie. Así que hay solución si y solo si <span class="o">$d \\mid b$</span>.' },
      { dur: 4200, texto: 'Si $b$ es alcanzable, le llegan <span class="o">exactamente $d$ flechas</span>: $d$ soluciones, separadas por $\\frac{n}{d}$. Con $(a, n) = 1$ llega una sola: solución única.' },
      { dur: 4600, texto: 'Los ejemplos de la conferencia: $3x \\equiv 9 \\pmod 7$ tiene una solución, $x \\equiv 3$. Y $18x \\equiv 30 \\pmod{42}$: $(18, 42) = 6$ divide a 30, así que tiene <span class="o">6 soluciones</span>.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      if (paso === 3) {
        P.push(tex(550, 120, R`3x \equiv 9 \pmod 7:\quad (3, 7) = 1 \;\Rightarrow\; x \equiv 3`, { clave: 'e1', tam: 26, color: ORO, alfa: Math.max(0.001, ev(q(3), 0.05, 0.3)) }));
        P.push(tex(550, 220, R`18x \equiv 30 \pmod{42}:\quad (18, 42) = 6 \mid 30`, { clave: 'e2', tam: 26, color: TEXTO, alfa: Math.max(0.001, ev(q(3), 0.3, 0.5)) }));
        P.push(tex(550, 300, R`\Rightarrow\; 3x \equiv 5 \pmod 7 \;\Rightarrow\; x \equiv 4 \pmod 7`, { clave: 'e3', tam: 24, color: CIAN, alfa: Math.max(0.001, ev(q(3), 0.5, 0.7)) }));
        soluciones(18, 30, 42).forEach((x, i) => P.push(orbe(550 + (i - 2.5) * 90, 420, String(x), { r: 26, color: ORO, brillo: 16, alfa: ev(q(3), 0.7 + i * 0.04, 0.8 + i * 0.04) })));
        P.push(texto(550, 480, 'módulo 42: seis soluciones, separadas por 42 / 6 = 7', { tam: 17, color: ORO, alfa: ev(q(3), 0.85, 1) }));
        return P;
      }
      const n = e.n, a = Math.min(e.a, n - 1), b = Math.min(e.b, n - 1), d = mcd(a, n), sols = soluciones(a, b, n);
      const w = Math.min(76, 960 / n), x0 = 550 - ((n - 1) * w) / 2, r = Math.min(20, w * 0.3);
      for (let x = 0; x < n; x++) {
        const dest = mod(a * x, n), es = paso >= 2 && dest === b, t = paso === 0 ? ev(q(0), (x / n) * 0.5, (x / n) * 0.5 + 0.4) : 1;
        if (t > 0) P.push(linea([x0 + x * w, 170], [mix(x0 + x * w, x0 + dest * w, t), mix(170, 400, t)], { color: es ? ORO : GRIS, ancho: es ? 2.6 : 1.2, alfa: es ? 1 : 0.5, brillo: es ? 10 : 0 }));
        P.push(orbe(x0 + x * w, 140, String(x), { r, color: es ? ORO : CIAN, brillo: es ? 16 : 6 }));
      }
      for (let h = 0; h < n; h++) {
        const alc = h % d === 0, esB = h === b;
        P.push(orbe(x0 + h * w, 430, String(h), { r, color: paso >= 1 ? (alc ? (esB && paso >= 2 ? ORO : CIAN) : GRIS) : GRIS, alfa: paso >= 1 && !alc ? 0.35 : 1, brillo: alc && paso >= 1 ? 10 : 0 }));
        if (esB) P.push(texto(x0 + h * w, 470, 'b', { tam: 16, color: alc ? ORO : ROJO }));
      }
      P.push(texto(x0 - r - 14, 140, 'x', { tam: 18, color: CIAN, ancla: 'r' }));
      P.push(texto(x0 - r - 14, 430, `${a}x`, { tam: 18, color: GRIS, ancla: 'r' }));
      P.push(tex(550, 60, R`${a}x \equiv ${b} \pmod{${n}}`, { clave: `ec${a}${b}${n}`, tam: 26, color: TEXTO }));
      if (paso >= 1) P.push(tex(550, 530, b % d === 0 ? R`d = (${a}, ${n}) = ${d} \mid ${b}` : R`d = (${a}, ${n}) = ${d} \nmid ${b}:\ \text{sin solución}`, { clave: `d${a}${b}${n}`, tam: 22, color: b % d === 0 ? ORO : ROJO, alfa: Math.max(0.001, paso === 1 ? ev(q(1), 0.4, 0.8) : 1) }));
      if (paso === 2 && sols.length) P.push(texto(550, 585, `${sols.length} ${sols.length === 1 ? 'solución' : 'soluciones'}: x ≡ ${sols.join(', ')} (mod ${n})`, { tam: 18, color: ORO, brillo: 6, alfa: ev(q(2), 0.4, 0.8) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Con $n = 6$, $a = 4$: $b = 2$ tiene dos soluciones (2 y 5) y $b = 3$ ninguna.</li><li>Con $n$ primo, cualquier $a \\ne 0$ alcanza todas las horas.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Multiplicar por $a$ en el reloj de $n$ solo alcanza los múltiplos de $d = (a, n)$, y a cada uno le llegan exactamente $d$ horas. Por eso $ax \\equiv b$ tiene solución solo si $d \\mid b$, y entonces tiene $d$ soluciones.' },
    { tipo: 'ejemplo', texto: '$4x \\equiv b \\pmod 6$, con $d = 2$:', tabla: [['x = 0, 1, 2, 3, 4, 5', '4x ≡ 0, 4, 2, 0, 4, 2'], ['b = 2', 'x ≡ 2 y x ≡ 5'], ['b = 3', 'ninguna: 2 ∤ 3']], cierre: 'Las dos soluciones están separadas por $\\frac{6}{2} = 3$.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'una', tipo: 'calcular', enunciado: 'Resuelve $5x \\equiv 3 \\pmod 7$ con $0 \\le x < 7$.', respuesta: 2, pistas: ['Prueba valores.'], explicacion: '$5 \\cdot 2 = 10 \\equiv 3$.' },
    { id: 'cuantas', tipo: 'calcular', enunciado: '¿Cuántas soluciones módulo 20 tiene $8x \\equiv 12 \\pmod{20}$?', respuesta: 4, pistas: ['$(8, 20) = 4$ y $4 \\mid 12$.'], explicacion: 'Cuatro: $x \\equiv 4, 9, 14, 19$.' },
    { id: 'tres', tipo: 'manipular', enunciado: 'En la escena, construye una ecuación con exactamente 3 soluciones.', cumple: (e) => soluciones(Math.min(e.a, e.n - 1), Math.min(e.b, e.n - 1), e.n).length === 3, pendiente: (e) => `Ahora tiene ${soluciones(Math.min(e.a, e.n - 1), Math.min(e.b, e.n - 1), e.n).length}.`, pistas: ['Necesitas $(a, n) = 3$ y $3 \\mid b$.'], explicacion: 'Por ejemplo $3x \\equiv 0 \\pmod 9$, o $6x \\equiv 3 \\pmod 9$.' },
    { id: 'cuando', tipo: 'elegir', enunciado: '¿Cuándo tiene $ax \\equiv b \\pmod n$ solución única módulo $n$?', opciones: ['Cuando $(a, n) = 1$', 'Siempre', 'Cuando $b = 1$', 'Cuando $a \\mid b$'], correcta: 0, explicacion: 'Corolario de la conferencia: $d = 1$ solución.' },
    { id: 'demo', tipo: 'demostrar', enunciado: 'Demuestra que si $ax \\equiv b \\pmod n$ tiene solución, entonces $(a, n) \\mid b$.', pistas: ['Escribe la congruencia como igualdad.'], solucion: [
      { texto: '$ax - b = kn$ para algún entero $k$.', porque: 'Definición de congruencia.' },
      { texto: '$b = ax - kn$.', porque: 'Despejar.' },
      { texto: '$d = (a, n)$ divide a $a$ y a $n$, así que divide a $b$.', porque: 'Divide a toda combinación lineal.' },
    ] },
  ],
};
