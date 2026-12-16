import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import RETOS from './retos.js';

const R = String.raw;
const L = 'ABCDEFGH';
const CX = 550, CY = 195, RAD = 130;
const persona = (n, i) => [CX + RAD * Math.sin((2 * Math.PI * i) / n), CY - RAD * Math.cos((2 * Math.PI * i) / n)];

/** Un grupo de ejemplo: cada uno conoce a sus vecinos y algunos más. */
export function grupoInicial(n) {
  const out = [];
  for (let i = 0; i < n; i++) { out.push([i, (i + 1) % n]); if (i % 3 === 0 && i + 2 < n) out.push([i, i + 2]); }
  return out.map(([a, b]) => [Math.min(a, b), Math.max(a, b)]).filter(([a, b], k, arr) => a !== b && arr.findIndex(([c, d]) => c === a && d === b) === k);
}
export const aristasDe = (e, n) => (e.estado?.aristas ?? grupoInicial(n)).filter(([a, b]) => a < n && b < n);
export const grados = (n, A) => Array.from({ length: n }, (_, i) => A.filter(([a, b]) => a === i || b === i).length);

export default {
  id: '9-7-conocidos',
  titulo: 'El mismo número de conocidos',
  origen: 'Ejemplo 2 del principio del palomar en la Conferencia 9: en todo grupo de n personas hay dos con el mismo número de conocidos dentro del grupo.',
  pregunta: 'En una fiesta de 6 personas, cada uno cuenta a cuántos de los otros conoce. ¿Seguro que dos dan el mismo número? Parece que podrían ser 0, 1, 2, 3, 4 y 5, todos distintos…',
  puente: 'Último ejemplo: con 6 personas, siempre hay 3 que se conocen todas entre sí, o 3 que no se conocen entre sí. Se demuestra usando el palomar dos veces.',
  escena: {
    id: 'conocidos', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: 'personas $n$', min: 3, max: 8, valor: 6 }],
    estadoInicial: () => ({ aristas: grupoInicial(6), sel: null }),
    alCambiarEntrada(e) { e.estado.aristas = grupoInicial(e.n); e.estado.sel = null; },
    alClic(e, [x, y], { paso }) {
      if (paso !== 4) return false;
      const n = e.n;
      let i = -1, md = 32;
      for (let k = 0; k < n; k++) { const [px, py] = persona(n, k), d = Math.hypot(px - x, py - y); if (d < md) { md = d; i = k; } }
      if (i < 0) { e.estado.sel = null; return true; }
      if (e.estado.sel == null) { e.estado.sel = i; return true; }
      const j = e.estado.sel; e.estado.sel = null;
      if (j === i) return true;
      const [a, b] = [Math.min(i, j), Math.max(i, j)], A = aristasDe(e, n), k = A.findIndex(([c, d]) => c === a && d === b);
      e.estado.aristas = k >= 0 ? A.filter((_, t) => t !== k) : [...A, [a, b]];
      return true;
    },
    pasos: [
      { dur: 2800, texto: 'Las $n$ personas; una línea une a dos que se conocen (conocerse es mutuo, y nadie se conoce a sí mismo). Junto a cada uno, a cuántos conoce.' },
      { dur: 4200, texto: 'Cada persona es una <span class="v">paloma</span>, y va a la casilla de su número de conocidos. Las casillas posibles son $0, 1, \\ldots, n - 1$: <em>$n$ casillas para $n$ personas</em>. Así no basta.' },
      { dur: 4200, texto: 'Pero las casillas <span class="r">0 y $n - 1$ no pueden estar ocupadas a la vez</span>: si alguien conoce a todos los demás, nadie tiene 0 conocidos. Así que de verdad hay solo $n - 1$ casillas usables.' },
      { dur: 3200, texto: '$n$ personas en $n - 1$ casillas: <span class="o">dos comparten casilla</span>. Tienen el mismo número de conocidos.' },
      { dur: 2400, texto: 'Pruébalo tú: haz clic en dos personas para que se conozcan (o dejen de conocerse). Hagas lo que hagas, siempre hay una casilla con dos.' },
    ],
    primitivas({ q, paso, e }) {
      const n = e.n, A = aristasDe(e, n), g = grados(n, A), P = [], ap = ev(q(0), 0, 0.4);
      for (const [a, b] of A) P.push(linea(persona(n, a), persona(n, b), { color: CIAN, ancho: 1.8, alfa: ap * 0.8, brillo: 6 }));
      const w = Math.min(120, 900 / n), xC = (d) => 550 + (d - (n - 1) / 2) * (w + 8), yC = 480;
      const usadas = new Set(g), choque = g.findIndex((d, i) => g.indexOf(d) !== i), dChoque = choque >= 0 ? g[choque] : -1;
      const casillas = paso >= 1 ? ev(q(1), 0, 0.3) : 0;
      for (let d = 0; d < n; d++) {
        const extremo = d === 0 || d === n - 1, tachada = paso >= 2 && extremo && !usadas.has(d) ? ev(q(2), 0.3, 0.8) : 0, oro = paso >= 3 && d === dChoque ? ev(q(3), 0, 0.5) : 0;
        P.push(caja(xC(d) - w / 2, yC - 50, w, 100, { color: oro > 0 ? mezcla(CIAN, ORO, oro) : extremo && paso >= 2 ? mezcla(CIAN, ROSA, ev(q(2), 0, 0.4)) : CIAN, radio: 12, alfa: casillas * (1 - 0.6 * tachada), alfaRelleno: 0.04, brillo: 10 + 14 * oro }));
        P.push(texto(xC(d), yC + 68, `${d} conocido${d === 1 ? '' : 's'}`, { tam: 13, color: CIAN, alfa: casillas * (1 - 0.6 * tachada) }));
        if (tachada > 0) P.push(linea([xC(d) - w / 2 + 8, yC - 42], [xC(d) + w / 2 - 8, yC + 42], { color: ROSA, ancho: 2, alfa: tachada }));
      }
      if (paso >= 2) {
        const a = ev(q(2), 0, 0.5), y = yC - 70;
        P.push(linea([xC(0), y], [xC(n - 1), y], { color: ROSA, ancho: 1.4, alfa: a, discontinua: [5, 5] }));
        P.push(texto(550, y - 14, 'no pueden estar ocupadas a la vez', { tam: 14, color: ROSA, alfa: a }));
      }
      // las personas: del círculo a su casilla
      const dentro = Array(n).fill(0);
      for (let i = 0; i < n; i++) {
        const [px, py] = persona(n, i), k = dentro[g[i]]++, [tx, ty] = [xC(g[i]) + (k % 2 ? 20 : -20), yC - 18 + Math.floor(k / 2) * 36];
        const vuela = paso >= 1 && paso <= 3 ? ev(q(1), 0.25 + (i / n) * 0.5, 0.45 + (i / n) * 0.5) : 0;
        const sel = paso === 4 && e.estado.sel === i;
        P.push(orbe(px, py, L[i], { color: sel ? ORO : VIOLETA, alfa: ap, brillo: sel ? 26 : 14 }));
        P.push(texto(px + (px - CX) * 0.28, py + (py - CY) * 0.28, String(g[i]), { tam: 15, color: CIAN, alfa: ap }));
        if (paso >= 1) P.push(orbe(mix(px, tx, vuela), mix(py, ty, vuela), L[i], { r: 14, color: paso >= 3 && g[i] === dChoque ? ORO : VIOLETA, alfa: (paso === 4 ? 1 : vuela > 0 ? 1 : 0) * (paso === 4 ? 1 : 1), brillo: 12 }));
      }
      if (paso === 4) {
        const dentro2 = Array(n).fill(0);
        for (let i = 0; i < n; i++) { const k = dentro2[g[i]]++; P.push(orbe(xC(g[i]) + (k % 2 ? 20 : -20), yC - 18 + Math.floor(k / 2) * 36, L[i], { r: 14, color: g[i] === dChoque ? ORO : VIOLETA, brillo: 12 })); }
      }
      if (paso >= 3 && choque >= 0) P.push(texto(950, 120, `${L[choque]} y ${L[g.indexOf(g[choque])]}: ${g[choque]} cada uno`, { tam: 16, color: ORO, alfa: paso === 3 ? ev(q(3), 0.4, 0.8) : 1, brillo: 6 }));
      return P;
    },
  },
  manipulacion: '<ul><li>En el último paso, haz clic en una persona y luego en otra: se crea (o se borra) la línea entre ellas.</li><li>Intenta que todos tengan números distintos. Si alguien llega a $n - 1$, mira qué pasa con la casilla 0.</li><li>Cambia $n$: el argumento es el mismo para cualquier tamaño.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Los números de conocidos van de $0$ a $n - 1$: son $n$ valores para $n$ personas, y en principio podrían ser todos distintos. Pero el 0 y el $n - 1$ se excluyen: quien conoce a todos impide que haya alguien que no conozca a nadie. Quedan $n - 1$ valores posibles para $n$ personas.' },
    { tipo: 'ejemplo', texto: 'Con 6 personas, para que los números fueran todos distintos tendrían que ser 0, 1, 2, 3, 4 y 5.', tabla: [['El que tiene 5', 'conoce a los otros 5'], ['El que tiene 0', 'no conoce a nadie'], ['Pero', 'el de 5 lo conoce a él: contradicción']], cierre: 'Así que nunca son todos distintos.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Ejemplo 2', tex: 'Si tenemos $n$ personas en una habitación, entonces al menos dos de ellas tienen el mismo número de conocidos dentro del grupo. (Se asume que nadie se conoce a sí mismo y que si A conoce a B entonces B conoce a A).' },
    { tipo: 'demo', titulo: 'El mismo número de conocidos', plan: 'Palomas: las $n$ personas. Casillas: los números de conocidos posibles.<span class="anadido">La conferencia enuncia el ejemplo sin demostración; esta es la prueba clásica.</span>', pasos: [
      { texto: 'Cada persona conoce a entre $0$ y $n - 1$ de las demás.', porque: 'Hay $n - 1$ personas además de ella, y no se conoce a sí misma.' },
      { texto: 'No puede haber a la vez alguien con $0$ conocidos y alguien con $n - 1$.', porque: 'El de $n - 1$ conoce a todos los demás, incluido el de 0; y como conocerse es mutuo, el de 0 conocería a alguien.' },
      { texto: 'Por tanto los números de conocidos toman valores en $\\{0, \\ldots, n - 2\\}$ o en $\\{1, \\ldots, n - 1\\}$: como mucho $n - 1$ valores.', porque: 'Falta al menos uno de los dos extremos.' },
      { texto: '$n$ personas y como mucho $n - 1$ valores: dos personas tienen el mismo número de conocidos.', porque: 'Principio del palomar.' },
    ] },
    { tipo: 'nota', titulo: 'En lenguaje de grafos', texto: 'Si cada persona es un punto y cada par que se conoce una línea, el número de conocidos es el <b>grado</b> del punto. El ejemplo dice: en todo grafo simple con al menos dos vértices hay dos vértices del mismo grado.' },
  ],
  tecnicas: [
    { titulo: 'Casillas incompatibles', texto: 'Si dos casillas no pueden estar ocupadas a la vez, cuentan como una sola. Es el truco para pasar de $n$ casillas a $n - 1$.' },
    { titulo: 'Mira los extremos', texto: 'En argumentos de palomar, los valores extremos (el mínimo y el máximo posibles) suelen ser los que se excluyen mutuamente.' },
  ],
  retos: RETOS['9-7-conocidos'],
};
