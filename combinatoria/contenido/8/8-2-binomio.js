import { CIAN, GRIS, ORO, VIOLETA, BLANCO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones } from '../../nucleo/cuentas.js';
import RETOS from './retos.js';
import pelicula from './8-2-binomio.pelicula.js';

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
  pelicula,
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
  retos: RETOS['8-2-binomio'],
};
