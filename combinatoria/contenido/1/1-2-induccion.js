import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, poligono, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('1-2-induccion');

/** Una ficha de dominó apoyada en su esquina inferior derecha, inclinada `ang` radianes. */
function ficha(P, x, y, ang, { color = CIAN, alfa = 1, etiqueta = '' } = {}) {
  const w = 16, h = 90, c = Math.cos(ang), s = Math.sin(ang);
  const rot = ([px, py]) => [x + px * c - py * s, y + px * s + py * c];
  P.push(poligono([[0, 0], [-w, 0], [-w, -h], [0, -h]].map(rot), { color, alfaRelleno: 0.85 * alfa }));
  if (etiqueta) P.push(texto(x - w / 2, y + 22, etiqueta, { tam: 14, color: TEXTO, alfa }));
}

export default {
  id: '1-2-induccion',
  titulo: 'Inducción',
  origen: 'El Principio de Inducción Matemática de la Conferencia 1, con su ejemplo de la suma de los impares.',
  pregunta: 'Una fila infinita de fichas de dominó. Sabes dos cosas: la primera cae, y cada ficha que cae tumba a la siguiente. ¿Caen todas? ¿Cómo lo explicarías sin mirarlas una a una?',
  puente: 'El buen orden y la inducción parecen distintos, pero son la misma idea dicha de dos formas. La próxima parada lo demuestra.',
  escena: {
    id: 'induccion', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: 'casillas $n$', min: 3, max: 10, valor: 7 }],
    pasos: [
      { dur: 2600, texto: 'Una fila de fichas: la ficha $n$ es la afirmación $P(n)$. Que caiga significa que $P(n)$ es cierta.' },
      { dur: 2800, texto: '<b>Base</b>: la primera ficha cae. $P(n_0)$ se cumple.' },
      { dur: 3600, texto: '<b>Paso inductivo</b>: <em>cualquier</em> ficha que cae tumba a la siguiente. Es una plantilla, $P(n) \\Rightarrow P(n+1)$, que vale en todas partes; todavía no hemos empujado nada más.' },
      { dur: (e) => 700 * e.n + 400, texto: 'Juntas: la base tumba la segunda, la segunda la tercera… <span class="o">No queda ninguna en pie</span>: $P(n)$ vale para todo $n \\ge n_0$.' },
      { dur: (e) => 900 * e.n + 600, texto: 'El ejemplo de la conferencia: $1 + 3 + 5 + \\cdots + (2n - 1) = n^2$. Cada impar es una <span class="o">escuadra</span> que envuelve el cuadrado anterior y lo convierte en el siguiente: el paso inductivo, dibujado.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], n = e.n;
      if (paso <= 3) {
        const x0 = 550 - ((n - 1) * 92) / 2, y = 400;
        for (let k = 0; k < n; k++) {
          let ang = 0;
          if (paso === 1 && k === 0) ang = ev(q(1), 0.2, 0.8) * 1.15;
          if (paso === 3) ang = ev(q(3), k / n * 0.9, k / n * 0.9 + 0.12) * 1.15;
          if (paso === 2 && k === 0) ang = 1.15;
          const caida = ang > 0.5;
          ficha(P, x0 + k * 92, y, ang, { color: caida ? ORO : CIAN, etiqueta: `P(${k + 1})`, alfa: ev(q(0), k / n * 0.5, k / n * 0.5 + 0.4) });
        }
        if (paso === 2) {
          // la plantilla: una ficha cualquiera k tumba a k + 1
          const k = Math.floor(n / 2), a = ev(q(2), 0.2, 0.6);
          P.push(caja(x0 + (k - 1) * 92 - 40, y - 130, 92 * 2 + 30, 160, { color: VIOLETA, radio: 14, alfa: a, alfaRelleno: 0.04, discontinua: true }));
          P.push(texto(x0 + (k - 0.5) * 92 - 8, y - 150, 'P(n) ⇒ P(n+1), para cualquier n', { tam: 16, color: VIOLETA, alfa: a }));
        }
        if (paso === 3 && q(3) > 0.97) P.push(texto(550, 200, 'todas caen: P(n) para todo n ≥ 1', { tam: 20, color: ORO, brillo: 10 }));
        return P;
      }
      // las escuadras de impares forman el cuadrado
      const lado = Math.min(42, 380 / n), x0 = 300 - (n * lado) / 2, y0 = 320 + (n * lado) / 2;
      for (let k = 1; k <= n; k++) {
        const a = ev(q(4), ((k - 1) / n) * 0.85, ((k - 1) / n) * 0.85 + 0.12), col = mezcla(VIOLETA, ORO, (k - 1) / Math.max(1, n - 1));
        // escuadra k: la fila y la columna k (2k − 1 cuadraditos)
        for (let i = 0; i < k; i++) P.push(caja(x0 + i * lado + 1, y0 - k * lado + 1, lado - 2, lado - 2, { color: col, radio: 3, alfa: a, alfaRelleno: 0.35, brillo: 4 }));
        for (let j = 0; j < k - 1; j++) P.push(caja(x0 + (k - 1) * lado + 1, y0 - (j + 1) * lado + 1, lado - 2, lado - 2, { color: col, radio: 3, alfa: a, alfaRelleno: 0.35, brillo: 4 }));
        P.push(texto(720, 120 + k * 38, `+ ${2 * k - 1}`, { tam: 18, color: col, alfa: a, ancla: 'l' }));
        P.push(texto(820, 120 + k * 38, `= ${k * k} = ${k}²`, { tam: 18, color: TEXTO, alfa: a, ancla: 'l' }));
      }
      P.push(tex(550, 590, R`1 + 3 + \cdots + (2\cdot${n} - 1) = ${n}^2 = ${n * n}`, { clave: `s${n}`, tam: 22, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(4), 0.9, 1)) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $n$: en el paso 4 caen todas las fichas, sean las que sean.</li><li>En el paso 5, cada escuadra tiene una fila y una columna: $k + (k - 1) = 2k - 1$ cuadraditos, y convierte el cuadrado de lado $k - 1$ en el de lado $k$.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'La inducción tiene dos piezas. La base enciende el primer caso. El paso inductivo es una plantilla que vale para cualquier caso: si este vale, el siguiente también. Juntas no dejan ningún caso sin encender.' },
    { tipo: 'ejemplo', texto: 'La suma de los primeros impares:', tabla: [['1', '1 = 1²'], ['1 + 3', '4 = 2²'], ['1 + 3 + 5', '9 = 3²'], ['1 + 3 + 5 + 7', '16 = 4²']], cierre: 'El paso: si los primeros $n$ suman $n^2$, añadir $2n + 1$ da $n^2 + 2n + 1 = (n+1)^2$.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'suma-10', tipo: 'calcular', enunciado: '¿Cuánto vale $1 + 3 + 5 + \\cdots + 19$?', respuesta: 100, pistas: ['Son los 10 primeros impares.'], explicacion: '$10^2 = 100$.' },
    { id: 'escuadra', tipo: 'calcular', enunciado: '¿Cuántos cuadraditos tiene la escuadra que convierte el cuadrado de lado 7 en el de lado 8?', respuesta: 15, pistas: ['Es el octavo impar.'], explicacion: '$2 \\cdot 8 - 1 = 15 = 64 - 49$.' },
    { id: 'nueve', tipo: 'manipular', enunciado: 'En la escena, pon 9 casillas y mira el paso 5: ¿cuánto suman?', cumple: (e) => e.n === 9, pendiente: (e) => `Ahora hay ${e.n}.`, pistas: ['Mueve el deslizador.'], explicacion: 'Los 9 primeros impares suman 81.' },
    { id: 'falla-base', tipo: 'elegir', enunciado: 'Si el paso inductivo vale pero la base no, ¿qué se puede concluir?', opciones: ['Nada: ninguna ficha empieza a caer', 'Que vale para todo $n$', 'Que vale a partir de $n = 2$', 'Que no vale para ningún $n$'], correcta: 0, explicacion: 'Sin base no cae ninguna. (Y puede que la afirmación sea falsa en todos los casos aunque el paso valga: «$n = n + 1$» cumple el paso.)' },
    { id: 'gauss', tipo: 'demostrar', enunciado: 'Demuestra por inducción que $1 + 2 + \\cdots + n = \\frac{n(n+1)}{2}$.', pistas: ['Separa el último sumando.'], solucion: [
      { texto: 'Base: con $n = 1$, $1 = \\frac{1 \\cdot 2}{2}$.', porque: 'La primera ficha.' },
      { texto: 'Paso: si $1 + \\cdots + n = \\frac{n(n+1)}{2}$, entonces $1 + \\cdots + n + (n+1) = \\frac{n(n+1)}{2} + (n + 1) = \\frac{(n+1)(n+2)}{2}$.', porque: 'Factor común $\\frac{n+1}{2}$.' },
      { texto: 'Por el principio de inducción, vale para todo $n \\ge 1$.', porque: 'Base y paso.' },
    ] },
  ],
};
