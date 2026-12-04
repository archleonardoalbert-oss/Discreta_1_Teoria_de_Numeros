import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { caja, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { factorizar, mcd, phi, recorridoChino } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('5-8-multiplicativas');

export default {
  id: '5-8-multiplicativas',
  titulo: 'φ es multiplicativa',
  origen: 'Las funciones multiplicativas de la Conferencia 6, el teorema φ(mn) = φ(m)φ(n) si (m, n) = 1, la fórmula φ(n) = n ∏(1 − 1/p) y que φ(n) es par para n > 2.',
  pregunta: '$\\varphi(4) = 2$ y $\\varphi(9) = 6$. ¿Cuánto vale $\\varphi(36)$? ¿Hay que tachar los 36 números?',
  puente: 'Has terminado el Libro V y toda la Teoría de Números. La Clase práctica 5 junta congruencias, el Teorema Chino y Euler.',
  escena: {
    id: 'multiplicativas', W: 1100, H: 620,
    entradas: [{ id: 'm', etiqueta: '$m$', min: 2, max: 9, valor: 4 }, { id: 'n', etiqueta: '$n$', min: 2, max: 9, valor: 9 }],
    pasos: [
      { dur: 3800, texto: 'La rejilla del Teorema Chino: cada número $x$ de 0 a $mn - 1$ va a la fila $x \\bmod m$ y la columna $x \\bmod n$. Si $(m, n) = 1$, llena cada casilla una vez.' },
      { dur: 4200, texto: '$x$ es primo relativo con $m$ si y solo si su fila lo es (mismo resto): se encienden las <span class="c">filas buenas</span>, $\\varphi(m)$. Igual con $n$: las <span class="v">columnas buenas</span>, $\\varphi(n)$.' },
      { dur: 4200, texto: '$x$ es primo relativo con $mn$ si y solo si lo es con $m$ y con $n$: los <span class="o">cruces</span> de filas y columnas buenas. Son $\\varphi(m) \\cdot \\varphi(n)$. Así $\\varphi(mn) = \\varphi(m)\\varphi(n)$.' },
      { dur: 4600, texto: 'Aplicado a cada potencia de primo: $\\varphi(n) = n\\prod_{p \\mid n}\\left(1 - \\frac{1}{p}\\right)$. Y para $n > 2$ es par: $x$ y $n - x$ son a la vez primos relativos con $n$, y nunca coinciden.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], m = e.m, n = e.n, g = mcd(m, n), N = m * n, tam = Math.min(64, 420 / m, 860 / n), x0 = 550 - (n * tam) / 2, y0 = 80;
      if (paso === 3) {
        const mn = m * n, fs = factorizar(mn);
        P.push(tex(550, 200, R`\varphi(${mn}) = ${mn}${fs.map(([p]) => R`\left(1 - \tfrac{1}{${p}}\right)`).join('')} = ${phi(mn)}`, { clave: `fo${mn}`, tam: 28, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(3), 0.1, 0.4)) }));
        P.push(texto(550, 320, g === 1 ? `con (${m}, ${n}) = 1: φ(${m}) · φ(${n}) = ${phi(m)} · ${phi(n)} = ${phi(m) * phi(n)}` : `con (${m}, ${n}) = ${g} no vale el producto: ${phi(m)} · ${phi(n)} = ${phi(m) * phi(n)} ≠ ${phi(mn)}`, { tam: 19, color: g === 1 ? CIAN : ROJO, alfa: ev(q(3), 0.4, 0.7) }));
        P.push(texto(550, 400, `pares x, n − x: ${mn > 2 ? `φ(${mn}) = ${phi(mn)}, par` : 'n ≤ 2'}`, { tam: 17, color: GRIS, alfa: ev(q(3), 0.6, 0.9) }));
        return P;
      }
      const filaB = (r) => mcd(r, m) === 1, colB = (c) => mcd(c, n) === 1, rec = recorridoChino(m, n), ocup = new Map();
      rec.slice(0, N / g).forEach(([r, c], x) => ocup.set(`${r},${c}`, x));
      for (let r = 0; r < m; r++) {
        P.push(texto(x0 - 18, y0 + r * tam + tam / 2, String(r), { tam: 14, color: paso >= 1 && filaB(r) ? CIAN : GRIS, ancla: 'r' }));
        for (let c = 0; c < n; c++) {
          if (r === 0) P.push(texto(x0 + c * tam + tam / 2, y0 - 16, String(c), { tam: 14, color: paso >= 1 && colB(c) ? VIOLETA : GRIS }));
          const x = ocup.get(`${r},${c}`), a = ev(q(0), x === undefined ? 0.9 : (x / N) * 0.8, x === undefined ? 1 : (x / N) * 0.8 + 0.15) || (paso > 0 ? 1 : 0);
          const fb = paso >= 1 && filaB(r), cb = paso >= 1 && colB(c), cruce = paso >= 2 && fb && cb;
          const col = x === undefined ? ROJO : cruce ? ORO : fb ? CIAN : cb ? VIOLETA : GRIS;
          P.push(caja(x0 + c * tam + 2, y0 + r * tam + 2, tam - 4, tam - 4, { color: col, radio: 6, alfa: a * (x === undefined ? 0.5 : cruce ? 1 : fb || cb ? 0.6 : 0.3), alfaRelleno: cruce ? 0.22 : 0.05, brillo: cruce ? 10 : 0 }));
          if (x !== undefined) P.push(texto(x0 + c * tam + tam / 2, y0 + r * tam + tam / 2, String(x), { tam: Math.min(15, tam * 0.36), color: cruce ? ORO : TEXTO, alfa: a }));
        }
      }
      const yB = y0 + m * tam + 40;
      if (g > 1) P.push(texto(550, yB, `(${m}, ${n}) = ${g}: la rejilla no se llena (casillas rojas vacías)`, { tam: 17, color: ROJO }));
      else if (paso >= 1) P.push(texto(550, yB, paso === 1 ? `filas buenas: ${phi(m)}   ·   columnas buenas: ${phi(n)}` : `cruces: ${phi(m)} · ${phi(n)} = ${phi(m) * phi(n)} = φ(${N})`, { tam: 19, color: paso === 2 ? ORO : TEXTO, brillo: paso === 2 ? 6 : 0 }));
      return P;
    },
  },
  manipulacion: '<ul><li>Con $m = 4$, $n = 9$: 2 filas buenas por 6 columnas buenas, 12 cruces: $\\varphi(36) = 12$.</li><li>Con $m = 4$, $n = 6$ la rejilla no se llena: la fórmula del producto necesita $(m, n) = 1$.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Con el Teorema Chino, cada número módulo $mn$ es una pareja (resto módulo $m$, resto módulo $n$). Ser primo relativo con $mn$ es serlo con los dos, así que se cuentan las parejas buenas: $\\varphi(m) \\cdot \\varphi(n)$.' },
    { tipo: 'ejemplo', texto: 'Con 36 = 4 · 9:', tabla: [['φ(4)', '2 (el 1 y el 3)'], ['φ(9)', '6'], ['φ(36)', '2 · 6 = 12'], ['Fórmula', '36 · (1 − 1/2)(1 − 1/3) = 12']], cierre: 'Sin tachar ni un número.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'p100', tipo: 'calcular', enunciado: '¿Cuánto vale $\\varphi(100)$?', respuesta: 40, pistas: ['$100 = 4 \\cdot 25$.'], explicacion: '$\\varphi(4)\\varphi(25) = 2 \\cdot 20 = 40$.' },
    { id: 'p360', tipo: 'calcular', enunciado: '¿Cuánto vale $\\varphi(360)$?', respuesta: 96, pistas: ['$360 \\cdot \\frac12 \\cdot \\frac23 \\cdot \\frac45$.'], explicacion: '$360 \\cdot \\frac{1}{2} \\cdot \\frac{2}{3} \\cdot \\frac{4}{5} = 96$.' },
    { id: 'falla', tipo: 'manipular', enunciado: 'En la escena, elige $m$ y $n$ con los que la rejilla no se llene.', cumple: (e) => mcd(e.m, e.n) > 1, pendiente: (e) => `(${e.m}, ${e.n}) = 1: se llena.`, pistas: ['Que compartan un factor.'], explicacion: 'Por ejemplo 4 y 6, o 3 y 9.' },
    { id: 'par', tipo: 'elegir', enunciado: '¿Por qué $\\varphi(n)$ es par para $n > 2$?', opciones: ['Porque $x$ y $n - x$ son a la vez primos relativos con $n$ y son distintos', 'Porque $n$ es par', 'Porque los primos son impares', 'No siempre lo es'], correcta: 0, explicacion: 'Si $x = n - x$, $n = 2x$ y $(x, n) = x > 1$ para $n > 2$.' },
    { id: 'demo', tipo: 'demostrar', enunciado: 'Demuestra que $(x, mn) = 1$ si y solo si $(x, m) = 1$ y $(x, n) = 1$.', pistas: ['Piensa en los primos que dividen a cada uno.'], solucion: [
      { texto: 'Si un primo $p$ divide a $x$ y a $mn$, divide a $m$ o a $n$.', porque: 'Lema de Euclides.' },
      { texto: 'Así, $(x, mn) > 1$ si y solo si $x$ comparte un primo con $m$ o con $n$.', porque: 'Y al revés, un factor común con $m$ también lo es con $mn$.' },
      { texto: 'Negando: $(x, mn) = 1 \\iff (x, m) = 1$ y $(x, n) = 1$.', porque: 'Es el «cruce» de la rejilla.' },
    ] },
  ],
};
