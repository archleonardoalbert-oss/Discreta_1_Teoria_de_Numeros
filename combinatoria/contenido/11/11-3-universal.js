import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, poligono, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cinta } from '../../motor/cinta.js';
import { codificar, decodificar, ejecutar } from '../../nucleo/turing.js';
import { ALGUN_UNO as M } from '../10/maquinas.js';
import { cable, maquina } from './dibujos.js';
import RETOS from './retos.js';
import pelicula from './11-3-universal.pelicula.js';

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
  pelicula,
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
  retos: RETOS['11-3-universal'],
};
