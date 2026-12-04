import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { arco, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { hora, reloj } from '../../motor/reloj.js';
import { esPrimo, inverso, mcd, mod } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('5-3-inverso');
const C = { x: 330, y: 330, r: 230 };
/** Los saltos de a en a desde 0 hasta llegar a 1 (el inverso) o volver a 0 (no hay inverso). */
export function paseo(a, n) { const out = []; for (let k = 1; k <= n; k++) { const h = mod(k * a, n); out.push(h); if (h === 1 || h === 0) break; } return out; }
const powMod = (b, k, n) => { let r = 1; for (let i = 0; i < k; i++) r = (r * b) % n; return r; };

export default {
  id: '5-3-inverso',
  titulo: 'El inverso módulo n',
  origen: 'El inverso módulo n de la Conferencia 6: la solución de ax ≡ 1 (n) cuando (a, n) = 1, su unicidad, la división a/b ≡ a·b̄, y el atajo de Fermat ā = aᵖ⁻² para p primo.',
  pregunta: 'En los enteros, «dividir entre 7» no siempre se puede. En el reloj de 31 sí: hay un número que hace el papel de $\\frac{1}{7}$. ¿Cuál?',
  puente: 'Con los inversos se empareja cada hora con su pareja. Eso vuelve a dar el Teorema de Wilson, ahora en forma de congruencia.',
  escena: {
    id: 'inverso', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: '$n$', min: 3, max: 31, valor: 31 }, { id: 'a', etiqueta: '$a$', min: 1, max: 30, valor: 7, maxDe: (e) => e.n - 1 }],
    pasos: [
      { dur: (e) => 900 + 380 * paseo(Math.min(e.a, e.n - 1), e.n).length, texto: 'Una luz sale del 0 y salta de $a$ en $a$ horas: $a, 2a, 3a, \\ldots$ Buscamos el salto número $x$ que cae justo en la hora <b>1</b>: ese $x$ cumple $ax \\equiv 1$.' },
      { dur: 4000, texto: 'Si $(a, n) = 1$, la luz <span class="o">acaba pisando el 1</span>: ese número de saltos es el <b>inverso</b> $\\bar a$. Si $(a, n) > 1$, solo pisa múltiplos de $(a, n)$ y <span class="r">vuelve al 0 sin pasar por el 1</span>: no hay inverso.' },
      { dur: 4200, texto: 'El inverso es único módulo $n$ (la ecuación $ax \\equiv 1$ tiene una sola solución), y hace de «dividir»: $\\frac{b}{a} \\equiv b\\,\\bar a \\pmod n$.' },
      { dur: 4400, texto: 'Atajo si $n = p$ es primo: por Fermat, $a \\cdot a^{p-2} = a^{p-1} \\equiv 1$, así que <span class="o">$\\bar a = a^{p-2}$</span>.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], n = e.n, a = Math.min(e.a, n - 1), camino = paseo(a, n), inv = inverso(a, n), rr = Math.min(16, 100 / n + 8);
      reloj(P, C.x, C.y, C.r, n, { numeros: n <= 16, marcar: { 1: ORO, 0: GRIS } });
      if (n > 16) [0, 1].forEach((h) => P.push(texto(...hora(C.x, C.y, C.r - 22, n, h), String(h), { tam: 14, color: h === 1 ? ORO : GRIS })));
      const t = paso === 0 ? q(0) * camino.length : camino.length;
      let prev = 0;
      camino.forEach((h, i) => {
        const u = Math.min(1, Math.max(0, t - i));
        if (u > 0) P.push(trazo(arco(hora(C.x, C.y, C.r - 40, n, prev), hora(C.x, C.y, C.r - 40, n, h), 0.2, 24), { color: CIAN, ancho: 1.6, alfa: 0.5, hasta: u }));
        if (u >= 1) P.push(texto(...hora(C.x, C.y, C.r - 72, n, h), String(i + 1), { tam: 11, color: GRIS }));
        prev = h;
      });
      const k = Math.min(camino.length, Math.max(1, Math.ceil(t))), h = camino[k - 1] ?? 0, fin = t >= camino.length;
      P.push(orbe(...hora(C.x, C.y, C.r - 40, n, h), String(k), { r: rr + 4, color: fin ? (inv !== null ? ORO : ROJO) : CIAN, brillo: 18 }));
      const xT = 640;
      P.push(texto(xT, 100, `salto ${k}: ${k} · ${a} = ${k * a} → hora ${h}`, { tam: 18, color: CIAN, ancla: 'l', mono: true }));
      if (paso >= 1) P.push(tex(xT, 180, inv !== null ? R`\bar{${a}} \equiv ${inv} \pmod{${n}}` : R`(${a}, ${n}) = ${mcd(a, n)}:\ \text{sin inverso}`, { clave: `i${a}${n}`, tam: 28, color: inv !== null ? ORO : ROJO, ancla: 'l', brillo: 10, alfa: Math.max(0.001, paso === 1 ? ev(q(1), 0.2, 0.5) : 1) }));
      if (paso === 2 && inv !== null) P.push(tex(xT, 270, R`\frac{${3 * a}}{${a}} \equiv ${3 * a}\cdot ${inv} \equiv ${mod(3 * a * inv, n)} \pmod{${n}}`, { clave: `fr${a}${n}`, tam: 24, color: TEXTO, ancla: 'l', alfa: Math.max(0.001, ev(q(2), 0.3, 0.6)) }));
      if (paso === 3) {
        const pr = esPrimo(n);
        P.push(tex(xT, 290, pr ? R`${a}^{${n}-2} = ${a}^{${n - 2}} \equiv ${powMod(a, n - 2, n)} \pmod{${n}}` : R`${n}\ \text{no es primo: el atajo no vale}`, { clave: `fe${a}${n}`, tam: 24, color: pr ? ORO : ROSA, ancla: 'l', alfa: Math.max(0.001, ev(q(3), 0.3, 0.6)) }));
        if (pr) P.push(texto(xT, 350, `coincide con el inverso: ${inv}`, { tam: 17, color: ORO, ancla: 'l', alfa: ev(q(3), 0.6, 0.9) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Con $n = 31$ y $a = 7$, la luz cae en el 1 en el salto 9: $\\bar 7 = 9$, como en la conferencia.</li><li>Con $n = 12$ y $a = 8$, la luz vuelve al 0 sin tocar el 1.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'El inverso de $a$ módulo $n$ es cuántos saltos de $a$ horas hacen falta para caer en la hora 1. Existe exactamente cuando $(a, n) = 1$, y es único. Sirve para «dividir» en el reloj.' },
    { tipo: 'ejemplo', texto: 'Módulo 31:', tabla: [['7 · 9 = 63', '= 2 · 31 + 1: 9 es el inverso de 7'], ['21 ÷ 7', '≡ 21 · 9 = 189 ≡ 3'], ['Fermat', '7²⁹ ≡ 9 (mod 31)']], cierre: 'Las tres cuentas dicen lo mismo de formas distintas.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'inv', tipo: 'calcular', enunciado: '¿Cuál es el inverso de 3 módulo 11?', respuesta: 4, pistas: ['$3 \\cdot x$ debe dejar resto 1.'], explicacion: '$3 \\cdot 4 = 12 \\equiv 1$.' },
    { id: 'div', tipo: 'calcular', enunciado: 'Calcula $\\frac{5}{3} \\pmod{11}$, es decir, $5 \\cdot \\bar 3$, con un resultado entre 0 y 10.', respuesta: 9, pistas: ['$\\bar 3 = 4$.'], explicacion: '$5 \\cdot 4 = 20 \\equiv 9$. Comprobación: $3 \\cdot 9 = 27 \\equiv 5$.' },
    { id: 'sin', tipo: 'manipular', enunciado: 'En la escena, elige $n$ y $a$ con los que la luz vuelva al 0 sin pasar por el 1, con $n > 10$.', cumple: (e) => e.n > 10 && inverso(Math.min(e.a, e.n - 1), e.n) === null, pendiente: (e) => `(${Math.min(e.a, e.n - 1)}, ${e.n}) = ${mcd(Math.min(e.a, e.n - 1), e.n)}: tiene inverso.`, pistas: ['$(a, n) > 1$.'], explicacion: 'Por ejemplo $n = 12$, $a = 8$.' },
    { id: 'fermat', tipo: 'elegir', enunciado: 'Si $p$ es primo y $p \\nmid a$, el inverso de $a$ módulo $p$ es:', opciones: ['$a^{p-2}$', '$a^{p-1}$', '$p - a$', '$a^p$'], correcta: 0, explicacion: '$a \\cdot a^{p-2} = a^{p-1} \\equiv 1$.' },
    { id: 'unico', tipo: 'demostrar', enunciado: 'Demuestra que si $ab \\equiv 1$ y $ac \\equiv 1 \\pmod n$, entonces $b \\equiv c$.', pistas: ['Multiplica $ab \\equiv 1$ por $c$.'], solucion: [
      { texto: '$c(ab) \\equiv c$.', porque: 'Multiplicar $ab \\equiv 1$ por $c$.' },
      { texto: '$c(ab) = (ac)b \\equiv 1 \\cdot b = b$.', porque: 'Reordenar y usar $ac \\equiv 1$.' },
      { texto: 'Por transitividad, $b \\equiv c$.', porque: 'El inverso es único.' },
    ] },
  ],
};
