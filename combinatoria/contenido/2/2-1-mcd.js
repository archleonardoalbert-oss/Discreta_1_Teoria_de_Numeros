import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { mcd } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('2-1-mcd');
const X0 = 120, ANCHO = 860;

/** Una varilla de longitud n, con marcas cada d si se da d (oro si caben justo). */
function varilla(P, n, y, escala, { color = CIAN, d = null, alfa = 1, nombre = '' } = {}) {
  const w = n * escala;
  P.push(caja(X0, y - 16, w, 32, { color, radio: 6, alfa, alfaRelleno: 0.12, brillo: 8 }));
  P.push(texto(X0 - 16, y, nombre, { tam: 17, color, alfa, ancla: 'r' }));
  if (d) {
    const exacto = n % d === 0, col = exacto ? ORO : ROSA;
    for (let k = 1; k * d <= n; k++) P.push(linea([X0 + k * d * escala, y - 22], [X0 + k * d * escala, y + 22], { color: col, ancho: 1.6, alfa }));
    if (!exacto) P.push(caja(X0 + Math.floor(n / d) * d * escala, y - 16, (n % d) * escala, 32, { color: ROSA, radio: 3, alfa, alfaRelleno: 0.35 }));
  }
}
export const comunes = (a, b) => [...Array(Math.min(a, b)).keys()].map((i) => i + 1).filter((d) => a % d === 0 && b % d === 0);

export default {
  id: '2-1-mcd',
  titulo: 'Máximo común divisor',
  origen: 'La definición de máximo común divisor de la Conferencia 2, el signo, el caso a | b y los primos relativos.',
  pregunta: 'Tienes dos varillas, de 12 y de 18. Quieres partir las dos en trozos iguales, todos del mismo tamaño y sin que sobre nada. ¿De qué tamaño pueden ser los trozos? ¿Cuál es el más grande?',
  puente: 'El mcd es el mayor divisor común. Pero tiene otra cara sorprendente: es también el número más pequeño que se puede «fabricar» sumando y restando $a$ y $b$.',
  escena: {
    id: 'mcd', W: 1100, H: 620,
    entradas: [{ id: 'a', etiqueta: '$a$', min: 1, max: 36, valor: 12 }, { id: 'b', etiqueta: '$b$', min: 1, max: 36, valor: 18 }],
    pasos: [
      { dur: 2400, texto: 'Dos varillas de longitudes $a$ y $b$.' },
      { dur: (e) => 900 + 520 * Math.min(e.a, e.b), texto: 'Probamos trozos de tamaño $d = 1, 2, 3, \\ldots$ Si las marcas caen justo en el final de <em>las dos</em> varillas, $d$ es un <b>divisor común</b>. Si sobra algo en alguna (rosa), no lo es.' },
      { dur: 3200, texto: 'De todos los divisores comunes, el mayor es el <span class="o">máximo común divisor</span>, $\\text{mcd}(a, b)$ o $(a, b)$: el trozo más grande que mide las dos sin que sobre.' },
      { dur: 3400, texto: 'El signo no importa: una varilla de $-a$ es la misma varilla puesta al revés, y se parte igual. Y si $a \\mid b$, la varilla de $a$ entera ya mide la de $b$: $(a, b) = |a|$.' },
      { dur: 3400, texto: 'Si el único trozo que sirve para las dos es el de tamaño 1, son <b>primos relativos</b>: $(a, b) = 1$. Como 8 y 15, aunque ninguno de los dos sea primo.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      const [a, b] = paso === 4 ? [8, 15] : [e.a, e.b], esc = ANCHO / Math.max(a, b, 1), cs = comunes(a, b), g = mcd(a, b);
      const ap = ev(q(0), 0, 0.4);
      if (paso <= 2 || paso === 4) {
        let d = null;
        if (paso === 1) d = Math.max(1, Math.min(Math.min(a, b), 1 + Math.floor(ev(q(1), 0.02, 0.95) * Math.min(a, b))));
        if (paso === 2 || paso === 4) d = g;
        varilla(P, a, 200, esc, { color: CIAN, d, alfa: ap, nombre: `a = ${a}` });
        varilla(P, b, 300, esc, { color: VIOLETA, d, alfa: ap, nombre: `b = ${b}` });
        if (paso >= 1) {
          if (paso === 1) P.push(texto(550, 120, `d = ${d}: ${a % d === 0 && b % d === 0 ? 'divisor común' : 'no sirve'}`, { tam: 20, color: a % d === 0 && b % d === 0 ? ORO : ROSA, brillo: 6 }));
          const vistos = paso === 1 ? cs.filter((x) => x <= d) : cs;
          vistos.forEach((x, i) => P.push(texto(550 + (i - (vistos.length - 1) / 2) * 60, 420, String(x), { tam: x === g && paso >= 2 ? 30 : 22, color: x === g && paso >= 2 ? ORO : TEXTO, brillo: x === g && paso >= 2 ? 12 : 0 })));
          P.push(texto(550, 380, 'divisores comunes', { tam: 14, color: GRIS }));
        }
        if (paso === 2) P.push(tex(550, 520, R`(${a}, ${b}) = ${g}`, { clave: `g${a}-${b}`, tam: 34, color: ORO, brillo: 12, alfa: Math.max(0.001, ev(q(2), 0.3, 0.7)) }));
        if (paso === 4) P.push(tex(550, 520, R`(8, 15) = 1:\ \text{primos relativos}`, { clave: 'pr', tam: 28, color: ORO, alfa: Math.max(0.001, ev(q(4), 0.4, 0.8)) }));
        return P;
      }
      // signo y a | b
      const u = ev(q(3), 0, 0.5);
      P.push(caja(550 - 12 * 22, 150, 12 * 22, 30, { color: CIAN, radio: 6, alfaRelleno: 0.12, alfa: 1 - u * 0.4 }));
      P.push(caja(550, 150, 12 * 22, 30, { color: CIAN, radio: 6, alfaRelleno: 0.12, alfa: u }));
      P.push(texto(550, 125, '−12 y 12: la misma varilla, al revés', { tam: 16, color: CIAN }));
      const v = ev(q(3), 0.5, 1);
      P.push(caja(X0, 320, 6 * 22, 30, { color: ORO, radio: 6, alfaRelleno: 0.2, alfa: v }));
      for (let k = 0; k < 4; k++) P.push(caja(X0 + k * 6 * 22, 380, 6 * 22, 30, { color: VIOLETA, radio: 6, alfaRelleno: 0.1, alfa: v * ev(v, k * 0.2, k * 0.2 + 0.3) }));
      P.push(texto(X0 + 330, 460, '6 | 24: la varilla de 6 entera mide la de 24, así que (6, 24) = 6', { tam: 16, color: ORO, alfa: v }));
      return P;
    },
  },
  manipulacion: '<ul><li>Mueve $a$ y $b$: las marcas de oro caen justo en los dos finales solo con los divisores comunes.</li><li>Prueba con dos números consecutivos, como 14 y 15: el único divisor común es el 1.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Un divisor común de $a$ y $b$ es un tamaño de trozo que mide las dos varillas sin que sobre nada. El mcd es el más grande de esos tamaños.' },
    { tipo: 'ejemplo', texto: 'Con 12 y 18:', tabla: [['Divisores de 12', '1, 2, 3, 4, 6, 12'], ['Divisores de 18', '1, 2, 3, 6, 9, 18'], ['Comunes', '1, 2, 3, 6'], ['mcd', '6']], cierre: 'Trozos de 6: dos para la varilla de 12 y tres para la de 18.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'g-48-36', tipo: 'calcular', enunciado: '¿Cuánto vale $(48, 36)$?', respuesta: 12, pistas: ['Divisores comunes: 1, 2, 3, 4, 6, 12.'], explicacion: '12.' },
    { id: 'g-neg', tipo: 'calcular', enunciado: '¿Cuánto vale $(-35, 21)$?', respuesta: 7, pistas: ['El signo no cambia el mcd.'], explicacion: '$(35, 21) = 7$.' },
    { id: 'coprimos', tipo: 'manipular', enunciado: 'En la escena, elige dos números compuestos, los dos mayores que 10, que sean primos relativos.', cumple: (e) => e.a > 10 && e.b > 10 && mcd(e.a, e.b) === 1 && comunes(e.a, e.a).length > 2 && comunes(e.b, e.b).length > 2, pendiente: (e) => `(${e.a}, ${e.b}) = ${mcd(e.a, e.b)}.`, pistas: ['Por ejemplo 14 y 15, o 25 y 27.'], explicacion: 'Ningún trozo mayor que 1 mide las dos.' },
    { id: 'a-divide', tipo: 'elegir', enunciado: 'Si $7 \\mid 91$, ¿cuánto vale $(7, 91)$?', opciones: ['7', '91', '1', '13'], correcta: 0, explicacion: 'Si $a \\mid b$, $(a, b) = |a|$.' },
    { id: 'consecutivos', tipo: 'demostrar', enunciado: 'Demuestra que dos enteros consecutivos $n$ y $n + 1$ son primos relativos.', pistas: ['Un divisor común divide a la diferencia.'], solucion: [
      { texto: 'Si $d \\mid n$ y $d \\mid n + 1$, entonces $d \\mid (n + 1) - n = 1$.', porque: 'Un divisor común divide a la diferencia.' },
      { texto: 'Los únicos divisores de 1 son $\\pm 1$.', porque: 'Un divisor no supera al número.' },
      { texto: 'Así que $(n, n + 1) = 1$.', porque: 'Definición de primos relativos.' },
    ] },
  ],
};
