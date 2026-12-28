import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones, subconjuntos } from '../../nucleo/cuentas.js';
import RETOS from './retos.js';
import pelicula from './8-4-pascal.pelicula.js';

const R = String.raw;
const L = 'abcdefgh';

/** Posiciones de m fichas en una zona [x0, x1] × [y0, y1], en rejilla, centradas. */
export function enRejilla(m, x0, x1, y0, y1, fw, fh) {
  let mejor = null;
  for (let cols = 1; cols <= Math.max(1, m); cols++) {
    const filas = Math.ceil(m / cols), s = Math.min((x1 - x0) / (cols * fw), (y1 - y0) / (filas * fh), 1.6);
    if (!mejor || s > mejor.s) mejor = { cols, filas, s };
  }
  const { cols, filas, s } = mejor, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return Array.from({ length: m }, (_, i) => [cx + ((i % cols) - (cols - 1) / 2) * fw * s, cy + (Math.floor(i / cols) - (filas - 1) / 2) * fh * s]);
}

/** Una ficha: el subconjunto como fila de n puntos, encendidos los elegidos. `esp` marca el elemento especial. */
function ficha(P, x, y, n, s, { alfa = 1, esp = -1, anilloEsp = 0, apagaEsp = 0, escala = 1 } = {}) {
  const d = 13 * escala, x0 = x - ((n - 1) * d) / 2;
  P.push(caja(x0 - 9 * escala, y - 11 * escala, (n - 1) * d + 18 * escala, 22 * escala, { color: GRIS, radio: 8, alfa: alfa * 0.5, brillo: 0, alfaRelleno: 0.03, ancho: 1 }));
  for (let i = 0; i < n; i++) {
    const on = s.includes(i), apaga = i === esp ? apagaEsp : 0;
    P.push(luz(x0 + i * d, y, { r: (on ? 4 : 2.2) * escala, color: on ? mezcla(ORO, GRIS, apaga * 0.7) : GRIS, alfa: alfa * (on ? 1 - apaga * 0.4 : 0.5), brillo: on ? 8 : 0 }));
    if (i === esp && anilloEsp > 0) P.push(circulo(x0 + i * d, y, 7 * escala, { color: CIAN, ancho: 1.2, alfa: alfa * anilloEsp }));
  }
}

/** El triángulo de Pascal hasta la fila n, con (n, k) en oro y sus dos padres marcados. */
export function triangulo(P, n, k, alfa, { cx = 550, y0 = 110, dx = 64, dy = 62 } = {}) {
  for (let f = 0; f <= n; f++) for (let j = 0; j <= f; j++) {
    const x = cx + (j - f / 2) * dx, y = y0 + f * dy;
    const meta = f === n && j === k, padre = f === n - 1 && (j === k || j === k - 1);
    const ap = alfa * ev(alfa, f / (n + 1) * 0.6, f / (n + 1) * 0.6 + 0.4);
    P.push(texto(x, y, String(combinaciones(f, j)), { tam: meta ? 26 : padre ? 22 : 18, color: meta ? ORO : padre ? (j === k ? VIOLETA : CIAN) : GRIS, alfa: ap, brillo: meta ? 14 : padre ? 8 : 0 }));
  }
  if (n >= 1) {
    const yM = y0 + n * dy, yP = y0 + (n - 1) * dy, xM = cx + (k - n / 2) * dx;
    for (const j of [k - 1, k]) if (j >= 0 && j <= n - 1) {
      const xP = cx + (j - (n - 1) / 2) * dx;
      P.push(linea([mix(xP, xM, 0.2), mix(yP, yM, 0.25)], [mix(xP, xM, 0.78), mix(yP, yM, 0.72)], { color: j === k ? VIOLETA : CIAN, ancho: 2, alfa: alfa, brillo: 6 }));
    }
  }
}

export default {
  id: '8-4-pascal',
  titulo: 'Con él o sin él',
  origen: 'Segunda propiedad de los coeficientes en la Conferencia 8: la fórmula de Pascal, demostrada fijando un elemento.',
  pregunta: 'En el triángulo de Pascal, cada número es la suma de los dos que tiene encima. ¿Por qué? ¿Qué tienen que ver los subconjuntos con eso?',
  puente: 'Las dos primeras propiedades parten los subconjuntos en grupos. La tercera hace otra cosa: añade un líder al comité y lo cuenta de tres formas.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Escoge un elemento cualquiera y pregúntale a cada subconjunto: ¿lo tienes o no? Los que no lo tienen se forman con los demás elementos. Los que sí lo tienen solo necesitan $k - 1$ elementos más.' },
    { tipo: 'ejemplo', texto: 'De $\\{a, b, c, d, e\\}$, subconjuntos de 2, fijándonos en la $e$:', tabla: [['Sin e', 'ab, ac, ad, bc, bd, cd → 6'], ['Con e', 'ae, be, ce, de → 4'], ['Total', '10']], cierre: '$\\binom{5}{2} = \\binom{4}{2} + \\binom{4}{1} = 6 + 4 = 10$.' },
    { tipo: 'simbolos', intro: 'La fórmula, término a término.', piezas: [
      { tex: R`\binom{n-1}{k}`, dice: 'Los que <em>no</em> tienen a $a_i$: los $k$ salen de los $n - 1$ restantes.' },
      { tex: R`\binom{n-1}{k-1}`, dice: 'Los que <em>sí</em> tienen a $a_i$: $a_i$ viene fijo y faltan $k - 1$ de los $n - 1$ restantes.' },
    ], todo: R`\binom{n}{k} = \binom{n-1}{k} + \binom{n-1}{k-1}`, lee: '«Los subconjuntos sin él, más los subconjuntos con él».' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Propiedad 2', tex: '$$\\binom{n}{k} = \\binom{n-1}{k} + \\binom{n-1}{k-1}$$' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Fórmula de Pascal', plan: 'Partir los subconjuntos en dos grupos, según si contienen un elemento fijo, y contar cada grupo.', pasos: [
      { texto: '$\\binom{n}{k}$ es la cantidad de subconjuntos de tamaño $k$ que pueden obtenerse de un conjunto con cardinalidad $n$.', porque: 'Definición.' },
      { texto: 'Esta cantidad es también igual a la cantidad de subconjuntos de tamaño $k$ en la que no aparece un elemento $a_i$ más la cantidad de conjuntos del mismo tamaño en los que sí aparece.', porque: 'Principio de la suma: «aparece» y «no aparece» son casos disjuntos que cubren todos los subconjuntos.' },
      { texto: 'La cantidad de conjuntos en los que no aparece $a_i$ es igual a $\\binom{n-1}{k}$.', porque: 'Son los subconjuntos de tamaño $k$ del conjunto sin $a_i$, que tiene $n - 1$ elementos.' },
      { texto: 'La cantidad de conjuntos en los que sí aparece $a_i$ es igual a $\\binom{n-1}{k-1}$.', porque: 'Quitando $a_i$ de cada uno queda un subconjunto de tamaño $k - 1$ de los otros $n - 1$, y añadiéndolo se vuelve. Es una biyección.' },
      { texto: 'Luego $\\binom{n}{k} = \\binom{n-1}{k} + \\binom{n-1}{k-1}$.', porque: 'Sumando los dos casos.' },
    ] },
    { tipo: 'nota', titulo: 'Para qué sirve', texto: 'Con esta fórmula se calcula cualquier $\\binom{n}{k}$ sumando, sin factoriales: es el triángulo de Pascal. Y es la herramienta de las demostraciones por inducción sobre $n$: el palo de hockey (parada 6) y muchas de la Clase práctica 8 se apoyan en ella.' },
  ],
  tecnicas: [
    { titulo: 'Fija un elemento', texto: 'Para contar subconjuntos (o palabras, o caminos), fíjate en un elemento concreto y separa los casos en que está y en que no está. Cada caso suele ser el mismo problema pero más pequeño.' },
    { titulo: 'Quitar y poner es una biyección', texto: 'Los subconjuntos que contienen a $x$ están en biyección con los subconjuntos del resto, quitando $x$. Es la forma rigurosa de decir «$x$ ya está, faltan los demás».' },
  ],
  retos: RETOS['8-4-pascal'],
};
