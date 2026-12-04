import { CIAN, GRIS, ORO, VIOLETA, BLANCO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones } from '../../nucleo/cuentas.js';

const R = String.raw;

/** Las 2ⁿ palabras de a y b, en orden alfabético. */
export function palabrasAB(n) {
  const out = [];
  for (let m = 0; m < 2 ** n; m++) { let w = ''; for (let i = n - 1; i >= 0; i--) w += (m >> i) & 1 ? 'b' : 'a'; out.push(w); }
  return out;
}
const bes = (w) => [...w].filter((c) => c === 'b').length;
const factorX = (n, i) => 550 + (i - (n - 1) / 2) * Math.min(140, 900 / n);
/** El término a^{n-j} b^j escrito como lo escribiría uno a mano. */
export function termino(n, j, coef = true) {
  const c = combinaciones(n, j), pa = n - j, pb = j;
  const a = pa === 0 ? '' : pa === 1 ? 'a' : `a^{${pa}}`, b = pb === 0 ? '' : pb === 1 ? 'b' : `b^{${pb}}`;
  return `${coef && c > 1 ? c : ''}${a}${b}` || '1';
}
const EJEMPLOS = (n) => [palabrasAB(n)[Math.floor(2 ** n * 0.4)], palabrasAB(n)[2 ** n - 3 >= 0 ? 2 ** n - 3 : 0], palabrasAB(n)[Math.floor(2 ** n * 0.6)]];

function letras(P, x, y, w, { tam = 16, alfa = 1, resaltaB = 0 } = {}) {
  const d = tam * 0.62, x0 = x - ((w.length - 1) * d) / 2;
  [...w].forEach((c, i) => P.push(texto(x0 + i * d, y, c, { tam, mono: true, color: c === 'b' ? mezcla(VIOLETA, ORO, resaltaB) : VIOLETA, alfa })));
}

/** El cubo de (a+b)³ con la diagonal aaa–bbb vertical: así las capas por número de b son horizontales. */
function cubo(P, giro, alfa) {
  const e1 = [1 / Math.SQRT2, -1 / Math.SQRT2, 0], e2 = [1 / Math.sqrt(6), 1 / Math.sqrt(6), -2 / Math.sqrt(6)], u = [1, 1, 1].map((v) => v / Math.sqrt(3));
  const S = 170, cx = 430, cy = 340, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const pt = (v) => {
    const c = v.map((x) => x - 0.5), a = dot(c, e1), b = dot(c, e2), h = dot(c, u);
    const x = a * Math.cos(giro) - b * Math.sin(giro), z = a * Math.sin(giro) + b * Math.cos(giro);
    return [cx + x * S, cy - h * S * 1.15 + z * S * 0.42, z];
  };
  const V = []; for (let m = 0; m < 8; m++) V.push([(m >> 2) & 1, (m >> 1) & 1, m & 1]);
  // planos de cada capa
  for (let j = 0; j <= 3; j++) {
    const h = (j - 1.5) / Math.sqrt(3), y = cy - h * S * 1.15;
    P.push(linea([cx - 230, y], [cx + 230, y], { color: mezcla(VIOLETA, ORO, j / 3), ancho: 1, alfa: alfa * 0.35, discontinua: [3, 7] }));
    P.push(texto(cx + 300, y, `${combinaciones(3, j)} con ${j} b`, { tam: 15, color: mezcla(VIOLETA, ORO, j / 3), alfa, ancla: 'l', brillo: 6 }));
    P.push(tex(cx + 470, y, termino(3, j), { clave: `capa${j}`, tam: 20, color: mezcla(VIOLETA, ORO, j / 3), alfa: Math.max(0.001, alfa) }));
  }
  for (let m = 0; m < 8; m++) for (let bit = 0; bit < 3; bit++) {
    const o = m ^ (1 << bit);
    if (o > m) P.push(linea(pt(V[m]).slice(0, 2), pt(V[o]).slice(0, 2), { color: GRIS, ancho: 1.4, alfa: alfa * 0.7 }));
  }
  V.map((v, m) => ({ v, m, p: pt(v) })).sort((a, b) => a.p[2] - b.p[2]).forEach(({ v, p }) => {
    const w = v.map((x) => (x ? 'b' : 'a')).join(''), j = bes(w), col = mezcla(VIOLETA, ORO, j / 3);
    P.push(luz(p[0], p[1], { r: 7, color: col, alfa, brillo: 14 }));
    P.push(texto(p[0] + 26, p[1] - 14, w, { tam: 15, mono: true, color: col, alfa }));
  });
}

export default {
  id: '8-2-binomio',
  titulo: 'Binomio de Newton',
  origen: 'El binomio de Newton de la Conferencia 8, con su demostración combinatoria: cada sumando es una palabra de a y b.',
  pregunta: '¿Por qué $(a + b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4$? ¿De dónde salen el 4, el 6 y el 4?',
  puente: 'Los coeficientes binomiales tienen propiedades que se demuestran sin hacer ni una cuenta: solo contando lo mismo de dos formas. La primera, en la próxima parada.',
  escena: {
    id: 'binomio', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: 'exponente $n$', min: 1, max: 6, valor: 4 }],
    pasos: [
      { dur: 2400, texto: '$(a + b)^n$ es multiplicar $n$ paréntesis iguales: <span class="c">$(a + b)(a + b)\\cdots(a + b)$</span>.' },
      { dur: 5200, texto: 'Al desarrollar, cada sumando sale de escoger <em>una letra de cada paréntesis</em>: la $a$ o la $b$. Escribe lo escogido en orden y tienes una <b>palabra</b> de tamaño $n$ con solo $a$ y $b$.' },
      { dur: 3400, texto: 'Salen <em>todas</em> las palabras posibles, una vez cada una: $2^n$ sumandos.' },
      { dur: 4200, texto: 'Ahora se agrupan las que tienen el mismo número de <span class="o">b</span>. Todas las de la columna valen lo mismo: $a^{n-k}b^k$, porque multiplicar no depende del orden.' },
      { dur: 3400, texto: '¿Cuántas palabras tienen $k$ letras $b$? Las que se obtienen eligiendo <em>qué $k$ posiciones</em> llevan $b$: <span class="o">$\\binom{n}{k}$</span>. Ese es el coeficiente.' },
      { dur: 6000, texto: 'Con $n = 3$ se ve en un cubo: sus 8 vértices son las 8 palabras, y cada arista cambia una letra. Puesto con <span class="v">aaa</span> abajo y <span class="o">bbb</span> arriba, las capas tienen $1, 3, 3, 1$ vértices.' },
    ],
    primitivas({ q, paso, e }) {
      const n = e.n, P = [], todas = palabrasAB(n), N = todas.length;
      const sinCubo = 1 - ev(q(5), 0, 0.25);
      // los paréntesis
      const ej = EJEMPLOS(n), t1 = q(1) * 3, iej = paso === 1 ? Math.min(2, Math.floor(t1)) : 2, fase = paso === 1 ? Math.min(1, t1 - iej) : 1;
      const actual = paso === 1 ? ej[iej] : null;
      for (let i = 0; i < n; i++) {
        const x = factorX(n, i), ap = ev(q(0), i / n * 0.6, i / n * 0.6 + 0.3) * sinCubo;
        P.push(caja(x - 52, 50, 104, 54, { color: CIAN, radio: 27, alfa: ap, alfaRelleno: 0.04 }));
        const elegida = actual && (paso > 1 || fase > (i + 0.5) / (n + 1)) ? actual[i] : null;
        P.push(texto(x - 22, 77, 'a', { tam: 24, color: elegida === 'a' ? ORO : VIOLETA, alfa: ap * (elegida === 'b' ? 0.35 : 1), brillo: elegida === 'a' ? 12 : 0 }));
        P.push(texto(x, 77, '+', { tam: 20, color: GRIS, alfa: ap }));
        P.push(texto(x + 22, 77, 'b', { tam: 24, color: elegida === 'b' ? ORO : VIOLETA, alfa: ap * (elegida === 'a' ? 0.35 : 1), brillo: elegida === 'b' ? 12 : 0 }));
        if (elegida && paso === 1) P.push(linea([x + (elegida === 'a' ? -22 : 22), 98], [550 + (i - (n - 1) / 2) * 30, 150], { color: ORO, ancho: 1.2, alfa: 0.6 }));
      }
      if (paso === 1 && actual) {
        const vis = [...actual].map((c, i) => (fase > (i + 0.5) / (n + 1) ? c : '·')).join('');
        letras(P, 550, 170, vis, { tam: 30 });
        const j = bes(actual);
        P.push(tex(550, 230, R`${[...actual].join(R`\cdot `)} = ${termino(n, j, false)}`, { clave: `ej${iej}`, tam: 22, color: ORO, alfa: Math.max(0.001, ev(fase, 0.8, 1)) }));
      }
      // todas las palabras: primero en rejilla, luego en columnas por número de b
      if (paso >= 2) {
        const cols = Math.min(N, 2 ** Math.ceil(n / 2) * (n > 3 ? 1 : 2)), filas = Math.ceil(N / cols);
        const gx = Math.min(110, 900 / cols), gy = Math.min(38, 300 / filas);
        const colW = Math.min(150, 1000 / (n + 1)), maxC = combinaciones(n, Math.floor(n / 2)), dy = Math.min(30, 300 / maxC);
        const vista = Array(n + 1).fill(0), agrupa = paso >= 3 ? ev(q(3), 0, 0.8) : 0;
        const tam = Math.min(18, colW / (n * 0.75), gx / (n * 0.7));
        todas.forEach((w, i) => {
          const j = bes(w), r = vista[j]++;
          const [ax, ay] = [550 + ((i % cols) - (cols - 1) / 2) * gx, 360 + (Math.floor(i / cols) - (filas - 1) / 2) * gy];
          const [bx, by] = [550 + (j - n / 2) * colW, 250 + r * dy];
          const ap = paso === 2 ? ev(q(2), (i / N) * 0.6, (i / N) * 0.6 + 0.25) : 1;
          letras(P, mix(ax, bx, agrupa), mix(ay, by, agrupa), w, { tam, alfa: ap * sinCubo, resaltaB: agrupa });
        });
        if (paso >= 3) for (let j = 0; j <= n; j++) {
          const x = 550 + (j - n / 2) * colW, a = ev(q(3), 0.5, 0.9) * sinCubo;
          P.push(tex(x, 214, termino(n, j, false), { clave: `cab${j}`, tam: 20, color: mezcla(VIOLETA, ORO, j / n), alfa: Math.max(0.001, a) }));
          P.push(texto(x, 262 + (combinaciones(n, j) - 1) * dy + 22, `× ${combinaciones(n, j)}`, { tam: 16, color: ORO, alfa: (paso >= 4 ? ev(q(4), 0, 0.4) : 0) * sinCubo, brillo: 8 }));
        }
        if (paso === 2) P.push(texto(550, 585, `${N} palabras = ${N} sumandos`, { tam: 16, color: ORO, alfa: ev(q(2), 0.6, 1), brillo: 6 }));
        if (paso === 4) {
          const suma = Array.from({ length: n + 1 }, (_, j) => termino(n, j)).join(' + ');
          P.push(tex(550, 588, R`(a+b)^{${n}} = ${suma}`, { clave: 'suma', tam: n > 4 ? 19 : 22, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(4), 0.3, 0.8)) }));
        }
      }
      if (paso === 5) {
        const a = ev(q(5), 0.15, 0.45);
        cubo(P, mix(0.35 - Math.PI, 0.35, ev(q(5), 0.1, 1)), a);
        P.push(tex(550, 590, R`(a+b)^3 = a^3 + 3a^2b + 3ab^2 + b^3`, { clave: 'cubo', tam: 22, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(5), 0.6, 1)) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Mueve $n$ y mira el paso 4: las columnas tienen las alturas de una fila del triángulo de Pascal.</li><li>En el paso 2, cada palabra corresponde a un camino: de cada paréntesis se escoge una letra.</li><li>El paso 6 es siempre el cubo de $n = 3$: si recorres una arista, cambias una sola letra.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Desarrollar $(a + b)^n$ es escoger, en cada uno de los $n$ paréntesis, la $a$ o la $b$, y multiplicar lo escogido. Cada forma de escoger es una palabra de $a$ y $b$. El coeficiente de $a^{n-k}b^k$ cuenta cuántas palabras tienen exactamente $k$ letras $b$.' },
    { tipo: 'ejemplo', texto: 'Con $n = 4$, las palabras con dos $b$ son:', tabla: [['aabb', 'abab'], ['abba', 'baab'], ['baba', 'bbaa']], cierre: 'Son 6, una por cada par de posiciones donde poner las $b$: $\\binom{4}{2} = 6$. Por eso aparece $6a^2b^2$.' },
    { tipo: 'simbolos', intro: 'La fórmula, leída pieza a pieza.', piezas: [
      { tex: R`\sum_{k=0}^{n}`, dice: 'Una columna por cada cantidad posible de $b$: de $0$ a $n$.' },
      { tex: R`\binom{n}{k}`, dice: 'Cuántas palabras tienen $k$ letras $b$: las posiciones de las $b$ forman un subconjunto de tamaño $k$.' },
      { tex: R`a^{n-k}b^k`, dice: 'Lo que vale cada una de esas palabras al multiplicar.' },
    ], todo: R`(a+b)^n = \sum_{k=0}^{n} \binom{n}{k} a^{n-k} b^k`, lee: '«Suma, para cada número $k$ de $b$, cuántas palabras lo tienen por lo que vale cada una».' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Teorema (binomio de Newton)', tex: 'Sean $n$ un entero no negativo, $a, b$ números cualesquiera. $$(a + b)^n = \\sum_{k=0}^{n} \\binom{n}{k} a^{n-k} b^k$$ Los $\\binom{n}{k}$ se conocen como <b>coeficientes binomiales</b>.' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Binomio de Newton', plan: 'No se multiplica nada: se cuentan los sumandos.', pasos: [
      { texto: 'Considere el producto $(a + b) \\cdots (a + b)$; cada sumando que resulta se puede ver como una palabra de tamaño $n$ que solo tiene $a$ y $b$.', porque: 'Al aplicar la propiedad distributiva se escoge un término de cada paréntesis. La palabra anota cuál se escogió en cada uno.' },
      { texto: 'Nótese que todas las cadenas posibles son creadas ($2^n$), porque en cada $(a + b)$ se usa la $a$ o la $b$.', porque: 'Teorema de las palabras: $n$ posiciones, 2 letras.' },
      { texto: 'Luego de tener todos estos sumandos se pueden agrupar por la misma cantidad de $a$ (de esta forma también se fija la misma cantidad de $b$).', porque: 'El producto es conmutativo: $abab = a^2b^2 = bbaa$. Solo importa cuántas hay de cada letra, no dónde.' },
      { texto: 'Entonces tendremos una cantidad de sumandos con $n - k$ letras $a$ y $k$ letras $b$ igual a $\\binom{n}{k}$.', porque: 'Una palabra así queda determinada por el conjunto de las $k$ posiciones donde hay $b$: un subconjunto de tamaño $k$ de las $n$ posiciones.' },
    ] },
    { tipo: 'nota', titulo: 'Dos consecuencias inmediatas', texto: 'Con $a = b = 1$: $\\sum_k \\binom{n}{k} = 2^n$, porque los subconjuntos de todos los tamaños son todos los subconjuntos. Con $a = 1$, $b = -1$: $\\sum_k (-1)^k \\binom{n}{k} = 0$ si $n \\ge 1$. La Clase práctica 8 te pide demostrar esta última <em>contando</em>.<span class="anadido">Estas dos consecuencias no aparecen en la conferencia.</span>' },
  ],
  tecnicas: [
    { titulo: 'Desarrollar es escoger', texto: 'Un producto de sumas, desarrollado, es la suma de todas las formas de escoger un término de cada factor. Contar los sumandos de un tipo es un problema de combinatoria.' },
    { titulo: 'Agrupar por lo que no depende del orden', texto: 'Si muchos casos «valen lo mismo», agrúpalos y cuenta cuántos hay en cada grupo. Es la misma idea de la fusión, pero sumando en vez de dividir.' },
  ],
  retos: [
    { id: 'coef-5', tipo: 'calcular', enunciado: '¿Cuál es el coeficiente de $a^3b^2$ en $(a + b)^5$?', respuesta: 10, pistas: ['Palabras de tamaño 5 con 2 letras $b$.'], explicacion: '$\\binom{5}{2} = 10$.' },
    { id: 'coef-2x', tipo: 'calcular', enunciado: '¿Cuál es el coeficiente de $x^2$ en $(2x + 1)^4$?', respuesta: 24, pistas: ['Escoge el $2x$ en 2 paréntesis y el $1$ en los otros 2.', '$\\binom{4}{2} \\cdot 2^2$.'], explicacion: 'Hay $\\binom{4}{2} = 6$ formas de escoger los dos $2x$, y cada una vale $(2x)^2 = 4x^2$: $6 \\cdot 4 = 24$.' },
    { id: 'veinte', tipo: 'manipular', enunciado: 'En la escena, busca el $n$ cuya columna central tenga <span class="o">20</span> palabras.', cumple: (e) => combinaciones(e.n, Math.floor(e.n / 2)) === 20, pendiente: (e) => `La columna más alta tiene ahora ${combinaciones(e.n, Math.floor(e.n / 2))}.`, pistas: ['$\\binom{6}{3}$.'], explicacion: '$\\binom{6}{3} = 20$: el término $20a^3b^3$ de $(a + b)^6$.' },
    { id: 'por-que-binom', tipo: 'elegir', enunciado: '¿Por qué el número de palabras con $k$ letras $b$ es $\\binom{n}{k}$ y no $V^n_k$?', opciones: ['Porque las $b$ son todas iguales: solo importa qué posiciones ocupan', 'Porque $V^n_k$ es demasiado grande', 'Porque hay que dividir entre $2^n$', 'Porque las $a$ no cuentan'], correcta: 0, explicacion: 'Una palabra con $k$ letras $b$ queda determinada por el <em>conjunto</em> de sus posiciones. Intercambiar dos $b$ no cambia la palabra.' },
    { id: 'suma-2n', tipo: 'demostrar', enunciado: 'Demuestra contando que $\\sum_{k=0}^{n} \\binom{n}{k} = 2^n$.', pistas: ['Cuenta los subconjuntos de un conjunto de $n$ elementos de dos formas.'], solucion: [
      { texto: 'Un conjunto de $n$ elementos tiene $2^n$ subconjuntos.', porque: 'Cada elemento está o no está (Conferencia 7).' },
      { texto: 'Clasificando los subconjuntos por su tamaño $k$, hay $\\binom{n}{k}$ de cada tamaño.', porque: 'Definición de combinación.' },
      { texto: 'Los tamaños $0, 1, \\ldots, n$ son casos disjuntos que cubren todo, así que la suma es $2^n$.', porque: 'Principio de la suma.' },
    ] },
  ],
};
