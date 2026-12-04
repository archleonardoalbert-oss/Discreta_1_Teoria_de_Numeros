import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cinta, vista } from '../../motor/cinta.js';
import { ejecutar } from '../../nucleo/turing.js';
import { TRES } from '../10/10-7-aceptar.js';
import { cable, giro, lamparas, maquina } from './dibujos.js';

const R = String.raw;
/** Dos grafos para CONEXO: uno conexo y otro con dos trozos. Posiciones y aristas. */
const G1 = { v: [[150, 260], [260, 190], [260, 330], [380, 260], [490, 190], [490, 330]], e: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 5]] };
const G2 = { v: [[650, 260], [760, 190], [760, 330], [880, 260], [990, 190], [990, 330]], e: [[0, 1], [0, 2], [1, 2], [3, 4], [4, 5]] };
/** Rondas de marcado del decididor: en cada una, los vecinos de los marcados. */
export function rondas(G) {
  const marca = [0], out = [[0]];
  for (;;) {
    const nuevos = [];
    for (const [a, b] of G.e) { if (marca.includes(a) && !marca.includes(b) && !nuevos.includes(b)) nuevos.push(b); if (marca.includes(b) && !marca.includes(a) && !nuevos.includes(a)) nuevos.push(a); }
    if (!nuevos.length) return out;
    marca.push(...nuevos); out.push(nuevos);
  }
}
function grafoConexo(P, G, t, { alfa = 1, etiqueta = '' } = {}) {
  const rs = rondas(G), visto = (v) => rs.findIndex((r) => r.includes(v)), nR = rs.length, todos = rs.flat().length === G.v.length;
  for (const [a, b] of G.e) P.push(linea(G.v[a], G.v[b], { color: GRIS, ancho: 1.5, alfa: alfa * 0.8 }));
  G.v.forEach(([x, y], i) => {
    const r = visto(i), on = r >= 0 && t * (nR + 0.5) > r + 0.3;
    P.push(circulo(x, y, 18, { color: on ? ORO : CIAN, alfa, relleno: on ? ORO : CIAN, alfaRelleno: on ? 0.35 : 0.05, brillo: on ? 16 : 4 }));
    if (on) P.push(texto(x, y + 1, String(r), { tam: 13, color: BLANCO, alfa }));
  });
  const fin = t > 0.92;
  const [cx] = [(G.v[0][0] + G.v[5][0]) / 2];
  P.push(texto(cx, 420, etiqueta, { tam: 15, color: GRIS, alfa }));
  if (fin) P.push(texto(cx, 460, todos ? 'todos marcados: ACEPTA' : 'quedan sin marcar: RECHAZA', { tam: 17, color: todos ? ORO : ROJO, alfa: alfa * ev(t, 0.92, 1), brillo: 8 }));
  P.push(texto(cx, 495, `${nR - 1} rondas · como mucho |V| = ${G.v.length}`, { tam: 13, color: GRIS, alfa: alfa * ev(t, 0.92, 1) }));
}

export default {
  id: '11-4-decidir',
  titulo: 'Reconocer o decidir',
  origen: 'La sección 3.1 de la Conferencia 10: lenguajes reconocibles y decidibles (Definiciones 2 y 3), sus otros nombres y los Ejemplos 2 a 5.',
  pregunta: 'Una máquina que dice «sí» cuando la respuesta es sí, pero que a veces se queda callada para siempre cuando es no… ¿resuelve el problema? ¿O hace falta una que <em>siempre</em> conteste?',
  puente: 'Si una máquina decide $L$, ¿decide también su complemento? ¿Y si solo lo reconoce? La próxima parada responde, con una idea preciosa: ejecutar dos máquinas a la vez.',
  escena: {
    id: 'decidir', W: 1100, H: 620,
    entradas: [{ id: 'k', etiqueta: '$k$ (paso 5)', min: 0, max: 12, valor: 3 }],
    pasos: [
      { dur: 5600, texto: 'Un <span class="c">reconocedor</span> garantiza el «sí»: si $w \\in L$, acaba aceptando. Si $w \\notin L$ puede rechazar… o <span class="r">no detenerse nunca</span>. Un <span class="o">decididor</span> se detiene con <em>toda</em> entrada y siempre responde sí o no.' },
      { dur: 4600, texto: 'Un problema de decisión es una pregunta de sí o no sobre infinitos casos. Codificando cada caso como cadena, el problema es un lenguaje: el de las cadenas cuya respuesta es «sí». Decidible = recursivo = computable; reconocible = semidecidible = recursivamente enumerable.' },
      { dur: 6200, texto: 'Un viejo conocido: <b>CONEXO</b> es decidible. El decididor marca el primer vértice y, en cada ronda, todos los vecinos de los marcados. Como mucho hay $|V|$ rondas: <em>siempre termina</em>. Si quedan vértices sin marcar, el grafo no es conexo.' },
      { dur: 5200, texto: 'Decidible no significa eficiente: ¿tiene el grafo un ciclo que pase una vez por cada vértice? Probar las $n!$ ordenaciones termina siempre… aunque con 20 vértices sean más de $2 \\cdot 10^{18}$. A la decidibilidad le da igual.' },
      { dur: 4800, texto: '<b>ACEPTA-EN-k</b>: ¿acepta $M$ a $w$ en como mucho $k$ pasos? Es decidible aunque $M$ no pare: se simula llevando la cuenta y, al llegar a $k$, se responde. Mueve $k$: con <span class="v">ba</span> la máquina acepta en 4 pasos; con <span class="v">ab</span> no para nunca.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      if (paso === 0) {
        const entradas = [['w₁ ∈ L', 'si', 'si'], ['w₂ ∉ L', 'no', 'no'], ['w₃ ∉ L', 'no', null]];
        const i = Math.min(2, Math.floor(q(0) * 3)), t = Math.min(1, q(0) * 3 - i);
        maquina(P, 330, 300, 200, 110, 'reconocedor', { color: CIAN, detalle: 'garantiza el «sí»' });
        maquina(P, 800, 300, 200, 110, 'decididor', { color: ORO, detalle: 'siempre responde' });
        [330, 800].forEach((x, j) => cable(P, [[x - 250, 300], [x - 102, 300]], { t: ev(t, 0, 0.4), etiqueta: entradas[i][0], colorPaquete: VIOLETA }));
        const resp = t > 0.45;
        if (resp && entradas[i][2] != null) lamparas(P, 470, 300, entradas[i][2]);
        else if (resp) giro(P, 470, 300, q(0) * 6, { r: 16, texto: '…' });
        if (resp) lamparas(P, 940, 300, entradas[i][1]);
        P.push(texto(550, 470, i === 2 && resp ? 'con w₃ el reconocedor puede quedarse callado para siempre; el decididor, nunca' : '', { tam: 16, color: ROSA }));
        return P;
      }
      if (paso === 1) {
        const a = (i) => ev(q(1), i * 0.15, i * 0.15 + 0.3);
        P.push(texto(550, 110, '¿es n primo?   ¿es G conexo?   ¿acepta M a w?', { tam: 18, color: VIOLETA, alfa: a(0) }));
        P.push(texto(550, 150, 'pregunta de sí o no  →  lenguaje: las cadenas cuya respuesta es «sí»', { tam: 16, color: TEXTO, alfa: a(1) }));
        const tabla = [['decidible', 'recursivo, computable, calculable', ORO], ['reconocible', 'semidecidible, recursivamente enumerable (r.e.), parcialmente computable', CIAN]];
        tabla.forEach(([n, s, c], i) => { P.push(texto(200, 250 + i * 70, n, { tam: 20, color: c, alfa: a(2 + i), ancla: 'l', peso: 600 })); P.push(texto(360, 250 + i * 70, s, { tam: 15, color: TEXTO, alfa: a(2 + i), ancla: 'l' })); });
        P.push(texto(550, 420, 'L es decidible  ⟺  la función que vale 1 en L y 0 fuera es calculable', { tam: 16, color: ORO, alfa: a(4) }));
        P.push(texto(550, 450, 'L es reconocible  ⟺  la función que vale 1 en L e indefinida fuera es parcialmente calculable', { tam: 15, color: CIAN, alfa: a(4.5) }));
        P.push(texto(550, 500, 'Todo decidible es reconocible. Las máquinas del Libro X (0ⁿ1ⁿ, palíndromos) siempre se detienen: son decidibles.', { tam: 15, color: GRIS, alfa: a(5) }));
        return P;
      }
      if (paso === 2) {
        grafoConexo(P, G1, ev(q(2), 0.05, 0.5), { etiqueta: 'G conexo' });
        grafoConexo(P, G2, ev(q(2), 0.5, 0.95), { etiqueta: 'G con dos trozos' });
        return P;
      }
      if (paso === 3) {
        const n = 5, perms = 120, k = Math.floor(ev(q(3), 0.05, 0.85) * perms);
        const ang = (i) => (i / n) * Math.PI * 2 - Math.PI / 2, pv = (i) => [330 + Math.cos(ang(i)) * 140, 300 + Math.sin(ang(i)) * 140];
        const aris = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2], [1, 3]];
        for (const [a, b] of aris) P.push(linea(pv(a), pv(b), { color: GRIS, ancho: 1.4, alfa: 0.7 }));
        // una ordenación de prueba, que cambia rápido
        const orden = [0, 1, 2, 3, 4].sort((a, b) => ((a * 7 + k * 3) % 5) - ((b * 7 + k * 3) % 5));
        const ok = (o) => o.every((v, i) => aris.some(([a, b]) => (a === v && b === o[(i + 1) % n]) || (b === v && a === o[(i + 1) % n])));
        const prueba = k >= perms - 1 ? [0, 1, 2, 3, 4] : orden, vale = ok(prueba);
        for (let i = 0; i < n; i++) P.push(linea(pv(prueba[i]), pv(prueba[(i + 1) % n]), { color: vale ? ORO : ROSA, ancho: 2.4, alfa: 0.8, brillo: 8 }));
        for (let i = 0; i < n; i++) P.push(circulo(...pv(i), 16, { color: CIAN, relleno: CIAN, alfaRelleno: 0.1, brillo: 6 }));
        P.push(texto(780, 230, `ordenación ${Math.min(k + 1, perms)} de 5! = ${perms}`, { tam: 18, color: TEXTO }));
        P.push(texto(780, 270, vale ? 'es un ciclo: ACEPTA' : 'no es un ciclo, siguiente', { tam: 17, color: vale ? ORO : ROSA, brillo: vale ? 8 : 0 }));
        P.push(tex(780, 360, R`20! \approx 2{,}4 \cdot 10^{18}`, { clave: 'f20', tam: 26, color: GRIS, alfa: Math.max(0.001, ev(q(3), 0.6, 0.9)) }));
        P.push(texto(780, 410, 'lento, pero termina: decidible', { tam: 16, color: ORO, alfa: ev(q(3), 0.7, 1) }));
        return P;
      }
      // ACEPTA-EN-k
      const k = e.k;
      [['ba', 160], ['ab', 380]].forEach(([w, y]) => {
        const r = ejecutar(TRES, w, { max: k }), N = r.reglas.length, c = r.confs[Math.min(N, Math.floor(ev(q(4), 0.05, 0.85) * (N + 0.999)))];
        cinta(P, c.cintas[0], { y, celda: 40, x0: 430, ancho: 600, centro: vista(2, c.cab[0], 13), cab: c.cab[0], estado: c.q, blanco: '*', cabArriba: false, tam: 18 });
        P.push(texto(90, y, `«${w}»`, { tam: 18, mono: true, color: VIOLETA, ancla: 'l' }));
        const listo = q(4) > 0.86, acepta = r.fin === 'acepta';
        if (listo) P.push(texto(870, y, acepta ? `aceptó en ${N} pasos ≤ ${k}: SÍ` : `${k} pasos sin aceptar: NO`, { tam: 17, color: acepta ? ORO : ROJO, brillo: 8, ancla: 'l' }));
      });
      P.push(texto(550, 560, `se simula como mucho k = ${k} pasos: la respuesta llega siempre`, { tam: 16, color: GRIS }));
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 5 mueve $k$: con «ba», a partir de $k = 4$ la respuesta es sí. Con «ab» siempre es no, por grande que sea $k$, pero la respuesta llega.</li><li>En el paso 3, los números de los vértices son la ronda en que se marcaron.</li><li>En el paso 4, cada ordenación se comprueba en un momento; lo caro es que son muchísimas.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Reconocer es saber decir «sí»; decidir es saber decir «sí» y «no», siempre, en un tiempo finito. Un decididor es lo más parecido a nuestra idea de algoritmo. Un reconocedor solo garantiza el «sí»: con las cadenas de fuera puede rechazar o quedarse esperando para siempre.' },
    { tipo: 'ejemplo', texto: 'Cuatro lenguajes decidibles:', tabla: [['{0ⁿ1ⁿ}, palíndromos', 'las máquinas del Libro X siempre paran'], ['CONEXO', 'marcar vecinos, como mucho |V| rondas'], ['Grafos hamiltonianos', 'probar las n! ordenaciones'], ['ACEPTA-EN-k', 'simular como mucho k pasos']], cierre: 'En los cuatro, el procedimiento termina siempre. Lo que todavía no sabemos es si hay lenguajes reconocibles que no sean decidibles.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Definición 2 (lenguaje reconocible)', tex: 'Un lenguaje $L$ es reconocible si existe una MT $M$ con $L = L(M)$. Si $w \\notin L$, $M$ puede detenerse en un estado no final o no detenerse nunca.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Definición 3 (lenguaje decidible)', tex: 'Una MT es un <b>decididor</b> si se detiene con toda entrada. Un lenguaje $L$ es decidible si existe un decididor $M$ con $L = L(M)$; en ese caso decimos que $M$ decide $L$. Un lenguaje que no es decidible se llama indecidible.', lee: 'Otros nombres: decidible = recursivo, computable, calculable; reconocible = semidecidible, recursivamente enumerable (r.e.), parcialmente computable.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Ejemplo 3 (CONEXO)', tex: '$\\text{CONEXO} = \\{\\langle G \\rangle \\mid G \\text{ es un grafo conexo}\\}$ es decidible. Un decididor: $M$ = «Con entrada $\\langle G \\rangle$: 1. Marcar el primer vértice de $G$. 2. Repetir hasta que no se marque ningún vértice nuevo: marcar todo vértice adyacente a un vértice marcado. 3. Si todos los vértices quedaron marcados, aceptar; si no, rechazar.» $M$ siempre se detiene: el paso 2 se repite a lo sumo $|V(G)|$ veces.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Ejemplos 4 y 5', tex: '$\\{\\langle G \\rangle \\mid G \\text{ es hamiltoniano}\\}$ es decidible: basta probar las $n!$ ordenaciones de los vértices y comprobar si alguna es un ciclo. Es un algoritmo espantosamente lento, pero termina. La decidibilidad no entiende de prisas. <br>$\\text{ACEPTA-EN-}k = \\{\\langle M, w, k \\rangle \\mid M \\text{ acepta } w \\text{ en a lo sumo } k \\text{ pasos}\\}$ es decidible: basta simular $M$ con $w$, como hace $U$, llevando la cuenta de los pasos; si la simulación llega a $k$ pasos sin que $M$ se detenga, rechazamos.' },
    { tipo: 'nota', titulo: 'La conexión con la Conferencia 9', texto: '$L$ es decidible exactamente cuando la función que vale 1 en las cadenas de $L$ y 0 en las demás es calculable, y es reconocible cuando la función que vale 1 en $L$ y no está definida fuera de $L$ es parcialmente calculable. Son las dos definiciones de la primera parada del Libro X, con otra ropa.' },
  ],
  tecnicas: [
    { titulo: 'Para decidir, acota', texto: 'Para convertir una búsqueda en un decididor hace falta una cota: «como mucho $|V|$ rondas», «como mucho $n!$ ordenaciones», «como mucho $k$ pasos». Sin cota, la búsqueda solo reconoce.' },
    { titulo: 'Decidible ≠ rápido', texto: 'La decidibilidad solo pregunta si el algoritmo termina. Lo rápido que termina es otra teoría: la complejidad.' },
  ],
  retos: [
    { id: 'rondas', tipo: 'calcular', enunciado: 'En el primer grafo del paso 3, ¿en qué ronda se marcan los dos últimos vértices?', respuesta: 3, pistas: ['Ronda 0: el primero. Luego sus vecinos…'], explicacion: 'Rondas: 0 (inicial), 1 (sus dos vecinos), 2 (el del centro), 3 (los dos de la derecha).' },
    { id: 'k-min', tipo: 'calcular', enunciado: '¿Cuál es el menor $k$ con el que ACEPTA-EN-$k$ responde sí para la máquina del paso 5 y la entrada «ba»?', respuesta: 4, pistas: ['Cuenta los pasos hasta que se traba en $q_2$.'], explicacion: '2 pasos hasta el blanco, 1 para volver y 1 para pasar a $q_2$: 4.' },
    { id: 'cuatro', tipo: 'manipular', enunciado: 'En el paso 5, pon el menor $k$ con el que la respuesta para «ba» es sí.', cumple: (e) => e.k === 4, pendiente: (e) => `Con k = ${e.k} ${e.k < 4 ? 'aún no le da tiempo' : 'ya acepta, pero hay uno menor'}.`, pistas: ['Son 4 pasos.'], explicacion: '$k = 4$.' },
    { id: 'callado', tipo: 'elegir', enunciado: '¿Qué puede hacer un reconocedor de $L$ con una cadena que no está en $L$?', opciones: ['Rechazarla o no detenerse nunca', 'Solo rechazarla', 'Aceptarla', 'Solo no detenerse'], correcta: 0, explicacion: 'Lo único prohibido es aceptarla.' },
    { id: 'finito', tipo: 'demostrar', enunciado: 'Demuestra que todo lenguaje finito es decidible.', pistas: ['Una máquina puede tener la lista dentro.'], solucion: [
      { texto: 'Sea $L = \\{w_1, \\ldots, w_n\\}$. Construye $M$ = «Con entrada $w$: compara $w$ con $w_1, \\ldots, w_n$; si coincide con alguna, aceptar; si no, rechazar.»', porque: 'La lista es finita: cabe en los estados de la máquina.' },
      { texto: 'Cada comparación termina, y son $n$: $M$ siempre se detiene.', porque: 'Comparar dos cadenas finitas es un cálculo finito.' },
      { texto: '$M$ acepta exactamente las cadenas de $L$: es un decididor de $L$.', porque: 'Definición 3.' },
    ] },
  ],
};
