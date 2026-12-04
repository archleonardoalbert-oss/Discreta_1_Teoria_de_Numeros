import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO } from '../../motor/colores.js';
import { caja, linea, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { factorizar, mcd, phi } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('5-6-reducido');

/** Rejilla de 1..n en `cols` columnas; tacha los múltiplos de los primos de n según t (uno tras otro). */
function criba(P, n, cols, t, { y0 = 90, alto = 440, mostrarSuperv = false } = {}) {
  const primos = factorizar(n).map(([p]) => p), filas = Math.ceil(n / cols), w = Math.min(84, 960 / cols), h = Math.min(46, alto / filas), x0 = 550 - ((cols - 1) * w) / 2;
  for (let v = 1; v <= n; v++) {
    const c = (v - 1) % cols, f = Math.floor((v - 1) / cols), x = x0 + c * w, y = y0 + f * h;
    const j = primos.findIndex((p) => v % p === 0), tach = j >= 0 && t - j > (v / n) * 0.8;
    const queda = mcd(v, n) === 1;
    P.push(caja(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, { color: tach ? ROSA : mostrarSuperv && queda ? ORO : GRIS, radio: 6, alfa: tach ? 0.5 : mostrarSuperv && queda ? 1 : 0.35, alfaRelleno: mostrarSuperv && queda ? 0.14 : 0.03, brillo: mostrarSuperv && queda ? 10 : 0 }));
    P.push(texto(x, y, String(v), { tam: Math.min(17, h * 0.45), color: tach ? ROSA : mostrarSuperv && queda ? ORO : TEXTO, alfa: tach ? 0.55 : 1 }));
    if (tach) P.push(linea([x - w * 0.28, y + h * 0.25], [x + w * 0.28, y - h * 0.25], { color: ROSA, ancho: 1.4, alfa: 0.8 }));
  }
  return primos;
}

export default {
  id: '5-6-reducido',
  titulo: 'La función de Euler',
  origen: 'La función φ de Euler y el sistema residual reducido de la Conferencia 6, el teorema SRR · k, φ(p) = p − 1 y φ(pᵏ) = pᵏ − pᵏ⁻¹.',
  pregunta: 'De las 12 horas del reloj de 12, ¿cuántas tienen inverso? Recuerda: hace falta $(a, 12) = 1$.',
  puente: 'Las horas con inverso, multiplicadas por un $a$ con inverso, se barajan entre ellas. Es Fermat otra vez, para cualquier $n$: el Teorema de Euler.',
  escena: {
    id: 'reducido', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: '$n$', min: 2, max: 60, valor: 12 }],
    pasos: [
      { dur: 2600, texto: 'Los números del 1 al $n$.' },
      { dur: (e) => 1400 + 1600 * factorizar(e.n).length, texto: 'Para cada primo $p$ que divide a $n$, se <span class="r">tachan sus múltiplos</span>: comparten el factor $p$ con $n$.' },
      { dur: 3800, texto: 'Los que sobreviven son los primos relativos con $n$: hay <span class="o">$\\varphi(n)$</span>. Forman un <b>sistema residual reducido</b>: las horas que tienen inverso.' },
      { dur: 4600, texto: 'Con $n = p^k$ solo hay que tachar los múltiplos de $p$: uno de cada $p$, en total $p^{k-1}$. Así $\\varphi(p^k) = p^k - p^{k-1}$; con $k = 1$, $\\varphi(p) = p - 1$.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      if (paso === 3) {
        criba(P, 27, 3, 99, { y0: 70, alto: 430, mostrarSuperv: true });
        P.push(tex(550, 560, R`\varphi(27) = 27 - 9 = 18 = 3^3 - 3^2`, { clave: 'p27', tam: 26, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(3), 0.3, 0.7)) }));
        return P;
      }
      const n = e.n, cols = n <= 12 ? Math.min(n, 6) : n <= 30 ? 10 : 12;
      const primos = criba(P, n, cols, paso === 0 ? -1 : paso === 1 ? q(1) * factorizar(n).length : 99, { mostrarSuperv: paso === 2 });
      if (paso === 1) P.push(texto(550, 560, `primos de ${n}: ${primos.join(', ')}`, { tam: 18, color: ROSA }));
      if (paso === 2) P.push(tex(550, 570, R`\varphi(${n}) = ${phi(n)}`, { clave: `phi${n}`, tam: 30, color: ORO, brillo: 10, alfa: Math.max(0.001, ev(q(2), 0.3, 0.6)) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Con $n$ primo solo se tacha el propio $n$: $\\varphi(n) = n - 1$.</li><li>Con $n = 30$ se tachan múltiplos de 2, 3 y 5 y sobreviven 8.</li></ul>',
  entender: [
    { tipo: 'idea', texto: '$\\varphi(n)$ cuenta las horas del reloj de $n$ que son primas relativas con $n$, es decir, las que tienen inverso. Se obtienen tachando los múltiplos de cada primo que divide a $n$.' },
    { tipo: 'ejemplo', texto: 'Algunos valores:', tabla: [['φ(12)', '1, 5, 7, 11: 4'], ['φ(7)', '6'], ['φ(9)', '9 − 3 = 6'], ['φ(1)', '1, por convenio']], cierre: '{1, 5, 7, 11} es un sistema residual reducido módulo 12.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'p30', tipo: 'calcular', enunciado: '¿Cuánto vale $\\varphi(30)$?', respuesta: 8, pistas: ['1, 7, 11, 13, …'], explicacion: '1, 7, 11, 13, 17, 19, 23, 29.' },
    { id: 'p32', tipo: 'calcular', enunciado: '¿Cuánto vale $\\varphi(32)$?', respuesta: 16, pistas: ['$32 = 2^5$.'], explicacion: '$2^5 - 2^4 = 16$.' },
    { id: 'mitad', tipo: 'manipular', enunciado: 'En la escena, elige un $n > 20$ con $\\varphi(n) = n/2$.', cumple: (e) => e.n > 20 && 2 * phi(e.n) === e.n, pendiente: (e) => `φ(${e.n}) = ${phi(e.n)}.`, pistas: ['Las potencias de 2.'], explicacion: '$n = 32$: solo se tachan los pares.' },
    { id: 'primo', tipo: 'elegir', enunciado: 'Si $\\varphi(n) = n - 1$, entonces:', opciones: ['$n$ es primo', '$n$ es par', '$n$ es una potencia de 2', 'Nada'], correcta: 0, explicacion: 'Todos los números de 1 a $n - 1$ son primos relativos con $n$: no tiene divisores propios.' },
    { id: 'potencia', tipo: 'demostrar', enunciado: 'Demuestra que $\\varphi(p^k) = p^k - p^{k-1}$.', pistas: ['¿Qué números de 1 a $p^k$ comparten factor con $p^k$?'], solucion: [
      { texto: 'Un número comparte factor con $p^k$ si y solo si es múltiplo de $p$.', porque: 'El único primo de $p^k$ es $p$.' },
      { texto: 'Entre 1 y $p^k$ hay $\\frac{p^k}{p} = p^{k-1}$ múltiplos de $p$.', porque: 'Uno de cada $p$.' },
      { texto: 'Quedan $p^k - p^{k-1}$.', porque: 'Los que no se tachan.' },
    ] },
  ],
};
