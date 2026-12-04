import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones } from '../../nucleo/cuentas.js';

const R = String.raw;
const FILA_Y = 410;

/** Barras repartidas: el reparto más parejo posible. */
export function barrasPorDefecto(n, k) {
  const out = []; let acc = 0;
  for (let c = 0; c < k - 1; c++) { acc += Math.floor((n + c) / k); out.push(acc + c); }
  return out;
}
const validas = (b, n, k) => Array.isArray(b) && b.length === k - 1 && b.every((x, i) => x >= 0 && x < n + k - 1 && (i === 0 || x > b[i - 1]));
export const barrasDe = (e, n, k) => (validas(e.estado?.barras, n, k) ? e.estado.barras : barrasPorDefecto(n, k));
/** Cuántas luces caen en cada categoría, leyendo la fila de izquierda a derecha. */
export function reparto(barras, n, k) {
  const out = []; let prev = -1;
  for (const b of [...barras, n + k - 1]) { out.push(b - prev - 1); prev = b; }
  return out;
}
const slotX = (m, i) => 550 + (i - (m - 1) / 2) * Math.min(76, 900 / m);
const cajaX = (k, c) => 550 + (c - (k - 1) / 2) * Math.min(250, 960 / k);

/** Las categorías con sus luces dentro. */
function categorias(P, k, cuenta, alfa, { extra = null } = {}) {
  for (let c = 0; c < k; c++) {
    const x = cajaX(k, c);
    P.push(caja(x - 90, 100, 180, 150, { color: CIAN, radio: 16, alfa, alfaRelleno: 0.04 }));
    P.push(texto(x, 84, `categoría ${c + 1}`, { tam: 13, color: CIAN, alfa }));
    for (let j = 0; j < cuenta[c]; j++) {
      const reservada = extra && j === 0;
      P.push(luz(x - 60 + (j % 5) * 30, 135 + Math.floor(j / 5) * 34, { r: 8, color: reservada ? ROSA : ORO, alfa, brillo: 12 }));
    }
    P.push(texto(x, 272, String(cuenta[c]), { tam: 20, color: ORO, alfa, brillo: 6 }));
  }
}

export default {
  id: '8-8-estrellas',
  titulo: 'Estrellas y barras',
  origen: 'Los teoremas de la Conferencia 8 sobre repartir objetos iguales en categorías diferentes: con categorías vacías y sin ellas.',
  pregunta: 'Hay 7 caramelos <em>iguales</em> y 3 niños. ¿De cuántas formas se pueden repartir, si algún niño puede quedarse sin nada? ¿Y si todos reciben al menos uno?',
  puente: 'Los repartos de la parada son, leídos como listas de números, las composiciones de $n$. La próxima parada las define y cuenta todas a la vez.',
  escena: {
    id: 'estrellas', W: 1100, H: 620,
    entradas: [
      { id: 'n', etiqueta: 'objetos iguales $n$', min: 1, max: 9, valor: 7 },
      { id: 'k', etiqueta: 'categorías $k$', min: 2, max: 4, valor: 3 },
    ],
    estadoInicial: () => ({ barras: barrasPorDefecto(7, 3) }),
    alCambiarEntrada(e) { e.estado.barras = barrasPorDefecto(e.n, e.k); },
    alClic(e, [x, y], { paso }) {
      if (paso !== 3 || Math.abs(y - FILA_Y) > 40) return false;
      const n = e.n, k = e.k, m = n + k - 1, b = barrasDe(e, n, k).slice();
      let i = 0, md = Infinity;
      for (let s = 0; s < m; s++) { const d = Math.abs(slotX(m, s) - x); if (d < md) { md = d; i = s; } }
      if (b.includes(i)) return false;
      // la barra más cercana salta a la luz pulsada
      let j = 0; for (let t = 1; t < b.length; t++) if (Math.abs(b[t] - i) <= Math.abs(b[j] - i)) j = t; // empate: la de la derecha
      b[j] = i; b.sort((u, v) => u - v);
      e.estado.barras = b;
      return true;
    },
    pasos: [
      { dur: 3000, texto: 'Se reparten $n$ objetos <span class="o">iguales</span> en $k$ categorías <span class="c">diferentes</span>. Como los objetos son iguales, un reparto es solo <em>cuántos</em> van a cada una.' },
      { dur: 3800, texto: 'Saca las luces y ponlas en fila, en orden de categoría. Donde termina una categoría y empieza la siguiente, pon una <span class="v">barra</span>. Hacen falta $k - 1$ barras.' },
      { dur: 6200, texto: 'Así, un reparto es una fila de $n + k - 1$ huecos donde $k - 1$ son barras. Mueve las barras y cambia el reparto; dos barras juntas son una categoría <em>vacía</em>.' },
      { dur: 3000, texto: 'Elegir el reparto es elegir qué $k - 1$ huecos son barras: <span class="o">$\\binom{n+k-1}{k-1}$</span>. Pruébalo: haz clic en una luz de la fila y la barra más cercana salta ahí.' },
      { dur: 4600, texto: 'Si ninguna categoría puede quedar vacía, primero da <span class="r">una a cada una</span> ($k$ objetos) y reparte libremente los $n - k$ restantes: <span class="o">$\\binom{n-k+k-1}{k-1} = \\binom{n-1}{k-1}$</span>.' },
    ],
    primitivas({ q, paso, e }) {
      const n = e.n, k = e.k, m = n + k - 1, P = [];
      let barras = barrasDe(e, n, k);
      // en el paso 2 se recorren varios repartos
      if (paso === 2) {
        const opciones = [barrasPorDefecto(n, k), Array.from({ length: k - 1 }, (_, i) => i), Array.from({ length: k - 1 }, (_, i) => m - k + 1 + i), Array.from({ length: k - 1 }, (_, i) => Math.min(m - k + 1 + i, 1 + 2 * i))];
        const u = ev(q(2), 0.05, 0.95) * (opciones.length - 1), i = Math.min(opciones.length - 1, Math.round(u));
        barras = validas(opciones[i], n, k) ? opciones[i] : barras;
        if (q(2) >= 1) barras = barrasDe(e, n, k);
      }
      const cuenta = reparto(barras, n, k), enFila = paso >= 1 ? ev(q(1), 0.1, 0.8) : 0, vacia = paso === 4 ? ev(q(4), 0, 0.5) : 0;
      if (paso < 4) categorias(P, k, cuenta, ev(q(0), 0, 0.4));
      // la fila
      let luzN = 0;
      for (let s = 0; s < m; s++) {
        const x = slotX(m, s), esBarra = barras.includes(s);
        if (esBarra) {
          P.push(linea([x, FILA_Y - 30], [x, FILA_Y + 30], { color: VIOLETA, ancho: 4, alfa: enFila * (1 - vacia), brillo: 12 }));
        } else {
          // cada luz sale de su categoría
          const c = cuenta.findIndex((_, cc) => cuenta.slice(0, cc + 1).reduce((a, b) => a + b, 0) > luzN), j = luzN - cuenta.slice(0, c).reduce((a, b) => a + b, 0);
          const [ox, oy] = [cajaX(k, c) - 60 + (j % 5) * 30, 135 + Math.floor(j / 5) * 34];
          if (paso >= 1 && paso < 4) P.push(luz(mix(ox, x, enFila), mix(oy, FILA_Y, enFila), { r: 9, color: ORO, alfa: enFila, brillo: 12 }));
          luzN++;
        }
        if (paso >= 2 && paso < 4) P.push(caja(x - 20, FILA_Y + 42, 40, 6, { color: GRIS, radio: 3, alfa: 0.5, brillo: 0 }));
      }
      if (paso >= 1 && paso < 4) P.push(texto(550, 500, `(${cuenta.join(', ')})   ·   ${m} huecos, ${k - 1} barra${k > 2 ? 's' : ''}`, { tam: 18, color: ORO, alfa: enFila, brillo: 4 }));
      if (paso === 3) P.push(tex(550, 572, R`\binom{${n}+${k}-1}{${k}-1} = \binom{${m}}{${k - 1}} = ${combinaciones(m, k - 1)}\ \text{repartos}`, { clave: 'debil', tam: 26, color: ORO, brillo: 10, alfa: Math.max(0.001, ev(q(3), 0.2, 0.7)) }));
      // sin categorías vacías
      if (paso === 4) {
        if (n < k) {
          P.push(texto(550, 300, `Con ${n} objetos no se pueden llenar ${k} categorías: 0 formas`, { tam: 20, color: ROSA, alfa: vacia }));
          P.push(tex(550, 572, R`\binom{${n - 1}}{${k - 1}} = 0`, { clave: 'fuerte', tam: 26, color: ORO, alfa: Math.max(0.001, vacia) }));
          return P;
        }
        const resto = n - k, b2 = barrasPorDefecto(resto, k), cuenta2 = reparto(b2, resto, k).map((c) => c + 1), m2 = resto + k - 1;
        categorias(P, k, cuenta2, vacia, { extra: true });
        P.push(texto(550, 310, `una para cada categoría (${k}), y quedan ${resto} para repartir libremente`, { tam: 16, color: ROSA, alfa: vacia }));
        let r = 0;
        for (let s = 0; s < m2; s++) {
          const x = slotX(Math.max(m2, 1), s);
          if (b2.includes(s)) P.push(linea([x, FILA_Y - 30], [x, FILA_Y + 30], { color: VIOLETA, ancho: 4, alfa: vacia, brillo: 12 }));
          else { P.push(luz(x, FILA_Y, { r: 9, color: ORO, alfa: vacia, brillo: 12 })); r++; }
        }
        P.push(tex(550, 572, R`\binom{${resto}+${k}-1}{${k}-1} = \binom{${n - 1}}{${k - 1}} = ${combinaciones(n - 1, k - 1)}\ \text{repartos sin vacías}`, { clave: 'fuerte', tam: 24, color: ORO, brillo: 10, alfa: Math.max(0.001, ev(q(4), 0.5, 0.9)) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 4, haz clic en una luz de la fila: la barra más cercana salta ahí y las categorías de arriba cambian a la vez.</li><li>Dos barras juntas significan una categoría vacía. Una barra al principio, que la primera está vacía.</li><li>Cambia $n$ y $k$: siempre hay $n + k - 1$ huecos y $k - 1$ barras.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Si los objetos son iguales, un reparto es una lista de números: cuántos van a cada categoría. Esa lista se dibuja como una fila de estrellas separadas por barras, y la fila se decide eligiendo qué huecos son barras.' },
    { tipo: 'ejemplo', texto: '7 caramelos iguales para 3 niños:', tabla: [['★★★ | | ★★★★', '(3, 0, 4)'], ['★★ | ★★★ | ★★', '(2, 3, 2)'], ['| ★★★★★★★ |', '(0, 7, 0)'], ['Total de filas', 'C(9, 2) = 36']], cierre: 'Si cada niño debe recibir al menos uno: se da uno a cada uno y se reparten los 4 restantes, $\\binom{6}{2} = 15$.' },
    { tipo: 'simbolos', intro: 'Las dos fórmulas.', piezas: [
      { tex: R`n + k - 1`, dice: 'Los huecos de la fila: $n$ estrellas y $k - 1$ barras.' },
      { tex: R`\binom{n+k-1}{k-1}`, dice: 'Qué huecos son barras. El resto, estrellas.' },
      { tex: R`\binom{n-1}{k-1}`, dice: 'Lo mismo tras dar una a cada categoría: quedan $n - k$ objetos, y $(n - k) + k - 1 = n - 1$.' },
    ], todo: R`\binom{n+k-1}{k-1} \quad\text{y}\quad \binom{n-1}{k-1}`, lee: '«Con vacías permitidas» y «sin vacías».' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Teorema', tex: 'El número de formas de particionar $n$ objetos iguales en $k$ categorías diferentes es $$\\binom{n+k-1}{k-1}$$' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Estrellas y barras', plan: 'Una biyección entre repartos y filas con $k - 1$ separadores.', pasos: [
      { texto: 'Este problema es equivalente a tener una secuencia de $n + k - 1$ elementos iguales y convertir a $k - 1$ de estos elementos en separadores.', porque: 'Cada reparto $(x_1, \\ldots, x_k)$ se escribe como $x_1$ estrellas, una barra, $x_2$ estrellas, una barra… Y cada fila con $k - 1$ barras se lee como un reparto: las estrellas antes de la primera barra van a la categoría 1, etc.' },
      { texto: 'Luego, la solución es el conjunto de todas las posibles combinaciones de $k - 1$ posiciones que pueden ser seleccionadas como separadores, y esto es $\\binom{n+k-1}{k-1}$.', porque: 'La fila queda decidida por el conjunto de posiciones de las barras: una combinación de $n + k - 1$ en $k - 1$.' },
    ] },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Teorema', tex: 'El número de formas de particionar $n$ objetos iguales en $k$ categorías diferentes de modo que ninguna categoría quede vacía es $$\\binom{n-1}{k-1}$$' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Sin categorías vacías', plan: 'Reducirlo al teorema anterior: primero se garantiza uno en cada categoría.', pasos: [
      { texto: 'La idea de solución es igual que la anterior de tomar $n + k - 1$ y de ellos seleccionar $k - 1$ como separadores, pero es necesario garantizar que ninguna categoría quede vacía.', porque: 'Con el teorema anterior saldrían también los repartos con categorías vacías.' },
      { texto: 'Entonces de mis $n$ elementos iniciales tomo $k$, para garantizar que puedo asignar uno de ellos a cada categoría,', porque: 'Un reparto sin vacías, quitando un objeto de cada categoría, da un reparto cualquiera de $n - k$ objetos; y añadiéndolo se vuelve. Es una biyección.' },
      { texto: 'y luego procedo a agregar las $k - 1$ barritas, teniendo $\\binom{n-k+k-1}{k-1} = \\binom{n-1}{k-1}$.', porque: 'Teorema anterior con $n - k$ objetos.' },
    ] },
    { tipo: 'nota', titulo: 'Otra forma de verlo', texto: 'Pon las $n$ estrellas en fila: entre ellas hay $n - 1$ huecos. Un reparto sin vacías es elegir $k - 1$ de esos huecos para cortar (no puede haber dos cortes en el mismo hueco, ni en los extremos). Sale $\\binom{n-1}{k-1}$ directamente. La próxima parada usa esta idea.<span class="anadido">La conferencia no da este argumento.</span>' },
  ],
  tecnicas: [
    { titulo: 'Iguales en distintas: estrellas y barras', texto: 'Objetos iguales en cajas distintas: $\\binom{n+k-1}{k-1}$. Es la fórmula de las soluciones enteras no negativas de $x_1 + \\cdots + x_k = n$.' },
    { titulo: 'Mínimos: resta y reparte', texto: 'Si la categoría $i$ debe recibir al menos $m_i$, da primero esos $m_i$ y reparte libremente lo que queda: $x_i = y_i + m_i$ con $y_i \\ge 0$.' },
  ],
  retos: [
    { id: 'caramelos', tipo: 'calcular', enunciado: '¿Cuántas soluciones tiene $x_1 + x_2 + x_3 + x_4 = 10$ con todos los $x_i \\ge 0$ enteros?', respuesta: 286, pistas: ['Estrellas y barras con $n = 10$, $k = 4$.'], explicacion: '$\\binom{13}{3} = 286$.' },
    { id: 'minimos', tipo: 'calcular', enunciado: '¿Y con todos los $x_i \\ge 1$?', respuesta: 84, pistas: ['Sin categorías vacías.'], explicacion: '$\\binom{9}{3} = 84$.' },
    { id: 'construye', tipo: 'manipular', enunciado: 'Con $n = 7$ y $k = 3$, en el paso 4, construye con clics el reparto <span class="o">(2, 0, 5)</span>.', cumple: (e) => e.n === 7 && e.k === 3 && reparto(barrasDe(e, 7, 3), 7, 3).join() === '2,0,5', pendiente: (e) => (e.n !== 7 || e.k !== 3 ? 'Pon $n = 7$ y $k = 3$.' : `Ahora es (${reparto(barrasDe(e, 7, 3), 7, 3).join(', ')}).`), pistas: ['Las dos barras tienen que quedar juntas, después de 2 luces.'], explicacion: '★★||★★★★★: las barras en los huecos 3 y 4.' },
    { id: 'distintos', tipo: 'elegir', enunciado: 'Se reparten 5 libros <em>distintos</em> entre 3 personas. ¿Sirve estrellas y barras?', opciones: ['No: con objetos distintos importa cuál va a cada una, son $3^5$', 'Sí: $\\binom{7}{2}$', 'Sí, pero sin vacías: $\\binom{4}{2}$', 'No: son $\\binom{5}{3}$'], correcta: 0, explicacion: 'Estrellas y barras es para objetos <em>iguales</em>. Con objetos distintos, cada uno elige caja: $3^5$ (parada 1).' },
    { id: 'multiconj', tipo: 'demostrar', enunciado: 'Demuestra que el número de multiconjuntos de tamaño $r$ con elementos de un conjunto de $n$ tipos es $\\binom{n+r-1}{r}$.', pistas: ['Un multiconjunto queda dado por la multiplicidad de cada tipo.'], solucion: [
      { texto: 'Un multiconjunto de tamaño $r$ sobre $n$ tipos es una lista $(m_1, \\ldots, m_n)$ con $m_i \\ge 0$ y $\\sum m_i = r$.', porque: 'Definición de multiconjunto: la función multiplicidad.' },
      { texto: 'Eso es repartir $r$ objetos iguales en $n$ categorías: $\\binom{r+n-1}{n-1}$.', porque: 'Estrellas y barras.' },
      { texto: 'Por la simetría, $\\binom{n+r-1}{n-1} = \\binom{n+r-1}{r}$.', porque: '$(n - 1) + r = n + r - 1$.' },
    ] },
  ],
};
