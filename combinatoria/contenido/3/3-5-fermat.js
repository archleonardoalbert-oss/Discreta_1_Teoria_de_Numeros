import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { esPrimo } from '../../nucleo/aritmetica.js';
import { collar, collares } from '../4/4-4-fermat.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('3-5-fermat');
/** Las filas ordenadas: primero los lisos, luego las demás por tamaño. */
const filasDe = (p) => collares(p).sort((u, v) => u.length - v.length);

export default {
  id: '3-5-fermat',
  titulo: 'Fermat con collares',
  origen: 'El pequeño teorema de Fermat y su corolario p | aᵖ − a, tal como los enuncia la Conferencia 3. La prueba con collares es añadida; la prueba de la conferencia (la baraja de horas) está en el Libro IV.',
  pregunta: '$2^5 - 2 = 30$, múltiplo de 5. $2^7 - 2 = 126$, múltiplo de 7. $2^6 - 2 = 62$ no es múltiplo de 6. ¿Qué tienen los primos?',
  puente: 'Una última idea del libro: hay tramos de números tan largos como quieras sin ningún primo.',
  escena: {
    id: 'fermat-collares', W: 1100, H: 620,
    entradas: [{ id: 'p', etiqueta: 'cuentas $p$', min: 2, max: 7, valor: 5 }],
    pasos: [
      { dur: 3000, texto: 'Collares de $p$ cuentas, cada una <span class="o">oro</span> o <span class="c">cian</span>. Con una posición fija, hay $2^p$ maneras de pintarlos.' },
      { dur: (e) => 1500 + 260 * collares(e.p).length, texto: 'Ahora juntamos los que son el mismo collar girado. Cada grupo es una fila con todos los giros de un collar.' },
      { dur: 4600, texto: 'Si $p$ es primo, cada fila tiene <span class="o">exactamente $p$ collares</span>, menos las dos de un solo color, que no cambian al girar. Así $2^p - 2$ se reparte en filas de $p$: $p \\mid 2^p - 2$. Con $p$ compuesto aparecen <span class="r">filas más cortas</span>.' },
      { dur: 4400, texto: 'Con $a$ colores pasa igual: $p \\mid a^p - a = a(a^{p-1} - 1)$. Si $p \\nmid a$, el lema de Euclides deja $p \\mid a^{p-1} - 1$: el <span class="o">pequeño teorema de Fermat</span>.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], p = e.p, filas = filasDe(p), total = 2 ** p, primo = esPrimo(p);
      if (paso === 0) {
        const cols = Math.ceil(Math.sqrt(total * 2.2)), r = Math.min(16, 360 / cols), dx = Math.min(70, 1000 / cols);
        for (let m = 0; m < total; m++) {
          const s = [...Array(p).keys()].map((i) => (m >> i) & 1).join(''), c = m % cols, f = Math.floor(m / cols);
          collar(P, 550 + (c - (cols - 1) / 2) * dx, 90 + f * dx, s, { r, alfa: ev(q(0), (m / total) * 0.7, (m / total) * 0.7 + 0.2) });
        }
        P.push(texto(550, 590, `${total} collares con la posición fija`, { tam: 18, color: TEXTO, alfa: ev(q(0), 0.7, 1) }));
        return P;
      }
      if (paso <= 2) {
        const porCol = Math.min(7, filas.length), cols = Math.ceil(filas.length / porCol), r = p <= 4 ? 13 : 11, dx = 2 * r + 22;
        const anchoCol = p * dx + 60, x0 = 550 - (cols * anchoCol) / 2 + 40, dy = Math.min(70, 470 / porCol);
        filas.forEach((g, i) => {
          const c = Math.floor(i / porCol), f = i % porCol, a = paso === 1 ? ev(q(1), (i / filas.length) * 0.8, (i / filas.length) * 0.8 + 0.15) : 1;
          const col = g.length === 1 ? CIAN : g.length === p ? ORO : ROJO;
          g.forEach((s, j) => collar(P, x0 + c * anchoCol + j * dx, 80 + f * dy, s, { r, alfa: a }));
          if (paso === 2) P.push(texto(x0 + c * anchoCol + p * dx + 6, 80 + f * dy, String(g.length), { tam: 15, color: col, alfa: ev(q(2), 0.1, 0.4), ancla: 'l', brillo: 6 }));
        });
        if (paso === 2) {
          const largas = filas.filter((g) => g.length === p).length;
          P.push(tex(550, 580, primo ? R`2^{${p}} - 2 = ${total - 2} = ${largas} \cdot ${p}` : R`2^{${p}} - 2 = ${total - 2} \equiv ${(total - 2) % p} \pmod{${p}}`, { clave: `c${p}`, tam: 26, color: primo ? ORO : ROJO, brillo: 10, alfa: Math.max(0.001, ev(q(2), 0.5, 0.8)) }));
        }
        return P;
      }
      P.push(tex(550, 170, R`p \mid a^p - a = a\,(a^{p-1} - 1)`, { clave: 'f1', tam: 30, color: TEXTO, alfa: Math.max(0.001, ev(q(3), 0.1, 0.4)) }));
      P.push(tex(550, 280, R`p \nmid a \;\Rightarrow\; p \mid a^{p-1} - 1`, { clave: 'f2', tam: 30, color: CIAN, alfa: Math.max(0.001, ev(q(3), 0.4, 0.7)) }));
      P.push(tex(550, 400, R`a^{p-1} \equiv 1 \pmod p`, { clave: 'f3', tam: 38, color: ORO, brillo: 14, alfa: Math.max(0.001, ev(q(3), 0.7, 1)) }));
      P.push(texto(550, 500, 'el lema de Euclides: p divide al producto y no a a, así que divide al otro factor', { tam: 16, color: GRIS, alfa: ev(q(3), 0.5, 0.8) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Con $p = 5$ o $7$, todas las filas tienen $p$ collares salvo las dos lisas.</li><li>Con $p = 4$ aparece una fila de 2 (el collar alterno); con $p = 6$, filas de 2 y de 3.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Girar un collar de $p$ cuentas, con $p$ primo, produce $p$ collares distintos, salvo que sea de un solo color. Así que los $a^p$ collares (con posición fija), quitando los $a$ lisos, se agrupan de $p$ en $p$. Eso es $p \\mid a^p - a$.' },
    { tipo: 'ejemplo', texto: 'Con 5 cuentas y 2 colores:', tabla: [['Collares fijos', '2⁵ = 32'], ['Lisos', '2'], ['Filas de 5', '30 ÷ 5 = 6'], ['Con 6 cuentas', 'filas de 1, 2, 3 y 6: 62 no se reparte en filas de 6']], cierre: 'El primo garantiza que ningún collar se repite antes de dar la vuelta completa.' },
    { tipo: 'nota', titulo: 'Por qué el primo importa', texto: 'Si un collar coincide consigo mismo tras girar $k$ posiciones ($0 < k < p$), también coincide tras girar $\\mcd(k, p)$ posiciones. Si $p$ es primo ese mcd es 1, y un collar que coincide al girar una posición es de un solo color.<span class="anadido">Esta prueba no está en la conferencia, que solo enuncia el teorema aquí.</span>' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'filas7', tipo: 'calcular', enunciado: 'Con 7 cuentas y 2 colores, ¿cuántas filas de 7 collares hay?', respuesta: 18, pistas: ['$2^7 - 2 = 126$.'], explicacion: '$\\frac{126}{7} = 18$.' },
    { id: 'resto', tipo: 'calcular', enunciado: '¿Qué resto deja $3^{10}$ al dividir entre 11?', respuesta: 1, pistas: ['Fermat con $p = 11$.'], explicacion: '$11 \\nmid 3$, así que $3^{10} \\equiv 1$.' },
    { id: 'corta', tipo: 'manipular', enunciado: 'En la escena, elige un número de cuentas en el que aparezca alguna fila de tamaño distinto de 1 y de $p$.', cumple: (e) => collares(e.p).some((g) => g.length !== 1 && g.length !== e.p), pendiente: (e) => `Con ${e.p} todas las filas tienen 1 o ${e.p}.`, pistas: ['Un compuesto: 4 o 6.'], explicacion: 'Con 4, el collar 0101 solo tiene 2 giros distintos.' },
    { id: 'hipotesis', tipo: 'elegir', enunciado: '¿Por qué hace falta $p \\nmid a$ para pasar de $p \\mid a^p - a$ a $a^{p-1} \\equiv 1$?', opciones: ['Para poder usar el lema de Euclides y quitar el factor $a$', 'Porque si no, $a^p$ es negativo', 'Por estética', 'Para que $a$ sea primo'], correcta: 0, explicacion: 'Con $a = p$: $p \\mid p^p - p$, pero $p^{p-1} \\equiv 0$, no 1.' },
    { id: 'tres', tipo: 'demostrar', enunciado: 'Demuestra que $n^3 - n$ es múltiplo de 3 para todo entero $n$.', pistas: ['Es el corolario con $p = 3$.'], solucion: [
      { texto: 'El corolario dice $p \\mid a^p - a$ para todo entero $a$ y todo primo $p$.', porque: 'Conferencia 3.' },
      { texto: 'Con $p = 3$ y $a = n$: $3 \\mid n^3 - n$.', porque: 'Sustitución.' },
      { texto: 'Con collares: los $n^3$ collares de 3 cuentas y $n$ colores, menos los $n$ lisos, se agrupan de 3 en 3.', porque: 'La misma idea, con $n$ colores.' },
    ] },
  ],
};
