import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO } from '../../motor/colores.js';
import { arco, caja, texto, trazo, tex } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { inversiones } from '../../nucleo/cuentas.js';

const R = String.raw;
export const INICIAL = [1, 2, 3, 4, 6, 5, 7, 8, null];
export const OBJETIVO = [1, 2, 3, 4, 5, 6, 7, 8, null];
const CEL = 92, X0 = 90, Y0 = 110;
const celda = (i) => [X0 + (i % 3) * CEL, Y0 + Math.floor(i / 3) * CEL];

/** Mueve la ficha de la casilla i al hueco, si son vecinas. */
export function mover(t, i) {
  const h = t.indexOf(null), [fi, ci, fh, ch] = [Math.floor(i / 3), i % 3, Math.floor(h / 3), h % 3];
  if (Math.abs(fi - fh) + Math.abs(ci - ch) !== 1) return null;
  const u = t.slice(); u[h] = t[i]; u[i] = null;
  return u;
}

/** La lista de lectura (sin hueco) con sus inversiones, dibujada como fichas y arcos. */
function tira(lista, P, { y = 540, alfa = 1, salta = null, destacar = [] } = {}) {
  const q = lista.filter((x) => x != null), x0 = 470, d = 64;
  const pos = (v) => x0 + q.indexOf(v) * d;
  for (const [a, b] of inversiones(q)) {
    const nuevo = destacar.some(([c, e]) => c === a && e === b);
    P.push(trazo(arco([pos(a), y - 24], [pos(b), y - 24], -0.42), { color: nuevo ? ROJO : ROSA, ancho: nuevo ? 2.4 : 1.6, alfa: alfa * 0.9, brillo: 8 }));
  }
  q.forEach((v) => {
    const x = salta && salta.v === v ? mix(salta.desde, pos(v), salta.t) : pos(v), yy = salta && salta.v === v ? y - Math.sin(salta.t * Math.PI) * 50 : y;
    P.push(caja(x - 24, yy - 22, 48, 44, { color: VIOLETA, radio: 8, alfa, brillo: 8 }));
    P.push(texto(x, yy, String(v), { tam: 22, color: BLANCO, alfa }));
  });
  const n = inversiones(q).length;
  P.push(texto(x0 + 3.5 * d, y + 50, `${n} ${n === 1 ? 'inversión' : 'inversiones'} · ${n % 2 ? 'impar' : 'par'}`, { tam: 18, color: n % 2 ? ROSA : ORO, alfa }));
}

function tablero(t, P, { alfa = 1, x0 = X0, y0 = Y0, cel = CEL, mov = null, etiqueta = '' } = {}) {
  P.push(caja(x0 - 8, y0 - 8, cel * 3 + 16, cel * 3 + 16, { color: GRIS, radio: 14, alfa: alfa * 0.6, brillo: 0, alfaRelleno: 0.03 }));
  t.forEach((v, i) => {
    if (v == null) return;
    let [x, y] = [x0 + (i % 3) * cel, y0 + Math.floor(i / 3) * cel];
    if (mov && mov.v === v) { const [hx, hy] = [x0 + (mov.a % 3) * cel, y0 + Math.floor(mov.a / 3) * cel]; x = mix(x, hx, mov.t); y = mix(y, hy, mov.t); }
    P.push(caja(x + 4, y + 4, cel - 8, cel - 8, { color: mov && mov.v === v ? ORO : VIOLETA, radio: 10, alfa, brillo: 10 }));
    P.push(texto(x + cel / 2, y + cel / 2, String(v), { tam: cel * 0.36, color: BLANCO, alfa }));
  });
  if (etiqueta) P.push(texto(x0 + cel * 1.5, y0 - 30, etiqueta, { tam: 14, color: GRIS, espaciado: 1.2, alfa }));
}

export default {
  id: '7-9-invariantes',
  titulo: 'Invariantes: el 8-puzzle',
  origen: 'Ejemplo de la Conferencia 7: el 8-puzzle y las inversiones de una permutación.',
  pregunta: 'En el 8-puzzle, una jugada mueve una ficha al hueco. ¿Se puede pasar de <span class="v">1 2 3 / 4 6 5 / 7 8 ·</span> a <span class="o">1 2 3 / 4 5 6 / 7 8 ·</span>?',
  puente: 'Has terminado el Libro VII. Prueba la clase práctica: ahí se mezcla todo.',
  escena: {
    id: 'ocho', W: 1100, H: 620,
    estadoInicial: () => ({ t: INICIAL.slice(), movs: 0 }),
    alClic(e, [x, y], { paso }) {
      if (paso !== 5) return false;
      const c = Math.floor((x - X0) / CEL), f = Math.floor((y - Y0) / CEL);
      if (c < 0 || c > 2 || f < 0 || f > 2) return false;
      const u = mover(e.estado.t, f * 3 + c);
      if (!u) return false;
      e.estado.t = u; e.estado.movs++;
      return true;
    },
    pasos: [
      { dur: 2400, texto: 'A la izquierda, el tablero inicial; a la derecha, el objetivo. Solo se diferencian en que el 5 y el 6 están cambiados.' },
      { dur: 3000, texto: 'Se lee el tablero como una lista, fila por fila, saltando el hueco: <span class="v">1 2 3 4 6 5 7 8</span>. Es una permutación de 1, …, 8.' },
      { dur: 3000, texto: 'Una <b>inversión</b> es un par de números en el orden «equivocado»: el mayor antes que el menor. Aquí solo hay una, (6, 5), y es <span class="r">impar</span>. El objetivo tiene 0: <span class="o">par</span>.' },
      { dur: 3400, texto: 'Mover una ficha <em>a izquierda o derecha</em> no cambia la lista: el hueco no cuenta. Las inversiones no cambian.' },
      { dur: 4600, texto: 'Mover una ficha <em>arriba o abajo</em> la hace saltar por encima de 2 fichas de la lista. Con cada una, su par se invierte o se desinvierte: el total cambia en −2, 0 o +2. <span class="r">La paridad nunca cambia.</span>' },
      { dur: 2600, texto: 'Así que de impar nunca se llega a par: <b>es imposible</b>. Pruébalo tú: haz clic en una ficha junto al hueco para moverla.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      if (paso <= 2) {
        tablero(INICIAL, P, { alfa: ev(q(0), 0, 0.5), etiqueta: 'INICIAL' });
        tablero(OBJETIVO, P, { alfa: ev(q(0), 0.3, 0.8), x0: 820, y0: 120, cel: 60, etiqueta: 'OBJETIVO' });
        if (paso >= 1) {
          // las fichas viajan a la lista
          const t = paso === 1 ? ev(q(1), 0.1, 0.8) : 1;
          INICIAL.filter((v) => v != null).forEach((v, k) => {
            const i = INICIAL.indexOf(v), [x, y] = celda(i), dx = mix(x + CEL / 2, 470 + k * 64, t), dy = mix(y + CEL / 2, 540, t);
            if (t < 1) { P.push(caja(dx - 24, dy - 22, 48, 44, { color: VIOLETA, radio: 8, alfa: 0.9, brillo: 8 })); P.push(texto(dx, dy, String(v), { tam: 22, color: BLANCO })); }
          });
          if (t >= 1) tira(INICIAL, P, { alfa: paso === 1 ? 1 : 1 });
          if (paso === 2) {
            const f = ev(q(2), 0.4, 0.9);
            P.push(texto(910, 360, '0 inversiones · par', { tam: 16, color: ORO, alfa: f }));
          }
        }
        return P;
      }
      if (paso === 3) {
        // horizontal: el 8 pasa al hueco de su derecha
        const t = ev(q(3), 0.15, 0.6), u = mover(INICIAL, 7);
        tablero(t >= 1 ? u : INICIAL, P, { mov: t < 1 ? { v: 8, a: 8, t } : null, etiqueta: 'MOVIMIENTO HORIZONTAL' });
        tira(t >= 1 ? u : INICIAL, P);
        P.push(texto(700, 380, t >= 1 ? 'la lista es la misma: 1 2 3 4 6 5 7 8' : '', { tam: 16, color: CIAN }));
        return P;
      }
      if (paso === 4) {
        // vertical: el 5 baja al hueco y salta por encima del 7 y el 8 en la lista
        const t = ev(q(4), 0.1, 0.45), s = ev(q(4), 0.45, 0.8), u = mover(INICIAL, 5);
        tablero(t >= 1 ? u : INICIAL, P, { mov: t < 1 ? { v: 5, a: 8, t } : null, etiqueta: 'MOVIMIENTO VERTICAL' });
        if (s <= 0) tira(INICIAL, P);
        else tira(u, P, { salta: { v: 5, desde: 470 + 5 * 64, t: s }, destacar: s >= 1 ? [[7, 5], [8, 5]] : [] });
        P.push(texto(700, 380, s >= 1 ? 'el 5 saltó por encima del 7 y el 8: dos inversiones nuevas, y 1 + 2 = 3, sigue impar' : '', { tam: 16, color: ROSA }));
        return P;
      }
      // paso 5: el tablero se puede jugar
      const t = e.estado.t;
      tablero(t, P, { etiqueta: e.estado.movs ? `${e.estado.movs} ${e.estado.movs === 1 ? 'MOVIMIENTO' : 'MOVIMIENTOS'}` : 'TU TABLERO' });
      tablero(OBJETIVO, P, { x0: 820, y0: 120, cel: 60, etiqueta: 'OBJETIVO', alfa: 0.7 });
      tira(t, P);
      P.push(tex(700, 380, R`\text{paridad: impar} \ne \text{par} \Rightarrow \text{imposible}`, { clave: 'conc', tam: 20, color: ROJO, alfa: Math.max(0.001, ev(q(5), 0.3, 0.8)) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Haz clic en una ficha vecina del hueco para moverla.</li><li>Mira la lista de abajo: los arcos rosas son las inversiones. Muévete cuanto quieras: el número cambia, la paridad no.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Para demostrar que algo es imposible no hace falta probar todas las jugadas. Basta encontrar un <b>invariante</b>: una cantidad que ninguna jugada cambia y que es distinta al principio y al final.' },
    { tipo: 'ejemplo', texto: 'Las inversiones de las dos listas:', tabla: [['Lista', 'Inversiones', 'Paridad'], ['1 2 3 4 6 5 7 8', '(6, 5)', 'impar'], ['1 2 3 4 5 6 7 8', 'ninguna', 'par']], cierre: 'Si ninguna jugada cambia la paridad, nunca se pasa de la primera a la segunda.' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Definición', tex: 'Una inversión en una permutación $P$ es un par $i, j$ tal que $i < j$ y $P_i > P_j$.' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'El argumento', tex: 'Si ponemos la matriz como una lista empezando desde la esquina superior izquierda y la recorremos siempre que se pueda yendo a la derecha, y cuando no se pueda bajamos una fila y empezamos desde más a la izquierda, tendremos una permutación de los números 1, 2, …, 8 y x. Podemos contar la cantidad de inversiones en esta permutación ignorando la x. Los movimientos válidos no cambian la paridad de la cantidad de inversiones totales. Por tanto no se puede llegar de un estado a otro.' },
    { tipo: 'demo', titulo: 'Ninguna jugada cambia la paridad', plan: 'La conferencia lo afirma; aquí se comprueba caso por caso.<span class="anadido">Demostración añadida.</span>', pasos: [
      { texto: 'Movimiento horizontal: la ficha y el hueco son vecinos en la misma fila, así que también lo son en la lista. Quitado el hueco, la lista no cambia.', porque: 'La lectura es fila por fila: dos casillas vecinas en una fila son consecutivas en la lista.' },
      { texto: 'Movimiento vertical: la ficha pasa de la casilla $i$ a la $i \\pm 3$. En la lista sin hueco, se desplaza saltando exactamente las 2 fichas que hay entre esas casillas.', porque: 'Entre la casilla $i$ y la $i + 3$ hay dos casillas, y ninguna es el hueco, que está en un extremo.' },
      { texto: 'Solo cambian los pares de la ficha movida con cada una de esas 2 fichas: cada par pasa de invertido a no invertido, o al revés. El total cambia en $\\pm 1 \\pm 1 \\in \\{-2, 0, 2\\}$.', porque: 'El orden relativo de todos los demás pares se conserva.' },
      { texto: 'Siempre un número par: la paridad de las inversiones es invariante. Como el inicio tiene 1 (impar) y el objetivo 0 (par), no se puede llegar.', porque: 'Sumar un número par no cambia la paridad.' },
    ] },
  ],
  tecnicas: [
    { titulo: 'Busca lo que no cambia', texto: 'Ante «¿se puede llegar?», busca una cantidad que las jugadas conserven: una suma, una paridad, un resto. Si difiere entre el inicio y el final, es imposible.' },
    { titulo: 'La paridad es el invariante más barato', texto: 'Si cada jugada cambia una cantidad en un número par, su paridad es invariante.' },
  ],
  retos: [
    { id: 'contar-inv', tipo: 'calcular', enunciado: '¿Cuántas inversiones tiene la permutación 3 1 4 2?', respuesta: 3, pistas: ['Revisa todos los pares: el primero con los de su derecha, luego el segundo…'], explicacion: '(3, 1), (3, 2) y (4, 2).' },
    { id: 'max-inv', tipo: 'calcular', enunciado: '¿Cuál es el máximo número de inversiones que puede tener una permutación de 1, …, 8?', respuesta: 28, pistas: ['¿Qué permutación tiene todos sus pares invertidos?', 'Todos los pares: $\\binom{8}{2}$.'], explicacion: '8 7 6 5 4 3 2 1 tiene todos sus pares invertidos: $\\binom{8}{2} = 28$.' },
    { id: 'jugar', tipo: 'manipular', enunciado: 'En el último paso de la escena, haz al menos 6 movimientos y comprueba que las inversiones siguen siendo impares.', cumple: (e) => e.estado.movs >= 6 && inversiones(e.estado.t).length % 2 === 1, pendiente: (e) => `Llevas ${e.estado.movs} movimientos.`, pistas: ['Haz clic en las fichas junto al hueco.'], explicacion: 'Y seguirán siéndolo, hagas los movimientos que hagas.' },
    { id: 'por-que-dos', tipo: 'elegir', enunciado: 'En un movimiento vertical, ¿por qué la ficha salta exactamente 2 fichas en la lista?', opciones: ['Porque el tablero es de 3 columnas: entre una casilla y la de debajo hay 2 casillas', 'Porque hay 8 fichas', 'Porque el hueco cuenta como 2', 'Depende de la fila'], correcta: 0, explicacion: 'Con 3 columnas, la casilla de abajo está 3 posiciones más allá; quitando el hueco, se saltan 2.' },
  ],
};
