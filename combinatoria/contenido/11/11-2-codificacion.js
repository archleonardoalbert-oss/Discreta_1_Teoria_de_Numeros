import { CIAN, GRIS, ORO, VIOLETA, ROSA, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { grafo } from '../../motor/cinta.js';
import { cadenas, codificar, codigoTransicion, filas } from '../../nucleo/turing.js';
import { ALGUN_UNO as M } from '../10/maquinas.js';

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
  escena: {
    id: 'codificacion', W: 1100, H: 620,
    pasos: [
      { dur: 3200, texto: 'La máquina del Ejemplo 1 acepta las cadenas binarias con algún 1. Tiene dos reglas: en $q_1$ salta los 0 hacia la derecha; al ver un 1, pasa a $q_2$, que es final.' },
      { dur: 4600, texto: 'Primero se <b>numera todo</b>: estados $q_1, q_2, \\ldots$ ($q_1$ el inicial, $q_2$ el único final); símbolos $X_1 = 0$, $X_2 = 1$, $X_3 = \\$$; movimientos $D_1 = -1$, $D_2 = +1$, $D_3 = 0$.' },
      { dur: 6000, texto: 'Cada regla $\\delta(q_i, X_j) = (q_k, X_l, D_m)$ se escribe como cinco bloques de ceros separados por unos: $0^i\\,1\\,0^j\\,1\\,0^k\\,1\\,0^l\\,1\\,0^m$. La primera regla es <span class="o">0101010100</span>.' },
      { dur: 5400, texto: 'La segunda, $\\delta(q_1, 1) = (q_2, 1, 0)$, es <span class="o">01001001001000</span>. Dentro de un código nunca hay dos unos seguidos, porque cada bloque tiene al menos un 0.' },
      { dur: 5000, texto: 'Las reglas se pegan con <span class="r">11</span>, y la entrada se añade tras <span class="r">111</span>: $\\langle M \\rangle = C_1\\,11\\,C_2$ y $\\langle M, w \\rangle = \\langle M \\rangle\\,111\\,w$. Toda la máquina, y su entrada, en una sola cadena.' },
      { dur: 5600, texto: 'Consecuencia: las máquinas se pueden <b>poner en fila</b>. Las cadenas binarias se ordenan (por longitud y luego alfabéticamente) y la $i$-ésima es el código de la máquina $M_i$ (si no es un código válido, es la máquina sin reglas). Hay tantas máquinas como naturales.' },
    ],
    primitivas({ q, paso }) {
      const P = [], fs = filas(M);
      const verGrafo = paso <= 1 ? 1 : 0.35;
      if (paso <= 3) grafo(P, { ...M, pos: paso <= 1 ? { q1: [420, 220], q2: [690, 220] } : { q1: [420, 200], q2: [690, 200] } }, { alfa: ev(q(0), 0, 0.4) * verGrafo, tam: 15 });
      if (paso === 1) {
        const a = ev(q(1), 0.1, 0.5), filasN = [['estados', 'q1 → 1 (inicial)', 'q2 → 2 (final)', '', CIAN], ['símbolos', 'X1 = 0', 'X2 = 1', 'X3 = $', VIOLETA], ['movimientos', 'D1 = −1', 'D2 = +1', 'D3 = 0', ORO]];
        filasN.forEach((f, i) => { const ai = ev(q(1), 0.15 + i * 0.22, 0.4 + i * 0.22); P.push(texto(180, 400 + i * 50, f[0], { tam: 15, color: f[4], alfa: ai, ancla: 'l' })); [1, 2, 3].forEach((c) => P.push(texto(360 + (c - 1) * 200, 400 + i * 50, f[c], { tam: 17, mono: true, color: TEXTO, alfa: ai, ancla: 'l' }))); });
        P.push(texto(550, 330, 'numeración de la Definición 1', { tam: 14, color: GRIS, alfa: a }));
      }
      if (paso === 2 || paso === 3) {
        const f = fs[paso - 2], t = ev(q(paso), 0.15, 0.85);
        P.push(tex(550, 380, R`\delta(q_{${M.estados.indexOf(f.q) + 1}}, X_{${M.simbolos.indexOf(f.lee[0]) + 1}}) = (q_{${M.estados.indexOf(f.a) + 1}}, X_{${M.simbolos.indexOf(f.escribe[0]) + 1}}, D_{${MOV[f.mueve[0]]}})`, { clave: `d${paso}`, tam: 26, color: TEXTO, alfa: Math.max(0.001, ev(q(paso), 0, 0.15)) }));
        bits(P, f, 550, 470, t, { tam: 30 });
        CAMPOS.forEach(([n, d, c], i) => P.push(texto(170 + i * 190, 560, `0^${n}: ${d}`, { tam: 13, color: c, alfa: ev(q(paso), 0.8, 1) })));
      }
      if (paso === 4) {
        const c1 = codigoTransicion(M, 'q1', '0', 'q1', '0', 1), c2 = codigoTransicion(M, 'q1', '1', 'q2', '1', 0), w = '001';
        const trozos = [[c1, ORO, 'C₁'], ['11', ROSA, ''], [c2, ORO, 'C₂'], ['111', ROSA, ''], [w, VIOLETA, 'w']];
        const tam = 22, total = trozos.reduce((s, t) => s + t[0].length, 0) * tam * 0.64;
        let px = 550 - total / 2;
        trozos.forEach(([s, c, et], i) => {
          const a = ev(q(4), i * 0.15, i * 0.15 + 0.25), wpx = s.length * tam * 0.64;
          P.push(texto(px + wpx / 2, 250, s, { tam, mono: true, color: c, alfa: a, brillo: 6 }));
          if (et) { P.push(linea([px + 2, 274], [px + wpx - 2, 274], { color: c, ancho: 1.5, alfa: a })); P.push(texto(px + wpx / 2, 296, et, { tam: 15, color: c, alfa: a })); }
          px += wpx;
        });
        P.push(tex(550, 380, R`\langle M \rangle = C_1\,11\,C_2 \qquad \langle M, w \rangle = \langle M \rangle\,111\,w`, { clave: 'mw', tam: 26, color: ORO, alfa: Math.max(0.001, ev(q(4), 0.6, 0.9)) }));
        P.push(texto(550, 460, 'Leyendo de izquierda a derecha: «11» separa reglas, «111» separa la máquina de su entrada.', { tam: 15, color: TEXTO, alfa: ev(q(4), 0.8, 1) }));
        P.push(texto(550, 490, 'Una máquina con varios estados finales se arregla añadiendo un q₂ nuevo al que van todos.', { tam: 14, color: GRIS, alfa: ev(q(4), 0.85, 1) }));
      }
      if (paso === 5) {
        const cs = cadenas('01', 4), cod = codificar(M);
        cs.slice(0, 24).forEach((s, i) => {
          const a = ev(q(5), (i / 24) * 0.6, (i / 24) * 0.6 + 0.2), x = 120 + (i % 8) * 122, y = 150 + Math.floor(i / 8) * 80;
          P.push(caja(x - 52, y - 24, 104, 48, { color: CIAN, radio: 10, alfa: a * 0.6, alfaRelleno: 0.03, brillo: 0 }));
          P.push(texto(x, y - 6, s || 'ε', { tam: 15, mono: true, color: VIOLETA, alfa: a }));
          P.push(texto(x, y + 13, `M${i + 1}`, { tam: 12, color: GRIS, alfa: a }));
        });
        P.push(texto(550, 420, `…  y mucho más adelante, la cadena ${cod}`, { tam: 15, mono: true, color: ORO, alfa: ev(q(5), 0.7, 0.9) }));
        P.push(texto(550, 448, 'es la máquina del Ejemplo 1.', { tam: 15, color: ORO, alfa: ev(q(5), 0.7, 0.9) }));
        P.push(texto(550, 510, 'Y dos consecuencias más: una máquina puede recibir otra máquina (incluso su propio código) como entrada,', { tam: 15, color: TEXTO, alfa: ev(q(5), 0.85, 1) }));
        P.push(texto(550, 535, 'y los problemas sobre máquinas son lenguajes: {⟨M, w⟩ | M acepta w}.', { tam: 15, color: TEXTO, alfa: ev(q(5), 0.85, 1) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>En los pasos 3 y 4, cada bloque de ceros tiene el color de lo que codifica: cian los estados, violeta los símbolos, oro el movimiento.</li><li>Fíjate en que los unos separadores nunca van juntos dentro de una regla: por eso «11» puede separar reglas sin ambigüedad.</li><li>En el paso 6, casi todas las cadenas cortas no son códigos válidos: representan a la máquina sin reglas.</li></ul>',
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
  retos: [
    { id: 'largo-c1', tipo: 'calcular', enunciado: '¿Cuántos símbolos tiene el código de la regla $\\delta(q_1, 1) = (q_2, 1, 0)$?', respuesta: 14, pistas: ['$1 + 2 + 2 + 2 + 3$ ceros y 4 unos.'], explicacion: '10 ceros y 4 unos: 14, la longitud de 01001001001000.' },
    { id: 'largo-m', tipo: 'calcular', enunciado: '¿Cuántos símbolos tiene $\\langle M, 001 \\rangle$ para la máquina del Ejemplo 1?', respuesta: 32, pistas: ['$C_1$, el separador 11, $C_2$, el separador 111 y $w$.'], explicacion: '$10 + 2 + 14 + 3 + 3 = 32$.' },
    { id: 'decodifica', tipo: 'calcular', enunciado: 'La regla 00101000100100 es $\\delta(q_i, X_j) = (q_k, X_l, D_m)$. ¿Cuánto vale $k$?', respuesta: 3, pistas: ['Separa por los unos: 00 | 0 | 000 | 00 | 00.'], explicacion: 'Los bloques son 00, 0, 000, 00, 00: $i = 2$, $j = 1$, $k = 3$, $l = 2$, $m = 2$.' },
    { id: 'once', tipo: 'elegir', enunciado: '¿Por qué «11» no puede aparecer dentro del código de una regla?', opciones: ['Porque los cinco bloques tienen al menos un 0, y entre bloques hay un solo 1', 'Porque está prohibido por convenio', 'Porque el 1 es el blanco', 'Sí puede aparecer'], correcta: 0, explicacion: '$i, j, k, l, m \\ge 1$.' },
    { id: 'numerable', tipo: 'demostrar', enunciado: 'Demuestra que hay tantas máquinas de Turing (con alfabeto de entrada {0, 1}) como números naturales.', pistas: ['Usa la fila de cadenas binarias.'], solucion: [
      { texto: 'Ordena las cadenas binarias por longitud y luego alfabéticamente: $w_1, w_2, w_3, \\ldots$ Cada cadena tiene un lugar finito en la lista.', porque: 'Hay $2^\\ell$ cadenas de longitud $\\ell$, un número finito.' },
      { texto: 'A $w_i$ le corresponde la máquina $M_i$ que codifica, o la máquina sin reglas si $w_i$ no es un código.', porque: 'Convenio de la conferencia.' },
      { texto: 'Toda máquina tiene un código, que aparece en algún lugar $i$ de la lista: la lista $M_1, M_2, \\ldots$ contiene todas las máquinas.', porque: 'Son numerables: se pueden poner en correspondencia con los naturales.' },
    ] },
  ],
};
