import { CIAN, GRIS, ORO, ROSA, VIOLETA, mezcla } from '../../motor/colores.js';
import { arco, caja, linea, luz, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { torneo } from '../../nucleo/cuentas.js';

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
  escena: {
    id: 'torneo', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: 'jugadores $n$', min: 2, max: 16, valor: 8 }],
    pasos: [
      { dur: 2000, texto: '<span class="v">8 jugadores</span>. Se podría simular el torneo entero y contar los partidos, pero hay una forma mejor.' },
      { dur: 3000, texto: 'Primera ronda: los partidos, en <span class="c">cian</span>. Quien pierde se apaga en <span class="r">rosa</span>.' },
      { dur: 3400, texto: 'Las demás rondas, hasta que queda un solo jugador: el campeón, en <span class="o">oro</span>.' },
      { dur: 3400, texto: 'Ahora la idea: <em>cada partido descalifica exactamente a un jugador</em>. Un hilo dorado une cada partido con su descalificado.' },
      { dur: 3400, texto: 'Partidos y descalificados quedan emparejados uno a uno: es una <b>biyección</b>. Descalificados hay $n - 1$ (todos menos el campeón). Así que partidos también: <span class="o">$n - 1 = 7$</span>.' },
    ],
    primitivas({ q, paso, e }) {
      const n = e.n, C = cuadro(n), P = [];
      const fRonda = (r) => {
        const total = C.rondas.length;
        if (r === 0) return q(1);
        return ev(q(2), ((r - 1) / Math.max(1, total - 1)) * 0.9, (r / Math.max(1, total - 1)) * 0.9);
      };
      const hilo = ev(q(3), 0.1, 0.8), empareja = ev(q(4), 0, 0.7);
      // líneas del cuadro
      for (const m of C.partidos) {
        const f = fRonda(m.ronda);
        const cA = m.pierde === m.a ? ROSA : CIAN, cB = m.pierde === m.b ? ROSA : CIAN;
        P.push(trazo([m.desdeA, [m.x - 30, m.desdeA[1]], [m.x, m.y]], { color: cA, ancho: 1.3, alfa: 0.55 * (1 - empareja * 0.7), hasta: f }));
        P.push(trazo([m.desdeB, [m.x - 30, m.desdeB[1]], [m.x, m.y]], { color: cB, ancho: 1.3, alfa: 0.55 * (1 - empareja * 0.7), hasta: f }));
      }
      // jugadores
      const perdioEn = {};
      for (const m of C.partidos) perdioEn[m.pierde] = m;
      C.jug.forEach((j) => {
        const m = perdioEn[j.i], apagado = m ? ev(fRonda(m.ronda), 0.7, 1) : 0;
        const campeon = !m ? ev(q(2), 0.85, 1) : 0;
        // en el último paso, los descalificados se ordenan en una columna, frente a sus partidos
        let [x, y] = [j.x, j.y];
        if (m && empareja > 0) {
          const k = C.partidos.indexOf(m), y2 = 70 + (490 * k) / Math.max(1, C.partidos.length - 1);
          x = mix(x, 960, empareja); y = mix(y, y2, empareja);
        }
        const color = campeon > 0 ? mezcla(VIOLETA, ORO, campeon) : mezcla(VIOLETA, ROSA, apagado);
        P.push(orbe(x, y, String(j.i + 1), { r: n > 12 ? 11 : 14, tamLetra: n > 12 ? 11 : 13, color, alfa: ev(q(0), (j.i / n) * 0.5, (j.i / n) * 0.5 + 0.4) * (m ? 1 - 0.35 * apagado * (1 - empareja) : 1) }));
      });
      // partidos: un rombo de luz en su sitio, que en el último paso se alinea en otra columna
      C.partidos.forEach((m, k) => {
        const f = fRonda(m.ronda), y2 = 70 + (490 * k) / Math.max(1, C.partidos.length - 1);
        const x = mix(m.x, 740, empareja), y = mix(m.y, y2, empareja);
        P.push(luz(x, y, { r: 6, color: CIAN, alfa: ev(f, 0.6, 1), brillo: 12 }));
        // el hilo dorado del partido a su descalificado
        if (hilo > 0) {
          const j = C.jug[m.pierde];
          const dx = mix(j.x, 960, empareja), dy = mix(j.y, y2, empareja);
          const a = ev(hilo, k / C.partidos.length * 0.6, k / C.partidos.length * 0.6 + 0.4);
          P.push(trazo(arco([x, y], [dx, dy], empareja > 0.5 ? 0 : 0.18), { color: ORO, ancho: 1.4, alfa: 0.8 * a, hasta: a, brillo: 6 }));
        }
      });
      if (empareja > 0) {
        P.push(texto(740, 30, 'PARTIDOS  (A)', { tam: 13, color: CIAN, espaciado: 1.5, alfa: empareja }));
        P.push(texto(960, 30, 'DESCALIFICADOS  (B)', { tam: 13, color: ROSA, espaciado: 1.5, alfa: empareja }));
        P.push(tex(850, 596, R`|A| = |B| = n - 1 = ${n - 1}`, { clave: 'cuenta', tam: 24, color: ORO, brillo: 10, alfa: Math.max(0.001, ev(q(4), 0.6, 1)) }));
      } else if (paso >= 1) {
        const jugados = C.partidos.filter((m) => fRonda(m.ronda) > 0.6).length;
        P.push(texto(880, 300, `${jugados}`, { tam: 64, color: ORO, brillo: 14, alfa: 1 - empareja }));
        P.push(texto(880, 350, jugados === 1 ? 'partido jugado' : 'partidos jugados', { tam: 16, color: GRIS }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia el número de jugadores, también con números impares: cuando sobra uno, pasa de ronda sin jugar.</li><li>Mira el contador: da siempre $n - 1$, aunque el cuadro cambie de forma.</li></ul>',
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
  retos: [
    { id: 'cien', tipo: 'calcular', enunciado: 'Un torneo de eliminación empieza con 100 jugadores. ¿Cuántos partidos se juegan?', respuesta: 99, pistas: ['No hace falta dibujar el cuadro.', '¿Cuántos descalificados hay al final?'], explicacion: 'Cada partido descalifica a uno, y se descalifica a todos menos al campeón: 99.' },
    { id: 'contar-n', tipo: 'manipular', enunciado: 'En la escena, pon un número de jugadores con el que se jueguen exactamente 12 partidos.', cumple: (e) => e.n === 13, pendiente: (e) => `Con ${e.n} jugadores se juegan ${e.n - 1} partidos.`, pistas: ['Partidos = jugadores − 1.'], explicacion: '13 jugadores, 12 partidos.' },
    { id: 'inyectiva', tipo: 'elegir', enunciado: 'En el torneo, ¿qué falla si se permite a un jugador perder dos partidos y seguir jugando?', opciones: ['$f$ deja de ser función', '$f$ deja de ser inyectiva: dos partidos tendrían el mismo descalificado', '$f$ deja de ser sobreyectiva', 'Nada'], correcta: 1, explicacion: 'Dos partidos distintos irían al mismo jugador, y ya no habría tantos partidos como descalificados.' },
    { id: 'parejas', tipo: 'demostrar', enunciado: 'Demuestra que en $\\mathbb{N}_{2n}$ hay tantos números pares como impares, con una biyección.', pistas: ['Empareja cada impar con el número siguiente.'], solucion: [
      { texto: 'Sea $f(k) = k + 1$, de los impares de $\\mathbb{N}_{2n}$ a los pares.', porque: 'El siguiente de un impar es par, y como el mayor impar es $2n - 1$, su siguiente $2n$ sigue dentro.' },
      { texto: 'Es inyectiva: $k + 1 = k\' + 1 \\Rightarrow k = k\'$.', porque: 'Se resta 1 a los dos lados.' },
      { texto: 'Es sobreyectiva: cada par $m \\in \\mathbb{N}_{2n}$ es $f(m - 1)$, con $m - 1$ impar y $\\ge 1$.', porque: 'El par más pequeño es 2, y $2 - 1 = 1$ sigue en el conjunto.' },
      { texto: 'Luego hay tantos pares como impares: $n$ de cada.', porque: 'El teorema de los coordinables.' },
    ] },
  ],
};
