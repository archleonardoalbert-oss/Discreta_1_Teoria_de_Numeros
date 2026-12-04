import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, luz, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { recta, salto } from '../../motor/recta.js';
import { deParada } from '../tn/parada.js';

const D = deParada('1-3-equivalencia');
const Y = 360;
export const FALLOS = [[9, 13, 17], [5, 6, 12], [14, 15, 19]];

export default {
  id: '1-3-equivalencia',
  titulo: 'El contraejemplo mínimo',
  origen: 'El teorema de la Conferencia 1: el Principio del Buen Ordenamiento es equivalente al de Inducción.',
  pregunta: 'Si una afirmación fallara en algún número, habría un primer número donde falla. ¿Qué pasaría justo antes de él?',
  puente: 'Con los principios listos, la conferencia pasa a la divisibilidad: qué significa que un número divida a otro.',
  escena: {
    id: 'equivalencia', W: 1100, H: 620,
    entradas: [{ id: 'f', etiqueta: 'dónde fallaría', min: 0, max: FALLOS.length - 1, valor: 0 }],
    pasos: [
      { dur: 3400, texto: 'Tenemos la base, $P(1)$, y la plantilla $P(n) \\Rightarrow P(n+1)$. Supongamos, para ver qué pasa, que aun así $P$ <span class="rj">falla</span> en algunos números: el conjunto $C$, en rojo.' },
      { dur: 3000, texto: '$C$ no es vacío y es de positivos: por el <b>buen orden</b> tiene un mínimo $m$. Es el <em>primer</em> número donde $P$ falla.' },
      { dur: 3200, texto: '$m$ no es 1 (la base vale), así que $m - 1 \\ge 1$. Y $m - 1$ está antes del primer fallo: <span class="o">$P(m-1)$ se cumple</span>.' },
      { dur: 4200, texto: 'Pero la plantilla, aplicada en $m - 1$, dice que entonces $P(m)$ también se cumple. <span class="rj">$m$ falla y no falla a la vez</span>: contradicción. No había ningún fallo: $C$ es vacío.' },
      { dur: 4400, texto: 'Al revés (añadido): si $A$ no tuviera mínimo, la inducción barre desde el 1: «ninguno de $1, \\ldots, n$ está en $A$» se cumple siempre. El barrido no deja sitio a ningún elemento: $A$ sería vacío.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], C = FALLOS[e.f], m = Math.min(...C);
      const X = recta(P, { desde: 0, hasta: 21, y: Y, cada: 1, alfa: ev(q(0), 0, 0.3) });
      if (paso <= 3) {
        const anulado = paso === 3 ? ev(q(3), 0.55, 0.9) : 0;
        for (let v = 1; v <= 20; v++) {
          const falla = C.includes(v), col = falla ? mezcla(ROJO, ORO, v === m ? anulado : anulado) : ORO;
          const a = ev(q(0), v / 20 * 0.6, v / 20 * 0.6 + 0.3);
          P.push(luz(X(v), Y - 32, { r: falla ? 9 : 6, color: col, alfa: a * (falla ? 1 : 0.7), brillo: falla ? 14 : 6 }));
        }
        if (paso >= 1) { const a = ev(q(1), 0.1, 0.5); P.push(caja(X(m) - 20, Y - 58, 40, 52, { color: ROJO, radio: 8, alfa: a * (1 - anulado), alfaRelleno: 0.06, brillo: 14 })); P.push(texto(X(m), Y - 80, `m = ${m}, el primer fallo`, { tam: 17, color: ROJO, alfa: a * (1 - anulado) })); }
        if (paso >= 2) { const a = ev(q(2), 0.1, 0.5); P.push(caja(X(m - 1) - 20, Y - 58, 40, 52, { color: ORO, radio: 8, alfa: a, alfaRelleno: 0.08, brillo: 14 })); P.push(texto(X(m - 1), Y + 60, `P(${m - 1}) se cumple`, { tam: 16, color: ORO, alfa: a })); }
        if (paso === 3) {
          salto(P, X, m - 1, m, Y - 60, { t: ev(q(3), 0.1, 0.5), color: VIOLETA });
          P.push(texto(X(m) + 40, Y - 120, `P(${m - 1}) ⇒ P(${m})`, { tam: 17, color: VIOLETA, alfa: ev(q(3), 0.3, 0.5), ancla: 'l' }));
          P.push(texto(550, 520, '¡contradicción! No hay primer fallo, así que no hay ningún fallo: C es vacío', { tam: 18, color: ROJO, alfa: ev(q(3), 0.6, 0.9), brillo: 8 }));
        }
        return P;
      }
      // PIM ⇒ PBO: el barrido de la inducción
      const hasta = Math.floor(mix(0, 20, ev(q(4), 0.05, 0.9)));
      if (hasta > 0) P.push(caja(X(0.5), Y - 50, X(hasta + 0.5) - X(0.5), 44, { color: ORO, radio: 6, alfaRelleno: 0.12, brillo: 10 }));
      P.push(texto(550, 220, `ninguno de 1, …, ${Math.max(1, hasta)} está en A`, { tam: 19, color: ORO }));
      P.push(texto(550, 260, 'si n + 1 estuviera en A, sería su mínimo; como A no tiene, la franja avanza', { tam: 15, color: TEXTO }));
      P.push(texto(550, 520, 'la franja no deja sitio: un conjunto sin mínimo tiene que ser vacío', { tam: 17, color: GRIS, alfa: ev(q(4), 0.85, 1) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia dónde fallaría $P$: el razonamiento solo mira al primer fallo, esté donde esté.</li><li>Fíjate en que solo se usan dos números: $m$ y $m - 1$.</li></ul>',
  entender: [
    { tipo: 'idea', texto: '«Si fallara, habría un primer fallo; justo antes de él todo va bien; y la plantilla arrastra ese «bien» hasta el primer fallo». Ese es el patrón del contraejemplo mínimo, y es lo mismo que la inducción contada al revés.' },
    { tipo: 'ejemplo', texto: 'Con fallos supuestos en 9, 13 y 17:', tabla: [['Primer fallo', 'm = 9'], ['Justo antes', 'P(8) se cumple'], ['Plantilla en 8', 'P(8) ⇒ P(9)'], ['Conclusión', '9 no puede fallar']], cierre: 'El argumento no depende de dónde estén los fallos: solo del primero.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'primer', tipo: 'calcular', enunciado: 'Si una afirmación fallara en 23, 31 y 40 (y en ningún otro), ¿en qué número se aplicaría la plantilla para llegar a la contradicción?', respuesta: 22, pistas: ['Justo antes del primer fallo.'], explicacion: 'El primer fallo es 23; se usa $P(22) \\Rightarrow P(23)$.' },
    { id: 'por-que-m-1', tipo: 'elegir', enunciado: '¿Por qué $P(m-1)$ se cumple?', opciones: ['Porque $m - 1$ está antes del primer fallo y no es menor que la base', 'Porque $m - 1$ es par', 'Porque la plantilla lo dice', 'Por la base'], correcta: 0, explicacion: 'Está por debajo del mínimo de $C$ y es $\\ge n_0$.' },
    { id: 'mover', tipo: 'manipular', enunciado: 'En la escena, elige los fallos cuyo primer fallo es 5.', cumple: (e) => Math.min(...FALLOS[e.f]) === 5, pendiente: (e) => `Ese primer fallo es ${Math.min(...FALLOS[e.f])}.`, pistas: ['Mueve el deslizador.'], explicacion: 'Entonces la contradicción sale de $P(4) \\Rightarrow P(5)$.' },
    { id: 'patron', tipo: 'demostrar', enunciado: 'Demuestra con el contraejemplo mínimo que todo entero $n \\ge 2$ es producto de primos (puedes usar que si $n$ no es primo, $n = ab$ con $1 < a, b < n$).', pistas: ['Toma el menor $n$ que no lo sea.'], solucion: [
      { texto: 'Sea $m$ el menor entero $\\ge 2$ que no es producto de primos.', porque: 'Buen orden.' },
      { texto: '$m$ no es primo (si lo fuera, sería producto de un primo). Así que $m = ab$ con $1 < a, b < m$.', porque: 'Definición de compuesto.' },
      { texto: '$a$ y $b$ son menores que $m$, así que son productos de primos, y entonces $m = ab$ también. Contradicción.', porque: 'Todo lo menor que el primer fallo funciona.' },
    ] },
  ],
};
