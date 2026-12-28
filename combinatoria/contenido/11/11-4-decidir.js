import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cinta, vista } from '../../motor/cinta.js';
import { ejecutar } from '../../nucleo/turing.js';
import { TRES } from '../10/10-7-aceptar.js';
import { cable, giro, lamparas, maquina } from './dibujos.js';
import RETOS from './retos.js';
import pelicula from './11-4-decidir.pelicula.js';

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
  pelicula,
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
  retos: RETOS['11-4-decidir'],
};
