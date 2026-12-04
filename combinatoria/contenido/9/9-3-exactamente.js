import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones } from '../../nucleo/cuentas.js';

const R = String.raw;
const M = 6;
const colX = (j) => 330 + j * 108;

/** Lo que aporta a N(R) un elemento con t propiedades: Σ (−1)^{j−R} C(j, R) C(t, j). */
export const aporte = (t, Rr) => { let s = 0; for (let j = Rr; j <= M; j++) s += (-1) ** (j - Rr) * combinaciones(j, Rr) * combinaciones(t, j); return s; };
/** Y a N̄(R): Σ (−1)^{j−R} C(j − 1, R − 1) C(t, j). */
export const aporteAlMenos = (t, Rr) => { let s = 0; for (let j = Rr; j <= M; j++) s += (-1) ** (j - Rr) * combinaciones(j - 1, Rr - 1) * combinaciones(t, j); return s; };

export default {
  id: '9-3-exactamente',
  titulo: 'Exactamente R',
  origen: 'La notación Sₖ, las dos formas del principio, y la generalización de la Conferencia 9: cuántos cumplen exactamente R propiedades (y al menos R).',
  pregunta: 'Inclusión-exclusión cuenta los que cumplen <em>al menos una</em> propiedad. ¿Se pueden contar los que cumplen <em>exactamente dos</em>? ¿Con qué signos?',
  puente: 'La conferencia aplica esta fórmula a un ejemplo con caminos en una cuadrícula. Es la próxima parada.',
  escena: {
    id: 'exactamente', W: 1100, H: 620,
    entradas: [
      { id: 't', etiqueta: 'propiedades de $x$: $t$', min: 0, max: 6, valor: 4 },
      { id: 'R', etiqueta: '$R$', min: 0, max: 6, valor: 2 },
    ],
    pasos: [
      { dur: 3400, texto: 'Hay $m = 6$ propiedades. Se sigue a un elemento $x$ que cumple $t$ de ellas. En $S_j$ (la suma de los $N$ de todas las elecciones de $j$ propiedades), $x$ se cuenta <span class="v">$\\binom{t}{j}$</span> veces: una por cada $j$ de sus propiedades.' },
      { dur: 3400, texto: 'La fórmula $N(R) = S_R - \\binom{R+1}{1}S_{R+1} + \\binom{R+2}{2}S_{R+2} - \\cdots$ multiplica cada $S_j$ por el coeficiente <span class="c">$(-1)^{j-R}\\binom{j}{R}$</span>.' },
      { dur: 3800, texto: 'Así que $x$ aporta la suma de los productos. Si $t < R$, todo es 0. Si $t = R$, solo queda $1 \\cdot 1 = $ <span class="o">1</span>. ¿Y si $t > R$?' },
      { dur: 4800, texto: 'El paso clave es combinatorio: elegir $j$ de las $t$ propiedades y marcar $R$ de esas es lo mismo que marcar primero $R$ y completar con $j - R$ de las otras $t - R$. <span class="o">$\\binom{j}{R}\\binom{t}{j} = \\binom{t}{R}\\binom{t-R}{j-R}$</span>.' },
      { dur: 3600, texto: 'Sale factor común $\\binom{t}{R}$ y queda una suma alternada de la fila $t - R$, que vale 0. <b>Solo cuentan los que cumplen exactamente $R$.</b>' },
    ],
    primitivas({ q, paso, e }) {
      const t = e.t, Rr = e.R, P = [], ap0 = ev(q(0), 0, 0.4);
      // las propiedades de x
      for (let i = 0; i < M; i++) {
        const on = i < t, x = 330 + i * 80;
        P.push(caja(x - 30, 60, 60, 34, { color: on ? CIAN : GRIS, radio: 10, alfa: ap0 * (on ? 1 : 0.5), alfaRelleno: on ? 0.1 : 0.02, brillo: on ? 10 : 0 }));
        P.push(texto(x, 77, `P${i + 1}`, { tam: 15, color: on ? CIAN : GRIS, alfa: ap0 }));
        if (on) P.push(linea([200, 77], [x - 30, 77], { color: CIAN, ancho: 0.8, alfa: ap0 * 0.25 }));
      }
      P.push(orbe(160, 77, 'x', { color: ORO, alfa: ap0, brillo: 20 }));
      P.push(texto(160, 115, `cumple ${t}`, { tam: 13, color: GRIS, alfa: ap0 }));
      // la tabla
      const filas = [{ y: 215, nombre: 'veces en Sⱼ', col: VIOLETA, desde: 0 }, { y: 280, nombre: 'coeficiente', col: CIAN, desde: 1 }, { y: 345, nombre: 'producto', col: ORO, desde: 2 }];
      for (let j = 0; j <= M; j++) P.push(tex(colX(j), 160, R`S_{${j}}`, { clave: `S${j}`, tam: 20, color: TEXTO, alfa: Math.max(0.001, ap0) }));
      let suma = 0;
      filas.forEach((f, r) => {
        if (paso < f.desde) return;
        const a = paso === f.desde ? ev(q(paso), 0.1, 0.6) : 1;
        P.push(texto(140, f.y, f.nombre, { tam: 14, color: f.col, alfa: a, ancla: 'l' }));
        for (let j = 0; j <= M; j++) {
          const v = combinaciones(t, j), c = j < Rr ? 0 : (-1) ** (j - Rr) * combinaciones(j, Rr), val = r === 0 ? v : r === 1 ? c : c * v;
          if (r === 2) suma += val;
          const aj = a * ev(a, j / (M + 1) * 0.5, j / (M + 1) * 0.5 + 0.5);
          P.push(texto(colX(j), f.y, j < Rr && r > 0 ? '·' : String(val), { tam: 20, color: val === 0 ? GRIS : val < 0 ? ROSA : f.col, alfa: aj, brillo: val !== 0 ? 6 : 0 }));
        }
      });
      if (paso >= 2) P.push(texto(1060, 345, `= ${suma}`, { tam: 24, color: ORO, alfa: ev(q(2), 0.6, 1), brillo: 10, ancla: 'r' }));
      if (paso >= 2) P.push(caja(colX(Rr) - 40, 190, (M - Rr) * 108 + 80, 180, { color: CIAN, radio: 12, alfa: 0.35, brillo: 0, alfaRelleno: 0.02, ancho: 1 }));
      // la identidad combinatoria
      if (paso >= 3) {
        const a = Math.max(0.001, ev(q(3), 0.1, 0.5)), j = Math.min(M, Math.max(Rr, Math.min(t, Rr + 1)));
        P.push(tex(550, 440, R`\binom{j}{R}\binom{t}{j} = \binom{t}{R}\binom{t-R}{j-R}`, { clave: 'id', tam: 26, color: ORO, brillo: 8, alfa: a }));
        P.push(texto(300, 495, 'elige j de las t, marca R de ellas', { tam: 15, color: VIOLETA, alfa: a }));
        P.push(texto(800, 495, 'marca R de las t, completa con j − R del resto', { tam: 15, color: CIAN, alfa: a }));
        // un ejemplo con puntos: t propiedades, j elegidas, R marcadas
        if (t > 0) for (let i = 0; i < t; i++) {
          const elegida = i < j, marcada = i < Rr, x1 = 300 + (i - (t - 1) / 2) * 26, x2 = 800 + (i - (t - 1) / 2) * 26;
          const u1 = ev(q(3), 0.3, 0.6), u2 = ev(q(3), 0.6, 0.9);
          P.push(luz(x1, 525, { r: elegida ? 6 : 3, color: marcada && u2 > 0.5 ? ORO : elegida ? VIOLETA : GRIS, alfa: a, brillo: elegida ? 8 : 0 }));
          P.push(luz(x2, 525, { r: elegida ? 6 : 3, color: marcada ? ORO : elegida && u2 > 0.5 ? VIOLETA : GRIS, alfa: a * (marcada || u1 > 0.5 ? 1 : 0.7), brillo: elegida ? 8 : 0 }));
        }
      }
      if (paso === 4) {
        const a = Math.max(0.001, ev(q(4), 0.2, 0.7));
        P.push(tex(550, 585, t > Rr ? R`\binom{${t}}{${Rr}} \sum_{k=0}^{${t - Rr}} (-1)^k \binom{${t - Rr}}{k} = \binom{${t}}{${Rr}} \cdot 0 = 0` : t === Rr ? R`t = R:\ \ x\ \text{se cuenta}\ \binom{${t}}{${Rr}}\binom{0}{0} = 1\ \text{vez}` : R`t < R:\ \ x\ \text{no está en ningún}\ S_j\ \text{con}\ j \ge R`, { clave: `fin${Math.sign(t - Rr)}`, tam: 23, color: ORO, brillo: 8, alfa: a }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Pon $t = R$: en el paso 3 la fila de productos solo tiene un 1.</li><li>Pon $t > R$: los productos tienen signos alternados y suman 0. Prueba $t = 6$, $R = 1$.</li><li>Pon $t < R$: el elemento no aparece en ningún $S_j$ con $j \\ge R$, así que todo es 0.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Se agrupan los términos de inclusión-exclusión por tamaño: $S_k$ es la suma de las intersecciones de $k$ propiedades. Para contar los que cumplen <em>exactamente</em> $R$, se empieza en $S_R$ y se corrige con signos alternados, pero ahora cada $S_{R+k}$ va multiplicado por $\\binom{R+k}{k}$.' },
    { tipo: 'ejemplo', texto: 'Un elemento con $t = 4$ propiedades y $R = 2$:', tabla: [['Veces en $S_2, S_3, S_4$', '6, 4, 1'], ['Coeficientes', '+1, −3, +6'], ['Productos', '6 − 12 + 6 = 0']], cierre: 'Cumple 4, no exactamente 2: la fórmula no lo cuenta. Con $t = 2$ sería $1 \\cdot 1 = 1$.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Definición', tex: 'Sea un universo tal que existen $m$ posibles propiedades $P_1, P_2, \\ldots, P_m$. Si $\\{P_{i_1}, P_{i_2}, \\ldots, P_{i_k}\\}$ es un subconjunto de las $m$ posibles propiedades se denota <span class="corregido" title="En el PDF: N_{ii, i2, ..., ik}.">$N_{i_1, i_2, \\ldots, i_k}$</span> a la cantidad de elementos que cumplen las propiedades $P_{i_1}, P_{i_2}, \\ldots, P_{i_k}$. Entonces se define $S_0 = n$ donde $n = |U|$ y $S_k = \\sum_{1 \\le i_1 < i_2 < \\cdots < i_k \\le m} N_{i_1, i_2, \\ldots, i_k}$ con $1 \\le k \\le m$. Entonces el principio de inclusión-exclusión puede escribirse: $$|A_1 \\cup A_2 \\cup \\cdots \\cup A_m| = S_1 - S_2 + S_3 - \\cdots + (-1)^{m+1} S_m$$ $$|A_1^c \\cap A_2^c \\cap \\cdots \\cap A_m^c| = S_0 - S_1 + S_2 - \\cdots + (-1)^m S_m$$', lee: '$A_i$ es el conjunto de los que cumplen $P_i$. La segunda fórmula cuenta los que no cumplen ninguna: el total menos la unión.' },
    { tipo: 'simbolos', intro: 'La fórmula de «exactamente $R$».', piezas: [
      { tex: R`S_{k+R}`, dice: 'Se empieza en $S_R$ ($k = 0$) y se sube.' },
      { tex: R`(-1)^k`, dice: 'Signos alternados: $+S_R$, $-S_{R+1}$, $+S_{R+2}$…' },
      { tex: R`\binom{k+R}{k}`, dice: 'Un elemento con $R + k$ propiedades se contó en $S_R$ $\\binom{R+k}{R}$ veces: hay que corregir eso.' },
    ], todo: R`N(R) = \sum_{k=0}^{m-R} (-1)^k \binom{k+R}{k} S_{k+R}`, lee: 'Con $R = 0$ es la segunda fórmula: los que no cumplen ninguna.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Teorema (generalización)', tex: 'Sea $U$ un conjunto finito y $P$ un conjunto arbitrario de $m$ propiedades. El número de elementos de $U$ que poseen exactamente $R$ propiedades, $0 \\le R \\le m$, es $$N(R) = \\sum_{k=0}^{m-R} (-1)^k \\binom{k+R}{k} S_{k+R}$$' },
    { tipo: 'demo', fuente: 'Conferencia 9', titulo: 'Exactamente $R$', plan: 'Igual que antes: sea $x$ un elemento del universo que cumple $t$ propiedades, y se cuenta cuántas veces lo cuenta la fórmula.', pasos: [
      { texto: 'Si $t < R$, se cuenta 0 veces.', porque: 'La fórmula empieza por $S_R$, y $x$ no aparece en la intersección de más de $t$ <span class="corregido" title="En el PDF: «de más de t elementos».">propiedades</span>.' },
      { texto: 'Si $t = R$, se cuenta 1 vez: solo se cuenta en $S_R$.', porque: 'En $S_R$ aparece $\\binom{R}{R} = 1$ vez, con coeficiente $\\binom{R}{0} = 1$; en los $S_{R+k}$ con $k \\ge 1$, ninguna.' },
      { texto: 'Si $t > R$, entonces $x$ aporta a $N(R)$ en los términos con $k + R \\le t$, porque no se va a contar en intersecciones de más de $t$. En $S_{k+R}$ se cuenta $\\binom{t}{k+R}$ veces.', porque: 'Es el número de elecciones de $k + R$ propiedades entre las suyas.' },
      { texto: 'Por tanto $x$ se cuenta $\\sum_{k=0}^{t-R} (-1)^k \\binom{k+R}{k}\\binom{t}{k+R}$ veces.', porque: 'Sumando su aporte en cada término.' },
      { texto: 'Ahora $\\binom{k+R}{k}\\binom{t}{k+R} = \\binom{t}{R}\\binom{t-R}{k}$ (razonamiento combinatorio).', porque: 'Los dos lados cuentan las formas de elegir, de las $t$ propiedades, un grupo de $k + R$ y dentro de él $R$ marcadas. Izquierda: primero el grupo, luego cuáles de él no se marcan ($\\binom{k+R}{k}$). Derecha: primero las $R$ marcadas, luego las $k$ no marcadas entre las $t - R$ restantes. Es el paso 4 de la escena.' },
      { texto: 'Luego $\\sum_{k=0}^{t-R} (-1)^k \\binom{k+R}{k}\\binom{t}{k+R} = \\binom{t}{R} \\sum_{k=0}^{t-R} (-1)^k \\binom{t-R}{k} = 0$.', porque: '$\\binom{t}{R}$ no depende de $k$ y sale de la suma. Lo que queda es la suma alternada de la fila $t - R \\ge 1$, que vale 0 (parada anterior).' },
    ] },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Teorema (al menos $R$)', tex: 'Sea $U$ un conjunto finito de elementos y $P$ un conjunto arbitrario de $m$ propiedades. El número de elementos de $U$ que satisfacen al menos $R$ propiedades, $0 \\le R \\le m$, es $$\\bar{N}(R) = \\sum_{k=0}^{m-R} (-1)^k \\binom{k+R-1}{R-1} S_{k+R}$$', lee: 'Con $R = 1$ es la fórmula de la unión: $S_1 - S_2 + S_3 - \\cdots$. Sirve para $R \\ge 1$.' },
    { tipo: 'demo', titulo: 'Al menos $R$', plan: 'La conferencia no demuestra este teorema. Aquí se deduce del anterior con la fórmula de Pascal.<span class="anadido">Esta demostración no está en la conferencia.</span>', pasos: [
      { texto: 'Para $R = m$: $\\bar{N}(m) = S_m = N(m)$, porque los que cumplen al menos $m$ cumplen exactamente $m$.', porque: 'Solo hay $m$ propiedades. La fórmula da $\\binom{m-1}{m-1}S_m = S_m$.' },
      { texto: 'Los que cumplen al menos $R$ son los que cumplen exactamente $R$ más los que cumplen al menos $R + 1$: $\\bar{N}(R) = N(R) + \\bar{N}(R+1)$.', porque: 'Principio de la suma.' },
      { texto: 'Basta comprobar que las fórmulas cumplen lo mismo. En la fórmula de $\\bar{N}(R+1)$ cambia el índice a $j = k + 1$: queda $-\\sum_{j \\ge 1} (-1)^j \\binom{j+R-1}{R} S_{j+R}$.', porque: 'Reindexar no cambia la suma.' },
      { texto: 'Entonces $\\bar{N}(R) - \\bar{N}(R+1) = \\sum_{j \\ge 0} (-1)^j \\bigl[\\binom{j+R-1}{R-1} + \\binom{j+R-1}{R}\\bigr] S_{j+R} = \\sum_j (-1)^j \\binom{j+R}{R} S_{j+R} = N(R)$.', porque: 'Fórmula de Pascal en el corchete, y $\\binom{j+R}{R} = \\binom{j+R}{j}$ por la simetría. El término $j = 0$ del segundo sumando es $\\binom{R-1}{R} = 0$.' },
      { texto: 'Por inducción hacia abajo desde $R = m$, la fórmula de $\\bar{N}(R)$ es correcta para todo $R \\ge 1$.', porque: 'Las dos expresiones cumplen la misma relación y el mismo valor inicial.' },
    ] },
  ],
  tecnicas: [
    { titulo: 'Agrupa por tamaño: Sₖ', texto: 'En vez de escribir todas las intersecciones, súmalas por tamaño. Muchas veces, por simetría, todas las de tamaño $k$ valen lo mismo y $S_k = \\binom{m}{k} \\cdot$ (una de ellas).' },
    { titulo: 'Marcar dentro de un grupo', texto: '$\\binom{n}{j}\\binom{j}{r} = \\binom{n}{r}\\binom{n-r}{j-r}$: elegir un grupo y marcar algunos de él es lo mismo que elegir primero los marcados y luego el resto del grupo. Aparece en muchas demostraciones.' },
  ],
  retos: [
    { id: 'exactamente-1', tipo: 'calcular', enunciado: 'Con $S_1 = 30$, $S_2 = 12$, $S_3 = 2$ (y 3 propiedades), ¿cuántos elementos cumplen exactamente una?', respuesta: 12, pistas: ['$N(1) = S_1 - \\binom{2}{1}S_2 + \\binom{3}{2}S_3$.'], explicacion: '$30 - 24 + 6 = 12$.' },
    { id: 'al-menos-2', tipo: 'calcular', enunciado: 'Con los mismos datos, ¿cuántos cumplen al menos dos?', respuesta: 8, pistas: ['$\\bar{N}(2) = S_2 - \\binom{2}{1}S_3$.'], explicacion: '$12 - 2 \\cdot 2 = 8$.' },
    { id: 'uno', tipo: 'manipular', enunciado: 'En la escena, busca valores de $t$ y $R$ en los que el elemento aporte 1 con $R = 3$.', cumple: (e) => e.R === 3 && aporte(e.t, 3) === 1, pendiente: (e) => (e.R !== 3 ? 'Pon $R = 3$.' : `Con $t = ${e.t}$ aporta ${aporte(e.t, 3)}.`), pistas: ['Solo los que cumplen exactamente $R$.'], explicacion: '$t = 3$.' },
    { id: 'coef', tipo: 'elegir', enunciado: 'En $N(R)$, ¿por qué $S_{R+1}$ va multiplicado por $\\binom{R+1}{1} = R + 1$?', opciones: ['Porque un elemento con $R + 1$ propiedades se contó $R + 1$ veces en $S_R$', 'Por la simetría', 'Porque hay $R + 1$ propiedades', 'Para que el signo sea negativo'], correcta: 0, explicacion: 'Un elemento con $R + 1$ propiedades está en $\\binom{R+1}{R} = R + 1$ de las intersecciones de $R$; hay que quitarlo esas veces.' },
    { id: 'identidad', tipo: 'demostrar', enunciado: 'Demuestra contando que $\\binom{n}{j}\\binom{j}{r} = \\binom{n}{r}\\binom{n-r}{j-r}$.', pistas: ['Cuenta los pares (comité de $j$, subcomité de $r$ dentro de él).'], solucion: [
      { texto: 'Contemos los pares (comité $C$ de $j$ personas, subcomité $D \\subseteq C$ de $r$) elegidos entre $n$ personas.', porque: 'El objeto que se inventa.' },
      { texto: 'Comité primero: $\\binom{n}{j}$; luego el subcomité dentro: $\\binom{j}{r}$.', porque: 'Principio de la multiplicación.' },
      { texto: 'Subcomité primero: $\\binom{n}{r}$; luego el resto del comité, $j - r$ entre los $n - r$ que no están en $D$: $\\binom{n-r}{j-r}$.', porque: 'Principio de la multiplicación.' },
      { texto: 'Las dos formas cuentan los mismos pares.', porque: 'Doble conteo.' },
    ] },
  ],
};
