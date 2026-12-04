import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { arco, circulo, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { hora, reloj } from '../../motor/reloj.js';
import { esPrimo, inverso } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('3-4-wilson');
const C = { x: 330, y: 320, r: 220 };
/** (p − 1)! mod p, sin desbordar. */
export const factorialMod = (p) => { let f = 1; for (let k = 2; k < p; k++) f = (f * k) % p; return f; };
/** Las parejas {x, x⁻¹} con x < x⁻¹, los que son su propio inverso, y los que no tienen inverso. */
export function parejas(p) {
  const pares = [], solos = [], sin = [];
  for (let x = 1; x < p; x++) { const y = inverso(x, p); if (y === null) sin.push(x); else if (y === x) solos.push(x); else if (x < y) pares.push([x, y]); }
  return { pares, solos, sin };
}

export default {
  id: '3-4-wilson',
  titulo: 'Teorema de Wilson',
  origen: 'El Teorema de Wilson de la Conferencia 3: p > 1 es primo si y solo si p | (p − 1)! + 1. La conferencia lo enuncia; la prueba con parejas de inversos está añadida.',
  pregunta: '$6! = 720$, y $720 + 1 = 721 = 7 \\cdot 103$. $4! + 1 = 25 = 5 \\cdot 5$. Pero $5! + 1 = 121$ no es múltiplo de 6. ¿Casualidad?',
  puente: 'Otro teorema que separa primos de compuestos mirando restos: el pequeño teorema de Fermat.',
  escena: {
    id: 'wilson', W: 1100, H: 620,
    entradas: [{ id: 'p', etiqueta: '$p$', min: 3, max: 16, valor: 11 }],
    pasos: [
      { dur: 2800, texto: 'Un reloj de $p$ horas con las horas $1, 2, \\ldots, p - 1$: son los factores de $(p - 1)!$.' },
      { dur: 5200, texto: 'Cada hora $x$ busca su <b>pareja</b>: la $y$ con $x \\cdot y$ que deja resto 1. Se unen con una cuerda. Si $p$ es primo, todas la encuentran (por Bézout, porque $(x, p) = 1$).' },
      { dur: 4200, texto: 'Solo el 1 y el $p - 1$ son pareja de sí mismos (en <span class="o">oro</span>): $x^2 \\equiv 1$ obliga a $p \\mid (x - 1)(x + 1)$. Todas las demás forman parejas distintas.' },
      { dur: 4600, texto: 'En $(p-1)!$, cada cuerda aporta un producto con resto 1. Queda $1 \\cdot (p - 1)$: resto $p - 1$. Así $(p - 1)! + 1$ deja resto $0$: <span class="o">$p \\mid (p-1)! + 1$</span>.' },
      { dur: 4200, texto: 'Si $p$ es compuesto, sus divisores <span class="r">no encuentran pareja</span>, y un divisor $a$ de $p$ divide a $(p-1)!$: no puede dividir también a $(p - 1)! + 1$. Wilson falla.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], p = paso === 4 && esPrimo(e.p) ? 12 : e.p, { pares, solos, sin } = parejas(p), rr = Math.min(22, 130 / p + 8);
      reloj(P, C.x, C.y, C.r, p, { numeros: false, alfa: ev(q(0), 0, 0.4) });
      const pos = (h) => hora(C.x, C.y, C.r - 40, p, h);
      P.push(texto(C.x, C.y - C.r - 26, `p = ${p}${esPrimo(p) ? '' : ' (compuesto)'}`, { tam: 18, color: esPrimo(p) ? CIAN : ROJO }));
      const tCuerdas = paso === 0 ? 0 : paso === 1 ? q(1) : 1;
      pares.forEach(([x, y], i) => {
        const t = ev(tCuerdas, (i / Math.max(1, pares.length)) * 0.7, (i / Math.max(1, pares.length)) * 0.7 + 0.3);
        if (t > 0) P.push(trazo(arco(pos(x), pos(y), 0.15, 30), { color: VIOLETA, ancho: 2, alfa: 0.8, hasta: t, brillo: 6 }));
      });
      for (let h = 1; h < p; h++) {
        const solo = solos.includes(h) && paso >= 2, falta = sin.includes(h) && paso >= 1 && tCuerdas > 0.7;
        const [x, y] = pos(h);
        P.push(orbe(x, y, String(h), { r: rr, color: falta ? ROJO : solo ? ORO : VIOLETA, alfa: ev(q(0), (h / p) * 0.6, (h / p) * 0.6 + 0.3), brillo: solo ? 18 : 8 }));
        if (solo) P.push(circulo(x, y, rr + 7, { color: ORO, ancho: 1.5, alfa: ev(q(2), 0.2, 0.5) }));
      }
      // panel derecho
      const xT = 640;
      if (paso >= 1 && tCuerdas >= 1) {
        pares.slice(0, 7).forEach(([x, y], i) => P.push(texto(xT, 110 + i * 34, `${x} · ${y} = ${x * y} ≡ 1`, { tam: 17, color: VIOLETA, ancla: 'l', mono: true })));
        if (pares.length > 7) P.push(texto(xT, 110 + 7 * 34, `… y ${pares.length - 7} parejas más`, { tam: 15, color: GRIS, ancla: 'l' }));
        if (sin.length) P.push(texto(xT, 400, `sin pareja: ${sin.join(', ')}`, { tam: 17, color: ROJO, ancla: 'l' }));
      }
      if (paso >= 3) {
        const f = factorialMod(p), ok = f === p - 1;
        P.push(tex(xT, 470, R`(${p}-1)! \equiv ${f} \pmod{${p}}`, { clave: `w${p}`, tam: 24, color: ok ? ORO : ROJO, ancla: 'l', alfa: Math.max(0.001, ev(q(paso), 0.2, 0.5)) }));
        P.push(texto(xT, 530, ok ? `(${p} − 1)! + 1 es múltiplo de ${p}` : `(${p} − 1)! + 1 deja resto ${(f + 1) % p}: no es múltiplo`, { tam: 17, color: ok ? ORO : ROJO, ancla: 'l', alfa: ev(q(paso), 0.5, 0.8) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Con $p$ primo, todas las horas encuentran pareja menos 1 y $p - 1$, que son su propia pareja.</li><li>Con $p$ compuesto (8, 9, 12, 15), las horas que comparten factor con $p$ se quedan solas, en rojo.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'En un reloj primo, los números $1, \\ldots, p - 1$ se emparejan con su inverso. Las parejas se anulan (dan 1) y solo quedan el 1 y el $p - 1$, que son su propio inverso. Por eso $(p - 1)!$ deja resto $p - 1$, o sea $-1$.' },
    { tipo: 'ejemplo', texto: 'Con $p = 7$:', tabla: [['Parejas', '2 · 4 = 8 ≡ 1, 3 · 5 = 15 ≡ 1'], ['Solos', '1 y 6'], ['6!', '1 · (2 · 4) · (3 · 5) · 6 ≡ 6'], ['6! + 1', '721 = 7 · 103']], cierre: 'Con $p = 6$: $5! = 120 \\equiv 0$, y $121$ no es múltiplo de 6.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'resto', tipo: 'calcular', enunciado: '¿Qué resto deja $12!$ al dividir entre 13?', respuesta: 12, pistas: ['Wilson.'], explicacion: '$(p-1)! \\equiv -1 \\equiv 12 \\pmod{13}$.' },
    { id: 'pareja', tipo: 'calcular', enunciado: 'En el reloj de 11, ¿cuál es la pareja del 3?', respuesta: 4, pistas: ['$3 \\cdot y$ debe dejar resto 1.'], explicacion: '$3 \\cdot 4 = 12 \\equiv 1 \\pmod{11}$.' },
    { id: 'compuesto', tipo: 'manipular', enunciado: 'En la escena, elige un $p$ compuesto mayor que 4 y observa las horas sin pareja.', cumple: (e) => e.p > 4 && !esPrimo(e.p), pendiente: () => 'Ese $p$ es primo.', pistas: ['8, 9, 10, 12…'], explicacion: 'Las horas que comparten un factor con $p$ no tienen inverso.' },
    { id: 'cuatro', tipo: 'elegir', enunciado: 'Con $p = 4$: $3! + 1 = 7$. ¿Qué dice eso de Wilson?', opciones: ['4 no divide a 7: confirma que 4 no es primo', 'Wilson falla con 4', '4 es primo', 'Nada'], correcta: 0, explicacion: 'Wilson es un «si y solo si»: 4 compuesto, y en efecto $4 \\nmid 7$.' },
    { id: 'reciproco', tipo: 'demostrar', enunciado: 'Demuestra que si $n > 1$ es compuesto, $n \\nmid (n - 1)! + 1$.', pistas: ['Toma un divisor $a$ con $1 < a < n$.'], solucion: [
      { texto: '$n = ab$ con $1 < a < n$, así que $a$ es uno de los factores de $(n-1)!$: $a \\mid (n - 1)!$.', porque: '$a \\le n - 1$.' },
      { texto: 'Si $n \\mid (n-1)! + 1$, también $a \\mid (n - 1)! + 1$.', porque: 'Transitividad.' },
      { texto: 'Entonces $a \\mid 1$, imposible porque $a > 1$.', porque: 'Diferencia de dos múltiplos de $a$.' },
    ] },
  ],
};
