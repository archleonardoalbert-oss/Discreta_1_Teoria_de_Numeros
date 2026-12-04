import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { linea, orbe, poligono, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';

const R = String.raw;
const L = 'ABCDEF';
const CX = 430, CY = 315, RAD = 210;
const pos = (n, i) => [CX + RAD * Math.sin((2 * Math.PI * i) / n), CY - RAD * Math.cos((2 * Math.PI * i) / n)];
export const pares = (n) => { const out = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) out.push([i, j]); return out; };
const idx = (n, a, b) => pares(n).findIndex(([i, j]) => i === Math.min(a, b) && j === Math.max(a, b));
/** 1 = se conocen (cian), 0 = no se conocen (rosa). */
const EJEMPLO6 = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1];
const PENTAGONO = pares(5).map(([i, j]) => ((j - i) % 5 === 1 || (j - i) % 5 === 4 ? 1 : 0));
export const coloresDe = (e, n) => { const c = n === 6 ? e.estado?.c6 : e.estado?.c5; return Array.isArray(c) && c.length === pares(n).length ? c : n === 6 ? EJEMPLO6 : pares(5).map(() => 1); };
/** El primer triángulo de un solo color, o null. */
export function triangulo(n, c) {
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let d = b + 1; d < n; d++) {
    const x = c[idx(n, a, b)], y = c[idx(n, a, d)], z = c[idx(n, b, d)];
    if (x === y && y === z) return { v: [a, b, d], color: x };
  }
  return null;
}
const distSeg = ([x, y], [x1, y1], [x2, y2]) => { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - x1 - t * dx, y - y1 - t * dy); };
const COL = (v) => (v ? CIAN : ROSA);

export default {
  id: '9-8-seis',
  titulo: 'Seis personas',
  origen: 'Ejemplo 3 del principio del palomar en la Conferencia 9: en todo grupo de 6 personas hay 3 que se conocen entre sí o 3 que no se conocen entre sí.',
  pregunta: 'En cualquier grupo de 6 personas, ¿siempre hay 3 que se conocen todas entre sí, o 3 que no se conocen ninguna con ninguna? ¿Y con 5 personas?',
  puente: 'Has terminado el Libro IX y la combinatoria de las conferencias. La Clase práctica 9 mezcla inclusión-exclusión y palomar.',
  escena: {
    id: 'seis', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: 'personas (último paso)', min: 5, max: 6, valor: 6 }],
    estadoInicial: () => ({ c6: EJEMPLO6.slice(), c5: pares(5).map(() => 1) }),
    alClic(e, p, { paso }) {
      if (paso !== 4) return false;
      const n = e.n, P = pares(n);
      let k = -1, md = 12;
      P.forEach(([a, b], t) => { const d = distSeg(p, pos(n, a), pos(n, b)); if (d < md) { md = d; k = t; } });
      if (k < 0) return false;
      const c = coloresDe(e, n).slice(); c[k] = 1 - c[k];
      if (n === 6) e.estado.c6 = c; else e.estado.c5 = c;
      return true;
    },
    pasos: [
      { dur: 3000, texto: 'Seis personas. Cada par se une con una línea <span class="c">cian</span> si se conocen y <span class="r">rosa</span> si no. Son $\\binom{6}{2} = 15$ líneas.' },
      { dur: 4200, texto: 'Mira a <span class="o">A</span>: tiene 5 líneas y solo hay 2 colores. Por el palomar, al menos $\\lceil 5/2 \\rceil = 3$ son del mismo color. Mira a esos tres.' },
      { dur: 4600, texto: 'Ahora mira las líneas entre esos tres. Si alguna es del mismo color que las de A, con A forma un <span class="o">triángulo de un color</span>. Si ninguna lo es, las tres son del otro color, y ellos tres forman el triángulo.' },
      { dur: 3400, texto: 'Con 5 personas <span class="rj">no basta</span>: el pentágono en cian y la estrella en rosa no tienen ningún triángulo de un solo color.' },
      { dur: 2400, texto: 'Pruébalo: haz clic en una línea para cambiar su color. Con 6 personas siempre aparece un triángulo; con 5 puedes evitarlo. Cambia el número abajo.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], n = paso === 3 ? 5 : paso === 4 ? e.n : 6;
      const c = paso === 3 ? PENTAGONO : paso === 4 ? coloresDe(e, n) : EJEMPLO6, ap = ev(q(0), 0, 0.5);
      // el razonamiento sobre A (pasos 1 y 2)
      const lineasA = [1, 2, 3, 4, 5].map((v) => ({ v, col: c[idx(6, 0, v)] })), cuantos = [0, 1].map((col) => lineasA.filter((l) => l.col === col).length);
      const mayor = cuantos[1] >= 3 ? 1 : 0, BCD = lineasA.filter((l) => l.col === mayor).slice(0, 3).map((l) => l.v);
      const tri = paso === 4 || paso <= 2 ? triangulo(n, c) : null;
      let triMostrar = null;
      if (paso === 2) {
        const mismo = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => [BCD[i], BCD[j]]).find(([a, b]) => c[idx(6, a, b)] === mayor);
        triMostrar = mismo ? { v: [0, ...mismo], color: mayor } : { v: BCD, color: 1 - mayor };
      }
      if (paso === 4 && tri) triMostrar = tri;
      const enfoque = paso === 1 ? ev(q(1), 0, 0.4) : paso === 2 ? 1 : 0;
      pares(n).forEach(([a, b], t) => {
        const deA = a === 0, entreBCD = BCD.includes(a) && BCD.includes(b), enTri = triMostrar && triMostrar.v.includes(a) && triMostrar.v.includes(b);
        let alfa = ap * 0.85, ancho = 2;
        if (paso === 1) { alfa *= deA ? 1 : 1 - 0.8 * enfoque; ancho = deA ? 2 + 2 * enfoque * (c[t] === mayor ? 1 : 0.3) : 2; }
        if (paso === 2) { alfa *= deA && BCD.includes(b) ? 0.9 : entreBCD ? 1 : 0.15; ancho = entreBCD ? 3 : 2; }
        if (paso === 4 && n === 6 && triMostrar) alfa *= enTri ? 1 : 0.55;
        if (enTri && (paso === 2 ? q(2) > 0.55 : true)) { P.push(linea(pos(n, a), pos(n, b), { color: ORO, ancho: 6, alfa: (paso === 2 ? ev(q(2), 0.55, 0.85) : 1) * 0.5, brillo: 22 })); }
        P.push(linea(pos(n, a), pos(n, b), { color: COL(c[t]), ancho, alfa, brillo: 6 }));
      });
      if (triMostrar && (paso !== 2 || q(2) > 0.55)) P.push(poligono(triMostrar.v.map((v) => pos(n, v)), { color: ORO, alfaRelleno: 0.08 * (paso === 2 ? ev(q(2), 0.55, 0.85) : 1) }));
      for (let i = 0; i < n; i++) {
        const resalta = (paso === 1 || paso === 2) && (i === 0 || BCD.includes(i)) && (i === 0 || enfoque > 0.6);
        P.push(orbe(...pos(n, i), L[i], { color: i === 0 && paso >= 1 && paso <= 2 ? ORO : resalta ? mezcla(VIOLETA, ORO, 0.5) : VIOLETA, alfa: ap, brillo: resalta ? 22 : 14 }));
      }
      // panel de la derecha
      const xP = 720;
      if (paso === 1) {
        const a = ev(q(1), 0.3, 0.7);
        P.push(texto(xP, 200, `líneas de A: ${cuantos[1]} cian, ${cuantos[0]} rosa`, { tam: 18, color: GRIS, alfa: a, ancla: 'l' }));
        P.push(tex(xP, 260, R`\left\lceil \tfrac{5}{2} \right\rceil = 3`, { clave: 'techo', tam: 26, color: ORO, alfa: Math.max(0.001, a), ancla: 'l' }));
        P.push(texto(xP, 320, `los tres: ${BCD.map((v) => L[v]).join(', ')} (${mayor ? 'cian' : 'rosa'})`, { tam: 18, color: COL(mayor), alfa: ev(q(1), 0.6, 1), ancla: 'l' }));
      }
      if (paso === 2) {
        const a = ev(q(2), 0.1, 0.5);
        P.push(texto(xP, 180, `entre ${BCD.map((v) => L[v]).join(', ')}:`, { tam: 18, color: GRIS, alfa: a, ancla: 'l' }));
        [[0, 1], [0, 2], [1, 2]].forEach(([i, j], r) => { const v = c[idx(6, BCD[i], BCD[j])]; P.push(texto(xP + 20, 220 + r * 30, `${L[BCD[i]]}${L[BCD[j]]}: ${v ? 'cian' : 'rosa'}`, { tam: 17, color: COL(v), alfa: a, ancla: 'l' })); });
        if (triMostrar) P.push(texto(xP, 350, `triángulo ${triMostrar.v.map((v) => L[v]).join('')}, todo ${triMostrar.color ? 'cian: se conocen' : 'rosa: no se conocen'}`, { tam: 17, color: ORO, alfa: ev(q(2), 0.6, 0.9), ancla: 'l', brillo: 6 }));
      }
      if (paso === 3) P.push(texto(xP + 20, 300, 'ningún triángulo de un solo color', { tam: 18, color: ROSA, alfa: ev(q(3), 0.4, 0.8), ancla: 'l' }));
      if (paso === 4) P.push(texto(xP + 20, 300, tri ? `triángulo ${tri.v.map((v) => L[v]).join('')} (${tri.color ? 'cian' : 'rosa'})` : 'ningún triángulo de un solo color', { tam: 18, color: tri ? ORO : ROSA, ancla: 'l', brillo: tri ? 8 : 0 }));
      return P;
    },
  },
  manipulacion: '<ul><li>En el último paso, con 6 personas, cambia colores para intentar eliminar todos los triángulos de un color: siempre aparece otro.</li><li>Pon 5 personas e intenta dibujar el pentágono cian y la estrella rosa del paso 4.</li><li>En el paso 2, fíjate en que el palomar se usa sobre las 5 líneas de A, no sobre las personas.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Elige a una persona, A. De sus 5 relaciones, al menos 3 son iguales (palomar con 2 colores). Mira a esas 3 personas entre sí: o hay una relación igual a las de A, y se forma un triángulo con A, o las tres son de la otra clase, y ellas mismas forman el triángulo.' },
    { tipo: 'ejemplo', texto: 'Si A conoce a B, C y D:', tabla: [['Si B y C se conocen', 'A, B, C se conocen entre sí'], ['Si C y D se conocen', 'A, C, D se conocen entre sí'], ['Si B y D se conocen', 'A, B, D se conocen entre sí'], ['Si ninguno de esos pares se conoce', 'B, C, D no se conocen entre sí']], cierre: 'En los cuatro casos aparece un trío. Si A no conociera a 3 de ellos, el argumento es el mismo cambiando los papeles.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Ejemplo 3', tex: 'Sea la relación de conocerse una relación mutua; entonces en un grupo de 6 personas hay al menos 3 personas que se conocen entre ellos o al menos 3 que no se conocen entre ellos.' },
    { tipo: 'demo', titulo: 'Seis personas', plan: 'El palomar dos veces: primero en las relaciones de una persona, luego en los pares de sus tres compañeros.<span class="anadido">La conferencia enuncia el ejemplo sin demostración; esta es la prueba clásica.</span>', pasos: [
      { texto: 'Elige a una persona A. Tiene relación con las otras 5, y cada relación es «se conocen» o «no se conocen».', porque: 'La relación es mutua: cada par tiene un solo tipo.' },
      { texto: 'Hay al menos 3 relaciones del mismo tipo; digamos que A conoce a B, C y D (el otro caso es igual intercambiando los tipos).', porque: 'Palomar: 5 relaciones en 2 tipos dan al menos $\\lceil 5/2 \\rceil = 3$ del mismo tipo.' },
      { texto: 'Si dos de B, C, D se conocen, esos dos y A se conocen entre sí.', porque: 'A conoce a los dos.' },
      { texto: 'Si ningún par de B, C, D se conoce, entonces B, C, D son tres personas que no se conocen entre sí.', porque: 'Son los únicos dos casos.' },
    ] },
    { tipo: 'nota', titulo: 'El número de Ramsey', texto: 'Con 5 personas el resultado es falso: el pentágono de la escena es un contraejemplo. Así que 6 es el menor número que funciona. Se escribe $R(3, 3) = 6$, y es el primer caso de la teoría de Ramsey: en cualquier estructura suficientemente grande aparece orden.' },
  ],
  tecnicas: [
    { titulo: 'Palomar en cascada', texto: 'Usa el palomar para encontrar un grupo grande con una propiedad común, y luego razona dentro de ese grupo.' },
    { titulo: 'Busca el contraejemplo del caso anterior', texto: 'Para ver que un número es el menor posible, construye un ejemplo con uno menos que no cumpla la propiedad.' },
  ],
  retos: [
    { id: 'lineas', tipo: 'calcular', enunciado: '¿Cuántas formas hay de colorear las 15 líneas de 6 personas con 2 colores?', respuesta: 32768, pistas: ['Cada línea elige color.'], explicacion: '$2^{15} = 32\\,768$, y todas tienen un triángulo de un color.' },
    { id: 'triangulos', tipo: 'calcular', enunciado: '¿Cuántos tríos de personas (triángulos) hay en un grupo de 6?', respuesta: 20, pistas: ['$\\binom{6}{3}$.'], explicacion: '20 triángulos; el teorema asegura que al menos uno es de un solo color (de hecho, siempre hay al menos 2).' },
    { id: 'pentagono', tipo: 'manipular', enunciado: 'En el último paso, con 5 personas, colorea las líneas sin que quede ningún triángulo de un solo color.', cumple: (e) => e.n === 5 && !triangulo(5, coloresDe(e, 5)), pendiente: (e) => (e.n !== 5 ? 'Pon 5 personas.' : 'Todavía hay un triángulo de un color.'), pistas: ['El contorno del pentágono de un color y la estrella de dentro del otro.'], explicacion: 'Es el único coloreado sin triángulos, salvo renombrar a las personas: el contorno de un pentágono de un color y su estrella del otro.' },
    { id: 'por-que-3', tipo: 'elegir', enunciado: 'En la demostración, ¿por qué A tiene al menos 3 relaciones del mismo tipo?', opciones: ['Palomar: 5 relaciones, 2 tipos, $\\lceil 5/2 \\rceil = 3$', 'Porque hay 6 personas', 'Porque 3 es la mitad de 6', 'Porque conocerse es mutuo'], correcta: 0, explicacion: 'Las palomas son las 5 líneas de A; las casillas, los 2 colores.' },
    { id: 'siete', tipo: 'demostrar', enunciado: 'Demuestra que en un grupo de 7 personas también hay 3 que se conocen o 3 que no se conocen.', pistas: ['¿Hace falta algo nuevo?'], solucion: [
      { texto: 'Elige 6 de las 7 personas cualesquiera.', porque: 'Un subgrupo.' },
      { texto: 'Por el ejemplo de la conferencia, entre esas 6 hay un trío de un solo tipo.', porque: 'El teorema vale para cualquier grupo de 6.' },
      { texto: 'Ese trío también está en el grupo de 7.', porque: 'Una propiedad que aparece en un subgrupo aparece en el grupo.' },
    ] },
  ],
};
