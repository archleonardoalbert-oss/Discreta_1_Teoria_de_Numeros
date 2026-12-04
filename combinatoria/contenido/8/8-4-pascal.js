import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones, subconjuntos } from '../../nucleo/cuentas.js';

const R = String.raw;
const L = 'abcdefgh';

/** Posiciones de m fichas en una zona [x0, x1] × [y0, y1], en rejilla, centradas. */
export function enRejilla(m, x0, x1, y0, y1, fw, fh) {
  let mejor = null;
  for (let cols = 1; cols <= Math.max(1, m); cols++) {
    const filas = Math.ceil(m / cols), s = Math.min((x1 - x0) / (cols * fw), (y1 - y0) / (filas * fh), 1.6);
    if (!mejor || s > mejor.s) mejor = { cols, filas, s };
  }
  const { cols, filas, s } = mejor, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return Array.from({ length: m }, (_, i) => [cx + ((i % cols) - (cols - 1) / 2) * fw * s, cy + (Math.floor(i / cols) - (filas - 1) / 2) * fh * s]);
}

/** Una ficha: el subconjunto como fila de n puntos, encendidos los elegidos. `esp` marca el elemento especial. */
function ficha(P, x, y, n, s, { alfa = 1, esp = -1, anilloEsp = 0, apagaEsp = 0, escala = 1 } = {}) {
  const d = 13 * escala, x0 = x - ((n - 1) * d) / 2;
  P.push(caja(x0 - 9 * escala, y - 11 * escala, (n - 1) * d + 18 * escala, 22 * escala, { color: GRIS, radio: 8, alfa: alfa * 0.5, brillo: 0, alfaRelleno: 0.03, ancho: 1 }));
  for (let i = 0; i < n; i++) {
    const on = s.includes(i), apaga = i === esp ? apagaEsp : 0;
    P.push(luz(x0 + i * d, y, { r: (on ? 4 : 2.2) * escala, color: on ? mezcla(ORO, GRIS, apaga * 0.7) : GRIS, alfa: alfa * (on ? 1 - apaga * 0.4 : 0.5), brillo: on ? 8 : 0 }));
    if (i === esp && anilloEsp > 0) P.push(circulo(x0 + i * d, y, 7 * escala, { color: CIAN, ancho: 1.2, alfa: alfa * anilloEsp }));
  }
}

/** El triángulo de Pascal hasta la fila n, con (n, k) en oro y sus dos padres marcados. */
export function triangulo(P, n, k, alfa, { cx = 550, y0 = 110, dx = 64, dy = 62 } = {}) {
  for (let f = 0; f <= n; f++) for (let j = 0; j <= f; j++) {
    const x = cx + (j - f / 2) * dx, y = y0 + f * dy;
    const meta = f === n && j === k, padre = f === n - 1 && (j === k || j === k - 1);
    const ap = alfa * ev(alfa, f / (n + 1) * 0.6, f / (n + 1) * 0.6 + 0.4);
    P.push(texto(x, y, String(combinaciones(f, j)), { tam: meta ? 26 : padre ? 22 : 18, color: meta ? ORO : padre ? (j === k ? VIOLETA : CIAN) : GRIS, alfa: ap, brillo: meta ? 14 : padre ? 8 : 0 }));
  }
  if (n >= 1) {
    const yM = y0 + n * dy, yP = y0 + (n - 1) * dy, xM = cx + (k - n / 2) * dx;
    for (const j of [k - 1, k]) if (j >= 0 && j <= n - 1) {
      const xP = cx + (j - (n - 1) / 2) * dx;
      P.push(linea([mix(xP, xM, 0.2), mix(yP, yM, 0.25)], [mix(xP, xM, 0.78), mix(yP, yM, 0.72)], { color: j === k ? VIOLETA : CIAN, ancho: 2, alfa: alfa, brillo: 6 }));
    }
  }
}

export default {
  id: '8-4-pascal',
  titulo: 'Con él o sin él',
  origen: 'Segunda propiedad de los coeficientes en la Conferencia 8: la fórmula de Pascal, demostrada fijando un elemento.',
  pregunta: 'En el triángulo de Pascal, cada número es la suma de los dos que tiene encima. ¿Por qué? ¿Qué tienen que ver los subconjuntos con eso?',
  puente: 'Las dos primeras propiedades parten los subconjuntos en grupos. La tercera hace otra cosa: añade un líder al comité y lo cuenta de tres formas.',
  escena: {
    id: 'pascal', W: 1100, H: 620,
    entradas: [
      { id: 'n', etiqueta: 'elementos $n$', min: 2, max: 6, valor: 5 },
      { id: 'k', etiqueta: 'tamaño $k$', min: 1, max: 5, valor: 2, maxDe: (e) => e.n - 1 },
    ],
    pasos: [
      { dur: 2800, texto: 'Todos los subconjuntos de tamaño $k$ de un conjunto de $n$. Cada ficha es uno: los puntos <span class="o">encendidos</span> son sus elementos.' },
      { dur: 2400, texto: 'Fíjate en <em>un</em> elemento concreto, el último, marcado en <span class="c">cian</span>. Llamémoslo $a_i$.' },
      { dur: 3600, texto: 'Cada subconjunto, o <b>no tiene</b> a $a_i$ (izquierda), o <b>sí lo tiene</b> (derecha). Nunca las dos cosas: es una partición.' },
      { dur: 4000, texto: 'Sin $a_i$: hay que elegir los $k$ entre los otros $n - 1$, <span class="v">$\\binom{n-1}{k}$</span>. Con $a_i$: ya está dentro, faltan $k - 1$ entre los otros $n - 1$, <span class="c">$\\binom{n-1}{k-1}$</span>.' },
      { dur: 4200, texto: 'Es la regla del triángulo: <span class="o">$\\binom{n}{k}$</span> es la suma de los dos que tiene encima. Cada número sabe cuántos subconjuntos <em>con</em> y <em>sin</em> el último hay.' },
    ],
    primitivas({ q, paso, e }) {
      const n = e.n, k = Math.min(e.k, n - 1), P = [], todos = subconjuntos(n, k), esp = n - 1;
      const sin = todos.filter((s) => !s.includes(esp)), con = todos.filter((s) => s.includes(esp));
      const fw = n * 13 + 30, fh = 34, escala = 1.25;
      const g0 = enRejilla(todos.length, 80, 1020, 120, 480, fw * escala, fh * escala);
      const gS = enRejilla(sin.length, 60, 520, 150, 470, fw * escala, fh * escala), gC = enRejilla(con.length, 580, 1040, 150, 470, fw * escala, fh * escala);
      const separa = paso >= 2 ? ev(q(2), 0, 0.8) : 0, fuera = paso >= 4 ? ev(q(4), 0, 0.4) : 0;
      let iS = 0, iC = 0;
      todos.forEach((s, i) => {
        const tiene = s.includes(esp), dest = tiene ? gC[iC++] : gS[iS++];
        const [x, y] = [mix(g0[i][0], dest[0], separa), mix(g0[i][1], dest[1], separa)];
        ficha(P, x, y, n, s, { alfa: ev(q(0), (i / todos.length) * 0.6, (i / todos.length) * 0.6 + 0.3) * (1 - fuera), esp, anilloEsp: paso >= 1 ? ev(q(1), 0, 0.5) : 0, apagaEsp: tiene && paso >= 3 ? ev(q(3), 0, 0.5) : 0, escala });
      });
      const zonas = separa * (1 - fuera);
      P.push(texto(290, 120, `SIN ${L[esp]}`, { tam: 13, color: VIOLETA, espaciado: 1.4, alfa: zonas }));
      P.push(texto(810, 120, `CON ${L[esp]}`, { tam: 13, color: CIAN, espaciado: 1.4, alfa: zonas }));
      if (paso >= 2) {
        P.push(texto(290, 500, `${sin.length} subconjuntos`, { tam: 16, color: VIOLETA, alfa: ev(q(2), 0.6, 1) * (1 - fuera) }));
        P.push(texto(810, 500, `${con.length} subconjuntos`, { tam: 16, color: CIAN, alfa: ev(q(2), 0.6, 1) * (1 - fuera) }));
      }
      if (paso === 3) {
        const a = Math.max(0.001, ev(q(3), 0.3, 0.8));
        P.push(tex(290, 540, R`\text{elegir } ${k} \text{ de } ${n - 1}:\ \binom{${n - 1}}{${k}}`, { clave: 'izq', tam: 21, color: VIOLETA, alfa: a }));
        P.push(tex(810, 540, R`${L[esp]} \text{ ya está; } ${k - 1} \text{ de } ${n - 1}:\ \binom{${n - 1}}{${k - 1}}`, { clave: 'der', tam: 21, color: CIAN, alfa: a }));
      }
      if (paso >= 3) P.push(tex(550, 590, R`\binom{${n}}{${k}} = \binom{${n - 1}}{${k}} + \binom{${n - 1}}{${k - 1}} = ${sin.length} + ${con.length} = ${todos.length}`, { clave: 'suma', tam: 24, color: ORO, brillo: 8, alfa: Math.max(0.001, paso === 3 ? ev(q(3), 0.6, 1) : 1) }));
      if (paso === 4) triangulo(P, n, k, fuera, { y0: 90, dy: Math.min(70, 400 / n) });
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $n$ y $k$ y mira el paso 3: las dos zonas suman siempre el total.</li><li>En la zona derecha, el punto cian se apaga en el paso 4: ya no hay que elegirlo, viene puesto.</li><li>En el triángulo del paso 5, el número de oro es el total, el violeta es la zona izquierda y el cian la derecha.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Escoge un elemento cualquiera y pregúntale a cada subconjunto: ¿lo tienes o no? Los que no lo tienen se forman con los demás elementos. Los que sí lo tienen solo necesitan $k - 1$ elementos más.' },
    { tipo: 'ejemplo', texto: 'De $\\{a, b, c, d, e\\}$, subconjuntos de 2, fijándonos en la $e$:', tabla: [['Sin e', 'ab, ac, ad, bc, bd, cd → 6'], ['Con e', 'ae, be, ce, de → 4'], ['Total', '10']], cierre: '$\\binom{5}{2} = \\binom{4}{2} + \\binom{4}{1} = 6 + 4 = 10$.' },
    { tipo: 'simbolos', intro: 'La fórmula, término a término.', piezas: [
      { tex: R`\binom{n-1}{k}`, dice: 'Los que <em>no</em> tienen a $a_i$: los $k$ salen de los $n - 1$ restantes.' },
      { tex: R`\binom{n-1}{k-1}`, dice: 'Los que <em>sí</em> tienen a $a_i$: $a_i$ viene fijo y faltan $k - 1$ de los $n - 1$ restantes.' },
    ], todo: R`\binom{n}{k} = \binom{n-1}{k} + \binom{n-1}{k-1}`, lee: '«Los subconjuntos sin él, más los subconjuntos con él».' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Propiedad 2', tex: '$$\\binom{n}{k} = \\binom{n-1}{k} + \\binom{n-1}{k-1}$$' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Fórmula de Pascal', plan: 'Partir los subconjuntos en dos grupos, según si contienen un elemento fijo, y contar cada grupo.', pasos: [
      { texto: '$\\binom{n}{k}$ es la cantidad de subconjuntos de tamaño $k$ que pueden obtenerse de un conjunto con cardinalidad $n$.', porque: 'Definición.' },
      { texto: 'Esta cantidad es también igual a la cantidad de subconjuntos de tamaño $k$ en la que no aparece un elemento $a_i$ más la cantidad de conjuntos del mismo tamaño en los que sí aparece.', porque: 'Principio de la suma: «aparece» y «no aparece» son casos disjuntos que cubren todos los subconjuntos.' },
      { texto: 'La cantidad de conjuntos en los que no aparece $a_i$ es igual a $\\binom{n-1}{k}$.', porque: 'Son los subconjuntos de tamaño $k$ del conjunto sin $a_i$, que tiene $n - 1$ elementos.' },
      { texto: 'La cantidad de conjuntos en los que sí aparece $a_i$ es igual a $\\binom{n-1}{k-1}$.', porque: 'Quitando $a_i$ de cada uno queda un subconjunto de tamaño $k - 1$ de los otros $n - 1$, y añadiéndolo se vuelve. Es una biyección.' },
      { texto: 'Luego $\\binom{n}{k} = \\binom{n-1}{k} + \\binom{n-1}{k-1}$.', porque: 'Sumando los dos casos.' },
    ] },
    { tipo: 'nota', titulo: 'Para qué sirve', texto: 'Con esta fórmula se calcula cualquier $\\binom{n}{k}$ sumando, sin factoriales: es el triángulo de Pascal. Y es la herramienta de las demostraciones por inducción sobre $n$: el palo de hockey (parada 6) y muchas de la Clase práctica 8 se apoyan en ella.' },
  ],
  tecnicas: [
    { titulo: 'Fija un elemento', texto: 'Para contar subconjuntos (o palabras, o caminos), fíjate en un elemento concreto y separa los casos en que está y en que no está. Cada caso suele ser el mismo problema pero más pequeño.' },
    { titulo: 'Quitar y poner es una biyección', texto: 'Los subconjuntos que contienen a $x$ están en biyección con los subconjuntos del resto, quitando $x$. Es la forma rigurosa de decir «$x$ ya está, faltan los demás».' },
  ],
  retos: [
    { id: 'fila-7', tipo: 'calcular', enunciado: 'Sabiendo que $\\binom{7}{3} = 35$ y $\\binom{7}{4} = 35$, ¿cuánto vale $\\binom{8}{4}$?', respuesta: 70, pistas: ['$\\binom{8}{4} = \\binom{7}{4} + \\binom{7}{3}$.'], explicacion: '$35 + 35 = 70$.' },
    { id: 'con-a', tipo: 'calcular', enunciado: 'De 10 personas, ¿cuántos comités de 4 incluyen a Ana?', respuesta: 84, pistas: ['Ana ya está; faltan 3 de las otras 9.'], explicacion: '$\\binom{9}{3} = 84$.' },
    { id: 'mitad', tipo: 'manipular', enunciado: 'En la escena, busca $n$ y $k$ con el mismo número de fichas a la izquierda y a la derecha.', cumple: (e) => { const k = Math.min(e.k, e.n - 1); return combinaciones(e.n - 1, k) === combinaciones(e.n - 1, k - 1); }, pendiente: (e) => { const k = Math.min(e.k, e.n - 1); return `Ahora: ${combinaciones(e.n - 1, k)} sin y ${combinaciones(e.n - 1, k - 1)} con.`; }, pistas: ['$\\binom{n-1}{k} = \\binom{n-1}{k-1}$ cuando $k + (k - 1) = n - 1$.'], explicacion: 'Por la simetría, cuando $n = 2k$ las dos mitades son iguales.' },
    { id: 'que-se-fija', tipo: 'elegir', enunciado: 'En la demostración, ¿por qué los subconjuntos que contienen a $a_i$ son $\\binom{n-1}{k-1}$?', opciones: ['Porque $a_i$ ya ocupa un lugar y los demás $k - 1$ salen de los otros $n - 1$', 'Porque se quita un elemento de cada lado', 'Porque hay $k - 1$ formas de colocar $a_i$', 'Porque es la mitad de $\\binom{n}{k}$'], correcta: 0, explicacion: 'Quitar $a_i$ de esos subconjuntos da, exactamente una vez, cada subconjunto de tamaño $k - 1$ de los otros $n - 1$.' },
    { id: 'induccion', tipo: 'demostrar', enunciado: 'Usa la fórmula de Pascal para demostrar por inducción que $\\sum_{k=0}^{n} \\binom{n}{k} = 2^n$.', pistas: ['Cada $\\binom{n-1}{j}$ aparece en dos términos de la fila $n$.'], solucion: [
      { texto: 'Para $n = 0$: $\\binom{0}{0} = 1 = 2^0$.', porque: 'Caso base.' },
      { texto: '$\\sum_k \\binom{n}{k} = \\sum_k \\binom{n-1}{k} + \\sum_k \\binom{n-1}{k-1}$.', porque: 'Pascal en cada término.' },
      { texto: 'Cada suma de la derecha recorre toda la fila $n - 1$, que suma $2^{n-1}$ por hipótesis. Total: $2 \\cdot 2^{n-1} = 2^n$.', porque: 'Los términos fuera de rango valen 0.' },
      { texto: 'Lectura combinatoria: cada subconjunto de los $n - 1$ primeros se extiende de dos formas, sin o con el último.', porque: 'Es la misma partición de la demostración de Pascal.' },
    ] },
  ],
};
