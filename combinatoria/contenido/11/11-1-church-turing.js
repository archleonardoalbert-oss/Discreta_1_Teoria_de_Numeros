import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { codigo, ovalo } from './dibujos.js';

const R = String.raw;
const MODELOS = [
  { n: 'Cálculo lambda', q: 'Church', c: VIOLETA, ej: R`\lambda x.\,x+1` },
  { n: 'Funciones recursivas', q: 'Gödel y Kleene', c: CIAN, ej: R`f(n+1) = g(f(n))` },
  { n: 'Reescritura de cadenas', q: 'Post', c: ROSA, ej: R`ab \to ba` },
  { n: 'Máquinas', q: 'Turing, 1936', c: ORO, ej: R`\delta(q, s)` },
];
const MODERNOS = ['RAM', 'C', 'Python', 'C#', 'JavaScript'];
/** Las tuplas (x, y, z) en orden de «tamaño»: así se recorren todas, y una raíz, si existe, aparece algún día. */
const memoT = new Map();
function tuplas(n) {
  if (memoT.has(n)) return memoT.get(n);
  const out = [];
  memoT.set(n, out);
  for (let s = 0; out.length < n; s++) for (let x = -s; x <= s; x++) for (let y = -s; y <= s; y++) for (const z of [s - Math.abs(x) - Math.abs(y), -(s - Math.abs(x) - Math.abs(y))]) {
    if (Math.abs(x) + Math.abs(y) + Math.abs(z) === s && !out.some((t) => t[0] === x && t[1] === y && t[2] === z)) out.push([x, y, z]);
    if (out.length >= n) return out;
  }
  return out;
}
const pol = ([x, y, z]) => 3 * x * x - 2 * x * y - y * y * z;

export default {
  id: '11-1-church-turing',
  titulo: 'La tesis de Church-Turing',
  origen: 'La sección 1 de la Conferencia 10: la equivalencia de los modelos de cómputo, la tesis de Church-Turing, los tres niveles de descripción y el décimo problema de Hilbert.',
  pregunta: '¿De verdad una máquina tan pobre, que solo cambia un símbolo y se mueve una casilla, puede hacer todo lo que hace una computadora? ¿Y cómo se podría demostrar algo así?',
  puente: 'Si las máquinas de Turing son «los algoritmos», tiene sentido preguntar si un algoritmo puede leer a otro. La próxima parada escribe una máquina como una cadena de ceros y unos.',
  escena: {
    id: 'church-turing', W: 1100, H: 620,
    pasos: [
      { dur: 4200, texto: 'En los años 30 no había computadoras, pero sí una pregunta: ¿qué significa «calcular mediante un procedimiento mecánico»? Cuatro personas dieron cuatro respuestas que no se parecían en nada.' },
      { dur: 4800, texto: 'Y resultaron <b>equivalentes</b>: cada una calcula exactamente las mismas funciones que las demás. Las cuatro clases de funciones son <span class="o">la misma</span>.' },
      { dur: 4200, texto: 'Lo mismo pasó con todo lo inventado después: las máquinas de acceso aleatorio, C, Python, C#… Ninguno calcula nada que una máquina de Turing no pueda calcular. Solo van más rápido.' },
      { dur: 5200, texto: '<b>Tesis de Church-Turing</b>: todo lo que puede calcularse mediante un algoritmo puede calcularse con una máquina de Turing. Es una tesis, no un teorema: un lado (el algoritmo «intuitivo», <span class="r">sin borde preciso</span>) no tiene definición matemática.' },
      { dur: 5000, texto: 'Para qué sirve: <em>licencia para describir a alto nivel</em>. La misma máquina de $0^n1^n$ se puede dar como tabla (formal), contando qué hace el cabezal (implementación) o como algoritmo en español (alto nivel). Las tres valen.' },
      { dur: 6200, texto: 'Y para los <em>resultados negativos</em>. Hilbert pidió en 1900 un proceso para saber si un polinomio entero tiene raíz entera. Probar todas las tuplas encuentra la raíz si existe… pero si no existe, nunca para. En 1970 Matiyasévich demostró que ese proceso <span class="r">no existe</span>.' },
    ],
    primitivas({ q, paso }) {
      const P = [];
      if (paso <= 2) {
        const junta = paso >= 1 ? ev(q(1), 0.15, 0.85) : 0;
        MODELOS.forEach((m, i) => {
          const x0 = 175 + i * 250, x = mix(x0, 550, junta), y = mix(260, 330, junta), a = ev(q(0), i * 0.15, i * 0.15 + 0.35);
          ovalo(P, x, y, mix(105, 190, junta), mix(105, 150, junta), { color: mezcla(m.c, ORO, junta), alfa: a * (1 - 0.6 * junta) + 0.4 * junta * a, relleno: 0.05, brillo: 8 });
          if (junta < 0.6) {
            P.push(texto(x0, 145, m.n, { tam: 16, color: m.c, alfa: a * (1 - junta * 1.6), peso: 600 }));
            P.push(texto(x0, 168, m.q, { tam: 13, color: GRIS, alfa: a * (1 - junta * 1.6) }));
            P.push(tex(x0, 262, m.ej, { clave: `ej${i}`, tam: 20, color: m.c, alfa: Math.max(0.001, a * (1 - junta * 1.6)) }));
          }
        });
        if (junta > 0.5) P.push(texto(550, 330, 'las funciones calculables', { tam: 22, color: ORO, alfa: ev(junta, 0.6, 1), brillo: 10 }));
        if (paso === 2) MODERNOS.forEach((m, i) => {
          const u = ev(q(2), i * 0.13, i * 0.13 + 0.4), x0 = 120 + i * 215, y0 = 560;
          const ang = (i / MODERNOS.length) * Math.PI * 2 - Math.PI / 2, xf = 550 + Math.cos(ang) * 110, yf = 330 + Math.sin(ang) * 85;
          P.push(texto(mix(x0, xf, u), mix(y0, yf, u), m, { tam: mix(18, 14, u), color: mix(1, 0, u) > 0.5 ? TEXTO : CIAN, alfa: 1, brillo: u > 0.9 ? 6 : 0 }));
        });
        return P;
      }
      if (paso === 3) {
        const a = ev(q(3), 0, 0.4);
        // la nube del «algoritmo» intuitivo: borde que tiembla, sin línea nítida
        for (let k = 0; k < 3; k++) {
          const pts = []; for (let i = 0; i <= 80; i++) { const ang = (i / 80) * Math.PI * 2, r = 130 + 10 * Math.sin(ang * 5 + k + q(3) * 6) + 7 * Math.sin(ang * 3 - k * 2); pts.push([300 + r * Math.cos(ang), 300 + r * 0.8 * Math.sin(ang)]); }
          P.push(trazo(pts, { color: ROSA, ancho: 1, alfa: a * 0.35, discontinua: [4, 6] }));
        }
        P.push(texto(300, 290, 'algoritmo', { tam: 24, color: ROSA, alfa: a }));
        P.push(texto(300, 320, 'idea intuitiva', { tam: 14, color: GRIS, alfa: a }));
        ovalo(P, 800, 300, 135, 105, { color: ORO, alfa: ev(q(3), 0.2, 0.5), brillo: 14 });
        P.push(texto(800, 290, 'máquina de Turing', { tam: 22, color: ORO, alfa: ev(q(3), 0.2, 0.5) }));
        P.push(texto(800, 320, 'definición precisa', { tam: 14, color: GRIS, alfa: ev(q(3), 0.2, 0.5) }));
        P.push(texto(550, 300, '=', { tam: 48, color: BLANCO, alfa: ev(q(3), 0.45, 0.7), brillo: 8 }));
        P.push(texto(550, 480, '¿Por qué creerla? Noventa años de modelos equivalentes, y ningún contraejemplo.', { tam: 16, color: TEXTO, alfa: ev(q(3), 0.7, 1) }));
        P.push(texto(550, 510, 'Ojo: habla de qué se puede calcular, no de cuán rápido.', { tam: 15, color: GRIS, alfa: ev(q(3), 0.8, 1) }));
        return P;
      }
      if (paso === 4) {
        const niveles = [
          { t: 'FORMAL', d: 'la tabla de transiciones', l: ['q0  0 → X, +1, q1', 'q0  X → X, +1, q0', 'q1  1 → X, −1, q2', '…  (9 reglas)'] },
          { t: 'IMPLEMENTACIÓN', d: 'qué hace el cabezal', l: ['tacha el primer 0,', 'corre hasta el primer 1,', 'lo tacha y vuelve al', 'principio…'] },
          { t: 'ALTO NIVEL', d: 'el algoritmo, sin cinta', l: ['M = «Con entrada w:', ' 1. Si hay un 0 tras un 1, rechazar.', ' 2. Tachar un 0 y un 1, repetir.', ' 3. Si no sobra nada, aceptar.»'] },
        ];
        niveles.forEach((n, i) => {
          const a = ev(q(4), i * 0.25, i * 0.25 + 0.3), x = 70 + i * 335;
          P.push(texto(x + 150, 120, n.t, { tam: 14, color: [GRIS, CIAN, ORO][i], alfa: a, espaciado: 1.5 }));
          P.push(texto(x + 150, 144, n.d, { tam: 13, color: GRIS, alfa: a }));
          codigo(P, x + 14, 210, n.l, { alfa: a, tam: 13, ancho: 300, dy: 26 });
          if (i < 2) P.push(texto(x + 318, 250, '→', { tam: 26, color: GRIS, alfa: ev(q(4), i * 0.25 + 0.2, i * 0.25 + 0.4) }));
        });
        P.push(texto(550, 450, 'Gracias a la tesis, si un procedimiento es claramente un algoritmo, existe una MT que lo hace:', { tam: 16, color: TEXTO, alfa: ev(q(4), 0.8, 1) }));
        P.push(texto(550, 476, 'ya no hace falta dibujar sus estados.', { tam: 16, color: TEXTO, alfa: ev(q(4), 0.8, 1) }));
        P.push(texto(550, 520, '⟨O⟩ = el objeto O escrito como cadena (un número, un grafo, ¡otra máquina!)', { tam: 15, color: VIOLETA, alfa: ev(q(4), 0.9, 1) }));
        return P;
      }
      // Hilbert: se recorren las tuplas y se evalúa el polinomio
      const ts = tuplas(260), raiz = ts.findIndex((t) => pol(t) === 7), n = Math.max(1, Math.round(ev(q(5), 0.05, 0.7) * (raiz + 1)));
      P.push(tex(550, 90, R`3x^2 - 2xy - y^2 z = 7`, { clave: 'pol', tam: 30, color: VIOLETA, brillo: 6 }));
      const vistos = ts.slice(0, n); // la búsqueda se detiene al encontrar la raíz
      vistos.slice(-60).forEach((t, i, arr) => {
        const k = ts.indexOf(t), col = k === raiz ? ORO : GRIS, x = 90 + (i % 10) * 92, y = 160 + Math.floor(i / 10) * 40;
        P.push(texto(x, y, `(${t.join(',')})`, { tam: 12, mono: true, color: col, alfa: k === raiz ? 1 : 0.7, brillo: k === raiz ? 10 : 0, ancla: 'l' }));
      });
      const hallada = n > raiz;
      const [rx, ry, rz] = ts[raiz];
      P.push(texto(550, 430, hallada ? `encontrada: (${rx}, ${ry}, ${rz}) → 3·${rx * rx} − 2·(${rx})·${ry} − ${ry * ry}·${rz} = 7   (otra raíz distinta de la (1, 2, −2) de la conferencia)` : `probando la tupla ${n}…`, { tam: 18, color: hallada ? ORO : GRIS, brillo: hallada ? 8 : 0 }));
      P.push(texto(550, 480, 'Si el polinomio no tiene raíz entera, la búsqueda no termina nunca, y no hay forma de saber cuándo rendirse.', { tam: 15, color: ROSA, alfa: ev(q(5), 0.8, 1) }));
      P.push(texto(550, 510, '1970, Matiyasévich: no existe ningún algoritmo que decida si hay raíz. Para probar que algo no existe, hacía falta definirlo.', { tam: 15, color: TEXTO, alfa: ev(q(5), 0.88, 1) }));
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 2, mira cómo los cuatro óvalos se funden en uno: son cuatro definiciones de lo mismo.</li><li>En el paso 4, el borde rosa del «algoritmo» tiembla: no tiene definición matemática, por eso la igualdad es una tesis.</li><li>En el paso 6, la búsqueda encuentra primero la raíz (−1, 2, 0): el polinomio tiene más de una, y la (1, 2, −2) de la conferencia aparecería después.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Nadie puede demostrar que las máquinas de Turing capturan «todos los algoritmos», porque «algoritmo» no tiene definición matemática. Pero todo modelo de cálculo razonable que se ha inventado ha resultado equivalente, así que se acepta como definición: algoritmo = máquina de Turing.' },
    { tipo: 'ejemplo', texto: 'Dos consecuencias prácticas:', tabla: [['Describir a alto nivel', 'si un procedimiento es claramente un algoritmo, existe una MT que lo hace'], ['Resultados negativos universales', 'si ninguna MT lo resuelve, ningún programa en ningún lenguaje lo resuelve']], cierre: 'La segunda es la que hará importante el problema de la parada.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Tesis de Church-Turing', tex: 'Todo lo que puede calcularse mediante un algoritmo (un procedimiento mecánico, finito y preciso) puede calcularse con una máquina de Turing.', lee: 'Dicho en una línea: noción intuitiva de algoritmo = máquina de Turing.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: '¿Por qué «tesis» y no «teorema»?', tex: 'Un teorema relaciona objetos matemáticos, y aquí uno de los dos lados (el «algoritmo» en sentido intuitivo) no tiene definición matemática: precisamente es lo que queremos definir. Lo que sí tenemos es evidencia abrumadora: (i) todos los modelos razonables propuestos en noventa años han resultado equivalentes; (ii) nadie ha exhibido jamás un procedimiento que merezca llamarse algoritmo y que una MT no pueda simular. Ojo: la tesis habla de qué se puede calcular, no de cuán rápido.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Tres niveles de descripción', tex: 'Distinguiremos tres niveles de descripción: <b>formal</b> (la tabla o el grafo de transiciones), <b>de implementación</b> (en español: cómo se mueve el cabezal y qué marca en la cinta) y <b>de alto nivel</b> (en español o pseudocódigo: el algoritmo, sin mencionar la cinta). En estas descripciones <em>aceptar</em> significa «detenerse en un estado final» y <em>rechazar</em>, «detenerse en un estado no final». Escribiremos $\\langle O \\rangle$ para la codificación como cadena de un objeto $O$ y $\\langle O_1, \\ldots, O_k \\rangle$ para la codificación conjunta de varios objetos.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Un ejemplo histórico', tex: 'En 1900 David Hilbert pidió «un proceso» para determinar si un polinomio con coeficientes enteros tiene alguna raíz entera; por ejemplo, $3x^2 - 2xy - y^2z = 7$ la tiene: $x = 1$, $y = 2$, $z = -2$. Buscar una raíz probando todas las tuplas de enteros es fácil, y si existe la encontraremos; pero ¿cuándo dejamos de buscar si no existe? En 1970 Yuri Matiyasévich demostró que el proceso que pedía Hilbert no existe. Para demostrar que algo no existe hace falta una definición precisa de ese algo: eso es exactamente lo que aporta la tesis de Church-Turing.' },
    { tipo: 'nota', titulo: 'Ya lo viste en pequeño', texto: 'En el Libro X, añadir cintas o no determinismo no permitía reconocer ni un lenguaje nuevo. Es la misma tesis a escala de juguete: cambiar el modelo no cambia lo que se puede calcular.' },
  ],
  tecnicas: [
    { titulo: 'Describir a alto nivel con permiso', texto: 'En las demostraciones de esta conferencia las máquinas se dan en español: «simular M con w; si se detiene, aceptar». La tesis garantiza que existen; no hace falta su tabla.' },
    { titulo: 'Buscar no es decidir', texto: 'Probar candidatos uno a uno da un procedimiento que dice «sí» cuando encuentra algo, pero puede no decir nunca «no». Es el patrón de todo lo «reconocible pero no decidible».' },
  ],
  retos: [
    { id: 'raiz', tipo: 'calcular', enunciado: 'Comprueba la raíz de la conferencia: ¿cuánto vale $3x^2 - 2xy - y^2z$ con $x = 1$, $y = 2$, $z = -2$?', respuesta: 7, pistas: ['$3 - 4 + 8$.'], explicacion: '$3 \\cdot 1 - 2 \\cdot 1 \\cdot 2 - 4 \\cdot (-2) = 3 - 4 + 8 = 7$.' },
    { id: 'anio', tipo: 'calcular', enunciado: '¿Cuántos años pasaron entre la pregunta de Hilbert y la respuesta de Matiyasévich?', respuesta: 70, pistas: ['1900 y 1970.'], explicacion: '70 años.' },
    { id: 'tesis', tipo: 'elegir', enunciado: '¿Por qué la tesis de Church-Turing no se puede demostrar?', opciones: ['Porque «algoritmo» en sentido intuitivo no es un objeto matemático', 'Porque es falsa', 'Porque nadie lo ha intentado', 'Porque las máquinas de Turing son infinitas'], correcta: 0, explicacion: 'Un teorema relaciona objetos definidos; uno de los lados no lo está.' },
    { id: 'velocidad', tipo: 'elegir', enunciado: 'Una computadora moderna es millones de veces más rápida que una máquina de Turing. ¿Qué dice la tesis sobre eso?', opciones: ['Nada: habla de qué se calcula, no de cuánto tarda', 'Que la tesis es falsa', 'Que la MT no puede simularla', 'Que la computadora calcula más funciones'], correcta: 0, explicacion: 'Calculan exactamente las mismas funciones.' },
    { id: 'buscar', tipo: 'demostrar', enunciado: 'Explica por qué el lenguaje de los polinomios enteros que tienen raíz entera es «reconocible» (hay un procedimiento que dice sí cuando la hay), usando la búsqueda de la escena.', pistas: ['Las tuplas de enteros se pueden poner en fila.'], solucion: [
      { texto: 'Las tuplas de enteros se pueden listar todas: por orden de $|x_1| + \\cdots + |x_n|$, y dentro de cada valor hay un número finito.', porque: 'Es la fila de la escena.' },
      { texto: 'El procedimiento evalúa el polinomio en cada tupla, en ese orden, y responde «sí» al encontrar una raíz.', porque: 'Evaluar un polinomio es un cálculo finito.' },
      { texto: 'Si hay raíz, está en algún lugar finito de la lista y el procedimiento la encuentra. Si no la hay, no se detiene: solo garantiza el «sí».', porque: 'Matiyasévich prueba que ningún procedimiento garantiza también el «no».' },
    ] },
  ],
};
