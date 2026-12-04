import { CIAN, GRIS, ORO, VIOLETA, ROSA, BLANCO, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';

const R = String.raw;

// El diagrama: dos preguntas y tres salidas.
const NODO = {
  orden: { x: 330, y: 150, t: '¿Importa el orden?' },
  todos: { x: 620, y: 150, t: '¿Entran todos?' },
  P: { x: 900, y: 120, t: 'Permutación', f: R`n!`, c: CIAN },
  V: { x: 900, y: 280, t: 'Variación', f: R`\frac{n!}{(n-k)!}`, c: CIAN },
  C: { x: 330, y: 440, t: 'Combinación', f: R`\binom{n}{k} = \frac{n!}{k!\,(n-k)!}`, c: ORO },
};
const CAMINO = { P: ['orden', 'todos', 'P'], V: ['orden', 'todos', 'V'], C: ['orden', 'C'] };
const RAMA = { 'orden-todos': 'sí', 'todos-P': 'sí', 'todos-V': 'no', 'orden-C': 'no' };

/** Problemas que recorren el diagrama: los tres primeros son de la conferencia. */
export const PROBLEMAS = [
  { t: 'Comité con cargos: a, b, c para presidente, tesorero y secretario', r: 'P', por: 'cargos distintos (sí importa); se sientan los 3 de 3', n: 3, k: 3 },
  { t: 'Comité con cargos: 10 candidatos para 3 cargos', r: 'V', por: 'cargos distintos (sí importa); solo 3 de 10', n: 10, k: 3 },
  { t: 'Dos líneas verticales de las 5 de un tablero', r: 'C', por: 'intercambiarlas da el mismo rectángulo', n: 5, k: 2 },
  { t: 'Ordenar 6 libros distintos en un estante', r: 'P', por: 'una fila (sí importa) con todos', n: 6, k: 6 },
  { t: 'Podio de oro, plata y bronce entre 8 corredores', r: 'V', por: 'oro ≠ plata; solo suben 3', n: 8, k: 3 },
  { t: 'Elegir 4 sabores de helado entre 12 para una copa', r: 'C', por: 'la copa es la misma en cualquier orden', n: 12, k: 4 },
];
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const valor = (r, n, k) => (r === 'P' ? fact(n) : r === 'V' ? fact(n) / fact(n - k) : fact(n) / (fact(k) * fact(n - k)));

/** Posición de la ficha a lo largo de su camino, con t ∈ [0, 1]. */
function sobreCamino(r, t) {
  const c = CAMINO[r].map((k) => [NODO[k].x, NODO[k].y]), tramos = c.length - 1, s = Math.min(tramos - 1e-9, t * tramos), i = Math.floor(s), u = s - i;
  return [mix(c[i][0], c[i + 1][0], u), mix(c[i][1], c[i + 1][1], u)];
}

export default {
  id: '7-8-cual-uso',
  titulo: '¿Cuál uso?',
  origen: 'Los tres ejemplos de la Conferencia 7, pasados por las mismas dos preguntas.',
  pregunta: 'Permutación, variación y combinación cuentan cosas parecidas. ¿Cómo sabes, delante de un problema, cuál te toca?',
  puente: 'Ya distingues las tres. La última parada es distinta: en vez de contar formas, demuestra que algo es <em>imposible</em>.',
  escena: {
    id: 'cual-uso', W: 1100, H: 620,
    entradas: [{ id: 'ej', etiqueta: 'problema', min: 1, max: PROBLEMAS.length, valor: 1 }],
    pasos: [
      { dur: 3000, texto: 'Dos preguntas bastan. La primera: <em>¿importa el orden?</em> Si no importa, es una <b class="o">combinación</b>. Si importa, falta la segunda: <em>¿entran todos?</em>' },
      { dur: 3400, texto: 'El comité con a, b, c y tres cargos: los cargos son distintos, así que el orden importa; y se sientan los tres: <span class="c">permutación</span>, $3! = 6$.' },
      { dur: 3400, texto: 'Con 10 candidatos y 3 cargos: el orden importa, pero solo entran 3 de 10: <span class="c">variación</span>, $\\frac{10!}{7!} = 720$.' },
      { dur: 3400, texto: 'Las dos líneas verticales de un rectángulo: si las intercambias, sale el mismo rectángulo. El orden no importa: <span class="o">combinación</span>, $\\binom{5}{2} = 10$.' },
      { dur: 4600, texto: 'La prueba para la primera pregunta: <em>intercambia dos elementos</em>. Con cargos, «d presidente, a tesorero» no es «a presidente, d tesorero»: <span class="c">importa</span>. En un comité sin cargos, {a, d} es {d, a}: <span class="o">no importa</span>.' },
      { dur: 1800, texto: 'Ahora tú: elige un problema con el deslizador, decide las dos respuestas y mira dónde cae.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      const ap = ev(q(0), 0, 0.5);
      // aristas
      const arista = (a, b, t, extra = {}) => {
        const A = NODO[a], B = NODO[b];
        const de = a === 'orden' && b === 'C' ? [A.x, A.y + 30] : [A.x + 95, A.y], aa = a === 'orden' && b === 'C' ? [B.x, B.y - 38] : [B.x - 90, B.y];
        P.push(linea(de, aa, { color: GRIS, ancho: 1.4, alfa: ap * 0.7, hasta: t, ...extra }));
        const et = RAMA[`${a}-${b}`], mx = (de[0] + aa[0]) / 2, my = (de[1] + aa[1]) / 2;
        P.push(texto(mx + (a === 'orden' && b === 'C' ? 18 : 0), my - (a === 'orden' && b === 'C' ? 0 : 14), et, { tam: 15, color: et === 'sí' ? ORO : ROSA, alfa: ap * ev(t, 0.6, 1), ancla: a === 'orden' && b === 'C' ? 'l' : 'c' }));
      };
      arista('orden', 'todos', ev(q(0), 0.2, 0.6)); arista('todos', 'P', ev(q(0), 0.4, 0.8)); arista('todos', 'V', ev(q(0), 0.4, 0.8)); arista('orden', 'C', ev(q(0), 0.2, 0.6));
      // nodos
      for (const [k, N] of Object.entries(NODO)) {
        const pregunta = !N.f, w = pregunta ? 190 : 200, h = pregunta ? 56 : 74;
        P.push(caja(N.x - w / 2, N.y - h / 2, w, h, { color: pregunta ? VIOLETA : N.c, alfa: ap, brillo: 10, relleno: pregunta ? VIOLETA : N.c, alfaRelleno: 0.05 }));
        P.push(texto(N.x, pregunta ? N.y : N.y - 16, N.t, { tam: pregunta ? 17 : 18, color: pregunta ? BLANCO : N.c, alfa: ap }));
        if (!pregunta) P.push(tex(N.x, N.y + 16, N.f, { clave: `f${k}`, tam: 17, color: ORO, alfa: Math.max(0.001, ap) }));
      }
      // la ficha que recorre el diagrama
      let prob = null, t = 0;
      if (paso >= 1 && paso <= 3) { prob = PROBLEMAS[paso - 1]; t = ev(q(paso), 0.1, 0.75); }
      if (paso === 5) { prob = PROBLEMAS[e.ej - 1]; t = ev(q(5), 0, 0.8); }
      if (prob) {
        const [x, y] = sobreCamino(prob.r, t);
        P.push(trazo(CAMINO[prob.r].map((k) => [NODO[k].x, NODO[k].y]), { color: ORO, ancho: 3, alfa: 0.35, hasta: t, brillo: 10 }));
        P.push(luz(x, y, { r: 9, color: ORO, brillo: 22 }));
        P.push(texto(550, 560, prob.t, { tam: 18, color: BLANCO }));
        const fin = ev(t, 0.95, 1);
        P.push(texto(550, 590, `${prob.por}  →  ${valor(prob.r, prob.n, prob.k).toLocaleString('es')}`, { tam: 15, color: ORO, alfa: fin }));
      }
      // la prueba del intercambio: con cargos cambia el comité, sin cargos no
      if (paso === 4) {
        const t1 = ev(q(4), 0.05, 0.4), t2 = ev(q(4), 0.5, 0.85), y = 490;
        const ladoA = 690, ladoB = 960;
        P.push(caja(ladoA - 120, y - 30, 100, 52, { color: CIAN }), caja(ladoA + 20, y - 30, 100, 52, { color: CIAN }));
        P.push(texto(ladoA - 70, y - 44, 'PRESIDENTE', { tam: 11, color: CIAN, espaciado: 1 }), texto(ladoA + 70, y - 44, 'TESORERO', { tam: 11, color: CIAN, espaciado: 1 }));
        const a1 = Math.sin(t1 * Math.PI) * 36;
        P.push(orbe(mix(ladoA - 70, ladoA + 70, t1), y - 4 - a1, 'd'), orbe(mix(ladoA + 70, ladoA - 70, t1), y - 4 + a1, 'a'));
        P.push(texto(ladoA, y + 46, 'otro comité: importa', { tam: 15, color: CIAN, alfa: ev(t1, 0.9, 1) }));
        P.push(caja(ladoB - 110, y - 30, 220, 52, { color: ORO, relleno: ORO, alfa: ev(q(4), 0.4, 0.5) }));
        P.push(texto(ladoB, y - 44, 'COMITÉ SIN CARGOS', { tam: 11, color: ORO, espaciado: 1, alfa: ev(q(4), 0.4, 0.5) }));
        const a2 = Math.sin(t2 * Math.PI) * 36;
        P.push(orbe(mix(ladoB - 45, ladoB + 45, t2), y - 4 - a2, 'd', { alfa: ev(q(4), 0.4, 0.5) }), orbe(mix(ladoB + 45, ladoB - 45, t2), y - 4 + a2, 'a', { alfa: ev(q(4), 0.4, 0.5) }));
        P.push(texto(ladoB, y + 46, 'el mismo comité: no importa', { tam: 15, color: ORO, alfa: ev(t2, 0.9, 1) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Mueve el deslizador «problema»: cada uno recorre el diagrama y se queda en su salida, con la razón escrita debajo.</li><li>Antes de mirar dónde cae, decide tú la respuesta a las dos preguntas.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Las tres cuentan <b>selecciones de objetos distintos sin repetir</b>. Lo que cambia es si el orden distingue unas de otras, y si se usan todos los objetos.' },
    { tipo: 'ejemplo', texto: 'Los tres ejemplos de la conferencia:', tabla: [['Problema', '¿Orden?', '¿Todos?', 'Cuenta'], ['a, b, c en 3 cargos', 'sí', 'sí', '$3! = 6$'], ['10 candidatos, 3 cargos', 'sí', 'no', '$\\frac{10!}{7!} = 720$'], ['2 de 5 líneas', 'no', '—', '$\\binom{5}{2} = 10$']], cierre: 'Con «no importa el orden» ya no hace falta la segunda pregunta: elegir a todos sin orden da 1 sola forma.' },
    { tipo: 'simbolos', intro: 'Las tres fórmulas, unidas.', piezas: [
      { tex: R`P_n = V^n_n`, dice: 'La permutación es la variación en la que se sientan todos.' },
      { tex: R`V^n_k = k!\,\binom{n}{k}`, dice: 'Una variación es una combinación, y después ordenar a los elegidos.' },
      { tex: R`\binom{n}{k} = \frac{V^n_k}{P_k}`, dice: 'La combinación es la variación sin los órdenes de los elegidos.' },
    ], todo: R`\underbrace{\frac{n!}{(n-k)!}}_{\text{variación}} = \underbrace{\binom{n}{k}}_{\text{combinación}} \cdot \underbrace{k!}_{\text{permutación de los } k}`, lee: '«Elegir con orden = elegir sin orden, y luego ordenar». Si entiendes esta igualdad, entiendes las tres.' },
    { tipo: 'nota', titulo: 'Las palabras que delatan', texto: 'Suelen indicar orden: <em>cargos, puestos, fila, podio, primero/segundo, contraseña, palabra, número de cifras</em>. Suelen indicar que no importa: <em>comité, grupo, equipo sin cargos, subconjunto, mano de cartas, apretón de manos, elegir k</em>. Son pistas, no reglas: la prueba del intercambio es la que decide.<span class="anadido">Esta guía no está en la conferencia.</span>' },
  ],
  tecnicas: [
    { titulo: 'La prueba del intercambio', texto: 'Toma una solución concreta e intercambia dos elementos. ¿Has obtenido otra solución distinta? Entonces el orden importa.' },
    { titulo: 'Ordenar = elegir y luego ordenar', texto: 'Si dudas entre variación y combinación, recuerda $V^n_k = \\binom{n}{k} \\cdot k!$: la diferencia entre las dos es exactamente el orden de los $k$ elegidos.' },
  ],
  retos: [
    { id: 'equipo', tipo: 'elegir', enunciado: 'De 15 jugadores, el entrenador elige 11 para salir de titulares (sin posiciones). ¿Qué es?', opciones: ['Permutación', 'Variación', 'Combinación'], correcta: 2, explicacion: 'Intercambiar dos titulares da el mismo equipo: $\\binom{15}{11} = 1365$.' },
    { id: 'pin', tipo: 'elegir', enunciado: 'Un PIN de 4 cifras distintas. ¿Qué es?', opciones: ['Permutación', 'Variación', 'Combinación'], correcta: 1, explicacion: '1234 no es 4321, y se usan 4 de las 10 cifras: $V^{10}_4 = 5040$.' },
    { id: 'cola', tipo: 'elegir', enunciado: 'Las 7 personas de una oficina hacen cola para el café. ¿De cuántas formas puede quedar la cola? ¿Qué es?', opciones: ['Permutación', 'Variación', 'Combinación'], correcta: 0, explicacion: 'Una fila con todos: $7! = 5040$.' },
    { id: 'mano', tipo: 'calcular', enunciado: 'Una mano de 5 cartas de una baraja de 40. ¿Cuántas manos distintas hay?', respuesta: 658008, pistas: ['En una mano, el orden en que te llegan las cartas no importa.', '$\\binom{40}{5}$.'], explicacion: '$\\binom{40}{5} = 658\\,008$.' },
    { id: 'diagrama', tipo: 'manipular', enunciado: 'En la escena, busca con el deslizador el problema del helado y comprueba en qué salida cae.', cumple: (e) => e.ej === 6, pendiente: () => 'Ese no es el del helado.', pistas: ['Es el último problema.'], explicacion: 'Una copa con los mismos 4 sabores es la misma copa: combinación, $\\binom{12}{4} = 495$.' },
  ],
};
