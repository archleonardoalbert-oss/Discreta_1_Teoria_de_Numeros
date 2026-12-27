import { CIAN, GRIS, ORO, ROSA, VIOLETA, mezcla } from '../../motor/colores.js';
import { arco, caja, linea, luz, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { torneo } from '../../nucleo/cuentas.js';
import RETOS from './retos.js';
import pelicula from './7-1-emparejar.pelicula.js';

const R = String.raw;

/** Coloca el cuadro del torneo: jugadores a la izquierda, una columna por ronda, cada partido entre sus dos jugadores. */
export function cuadro(n) {
  const rondas = torneo(n), Y0 = 70, Y1 = 560;
  const jug = Array.from({ length: n }, (_, i) => ({ i, x: 70, y: n === 1 ? 315 : Y0 + ((Y1 - Y0) * i) / (n - 1) }));
  const donde = jug.map((j) => [j.x, j.y]);   // dónde está ahora cada jugador vivo
  const partidos = [], ancho = 560 / Math.max(1, rondas.length);
  rondas.forEach((r, ir) => {
    const x = 70 + (ir + 1) * ancho;
    for (const m of r.partidos) {
      const pa = donde[m.a], pb = donde[m.b], y = (pa[1] + pb[1]) / 2;
      partidos.push({ ...m, ronda: ir, x, y, desdeA: pa, desdeB: pb });
      donde[m.gana] = [x, y];
    }
    if (r.pasa != null) donde[r.pasa] = [x, donde[r.pasa][1]];
  });
  return { rondas, jug, partidos, campeon: donde[0] };
}

export default {
  id: '7-1-emparejar',
  titulo: 'Contar es emparejar',
  origen: 'Ejemplo de la Conferencia 7: el torneo con ganador único.',
  pregunta: 'En un torneo empiezan <span class="v">n jugadores</span>; quien pierde un partido queda descalificado, y al final hay un solo ganador. ¿Cuántos partidos se juegan?',
  puente: 'Contar emparejando es la idea más básica. La siguiente es partir el problema en trozos que no se solapan: el principio de la suma.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Para contar un conjunto difícil, se <b>empareja</b> uno a uno con otro conjunto fácil de contar. Si cada elemento de uno tiene exactamente una pareja en el otro, y nadie se queda sin pareja, los dos tienen el mismo tamaño.' },
    { tipo: 'ejemplo', texto: 'Con 8 jugadores:', tabla: [['Ronda', '1.ª', '2.ª', 'Final', 'Total'], ['Partidos', '4', '2', '1', '7']], cierre: 'Contarlo ronda a ronda funciona, pero depende de la forma del cuadro. Emparejar partidos con descalificados da $8 - 1 = 7$ sin mirar el cuadro.' },
    { tipo: 'simbolos', intro: 'Lo que usa la conferencia.', piezas: [
      { tex: R`\mathbb{N}_n`, dice: 'El conjunto $\\{1, 2, \\ldots, n\\}$: los números con los que se cuenta.' },
      { tex: R`f : A \to B`, dice: 'Una función: a cada elemento de $A$ le asigna uno de $B$.' },
      { tex: R`\text{biyectiva}`, dice: 'Inyectiva (dos elementos distintos van a sitios distintos) y sobreyectiva (todo $B$ recibe a alguien): un emparejamiento perfecto.' },
      { tex: R`A \sim B`, dice: '«$A$ es coordinable con $B$»: existe una biyección entre ellos.' },
    ], todo: R`A \sim B \ \Rightarrow\ |A| = |B|`, lee: '«Si se pueden emparejar uno a uno, tienen el mismo número de elementos».' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Definiciones', tex: 'Sea $\\mathbb{N}_n$ el conjunto $\\mathbb{N}_n = \\{1, 2, \\ldots, n\\}$. Si $A$ es el conjunto vacío o tiene $n \\in \\mathbb{N}$ elementos se dice que es un conjunto finito. Se dice que $A$ tiene $n \\in \\mathbb{N}$ elementos si existe $f : \\mathbb{N}_n \\to A$ biyectiva. Dos conjuntos $A$ y $B$ son coordinables y se denota $A \\sim B$ si existe $f : A \\to B$ biyectiva.' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Teorema', tex: 'Si $A$ es coordinable con $B$ y $A$ es finito, entonces $|A| = |B|$.' },
    { tipo: 'demo', fuente: 'Conferencia 7', titulo: '$A \\sim B$ y $A$ finito $\\Rightarrow |A| = |B|$', plan: 'Se componen dos biyecciones: la que cuenta $A$ y la que lo empareja con $B$.', pasos: [
      { texto: 'Sea $|A| = n$. Como $A$ es finito, existe $f : \\mathbb{N}_n \\to A$ biyectiva.', porque: 'Definición de «tener $n$ elementos».' },
      { texto: 'Y como <span class="corregido" title="En el PDF: «como es A es coordinable»">$A$ es coordinable</span> con $B$, existe $g : A \\to B$ biyectiva.', porque: 'Definición de coordinable.' },
      { texto: 'La compuesta $g \\circ f : \\mathbb{N}_n \\to B$ es biyectiva, pues $f$ y $g$ son <span class="corregido" title="En el PDF: «biyectvas»">biyectivas</span>.', porque: 'La compuesta de inyectivas es inyectiva y la de sobreyectivas es sobreyectiva.' },
      { texto: 'Por lo que $B$ es coordinable con $\\mathbb{N}_n$ y tiene cardinalidad $n$; por tanto $|B| = n$.', porque: 'Definición de «tener $n$ elementos», ahora para $B$.' },
    ] },
    { tipo: 'demo', fuente: 'Conferencia 7', titulo: 'El torneo: $n - 1$ partidos', plan: 'A = partidos que se efectúan, B = jugadores descalificados, y $f$ empareja cada partido con quien lo pierde.', pasos: [
      { texto: 'Se tiene $f : A \\to B$ donde $\\langle x, y \\rangle \\in f$ si $y$ pierde en el partido $x$.', porque: 'Cada partido tiene exactamente un perdedor, y quien pierde queda descalificado: $f$ es una función.' },
      { texto: '$f$ es inyectiva porque para dos partidos diferentes son descalificados <span class="corregido" title="En el PDF: «ju-dadores»">jugadores</span> diferentes.', porque: 'Un descalificado ya no juega más: no puede perder dos partidos.' },
      { texto: '$f$ es sobreyectiva porque todos los jugadores descalificados lo fueron producto de un partido.', porque: 'Solo se queda fuera perdiendo.' },
      { texto: 'Como son $n$ jugadores y hay un solo ganador, hay $n - 1$ jugadores descalificados. Luego $|B| = n - 1$, y como $|A| = |B|$, $|A| = n - 1$.', porque: 'El teorema anterior.' },
    ] },
  ],
  tecnicas: [
    { titulo: 'Cambia lo que cuentas', texto: 'Si contar $A$ es difícil, busca un $B$ fácil y una biyección. Muchas veces la biyección es «a cada cosa, lo que produce»: a cada partido, su perdedor.' },
    { titulo: 'Comprueba las dos mitades', texto: 'Para una biyección hay que ver que es función, inyectiva y sobreyectiva. Si falla una, el conteo sale mal.' },
  ],
  retos: RETOS['7-1-emparejar'],
};
