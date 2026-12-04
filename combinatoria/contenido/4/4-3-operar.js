import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO } from '../../motor/colores.js';
import { arco, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { hora, reloj } from '../../motor/reloj.js';
import { mod } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('4-3-operar');
const C = { x: 330, y: 320, r: 230 };
const powMod = (b, k, n) => { let r = 1; b = mod(b, n); for (let i = 0; i < k; i++) r = (r * b) % n; return r; };

export default {
  id: '4-3-operar',
  titulo: 'Operar en el reloj',
  origen: 'Las propiedades 1 a 10 de la Conferencia 4: la congruencia se conserva al sumar, restar, multiplicar y elevar a potencias, y al pasar a un divisor del módulo.',
  pregunta: '¿Qué resto deja $7^{100}$ al dividir entre 6? Calcular $7^{100}$ es imposible a mano. Pero 7 y 1 caen en la misma hora del reloj de 6…',
  puente: 'Sumar y multiplicar funcionan. ¿Y dividir? Ahí hay una sorpresa: no siempre se puede cancelar.',
  escena: {
    id: 'operar', W: 1100, H: 620,
    entradas: [
      { id: 'n', etiqueta: 'horas $n$', min: 3, max: 12, valor: 6 },
      { id: 'a', etiqueta: '$a$', min: 0, max: 11, valor: 4, maxDe: (e) => e.n - 1 },
      { id: 'k', etiqueta: 'vueltas $k$', min: 1, max: 4, valor: 2 },
      { id: 'c', etiqueta: '$c$', min: 1, max: 9, valor: 5 },
    ],
    pasos: [
      { dur: 3400, texto: 'Dos números en la misma hora: $a$ y $a\' = a + k n$ (unas vueltas más). Son congruentes: $a \\equiv a\' \\pmod n$.' },
      { dur: 4400, texto: '<b>Sumar</b> $c$ es avanzar $c$ horas. Los dos parten de la misma hora y avanzan lo mismo: <span class="o">llegan a la misma hora</span>. $a + c \\equiv a\' + c$.' },
      { dur: 4400, texto: '<b>Multiplicar</b> por $c$: $a\'c = ac + (kc)\\,n$. La diferencia son vueltas completas, así que $ac$ y $a\'c$ <span class="o">caen en la misma hora</span>. Y repitiendo, también las potencias.' },
      { dur: 5200, texto: 'Así se calcula lo imposible: $7 \\equiv 1 \\pmod 6$, luego $7^{100} \\equiv 1^{100} = 1$. Se cambia cada número por <span class="o">el más cómodo de su clase</span>.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], n = e.n, a = Math.min(e.a, n - 1), a2 = a + e.k * n, c = e.c, rr = 18;
      const pos = (h, dr = 0) => hora(C.x, C.y, C.r - 42 + dr, n, h);
      if (paso <= 2) {
        reloj(P, C.x, C.y, C.r, n, { alfa: ev(q(0), 0, 0.4), marcar: { [mod(a, n)]: CIAN } });
        const [xa, ya] = pos(a, -20), [xb, yb] = pos(a, 22);
        P.push(orbe(xa, ya, String(a), { r: rr, color: CIAN, brillo: 14 }));
        P.push(orbe(xb, yb, String(a2), { r: rr, color: VIOLETA, brillo: 14 }));
        const xT = 640;
        P.push(tex(xT, 110, R`a = ${a},\quad a' = ${a} + ${e.k}\cdot ${n} = ${a2}`, { clave: `aa${a}${a2}`, tam: 22, color: TEXTO, ancla: 'l' }));
        if (paso >= 1) {
          const [dest, d2, op] = paso === 1 ? [a + c, a2 + c, '+'] : [a * c, a2 * c, '·'], t = ev(q(paso), 0.1, 0.7);
          const h = mod(dest, n);
          if (paso === 1) {
            const camino = []; for (let s = 0; s <= 40; s++) camino.push(hora(C.x, C.y, C.r - 42, n, a + (c * s) / 40));
            P.push(trazo(camino, { color: ORO, ancho: 2.4, alfa: 0.8, hasta: t, brillo: 8 }));
          } else P.push(trazo(arco(pos(a), pos(h), 0.3), { color: ORO, ancho: 2.4, alfa: 0.8, hasta: t, brillo: 8 }));
          if (t >= 1) P.push(orbe(...pos(h), String(h), { r: rr + 4, color: ORO, brillo: 22 }));
          P.push(texto(xT, 190, `${a} ${op} ${c} = ${dest}  →  hora ${h}`, { tam: 19, color: CIAN, ancla: 'l', mono: true, alfa: ev(q(paso), 0.3, 0.6) }));
          P.push(texto(xT, 230, `${a2} ${op} ${c} = ${d2}  →  hora ${mod(d2, n)}`, { tam: 19, color: VIOLETA, ancla: 'l', mono: true, alfa: ev(q(paso), 0.5, 0.8) }));
          P.push(tex(xT, 300, paso === 1 ? R`${a}+${c} \equiv ${a2}+${c} \pmod{${n}}` : R`${a}\cdot${c} \equiv ${a2}\cdot${c} \pmod{${n}}`, { clave: `op${paso}${a}${a2}${c}${n}`, tam: 24, color: ORO, ancla: 'l', brillo: 8, alfa: Math.max(0.001, ev(q(paso), 0.8, 1)) }));
          if (paso === 2) P.push(texto(xT, 360, `diferencia: ${d2 - dest} = ${e.k * c} vueltas de ${n}`, { tam: 16, color: GRIS, ancla: 'l', alfa: ev(q(2), 0.8, 1) }));
        }
        return P;
      }
      reloj(P, C.x, C.y, C.r, 6, { marcar: { 1: ORO } });
      P.push(orbe(...hora(C.x, C.y, C.r - 62, 6, 1), '7', { r: 20, color: VIOLETA, brillo: 12 }));
      P.push(orbe(...hora(C.x, C.y, C.r - 24, 6, 1), '1', { r: 20, color: CIAN, brillo: 12 }));
      const filas = [[1, 7], [2, 49], [3, 343], [4, 2401]];
      filas.forEach(([k, v], i) => P.push(texto(640, 110 + i * 40, `7${'¹²³⁴'[k - 1]} = ${v} → hora ${v % 6}`, { tam: 18, color: TEXTO, ancla: 'l', mono: true, alfa: ev(q(3), i * 0.12, i * 0.12 + 0.2) })));
      P.push(tex(640, 330, R`7^{100} \equiv 1^{100} = 1 \pmod 6`, { clave: 'p100', tam: 28, color: ORO, ancla: 'l', brillo: 12, alfa: Math.max(0.001, ev(q(3), 0.6, 0.9)) }));
      P.push(texto(640, 400, `comprobado: 7¹⁰⁰ mod 6 = ${powMod(7, 100, 6)}`, { tam: 15, color: GRIS, ancla: 'l', alfa: ev(q(3), 0.8, 1) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $k$: $a\'$ se aleja, pero las cuentas siempre aterrizan en la misma hora que las de $a$.</li><li>Cambia $c$ y $n$ y comprueba suma y producto.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'En el reloj, solo importa la hora en que cae cada número. Si dos números están en la misma hora, al sumarles o multiplicarlos por lo mismo siguen en la misma hora. Por eso se puede cambiar cualquier número por otro de su clase antes de operar.' },
    { tipo: 'ejemplo', texto: 'Módulo 6:', tabla: [['4 y 16', 'misma hora (16 = 4 + 2 · 6)'], ['4 + 5 = 9 y 16 + 5 = 21', 'las dos en la hora 3'], ['4 · 5 = 20 y 16 · 5 = 80', 'las dos en la hora 2'], ['7¹⁰⁰', '≡ 1¹⁰⁰ = 1']], cierre: 'Y si $c \\mid n$, la congruencia también vale módulo $c$ (propiedad 10).' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'pot', tipo: 'calcular', enunciado: '¿Qué resto deja $5^{50}$ al dividir entre 4?', respuesta: 1, pistas: ['$5 \\equiv 1 \\pmod 4$.'], explicacion: '$5^{50} \\equiv 1^{50} = 1$.' },
    { id: 'producto', tipo: 'calcular', enunciado: '¿Qué resto deja $123 \\cdot 456$ al dividir entre 10?', respuesta: 8, pistas: ['Solo importan las últimas cifras.'], explicacion: '$3 \\cdot 6 = 18 \\equiv 8 \\pmod{10}$.' },
    { id: 'misma', tipo: 'manipular', enunciado: 'En la escena, con $n = 7$, elige $a$, $k$ y $c$ de forma que $a \\cdot c$ caiga en la hora 1.', cumple: (e) => e.n === 7 && mod(Math.min(e.a, 6) * e.c, 7) === 1, pendiente: (e) => (e.n !== 7 ? 'Pon $n = 7$.' : `${Math.min(e.a, 6)} · ${e.c} cae en la hora ${mod(Math.min(e.a, 6) * e.c, 7)}.`), pistas: ['Por ejemplo $a = 3$ y $c = 5$.'], explicacion: '$3 \\cdot 5 = 15 \\equiv 1 \\pmod 7$.' },
    { id: 'menos', tipo: 'elegir', enunciado: '¿Cuál es la última cifra de $3^{2026}$?', opciones: ['9', '3', '7', '1'], correcta: 0, explicacion: 'Las potencias de 3 terminan en 3, 9, 7, 1 cíclicamente; $2026 \\equiv 2 \\pmod 4$, así que termina en 9.' },
    { id: 'producto-demo', tipo: 'demostrar', enunciado: 'Demuestra que si $a \\equiv b$ y $c \\equiv d \\pmod n$, entonces $ac \\equiv bd \\pmod n$.', pistas: ['$ac - bd = a(c - d) + d(a - b)$.'], solucion: [
      { texto: '$ac - bd = a(c - d) + d(a - b)$.', porque: 'Sumar y restar $ad$.' },
      { texto: '$n \\mid c - d$ y $n \\mid a - b$.', porque: 'Las dos congruencias.' },
      { texto: 'Así que $n$ divide a la suma, $ac - bd$: $ac \\equiv bd$.', porque: 'Combinación de múltiplos de $n$.' },
    ] },
  ],
};
