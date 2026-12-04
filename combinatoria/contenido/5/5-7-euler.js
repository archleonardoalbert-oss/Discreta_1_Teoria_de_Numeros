import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { arco, linea, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { hora, reloj } from '../../motor/reloj.js';
import { mcd, mod, phi } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('5-7-euler');
const C = { x: 320, y: 320, r: 220 };
export const reducidas = (n) => [...Array(n).keys()].filter((k) => k > 0 && mcd(k, n) === 1);
const powMod = (b, k, n) => { let r = 1; for (let i = 0; i < k; i++) r = (r * b) % n; return r; };

export default {
  id: '5-7-euler',
  titulo: 'Teorema de Euler',
  origen: 'El Teorema de Euler de la Conferencia 6: si (a, n) = 1, entonces a^φ(n) ≡ 1 (mod n). Generaliza el pequeño teorema de Fermat.',
  pregunta: 'Fermat dice que $a^{p-1} \\equiv 1$ módulo un primo. ¿Hay algo parecido módulo 12, que no es primo? ¿Qué potencia de 5 da 1 en el reloj de 12?',
  puente: 'Para calcular $\\varphi(n)$ sin tachar a mano, se usa que es multiplicativa. La última parada.',
  escena: {
    id: 'euler', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: '$n$', min: 3, max: 16, valor: 12 }, { id: 'a', etiqueta: '$a$', min: 1, max: 15, valor: 5, maxDe: (e) => e.n - 1 }],
    pasos: [
      { dur: 3000, texto: 'En el reloj de $n$ solo encendemos las horas con inverso: las $\\varphi(n)$ primas relativas con $n$.' },
      { dur: 5600, texto: 'Cada una salta a $a \\cdot k$. Si $(a, n) = 1$, todas aterrizan en horas encendidas y <span class="o">ninguna choca</span>: es una baraja del sistema reducido.' },
      { dur: 4200, texto: 'Si es una baraja, el producto de las horas no cambia: $\\prod (ak) \\equiv \\prod k$. Pero $\\prod(ak) = a^{\\varphi(n)} \\prod k$.' },
      { dur: 4400, texto: 'El producto $\\prod k$ tiene inverso (todas sus piezas lo tienen), así que se cancela: <span class="o">$a^{\\varphi(n)} \\equiv 1 \\pmod n$</span>. Con $n$ primo, $\\varphi(n) = n - 1$: es Fermat.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], n = e.n, a = Math.min(e.a, n - 1), red = reducidas(n), f = phi(n), g = mcd(a, n), rr = Math.min(20, 110 / n + 8);
      const marcar = {}; red.forEach((k) => { marcar[k] = VIOLETA; });
      reloj(P, C.x, C.y, C.r, n, { marcar, alfa: ev(q(0), 0, 0.4) });
      const cuenta = Array(n).fill(0); red.forEach((k) => cuenta[mod(a * k, n)]++);
      const u = paso === 0 ? 0 : paso === 1 ? q(1) : 1;
      red.forEach((k, i) => {
        const d = mod(a * k, n), t = ev(u, (i / red.length) * 0.5, (i / red.length) * 0.5 + 0.45), mala = cuenta[d] > 1 || mcd(d, n) !== 1;
        const p1 = hora(C.x, C.y, C.r - 44, n, k), p2 = hora(C.x, C.y, C.r - 44, n, d), cam = k === d ? [p1, p1] : arco(p1, p2, 0.28, 30);
        if (t > 0 && k !== d) P.push(trazo(cam, { color: mala ? ROJO : ORO, ancho: 1.4, alfa: t < 1 ? 0.6 : 0.25, hasta: t }));
        const pos = cam[Math.min(cam.length - 1, Math.round(t * (cam.length - 1)))];
        P.push(orbe(pos[0], pos[1], t >= 1 ? String(d) : String(k), { r: rr, color: t >= 1 ? (mala ? ROJO : mezcla(VIOLETA, ORO, 0.5)) : VIOLETA, alfa: ev(q(0), 0.2, 0.6), brillo: 14 }));
      });
      const xT = 640;
      P.push(texto(xT, 70, `φ(${n}) = ${f}: horas`, { tam: 17, color: VIOLETA, ancla: 'l' }));
      P.push(texto(xT, 98, red.join(', '), { tam: 15, color: VIOLETA, ancla: 'l' }));
      if (paso >= 1 && u >= 1) P.push(texto(xT, 135, `× ${a}: ${red.map((k) => mod(a * k, n)).join(', ')}`, { tam: 15, color: g === 1 ? ORO : ROJO, ancla: 'l' }));
      if (paso >= 2) P.push(tex(xT, 220, R`\prod (${a}k) \equiv ${a}^{${f}} \prod k`, { clave: `pr${a}${n}`, tam: 24, color: TEXTO, ancla: 'l', alfa: Math.max(0.001, paso === 2 ? ev(q(2), 0.2, 0.5) : 1) }));
      if (paso === 3) {
        P.push(tex(xT, 320, g === 1 ? R`${a}^{${f}} \equiv ${powMod(a, f, n)} \pmod{${n}}` : R`(${a}, ${n}) = ${g}:\ ${a}^{${f}} \equiv ${powMod(a, f, n)}`, { clave: `eu${a}${n}`, tam: 32, color: g === 1 ? ORO : ROJO, ancla: 'l', brillo: 12, alfa: Math.max(0.001, ev(q(3), 0.3, 0.6)) }));
        P.push(texto(xT, 390, g === 1 ? 'el producto de las horas se tacha en los dos lados' : 'sin baraja no hay teorema', { tam: 16, color: g === 1 ? GRIS : ROJO, ancla: 'l', alfa: ev(q(3), 0.6, 0.9) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Con $n = 12$, todo $a$ en $\\{1, 5, 7, 11\\}$ cumple $a^4 \\equiv 1$; de hecho, ya $a^2 \\equiv 1$.</li><li>Con $a$ que comparte factor con $n$, aparecen choques en rojo.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Es la prueba de Fermat con el sistema reducido en vez de todas las horas. Multiplicar por $a$ (con inverso) baraja las horas con inverso; como el producto no cambia al barajar, $a^{\\varphi(n)}$ tiene que ser 1.' },
    { tipo: 'ejemplo', texto: 'Módulo 12, con $a = 5$:', tabla: [['Reducidas', '1, 5, 7, 11'], ['× 5', '5, 1, 11, 7: las mismas'], ['φ(12)', '4'], ['5⁴', '625 = 52 · 12 + 1 ≡ 1']], cierre: 'Con $n = p$ primo, el sistema reducido son todas las horas menos el 0: es Fermat.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'e10', tipo: 'calcular', enunciado: '¿Qué resto deja $3^{4}$ al dividir entre 10?', respuesta: 1, pistas: ['$\\varphi(10) = 4$.'], explicacion: '$81 \\equiv 1$.' },
    { id: 'cifra', tipo: 'calcular', enunciado: '¿Cuál es la última cifra de $7^{2023}$?', respuesta: 3, pistas: ['$7^4 \\equiv 1 \\pmod{10}$ y $2023 = 4 \\cdot 505 + 3$.'], explicacion: '$7^{2023} \\equiv 7^3 = 343 \\equiv 3$.' },
    { id: 'choque', tipo: 'manipular', enunciado: 'En la escena, con $n = 15$, elige un $a$ que provoque choques.', cumple: (e) => e.n === 15 && mcd(Math.min(e.a, 14), 15) > 1, pendiente: (e) => (e.n !== 15 ? 'Pon $n = 15$.' : `(${Math.min(e.a, 14)}, 15) = 1: baraja.`), pistas: ['Un múltiplo de 3 o de 5.'], explicacion: 'Por ejemplo $a = 3$ o $a = 5$.' },
    { id: 'fermat', tipo: 'elegir', enunciado: '¿Qué teorema sale del de Euler al tomar $n = p$ primo?', opciones: ['El pequeño teorema de Fermat', 'El de Wilson', 'El chino del resto', 'Ninguno'], correcta: 0, explicacion: '$\\varphi(p) = p - 1$.' },
    { id: 'demo', tipo: 'demostrar', enunciado: 'Demuestra que si $(a, n) = 1$, multiplicar un SRR por $a$ da otro SRR.', pistas: ['Comprueba que siguen siendo primos relativos con $n$ y que no chocan.'], solucion: [
      { texto: 'Si $(k, n) = 1$ y $(a, n) = 1$, entonces $(ak, n) = 1$.', porque: 'Un primo que divida a $n$ y a $ak$ dividiría a $a$ o a $k$ (Euclides).' },
      { texto: 'Si $ak_i \\equiv ak_j$, se cancela $a$: $k_i \\equiv k_j$.', porque: 'Cancelación con $(a, n) = 1$.' },
      { texto: 'Son $\\varphi(n)$ números primos relativos con $n$ e incongruentes: un SRR.', porque: 'Definición.' },
    ] },
  ],
};
