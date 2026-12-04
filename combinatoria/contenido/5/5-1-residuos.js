import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, TEXTO } from '../../motor/colores.js';
import { circulo, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { hora, reloj } from '../../motor/reloj.js';
import { mcd, mod } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';

const R = String.raw;
const D = deParada('5-1-residuos');
const C = { x: 330, y: 330, r: 220 };
/** Un sistema completo «desordenado»: el representante de la hora i se aleja unas vueltas según la semilla. */
export const sistema = (n, s) => [...Array(n).keys()].map((i) => i + n * (((i * 7 + s * 3) % 5) - 2));
export const ocupacion = (lista, n) => { const k = Array(n).fill(0); lista.forEach((v) => k[mod(v, n)]++); return k; };

export default {
  id: '5-1-residuos',
  titulo: 'Sistemas residuales completos',
  origen: 'La definición de sistema residual completo de la Conferencia 5 y el teorema: si (k, n) = 1, multiplicar un SRC por k da otro SRC.',
  pregunta: '¿Qué tienen en común {0, 1, 2, 3, 4} y {10, −4, 7, 23, 1} módulo 5? Ninguno se parece al otro…',
  puente: 'Si multiplicar por $a$ baraja las horas, la ecuación $ax \\equiv b$ tiene exactamente una solución. Y si no, depende de $(a, n)$.',
  escena: {
    id: 'residuos', W: 1100, H: 620,
    entradas: [
      { id: 'n', etiqueta: '$n$', min: 3, max: 12, valor: 5 },
      { id: 's', etiqueta: 'otro sistema', min: 0, max: 9, valor: 1 },
      { id: 'k', etiqueta: 'multiplicar por $k$', min: 1, max: 11, valor: 3 },
    ],
    pasos: [
      { dur: 4200, texto: '$n$ enteros cualesquiera, uno por cada hora. Al caer en el reloj, <span class="o">cada hora recibe exactamente uno</span>: son un <b>sistema residual completo</b>, $n$ enteros incongruentes dos a dos.' },
      { dur: 4600, texto: 'Multiplicamos todos por $k$. Si $(k, n) = 1$, vuelven a llenar todas las horas, una cada uno: <span class="o">otro sistema completo</span>, barajado. Si $(k, n) > 1$, <span class="r">chocan</span> y quedan horas vacías.' },
      { dur: 3600, texto: 'Por qué: si $ka_i \\equiv ka_j$ y $(k, n) = 1$, se cancela $k$ y $a_i \\equiv a_j$, así que $i = j$. Sin choques, $n$ números llenan $n$ horas.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [], n = e.n, k = Math.min(e.k, 11), base = sistema(n, e.s), lista = paso === 0 ? base : base.map((v) => v * k), occ = ocupacion(lista, n);
      reloj(P, C.x, C.y, C.r, n, { alfa: 0.9 });
      const u = paso === 0 ? ev(q(0), 0.1, 0.7) : ev(q(1), 0.1, 0.7) + (paso > 1 ? 1 : 0), rr = Math.min(20, 110 / n + 8);
      const vistos = Array(n).fill(0);
      lista.forEach((v, i) => {
        const h = mod(v, n), capa = vistos[h]++, [xd, yd] = hora(C.x, C.y, C.r - 70 - capa * 2 * rr, n, h), [x0, y0] = [700 + (i % 3) * 120, 140 + Math.floor(i / 3) * 60];
        const t = Math.min(1, u), choca = occ[h] > 1;
        P.push(orbe(mix(x0, xd, t), mix(y0, yd, t), String(v), { r: rr + (String(v).length > 3 ? 4 : 0), color: t >= 1 ? (choca ? ROJO : ORO) : paso === 0 ? VIOLETA : CIAN, brillo: 12 }));
      });
      if (Math.min(1, u) >= 1) for (let h = 0; h < n; h++) if (!occ[h]) { const [x, y] = hora(C.x, C.y, C.r - 70, n, h); P.push(circulo(x, y, rr, { color: ROSA, ancho: 1.5, discontinua: [3, 4] })); }
      const g = mcd(k, n);
      P.push(texto(820, 80, paso === 0 ? 'el sistema' : `cada número por ${k}`, { tam: 17, color: paso === 0 ? VIOLETA : CIAN }));
      if (paso >= 1 && u >= 1) P.push(tex(820, 520, g === 1 ? R`(${k}, ${n}) = 1:\ \text{otro SRC}` : R`(${k}, ${n}) = ${g}:\ \text{ya no es SRC}`, { clave: `k${k}${n}`, tam: 22, color: g === 1 ? ORO : ROJO, brillo: 8 }));
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia «otro sistema»: los números cambian, pero siempre llenan todas las horas.</li><li>Con $n = 12$, prueba $k = 5$ (baraja) y $k = 4$ (choques).</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Un sistema residual completo es una elección de un representante por cada hora del reloj. Multiplicar todos por un $k$ primo relativo con $n$ no provoca choques, así que se obtiene otra elección de un representante por hora.' },
    { tipo: 'ejemplo', texto: 'Módulo 5:', tabla: [['{0, 1, 2, 3, 4}', 'el sistema más simple'], ['{10, −4, 7, 23, 1}', 'horas 0, 1, 2, 3, 1: no, el 1 se repite'], ['{10, −4, 7, 23, 9}', 'horas 0, 1, 2, 3, 4: sí'], ['× 3', '{30, −12, 21, 69, 27}: horas 0, 3, 1, 4, 2']], cierre: 'Multiplicar por 3 ha barajado las horas.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: [
    { id: 'falta', tipo: 'calcular', enunciado: '$\\{12, 5, 3, x\\}$ es un sistema completo módulo 4 con $0 \\le x < 4$. ¿Cuánto vale $x$?', respuesta: 2, pistas: ['Horas de 12, 5 y 3: 0, 1 y 3.'], explicacion: 'Falta la hora 2.' },
    { id: 'cuantos', tipo: 'calcular', enunciado: '¿Cuántos elementos tiene un sistema residual completo módulo 17?', respuesta: 17, pistas: ['Uno por hora.'], explicacion: '17.' },
    { id: 'choque', tipo: 'manipular', enunciado: 'En la escena, con $n = 10$, elige un $k$ que provoque choques.', cumple: (e) => e.n === 10 && mcd(e.k, 10) > 1, pendiente: (e) => (e.n !== 10 ? 'Pon $n = 10$.' : `(${e.k}, 10) = 1: es una baraja.`), pistas: ['Un $k$ par o múltiplo de 5.'], explicacion: '2, 4, 5, 6, 8.' },
    { id: 'kpar', tipo: 'elegir', enunciado: 'Si $\\{a_1, \\ldots, a_n\\}$ es un SRC módulo $n$, ¿cuándo es $\\{ka_1, \\ldots, ka_n\\}$ también un SRC?', opciones: ['Cuando $(k, n) = 1$', 'Siempre', 'Cuando $k < n$', 'Cuando $k$ es primo'], correcta: 0, explicacion: 'Teorema de la conferencia.' },
    { id: 'suma', tipo: 'demostrar', enunciado: 'Demuestra que si $\\{a_i\\}$ es un SRC módulo $n$, también lo es $\\{a_i + c\\}$ para cualquier entero $c$.', pistas: ['¿Pueden chocar dos?'], solucion: [
      { texto: 'Si $a_i + c \\equiv a_j + c$, restando $c$: $a_i \\equiv a_j$.', porque: 'Propiedad 8 de la Conferencia 4, al revés.' },
      { texto: 'Como el sistema original no tiene choques, $i = j$.', porque: 'Son incongruentes dos a dos.' },
      { texto: 'Son $n$ números incongruentes: un SRC.', porque: 'Girar el reloj no crea choques.' },
    ] },
  ],
};
