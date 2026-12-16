import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { mod } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';

const R = String.raw;
const D = deParada('4-2-clases');
const PALETA = [CIAN, VIOLETA, ORO, ROSA, [120, 230, 160], [255, 170, 90], [140, 180, 255], [230, 140, 230], [200, 220, 120]];

export default {
  id: '4-2-clases',
  titulo: 'Las clases de restos',
  origen: 'El teorema de la Conferencia 4: la congruencia módulo n es una relación de equivalencia; y las clases de restos que forma.',
  pregunta: 'En el reloj de 4, ¿cuántos «tipos» de enteros hay? ¿Puede un entero ser de dos tipos a la vez?',
  puente: 'Si dos números están en la misma clase, ¿se pueden intercambiar al sumar y multiplicar? Sí, y eso es lo que hace útil a la congruencia.',
  escena: {
    id: 'clases', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: '$n$', min: 2, max: 9, valor: 4 }],
    pasos: [
      { dur: 4200, texto: 'Los enteros, en filas de $n$, desde los negativos. Cada <b>columna</b> reúne a los que caen en la misma hora del reloj.' },
      { dur: 4200, texto: 'Cada columna es una <b>clase</b>: $[r] = \\{\\ldots, r - n, r, r + n, r + 2n, \\ldots\\}$. La congruencia es una <b>relación de equivalencia</b>: $a \\equiv a$; si $a \\equiv b$, $b \\equiv a$; y si $a \\equiv b \\equiv c$, $a \\equiv c$.' },
      { dur: 4200, texto: 'Cada entero está en <span class="o">exactamente una columna</span>: las clases parten a $\\mathbb{Z}$ en $n$ pedazos sin solaparse. Ese conjunto de clases es $\\mathbb{Z}_n$.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], n = e.n, filas = 9, desde = -2 * n, w = Math.min(110, 900 / n), x0 = 550 - ((n - 1) * w) / 2;
      for (let c = 0; c < n; c++) {
        const col = PALETA[c % PALETA.length], a = paso >= 1 ? ev(q(1), c / n * 0.5, c / n * 0.5 + 0.3) || (paso > 1 ? 1 : 0) : 0;
        if (a > 0) P.push(caja(x0 + c * w - w / 2 + 6, 70, w - 12, filas * 48 + 20, { color: col, radio: 12, alfa: a, alfaRelleno: 0.08 * a, brillo: 6 }));
        if (a > 0) P.push(texto(x0 + c * w, 50, `[${c}]`, { tam: 20, color: col, alfa: a }));
      }
      for (let f = 0; f < filas; f++) for (let c = 0; c < n; c++) {
        const v = desde + f * n + c, i = f * n + c, a = ev(q(0), (i / (filas * n)) * 0.8, (i / (filas * n)) * 0.8 + 0.15) || (paso > 0 ? 1 : 0);
        P.push(texto(x0 + c * w, 100 + f * 48, String(v), { tam: 18, color: paso >= 1 ? mezcla(TEXTO, PALETA[mod(v, n) % PALETA.length], 0.5) : v === 0 ? ORO : TEXTO, alfa: a }));
      }
      if (paso === 2) P.push(tex(550, 580, R`\mathbb{Z}_{${n}} = \{${[...Array(n).keys()].map((r) => `[${r}]`).join(', ')}\}`, { clave: `z${n}`, tam: 26, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(2), 0.2, 0.6)) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $n$: siempre hay exactamente $n$ columnas.</li><li>Busca un negativo y comprueba en qué columna cae: −1 está siempre en la clase $[n - 1]$.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Ser congruentes módulo $n$ es «caer en la misma hora». Eso agrupa a los enteros en $n$ clases (las columnas), sin que ningún entero quede en dos a la vez ni fuera de todas.' },
    { tipo: 'ejemplo', texto: 'Con $n = 4$:', tabla: [['[0]', '…, −8, −4, 0, 4, 8, …'], ['[1]', '…, −7, −3, 1, 5, 9, …'], ['[2]', '…, −6, −2, 2, 6, 10, …'], ['[3]', '…, −5, −1, 3, 7, 11, …']], cierre: '$\\mathbb{Z}_4 = \\{[0], [1], [2], [3]\\}$.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['4-2-clases'],
};
