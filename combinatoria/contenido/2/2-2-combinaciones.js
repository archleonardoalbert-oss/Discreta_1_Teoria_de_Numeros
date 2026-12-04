import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { linea, luz, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { recta, salto } from '../../motor/recta.js';
import { bezout, mcd } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('2-2-combinaciones');
const Y = 340, LIM = 24;
/** Las posiciones alcanzables con saltos ±a y ±b, por rondas (BFS) dentro de [−LIM, LIM]. */
export function rondas(a, b) {
  const vistas = new Map([[0, 0]]), out = [[0]];
  for (let r = 1; r <= 12; r++) {
    const nueva = [];
    for (const v of out[r - 1]) for (const s of [a, -a, b, -b]) { const w = v + s; if (Math.abs(w) <= LIM && !vistas.has(w)) { vistas.set(w, r); nueva.push(w); } }
    if (!nueva.length) break;
    out.push(nueva);
  }
  return out;
}

export default {
  id: '2-2-combinaciones',
  titulo: 'Fabricar el mcd',
  origen: 'Combinaciones lineales y el teorema de la Conferencia 2: el mcd es el menor entero positivo que se puede escribir como combinación lineal.',
  pregunta: 'Una rana solo sabe dar saltos de 6 y de 10, hacia delante o hacia atrás. ¿A qué casillas puede llegar? ¿Puede llegar a la casilla 1? ¿Y a la 2?',
  puente: 'Si todo lo que se fabrica con $a$ y $b$ es múltiplo de $(a, b)$, entonces los divisores comunes y los divisores del mcd son lo mismo. La próxima parada.',
  escena: {
    id: 'combinaciones', W: 1100, H: 620,
    entradas: [{ id: 'a', etiqueta: 'salto $a$', min: 2, max: 12, valor: 6 }, { id: 'b', etiqueta: 'salto $b$', min: 2, max: 12, valor: 10 }],
    pasos: [
      { dur: 3200, texto: 'La rana está en el 0 y puede saltar $\\pm a$ o $\\pm b$. Llegar a la casilla $c$ es escribir $c = a x + b y$: una <b>combinación lineal</b> de $a$ y $b$ ($x$ saltos de $a$, $y$ de $b$, con signo).' },
      { dur: 6000, texto: 'Ronda a ronda, las casillas a las que llega se encienden. Mira el dibujo que aparece: <span class="o">quedan equiespaciadas</span>, y huecos que nunca se encienden.' },
      { dur: 3800, texto: 'El espacio entre casillas encendidas es exactamente $(a, b)$. La casilla positiva más cercana al 0, el <span class="o">menor positivo que se puede fabricar</span>, es el mcd.' },
      { dur: 4400, texto: '¿Por qué? Los dos saltos son múltiplos de $d = (a, b)$, así que la rana solo pisa múltiplos de $d$. Y el propio $d$ se alcanza (los coeficientes de Bézout lo dicen), así que todos los múltiplos de $d$ también.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], a = e.a, b = e.b, d = mcd(a, b), rs = rondas(a, b), { x, y } = bezout(a, b);
      const X = recta(P, { desde: -LIM, hasta: LIM, y: Y, cada: 2, alfa: ev(q(0), 0, 0.3), resaltar: paso >= 2 ? { [d]: ORO } : {} });
      if (paso === 0) {
        P.push(orbe(X(0), Y - 60, '', { r: 16, color: VIOLETA, brillo: 16 })); // la rana
        salto(P, X, 0, a, Y, { t: ev(q(0), 0.2, 0.45), color: CIAN });
        salto(P, X, 0, -b, Y, { t: ev(q(0), 0.5, 0.75), color: VIOLETA });
        P.push(texto(X(a), Y - 90, `+${a}`, { tam: 16, color: CIAN, alfa: ev(q(0), 0.4, 0.5) }));
        P.push(texto(X(-b), Y - 90, `−${b}`, { tam: 16, color: VIOLETA, alfa: ev(q(0), 0.7, 0.8) }));
        return P;
      }
      const llega = new Set(rs.flat());
      for (let v = -LIM; v <= LIM; v++) if (!llega.has(v)) P.push(luz(X(v), Y - 26, { r: 3, color: GRIS, alfa: 0.35, brillo: 0 }));
      const hasta = paso === 1 ? ev(q(1), 0.05, 0.95) * rs.length : rs.length;
      rs.forEach((ronda, r) => ronda.forEach((v) => {
        const a2 = ev(hasta - r, 0, 0.6);
        if (a2 > 0) P.push(luz(X(v), Y - 26, { r: 7, color: v === d && paso >= 2 ? ORO : mezcla(VIOLETA, ORO, 0.3), alfa: a2, brillo: v === d && paso >= 2 ? 22 : 8 }));
      }));
      P.push(orbe(X(0), Y - 70, '', { r: 14, color: VIOLETA, brillo: 14 }));
      if (paso >= 2) {
        for (let k = 0; k < 4; k++) salto(P, X, k * d, (k + 1) * d, Y + 14, { color: ORO, abajo: true, t: ev(q(2), 0.2 + k * 0.15, 0.4 + k * 0.15) });
        P.push(texto(550, 470, `espacio entre casillas encendidas: ${d} = (${a}, ${b})`, { tam: 19, color: ORO, alfa: ev(q(2), 0.3, 0.6), brillo: 6 }));
      }
      if (paso === 3) P.push(tex(550, 540, R`${d} = ${a}\cdot(${x}) + ${b}\cdot(${y}) \qquad \text{y todo } ${a}x + ${b}y \text{ es múltiplo de } ${d}`, { clave: `bz${a}-${b}`, tam: 22, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(3), 0.2, 0.6)) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Pon saltos primos entre sí, como 4 y 7: la rana llega a todas las casillas, porque $(4, 7) = 1$.</li><li>Pon 6 y 9: solo pisa múltiplos de 3.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Todo lo que se fabrica sumando y restando copias de $a$ y $b$ es múltiplo de cualquier divisor común, en particular del mcd. Y el mcd se puede fabricar. Así que el mcd es lo más pequeño (positivo) que se puede fabricar, y todo lo demás son múltiplos suyos.' },
    { tipo: 'ejemplo', texto: 'Con saltos de 6 y 10:', tabla: [['6 · 2 − 10 · 1', '2'], ['6 · (−3) + 10 · 2', '2'], ['¿1?', 'imposible: 6x + 10y es siempre par'], ['(6, 10)', '2']], cierre: 'La rana pisa todos los pares y ningún impar.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'menor', tipo: 'calcular', enunciado: '¿Cuál es el menor entero positivo de la forma $12x + 18y$ con $x, y$ enteros?', respuesta: 6, pistas: ['Es el mcd.'], explicacion: '$(12, 18) = 6 = 12 \\cdot (-1) + 18 \\cdot 1$.' },
    { id: 'llega', tipo: 'calcular', enunciado: 'Con saltos de 9 y 15, ¿cuál es la casilla positiva más cercana al 0 a la que puede llegar la rana?', respuesta: 3, pistas: ['$(9, 15)$.'], explicacion: '$3 = 9 \\cdot 2 - 15 \\cdot 1$.' },
    { id: 'todas', tipo: 'manipular', enunciado: 'En la escena, elige dos saltos, ambos mayores que 5, con los que la rana llegue a todas las casillas.', cumple: (e) => e.a > 5 && e.b > 5 && mcd(e.a, e.b) === 1, pendiente: (e) => `Con (${e.a}, ${e.b}) = ${mcd(e.a, e.b)} solo pisa múltiplos de ${mcd(e.a, e.b)}.`, pistas: ['Necesitas que sean primos relativos.'], explicacion: 'Por ejemplo 7 y 10: $(7, 10) = 1$.' },
    { id: 'imposible', tipo: 'elegir', enunciado: '¿Se puede escribir 5 como $4x + 6y$ con enteros?', opciones: ['No: $4x + 6y$ es siempre par', 'Sí, con $x = 2$, $y = -1$', 'Sí, porque 5 < 6', 'Depende de los signos'], correcta: 0, explicacion: 'Todo $4x + 6y$ es múltiplo de $(4, 6) = 2$.' },
    { id: 'multiplos', tipo: 'demostrar', enunciado: 'Demuestra que si $d \\mid a$ y $d \\mid b$, entonces $d$ divide a toda combinación $ax + by$.', pistas: ['Escribe $a$ y $b$ como múltiplos de $d$.'], solucion: [
      { texto: '$a = d a\'$ y $b = d b\'$.', porque: 'Definición de divide.' },
      { texto: '$ax + by = d(a\'x + b\'y)$.', porque: 'Factor común.' },
      { texto: 'Por tanto $d \\mid ax + by$.', porque: 'La rana solo pisa múltiplos de $d$.' },
    ] },
  ],
};
