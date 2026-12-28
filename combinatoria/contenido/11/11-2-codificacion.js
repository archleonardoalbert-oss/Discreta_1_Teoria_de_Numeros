import { CIAN, GRIS, ORO, VIOLETA, ROSA, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { grafo } from '../../motor/cinta.js';
import { cadenas, codificar, codigoTransicion, filas } from '../../nucleo/turing.js';
import { ALGUN_UNO as M } from '../10/maquinas.js';
import RETOS from './retos.js';
import pelicula from './11-2-codificacion.pelicula.js';

const R = String.raw;
const CAMPOS = [['i', 'estado', CIAN], ['j', 'lee', VIOLETA], ['k', 'nuevo estado', CIAN], ['l', 'escribe', VIOLETA], ['m', 'movimiento', ORO]];
const MOV = { [-1]: 1, 1: 2, 0: 3 };

/** Una transición codificada, campo a campo, con cada bloque de ceros de su color y los 1 separadores en gris. */
function bits(P, f, x, y, t, { tam = 26, alfa = 1 } = {}) {
  const nums = [M.estados.indexOf(f.q) + 1, M.simbolos.indexOf(f.lee[0]) + 1, M.estados.indexOf(f.a) + 1, M.simbolos.indexOf(f.escribe[0]) + 1, MOV[f.mueve[0]]];
  const piezas = []; nums.forEach((n, c) => { piezas.push({ s: '0'.repeat(n), c: CAMPOS[c][2], campo: c }); if (c < 4) piezas.push({ s: '1', c: GRIS, campo: -1 }); });
  const ancho = piezas.reduce((s, p) => s + p.s.length, 0) * tam * 0.64;
  let px = x - ancho / 2;
  piezas.forEach((p, i) => {
    const a = alfa * ev(t, (i / piezas.length) * 0.8, (i / piezas.length) * 0.8 + 0.15), w = p.s.length * tam * 0.64;
    P.push(texto(px + w / 2, y, p.s, { tam, mono: true, color: p.c, alfa: a, brillo: p.campo >= 0 ? 8 : 0 }));
    if (p.campo >= 0) P.push(texto(px + w / 2, y + 30, `${CAMPOS[p.campo][0]} = ${nums[p.campo]}`, { tam: 12, color: p.c, alfa: a * 0.9 }));
    px += w;
  });
  return nums;
}

export default {
  id: '11-2-codificacion',
  titulo: 'Las máquinas son cadenas',
  origen: 'La sección 2.1 de la Conferencia 10: la codificación de una máquina de Turing como cadena binaria (Definición 1), su Ejemplo 1 y las tres consecuencias.',
  pregunta: 'Una máquina es un puñado finito de estados, símbolos y reglas. ¿Se puede escribir entera como una cadena de ceros y unos, para dársela como entrada a otra máquina?',
  puente: 'Si una máquina es una cadena, otra máquina puede leerla… y ejecutarla. La próxima parada construye esa máquina capaz de ejecutar a cualquier otra.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Una máquina es un objeto finito, así que se puede escribir como una cadena. Con una codificación fija, cada máquina es una cadena binaria y cada cadena binaria es una máquina. Eso permite tres cosas: ponerlas en fila, dárselas como entrada a otras máquinas y hablar de problemas sobre máquinas como lenguajes.' },
    { tipo: 'ejemplo', texto: 'La regla $\\delta(q_1, 0) = (q_1, 0, +1)$:', tabla: [['i = 1 (q1)', '0'], ['j = 1 (X1 = 0)', '0'], ['k = 1 (q1)', '0'], ['l = 1 (X1 = 0)', '0'], ['m = 2 (D2 = +1)', '00'], ['Con los separadores', '0 1 0 1 0 1 0 1 00 = 0101010100']], cierre: 'Y $\\delta(q_1, 1) = (q_2, 1, 0)$ da $0\\,1\\,00\\,1\\,00\\,1\\,00\\,1\\,000 = 01001001001000$.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Definición 1 (codificación de una MT)', tex: 'Sea $M$ una MT con alfabeto de entrada $\\{0, 1\\}$. Numeramos: los estados $q_1, q_2, \\ldots, q_r$, donde $q_1$ es el estado inicial y $q_2$ es el único estado final, del que no salen transiciones; los símbolos de cinta $X_1 = 0$, $X_2 = 1$, $X_3 = \\$$ (el blanco) y $X_4, X_5, \\ldots$ los demás; los movimientos $D_1 = -1$ (izquierda), $D_2 = +1$ (derecha) y $D_3 = 0$ (quedarse). Cada transición $\\delta(q_i, X_j) = (q_k, X_l, D_m)$ se codifica como la cadena $0^i\\,1\\,0^j\\,1\\,0^k\\,1\\,0^l\\,1\\,0^m$. Si $C_1, C_2, \\ldots, C_n$ son los códigos de todas las transiciones de $M$, entonces $\\langle M \\rangle = C_1\\,11\\,C_2\\,11 \\cdots 11\\,C_n$ y $\\langle M, w \\rangle = \\langle M \\rangle\\,111\\,w$.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Sin pérdida de generalidad, y sin ambigüedad', tex: 'No se pierde generalidad al pedir un único estado final sin transiciones de salida: si $M$ tiene varios estados finales, se añade un estado nuevo $q_2$ y, por cada estado final $q$ y cada símbolo $X$ con los que $M$ se traba, la transición $\\delta(q, X) = (q_2, X, 0)$. Tampoco hay ambigüedad al decodificar: como $i, j, k, l, m \\ge 1$, dentro del código de una transición nunca aparece 11.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Tres consecuencias', tex: '(1) <b>Las MT se pueden poner en fila.</b> Cada MT es una cadena binaria, y las cadenas binarias se pueden ordenar (por longitud y, a igual longitud, alfabéticamente): $\\varepsilon, 0, 1, 00, 01, 10, 11, 000, \\ldots$ Si convenimos que una cadena que no es un código válido representa a la máquina sin transiciones, podemos hablar de la $i$-ésima máquina de Turing, $M_i$. Hay, por tanto, tantas MT como números naturales. (2) <b>Una máquina puede recibir a otra máquina como entrada, e incluso su propio código.</b> Un compilador es un programa que recibe programas, y un compilador de C escrito en C puede compilarse a sí mismo. (3) <b>Podemos plantear problemas sobre máquinas como lenguajes</b>: por ejemplo, $\\{\\langle M \\rangle \\mid M \\text{ tiene 5 estados}\\}$ o $\\{\\langle M, w \\rangle \\mid M \\text{ acepta } w\\}$.' },
    { tipo: 'nota', titulo: 'Contar máquinas', texto: 'Que haya «tantas máquinas como naturales» parece un detalle, pero es la mitad de un argumento enorme: hay más lenguajes que máquinas, así que casi ningún lenguaje lo reconoce una máquina. La parada 7 vuelve sobre esto.' },
  ],
  tecnicas: [
    { titulo: 'Codificar con separadores imposibles', texto: 'Para pegar piezas sin ambigüedad, elige un separador que no pueda aparecer dentro de ninguna pieza. Aquí, como cada pieza tiene bloques no vacíos de ceros, «11» y «111» sirven de separadores.' },
    { titulo: 'Programas como datos', texto: 'En cuanto los programas son cadenas, pueden ser entradas de otros programas. Es la idea que hace posibles los compiladores, los intérpretes… y las demostraciones de imposibilidad.' },
  ],
  retos: RETOS['11-2-codificacion'],
};
