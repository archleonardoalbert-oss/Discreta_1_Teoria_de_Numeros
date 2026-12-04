import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, poligono, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cinta } from '../../motor/cinta.js';
import { codificar, decodificar, ejecutar } from '../../nucleo/turing.js';
import { ALGUN_UNO as M } from '../10/maquinas.js';
import { cable, maquina } from './dibujos.js';

const R = String.raw;
const W = '001';
const COD = codificar(M), BLOQUES = decodificar(COD);
/** Dónde empieza cada regla dentro de ⟨M⟩, para resaltarla en la cinta 1. */
const INICIOS = (() => { const out = []; let p = 0; COD.split('11').forEach((c) => { out.push([p, p + c.length]); p += c.length + 2; }); return out; })();
const C1 = (COD.length + 3 + W.length - 1) / 2, xC1 = (cel) => 580 + (cel - C1) * 28;
const SIM = { 0: 1, 1: 2, $: 3 }, DESIM = { 1: '0', 2: '1', 3: '$' }, MOVD = { 1: -1, 2: 1, 3: 0 };

/** La simulación de U contada como eventos: buscar una regla en la cinta 1 (con acierto o no) y aplicarla. */
export function eventos() {
  const r = ejecutar(M, W), out = [];
  r.confs.forEach((c, k) => {
    const i = M.estados.indexOf(c.q) + 1, j = SIM[c.cintas[0][c.cab[0]] ?? '$'];
    let hallada = -1;
    for (let b = 0; b < BLOQUES.length; b++) {
      const ok = BLOQUES[b][0] === i && BLOQUES[b][1] === j;
      out.push({ tipo: 'busca', k, b, ok, motivo: BLOQUES[b][0] !== i ? 'estado' : 'símbolo' });
      if (ok) { hallada = b; break; }
    }
    out.push(hallada >= 0 ? { tipo: 'aplica', k, b: hallada } : { tipo: 'traba', k });
  });
  return { out, r };
}
const EV = eventos();

/** La cinta de M escrita como en la cinta 2 de U: cada símbolo Xj como 0^j, separados por un 1. */
function cinta2(c) {
  const pos = Object.keys(c.cintas[0]).map(Number), hasta = Math.max(c.cab[0], ...pos, W.length - 1), celdas = {}, grupos = [];
  let p = 0;
  for (let x = 0; x <= hasta; x++) {
    const j = SIM[c.cintas[0][x] ?? '$'], ini = p;
    for (let z = 0; z < j; z++) celdas[p++] = '0';
    grupos.push([ini, p - 1]);
    if (x < hasta) celdas[p++] = '1';
  }
  return { celdas, grupos };
}

export default {
  id: '11-3-universal',
  titulo: 'La máquina universal',
  origen: 'La sección 2.2 de la Conferencia 10: el Teorema 1 (máquina de Turing universal), su construcción con tres cintas y el lenguaje universal A_MT.',
  pregunta: 'Cada máquina hace una sola cosa: una reconoce palíndromos, otra suma. ¿Hace falta construir una máquina distinta para cada tarea, como se recableaban las primeras computadoras? ¿O existe una que las haga todas?',
  puente: 'U reconoce $A_{MT}$, pero si $M$ no para, U tampoco. ¿Habrá una máquina más astuta que responda siempre? Para preguntarlo bien hace falta distinguir reconocer de decidir.',
  escena: {
    id: 'universal', W: 1100, H: 620,
    pasos: [
      { dur: 4400, texto: 'U tiene tres cintas. La <span class="o">cinta 1</span> es el programa: $\\langle M \\rangle\\,111\\,w$. La <span class="c">cinta 2</span> es la cinta de $M$, codificada: cada símbolo $X_j$ como $0^j$, separados por unos. La <span class="v">cinta 3</span> guarda el estado de $M$: $0^i$.' },
      { dur: 7200, texto: 'Un paso de $M$: U busca en la cinta 1 una regla cuyo $0^i$ coincida con la cinta 3 y cuyo $0^j$ coincida con el símbolo bajo el cabezal de la cinta 2. La encuentra (en <span class="o">oro</span>), copia $0^k$ en la cinta 3, escribe $0^l$ en la cinta 2 y mueve ese cabezal según $m$.' },
      { dur: 12000, texto: 'Y así, paso a paso. Cuando una regla no coincide se marca en <span class="r">rosa</span> y se prueba la siguiente. Al final la cinta 3 dice $00$ ($q_2$) y ninguna regla empieza por $00$: $M$ se trabó en su estado final, y U <span class="o">acepta</span>. Abajo, $M$ de verdad, haciendo lo mismo.' },
      { dur: 5200, texto: 'El <b>Teorema 1</b>: U acepta $\\langle M, w \\rangle$ si y solo si $M$ acepta $w$; se detiene sin aceptar si y solo si $M$ lo hace; y <span class="r">no se detiene si y solo si $M$ no se detiene</span>. U no adivina el futuro de $M$: lo recorre.' },
      { dur: 4800, texto: 'Es el modelo de la computadora de <b>programa almacenado</b>: para U, el programa y los datos son lo mismo, cadenas en una cinta. Cada vez que escribes <span class="c">python programa.py</span>, un programa (el intérprete) ejecuta a otro.' },
    ],
    primitivas({ q, paso }) {
      const P = [], { out, r } = EV;
      // ¿hasta qué evento se ha llegado? (cada evento dura una unidad de tiempo)
      const corte1 = out.findIndex((x) => x.k === 1), tTot = paso === 0 ? 0 : paso === 1 ? q(1) * corte1 : paso === 2 ? corte1 + q(2) * (out.length - corte1) : out.length;
      const ie = Math.min(out.length - 1, Math.floor(tTot)), f = tTot >= out.length ? 1 : tTot - ie, evA = out[ie];
      // configuración de M que U tiene «en la cabeza» en este momento
      const kHecho = out.slice(0, ie).filter((x) => x.tipo === 'aplica').length + (evA.tipo === 'aplica' && f > 0.55 ? 1 : 0);
      const c = r.confs[Math.min(kHecho, r.confs.length - 1)];
      const alfaU = paso <= 2 ? 1 : paso === 3 ? 0.1 * (1 - ev(q(3), 0, 0.3)) + 0.001 : 0;
      // cinta 1: ⟨M⟩ 111 w, con la regla buscada resaltada
      const cel1 = {}; [...(COD + '111' + W)].forEach((s, i) => { cel1[i] = s; });
      const res1 = {};
      if (paso >= 1 && paso <= 2 && (evA.tipo === 'busca' || evA.tipo === 'aplica')) { const [a, b] = INICIOS[evA.b]; const col = evA.tipo === 'aplica' || evA.ok ? ORO : ROSA; for (let i = a; i < b; i++) res1[i] = col; }
      cinta(P, cel1, { y: 110, celda: 28, centro: C1, blanco: '$', alfa: alfaU, tam: 14, resaltar: res1, etiqueta: 'cinta 1', x0: 580, ancho: 920 });
      P.push(texto(xC1((INICIOS[0][0] + INICIOS[0][1] - 1) / 2), 80, 'C₁', { tam: 13, color: ORO, alfa: alfaU }));
      P.push(texto(xC1((INICIOS[1][0] + INICIOS[1][1] - 1) / 2), 80, 'C₂', { tam: 13, color: ORO, alfa: alfaU }));
      P.push(texto(xC1(COD.length + 3 + (W.length - 1) / 2), 80, 'w', { tam: 13, color: VIOLETA, alfa: alfaU }));
      // cinta 2: la cinta de M codificada, con el grupo del cabezal
      const { celdas: cel2, grupos } = cinta2(c), g = grupos[c.cab[0]] ?? [0, 0], res2 = {};
      for (let i = g[0]; i <= g[1]; i++) res2[i] = CIAN;
      cinta(P, cel2, { y: 230, celda: 34, centro: 4, blanco: '$', alfa: alfaU, tam: 17, resaltar: res2, etiqueta: 'cinta 2', x0: 580, ancho: 920 });
      // cinta 3: el estado
      const cel3 = {}; for (let z = 0; z < M.estados.indexOf(c.q) + 1; z++) cel3[z] = '0';
      cinta(P, cel3, { y: 330, celda: 34, centro: 4, blanco: '$', alfa: alfaU, tam: 17, resaltar: { 0: VIOLETA, 1: cel3[1] ? VIOLETA : undefined }, etiqueta: 'cinta 3', x0: 580, ancho: 920 });
      P.push(texto(1060, 330, `estado de M: ${c.q}`, { tam: 14, color: VIOLETA, alfa: alfaU, ancla: 'r' }));
      // qué está haciendo U ahora
      if (paso >= 1 && paso <= 2) {
        const b = BLOQUES[evA.b ?? 0], msg = evA.tipo === 'busca' ? (evA.ok ? `C${evA.b + 1} = δ(q${b[0]}, X${b[1]}) coincide con el estado y el símbolo` : `C${evA.b + 1} no sirve: no coincide el ${evA.motivo}`)
          : evA.tipo === 'aplica' ? `aplicar C${evA.b + 1}: estado ← 0^${b[2]}, símbolo ← 0^${b[3]} (${DESIM[b[3]]}), mover ${MOVD[b[4]] > 0 ? '+1' : MOVD[b[4]] < 0 ? '−1' : '0'}`
            : `ninguna regla empieza por 0^${M.estados.indexOf(c.q) + 1}: M se trabó → ${M.finales.includes(c.q) ? 'cinta 3 = 00: aceptar' : 'no final: rechazar'}`;
        P.push(texto(580, 400, msg, { tam: 16, color: evA.tipo === 'traba' ? ORO : evA.ok === false ? ROSA : ORO, brillo: 6 }));
      }
      // M de verdad, debajo
      if (paso >= 1 && paso <= 2) {
        const cM = c;
        cinta(P, cM.cintas[0], { y: 500, celda: 40, centro: 1, cab: cM.cab[0], estado: cM.q, blanco: '$', alfa: 0.9, tam: 18, x0: 580, ancho: 600, cabArriba: false, etiqueta: 'M, de verdad' });
      }
      if (paso === 3) {
        const filas = [['U acepta ⟨M, w⟩', '⟺', 'M acepta w', ORO], ['U para sin aceptar', '⟺', 'M para sin aceptar', ROJO], ['U no se detiene', '⟺', 'M no se detiene', ROSA]];
        filas.forEach(([a, m, b, col], i) => { const ai = ev(q(3), i * 0.2, i * 0.2 + 0.3); P.push(texto(500, 190 + i * 70, a, { tam: 21, color: col, alfa: ai, ancla: 'r' })); P.push(texto(550, 190 + i * 70, m, { tam: 22, color: TEXTO, alfa: ai })); P.push(texto(600, 190 + i * 70, b, { tam: 21, color: col, alfa: ai, ancla: 'l' })); });
        P.push(tex(550, 480, R`A_{MT} = \{\langle M, w\rangle \mid M \text{ acepta } w\} = L(U)`, { clave: 'atm', tam: 22, color: ORO, alfa: Math.max(0.001, ev(q(3), 0.7, 1)) }));
      }
      if (paso === 4) {
        const a = ev(q(4), 0, 0.3);
        maquina(P, 550, 330, 260, 130, 'U  (intérprete)', { color: ORO, alfa: a, detalle: 'ejecuta lo que le den' });
        cable(P, [[150, 290], [418, 290]], { alfa: a, t: ev(q(4), 0.2, 0.6), etiqueta: '⟨M⟩: el programa', colorPaquete: ORO });
        cable(P, [[150, 370], [418, 370]], { alfa: a, t: ev(q(4), 0.3, 0.7), etiqueta: 'w: los datos', colorPaquete: VIOLETA });
        cable(P, [[682, 330], [950, 330]], { alfa: a, t: ev(q(4), 0.65, 0.95), etiqueta: 'lo que haría M', colorPaquete: ORO });
        P.push(texto(550, 480, '$ python programa.py datos.txt', { tam: 20, mono: true, color: CIAN, alfa: ev(q(4), 0.6, 0.9) }));
        P.push(texto(550, 520, 'Von Neumann reconoció que esta idea de Turing inspiró la arquitectura de las computadoras actuales.', { tam: 15, color: GRIS, alfa: ev(q(4), 0.8, 1) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 3, fíjate en el tercer paso de $M$: U prueba $C_1$, ve que el símbolo no coincide (rosa) y pasa a $C_2$.</li><li>La cinta de abajo es $M$ ejecutándose directamente: cambia exactamente cuando U termina de aplicar una regla.</li><li>La cinta 2 usa varias casillas por símbolo: el blanco ($X_3$) ocupa tres ceros.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'U hace lo que haces tú al tracear una máquina a mano: mira el estado y el símbolo, busca en la tabla la regla que toca y la aplica. La tabla está escrita en la cinta 1 como cadena; el estado y la cinta de $M$ se guardan, codificados, en las otras dos.' },
    { tipo: 'ejemplo', texto: 'U simulando el Ejemplo 1 con $w = 001$:', tabla: [['M lee 0 en q1', 'U encuentra C₁, mueve el cabezal de la cinta 2'], ['M lee 0 en q1', 'U encuentra C₁ otra vez'], ['M lee 1 en q1', 'C₁ no coincide en el símbolo; C₂ sí: cinta 3 ← 00'], ['M en q2', 'ninguna regla empieza por 00: se trabó; acepta']], cierre: 'Cada paso de $M$ son muchos pasos de U, pero un número finito.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Teorema 1 (máquina de Turing universal)', tex: 'Existe una MT $U$ tal que, para toda MT $M$ y toda cadena $w$, al ejecutar $U$ con entrada $\\langle M, w \\rangle$: (1) $U$ acepta si y solo si $M$ acepta $w$; (2) $U$ se detiene sin aceptar si y solo si $M$ se detiene con $w$ sin aceptar; (3) $U$ no se detiene si y solo si $M$ no se detiene con $w$.' },
    { tipo: 'demo', fuente: 'Conferencia 10', titulo: 'Construcción de U', plan: 'U usa tres cintas (una MT multicinta equivale a una MT estándar). La cinta 1 contiene $\\langle M \\rangle\\,111\\,w$; la cinta 2, la cinta de $M$, con cada símbolo $X_j$ escrito como $0^j$ y los símbolos separados por un 1; la cinta 3, el estado actual de $M$, escrito como $0^i$.', pasos: [
      { texto: 'Comprobar que la cinta 1 tiene la forma $\\langle M \\rangle\\,111\\,w$; si no, detenerse sin aceptar.', porque: 'Una cadena que no es un código no describe ninguna máquina.' },
      { texto: 'Copiar $w$ en la cinta 2 con el símbolo $X_j$ escrito como $0^j$ y los símbolos separados por un 1 (así 001 se guarda como 0 1 0 1 00). Escribir 0 en la cinta 3: $M$ comienza en $q_1$.', porque: 'Configuración inicial de $M$, codificada.' },
      { texto: 'Repetir: buscar en la cinta 1 una transición $0^i10^j10^k10^l10^m$ cuyo $0^i$ coincida con la cinta 3 y cuyo $0^j$ coincida con el símbolo bajo el cabezal de la cinta 2.', porque: 'Es buscar en la tabla la fila (estado, símbolo).' },
      { texto: 'Si existe: reemplazar la cinta 3 por $0^k$, reemplazar el símbolo de la cinta 2 por $0^l$ y mover el cabezal de la cinta 2 un símbolo a la izquierda, a la derecha o dejarlo quieto, según $m$.', porque: 'Es aplicar la regla. Si $0^l$ es más largo o más corto que el símbolo viejo, hay que desplazar el resto de la cinta 2: es tedioso, pero mecánico.' },
      { texto: 'Si no existe: $M$ se trabó. Detenerse, y aceptar si la cinta 3 contiene 00 (el estado final $q_2$).', porque: 'Criterio de estado final.' },
      { texto: 'Cada paso de $M$ se simula con una cantidad finita de pasos de U; por tanto U se detiene exactamente cuando $M$ se detiene, y acepta exactamente cuando $M$ termina en $q_2$.', porque: 'Esto da las tres equivalencias del teorema.' },
    ] },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Definición (lenguaje universal)', tex: '$A_{MT} = \\{\\langle M, w \\rangle \\mid M \\text{ es una MT que acepta } w\\} = L(U)$. Se le conoce como lenguaje universal ($L_u$ en Hopcroft) o problema de la aceptación ($A_{TM}$ en Sipser).' },
    { tipo: 'nota', titulo: 'U no es más lista que M', texto: 'U simula fielmente: si $M$ no se detiene con $w$, U tampoco se detiene con $\\langle M, w \\rangle$. U no «adivina» el futuro de $M$; lo recorre. Por eso U reconoce $A_{MT}$, pero no está claro que alguna máquina lo <em>decida</em>. Esa es la pregunta de las próximas paradas.' },
  ],
  tecnicas: [
    { titulo: 'Simular es tracear', texto: 'Para que una máquina simule a otra basta escribir en su cinta lo que tú escribirías al tracear a mano: la tabla, el estado actual y la cinta. Cualquier cosa que sepas hacer «con lápiz» paso a paso, una máquina la puede simular.' },
    { titulo: 'Simulación con contador', texto: 'Si U lleva la cuenta de los pasos, puede detenerse a los $k$ pasos. Así se decide «¿acepta $M$ a $w$ en como mucho $k$ pasos?», que sí es decidible (parada 4).' },
  ],
  retos: [
    { id: 'pasos-m', tipo: 'calcular', enunciado: '¿Cuántos pasos da la máquina del Ejemplo 1 con $w = 001$?', respuesta: 3, pistas: ['Salta dos 0 y lee el 1.'], explicacion: 'Dos pasos sobre los 0 y uno al leer el 1 (que pasa a $q_2$ sin moverse): 3.' },
    { id: 'cinta2', tipo: 'calcular', enunciado: '¿Cuántas casillas ocupa en la cinta 2 la cadena 001 codificada (0 1 0 1 00)?', respuesta: 6, pistas: ['Cuenta ceros y unos.'], explicacion: '0, 1, 0, 1, 0, 0: 6 casillas.' },
    { id: 'busquedas', tipo: 'calcular', enunciado: 'En toda la simulación de la escena, ¿cuántas veces examina U una regla que no coincide?', respuesta: 3, pistas: ['Una en el tercer paso de $M$, y dos al final.'], explicacion: 'En el tercer paso, $C_1$ falla por el símbolo. Al final, en $q_2$, fallan $C_1$ y $C_2$ por el estado: 3.' },
    { id: 'no-para', tipo: 'elegir', enunciado: 'Si $M$ no se detiene con $w$, ¿qué hace U con $\\langle M, w \\rangle$?', opciones: ['Tampoco se detiene', 'Se detiene y rechaza', 'Se detiene y acepta', 'Avisa de que $M$ no para'], correcta: 0, explicacion: 'U simula paso a paso; si la simulación no termina, U no termina.' },
    { id: 'interprete', tipo: 'demostrar', enunciado: 'Explica con la máquina universal por qué $A_{MT}$ es reconocible.', pistas: ['¿Qué lenguaje acepta U?'], solucion: [
      { texto: 'U acepta $\\langle M, w \\rangle$ exactamente cuando $M$ acepta $w$.', porque: 'Teorema 1, parte (1).' },
      { texto: 'Por tanto $L(U) = A_{MT}$.', porque: 'Definición de lenguaje aceptado.' },
      { texto: 'Un lenguaje que es $L(M)$ para alguna máquina es reconocible: $A_{MT}$ lo es.', porque: 'Definición 2 (parada 4). Que lo <em>decida</em> alguna máquina es otra historia.' },
    ] },
  ],
};
