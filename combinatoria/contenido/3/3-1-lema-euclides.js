import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { orbe, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { bezout, esPrimo, factorizar, mcd } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('3-1-lema-euclides');
const piezas = (n) => factorizar(n).flatMap(([p, e]) => Array(e).fill(p));
/** ¿Divide p a ab sin dividir ni a a ni a b? Solo puede pasar si p no es primo. */
export const seReparte = (p, a, b) => (a * b) % p === 0 && a % p !== 0 && b % p !== 0;

export default {
  id: '3-1-lema-euclides',
  titulo: 'Un primo no se puede repartir',
  origen: 'El lema de Euclides de la Conferencia 3 (si p | ab, entonces p | a o p | b), el lema previo (p ∤ a ⇒ (p, a) = 1) y sus corolarios para varios factores y potencias.',
  pregunta: '6 divide a 4 · 9 = 36, pero no divide ni a 4 ni a 9. ¿Puede pasar lo mismo con un primo? ¿Puede 7 dividir a un producto sin dividir a ninguno de los dos factores?',
  puente: 'Con este lema se demuestra que la descomposición en primos es única: el Teorema Fundamental.',
  escena: {
    id: 'lema-euclides', W: 1100, H: 620,
    entradas: [
      { id: 'p', etiqueta: 'divisor $p$', min: 2, max: 12, valor: 6 },
      { id: 'a', etiqueta: '$a$', min: 2, max: 30, valor: 4 },
      { id: 'b', etiqueta: '$b$', min: 2, max: 30, valor: 9 },
    ],
    pasos: [
      { dur: 3200, texto: 'Cada número, como un montón de piezas primas: $a$ a la izquierda, $b$ a la derecha. El producto $ab$ tiene <em>todas</em> las piezas de los dos.' },
      { dur: 4200, texto: 'Si $p$ divide a $ab$, sus piezas están en el montón de $ab$. Un número compuesto como 6 = 2 · 3 puede tomar el 2 de un lado y el 3 del otro: <span class="r">se reparte</span>. Pero un primo es <span class="o">una sola pieza</span>: tiene que estar entera en $a$ o entera en $b$.' },
      { dur: 4600, texto: 'Esto es la intuición; usa que las piezas son únicas, y eso aún no lo sabemos. La prueba de la conferencia no lo necesita: si $p \\nmid a$, entonces $(p, a) = 1$, y Bézout da $ax + py = 1$.' },
      { dur: 4800, texto: 'Multiplicando por $b$: $b = (ab)x + p(by)$. Los dos sumandos son múltiplos de $p$ (el primero porque $p \\mid ab$). Así que $b$ también: <span class="o">$p \\mid b$</span>.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], p = e.p, a = e.a, b = e.b, pa = piezas(a), pb = piezas(b), pp = piezas(p), primo = esPrimo(p);
      const ap = ev(q(0), 0, 0.4), divide = (a * b) % p === 0;
      const fila = (lista, cx, y, usadas, col) => lista.forEach((v, i) => {
        const marcada = usadas.includes(i);
        P.push(orbe(cx + (i - (lista.length - 1) / 2) * 50, y, String(v), { r: 20, color: marcada ? (primo ? ORO : ROJO) : col, alfa: ap, brillo: marcada ? 18 : 6 }));
      });
      // las piezas de p se buscan primero en a y luego en b
      const usA = [], usB = [];
      if (paso >= 1 && divide) for (const f of pp) {
        const i = pa.findIndex((v, k) => v === f && !usA.includes(k));
        if (i >= 0) usA.push(i); else { const j = pb.findIndex((v, k) => v === f && !usB.includes(k)); if (j >= 0) usB.push(j); }
      }
      if (paso <= 1) {
        P.push(texto(300, 150, `a = ${a}`, { tam: 20, color: CIAN, alfa: ap }));
        P.push(texto(800, 150, `b = ${b}`, { tam: 20, color: VIOLETA, alfa: ap }));
        fila(pa, 300, 220, paso >= 1 ? usA : [], CIAN);
        fila(pb, 800, 220, paso >= 1 ? usB : [], VIOLETA);
        P.push(texto(550, 320, `p = ${p}${primo ? ' (primo: una sola pieza)' : ` = ${pp.join(' · ')}`}`, { tam: 20, color: primo ? ORO : ROSA, alfa: ap }));
        if (paso === 1) {
          const msg = !divide ? `${p} no divide a ${a * b}: prueba otros números` : seReparte(p, a, b) ? `${p} | ${a * b}, pero ${p} ∤ ${a} y ${p} ∤ ${b}: sus piezas se repartieron` : `${p} | ${a * b} y ${p} divide a ${a % p === 0 ? a : b}: está entero en un lado`;
          P.push(texto(550, 420, msg, { tam: 19, color: !divide ? GRIS : seReparte(p, a, b) ? ROJO : ORO, alfa: ev(q(1), 0.4, 0.7), brillo: 6 }));
        }
        return P;
      }
      // la prueba con Bézout, con un ejemplo primo
      const [P0, A0, B0] = primo && divide && a % p ? [p, a, b] : [7, 4, 21], { x, y } = bezout(A0, P0);
      P.push(texto(550, 100, `ejemplo: p = ${P0}, a = ${A0}, b = ${B0}; ${P0} | ${A0 * B0} y ${P0} ∤ ${A0}`, { tam: 18, color: TEXTO }));
      P.push(tex(550, 200, R`(${P0}, ${A0}) = 1 \;\Rightarrow\; ${A0}\cdot(${x}) + ${P0}\cdot(${y}) = 1`, { clave: `bz${P0}${A0}`, tam: 26, color: CIAN, alfa: Math.max(0.001, paso === 2 ? ev(q(2), 0.3, 0.6) : 1) }));
      if (paso === 3) {
        P.push(tex(550, 300, R`${B0} = \underbrace{${A0 * B0}\cdot(${x})}_{\text{múltiplo de } ${P0}} + \underbrace{${P0}\cdot(${B0 * y})}_{\text{múltiplo de } ${P0}}`, { clave: `suma${P0}${A0}${B0}`, tam: 26, color: TEXTO, alfa: Math.max(0.001, ev(q(3), 0.1, 0.4)) }));
        P.push(tex(550, 440, R`\Rightarrow\; ${P0} \mid ${B0}`, { clave: `fin${P0}${B0}`, tam: 34, color: ORO, brillo: 14, alfa: Math.max(0.001, ev(q(3), 0.6, 0.9)) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Con $p = 6$, $a = 4$, $b = 9$: el 2 sale de $a$ y el 3 de $b$. Con $p = 10$, $a = 4$, $b = 15$ pasa lo mismo.</li><li>Pon $p$ primo (2, 3, 5, 7, 11): nunca se reparte.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Si un primo divide a un producto, divide a alguno de los factores. Los compuestos sí pueden «repartirse» entre los dos factores; un primo no tiene partes que repartir. La prueba de verdad usa Bézout: si $p$ no divide a $a$, son primos relativos, y eso obliga a que $p$ divida a $b$.' },
    { tipo: 'ejemplo', texto: 'Compuesto contra primo:', tabla: [['6 | 4 · 9', '6 ∤ 4 y 6 ∤ 9: el 6 se reparte'], ['7 | 4 · 21', '7 ∤ 4, así que 7 | 21'], ['Bézout', '4 · 2 + 7 · (−1) = 1'], ['Por b = 21', '21 = 84 · 2 + 7 · (−21)']], cierre: 'Los dos sumandos son múltiplos de 7, así que 21 también.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'contra', tipo: 'calcular', enunciado: '10 divide a $4 \\cdot b$ pero no a 4 ni a $b$. Da el menor $b > 1$ posible.', respuesta: 5, pistas: ['Al 4 le falta un 5 para tener un 10.'], explicacion: '$4 \\cdot 5 = 20$ y 10 no divide ni a 4 ni a 5.' },
    { id: 'potencia', tipo: 'calcular', enunciado: 'Si $p$ es primo y $p \\mid a^5$, ¿qué potencia de $p$ divide con seguridad a $a^5$?', respuesta: 5, pistas: ['Primero, $p \\mid a$.'], explicacion: '$p \\mid a$, luego $p^5 \\mid a^5$.' },
    { id: 'reparte', tipo: 'manipular', enunciado: 'En la escena, busca $p$, $a$, $b$ en los que $p$ divida a $ab$ sin dividir a $a$ ni a $b$, con $p \\ne 6$.', cumple: (e) => e.p !== 6 && seReparte(e.p, e.a, e.b), pendiente: (e) => ((e.a * e.b) % e.p ? `${e.p} no divide a ${e.a * e.b}.` : `${e.p} divide a uno de los factores.`), pistas: ['$p$ tiene que ser compuesto: 10, 12, 4…'], explicacion: 'Por ejemplo $p = 10$, $a = 4$, $b = 15$; o $p = 4$, $a = 2$, $b = 6$.' },
    { id: 'por-que', tipo: 'elegir', enunciado: 'En la prueba, ¿por qué es $(p, a) = 1$ cuando $p \\nmid a$?', opciones: ['Porque los únicos divisores positivos de $p$ son 1 y $p$, y $p$ no divide a $a$', 'Porque $a < p$', 'Porque $a$ es primo', 'Por el Teorema Fundamental'], correcta: 0, explicacion: 'El mcd es un divisor de $p$: o 1 o $p$; y no puede ser $p$.' },
    { id: 'tres', tipo: 'demostrar', enunciado: 'Demuestra que si $p$ es primo y $p \\mid abc$, entonces $p$ divide a alguno de los tres.', pistas: ['Agrupa $abc = a(bc)$.'], solucion: [
      { texto: '$p \\mid a(bc)$, así que $p \\mid a$ o $p \\mid bc$.', porque: 'Lema de Euclides con los factores $a$ y $bc$.' },
      { texto: 'Si $p \\mid bc$, otra vez: $p \\mid b$ o $p \\mid c$.', porque: 'Lema de Euclides.' },
      { texto: 'En todos los casos divide a uno de los tres.', porque: 'Es la inducción del teorema para $n$ factores.' },
    ] },
  ],
};
