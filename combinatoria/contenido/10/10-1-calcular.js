import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, mezcla } from '../../motor/colores.js';
import { caja, circulo, linea, luz, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { cadenas } from '../../nucleo/turing.js';

const R = String.raw;
const esCuadrado = (x) => Number.isInteger(Math.sqrt(x));
/** El procedimiento de la raíz: probar y = 0, 1, 2… hasta que y · y = x. Si x no es un cuadrado, no para nunca. */
const intentos = (x) => (esCuadrado(x) ? Math.sqrt(x) + 1 : Infinity);

/** La caja del procedimiento: entra X, gira un contador de pasos y sale la respuesta (o no sale). */
function procedimiento(P, x, y, { entrada, salida, pasos, t, alfa = 1, nunca = false, etiqueta = 'P' }) {
  const w = 200, h = 120, gira = nunca ? t * 14 : Math.min(t, 0.75) / 0.75;
  P.push(caja(x - w / 2, y - h / 2, w, h, { color: nunca && t > 0.5 ? ROSA : CIAN, radio: 18, alfa, alfaRelleno: 0.07, brillo: 14 }));
  P.push(texto(x, y - h / 2 + 18, `procedimiento ${etiqueta}`, { tam: 13, color: CIAN, alfa, espaciado: 1 }));
  // engranaje: un anillo de luces que gira
  for (let i = 0; i < 10; i++) { const ang = (i / 10) * Math.PI * 2 + gira * Math.PI * 2; P.push(luz(x + Math.cos(ang) * 26, y + 8 + Math.sin(ang) * 26, { r: 3, color: i === 0 ? ORO : GRIS, alfa: alfa * (i === 0 ? 1 : 0.5), brillo: i === 0 ? 10 : 0 })); }
  const n = nunca ? Math.floor(t * 40) : Math.round(ev(t, 0, 0.75) * pasos);
  P.push(texto(x, y + 8, nunca ? `${n}…` : String(n), { tam: 16, color: nunca ? ROSA : BLANCO, alfa }));
  P.push(texto(x, y + h / 2 - 14, 'pasos', { tam: 11, color: GRIS, alfa }));
  // entra la entrada
  const ent = ev(t, 0, 0.2);
  P.push(texto(mix(x - 330, x - w / 2 - 70, ent), y, entrada, { tam: 22, color: VIOLETA, alfa: alfa * (1 - ev(t, 0.2, 0.3) * 0.4), brillo: 6 }));
  P.push(linea([x - w / 2 - 30, y], [x - w / 2, y], { color: GRIS, ancho: 1.4, alfa }));
  P.push(linea([x + w / 2, y], [x + w / 2 + 30, y], { color: GRIS, ancho: 1.4, alfa }));
  if (!nunca && t > 0.75) P.push(texto(mix(x + w / 2 + 40, x + w / 2 + 90, ev(t, 0.75, 1)), y, salida, { tam: 24, color: ORO, alfa: alfa * ev(t, 0.75, 0.95), brillo: 12, ancla: 'l' }));
  if (nunca && t > 0.5) P.push(texto(x + w / 2 + 50, y, '∞  no responde', { tam: 18, color: ROSA, alfa: alfa * ev(t, 0.5, 0.7), ancla: 'l' }));
}

export default {
  id: '10-1-calcular',
  titulo: '¿Qué es calcular?',
  origen: 'El arranque de la Conferencia 9: funciones calculables y parcialmente calculables, alfabetos, cadenas, lenguajes, y mecanismos que generan o reconocen.',
  pregunta: '¿Qué problemas se pueden resolver con un algoritmo? Antes de responder hay que decir qué es un «problema» y qué es «resolverlo». La conferencia lo convierte en calcular una función.',
  puente: 'Ya sabemos qué se quiere: un procedimiento mecánico. La próxima parada lo construye pieza a pieza: una cinta, un cabezal y unas reglas.',
  escena: {
    id: 'calcular', W: 1100, H: 620,
    entradas: [{ id: 'x', etiqueta: 'entrada $x$ (paso 3)', min: 0, max: 15, valor: 9 }],
    pasos: [
      { dur: 3800, texto: 'Un <b>problema</b> es calcular una función $f : \\mathbb{N}^n \\to \\mathbb{N}$. Por ejemplo $f(x, y) = x + y$. Un <span class="c">procedimiento mecánico</span> recibe $X = (3, 4)$, da un número finito de pasos y responde <span class="o">7</span>.' },
      { dur: 3400, texto: '$f$ es <b>calculable</b> si responde con <em>toda</em> entrada: es total (cada casilla tiene respuesta) y el procedimiento siempre termina.' },
      { dur: 5200, texto: 'Ahora el procedimiento «busca $y$ con $y \\cdot y = x$, probando $y = 0, 1, 2, \\ldots$». Si $x$ es un cuadrado, lo encuentra y para. Si no, <span class="r">sigue buscando para siempre</span>. Calcula $\\sqrt{x}$ solo donde existe: es <b>parcialmente calculable</b>. Mueve $x$.' },
      { dur: 4200, texto: 'Las máquinas trabajan con <b>cadenas</b>: secuencias finitas de símbolos de un <b>alfabeto</b> finito $\\Sigma$. Aquí $\\Sigma = \\{a, b\\}$ y $\\Sigma^*$ son todas las cadenas, empezando por la vacía, $\\varepsilon$. Un <b>lenguaje</b> es un conjunto de cadenas: en <span class="o">oro</span>, las que terminan en a.' },
      { dur: 4600, texto: 'Ante un lenguaje infinito hay dos tipos de mecanismo. Un <span class="v">generador</span> va produciendo sus cadenas una a una. Un <span class="o">reconocedor</span> recibe una cadena y responde <em>sí</em>, pertenece, o <em>no</em>.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      if (paso === 0) procedimiento(P, 550, 300, { entrada: 'X = (3, 4)', salida: 'f(X) = 7', pasos: 7, t: q(0), alfa: ev(q(0), 0, 0.15) });
      if (paso === 1) {
        P.push(texto(550, 80, 'f(x, y) = x + y   ·   cada casilla, una entrada', { tam: 16, color: GRIS }));
        for (let x = 0; x <= 6; x++) for (let y = 0; y <= 4; y++) {
          const i = x * 5 + y, a = ev(q(1), (i / 35) * 0.7, (i / 35) * 0.7 + 0.2), cx = 300 + x * 84, cy = 160 + y * 76;
          P.push(caja(cx - 34, cy - 28, 68, 56, { color: mezcla(CIAN, ORO, a), radio: 10, alfa: 0.4 + 0.6 * a, alfaRelleno: 0.04 + 0.1 * a, brillo: 8 * a }));
          P.push(texto(cx, cy - 8, `(${x},${y})`, { tam: 12, color: GRIS }));
          P.push(texto(cx, cy + 12, String(x + y), { tam: 18, color: ORO, alfa: a, brillo: 6 }));
        }
        P.push(texto(550, 560, 'total: todas responden, en un número finito de pasos', { tam: 16, color: ORO, alfa: ev(q(1), 0.8, 1) }));
      }
      if (paso === 2) {
        // la fila de entradas 0..15: cuadrados en oro, el resto con ∞
        for (let x = 0; x <= 15; x++) {
          const cx = 130 + x * 56, a = ev(q(2), (x / 16) * 0.5, (x / 16) * 0.5 + 0.2), elegido = x === e.x;
          P.push(caja(cx - 24, 70, 48, 72, { color: elegido ? ORO : esCuadrado(x) ? mezcla(CIAN, ORO, 0.4) : ROSA, radio: 9, alfa: (0.5 + 0.5 * a) * (elegido ? 1 : 0.7), alfaRelleno: elegido ? 0.14 : 0.04, brillo: elegido ? 14 : 2 }));
          P.push(texto(cx, 92, String(x), { tam: 16, color: VIOLETA }));
          P.push(texto(cx, 122, esCuadrado(x) ? String(Math.sqrt(x)) : '∞', { tam: 16, color: esCuadrado(x) ? ORO : ROSA, alfa: a }));
        }
        P.push(texto(80, 92, 'x', { tam: 14, color: GRIS, ancla: 'r' })); P.push(texto(80, 122, '√x', { tam: 14, color: GRIS, ancla: 'r' }));
        const x = e.x, n = intentos(x);
        procedimiento(P, 550, 330, { entrada: `x = ${x}`, salida: `√${x} = ${Math.sqrt(x)}`, pasos: n, t: q(2), nunca: !esCuadrado(x), etiqueta: 'busca y' });
        // los intentos y = 0, 1, 2…
        const vistos = esCuadrado(x) ? n : Math.min(14, Math.floor(q(2) * 40));
        for (let y = 0; y < Math.min(vistos, 14); y++) {
          const ok = y * y === x, cx = 200 + y * 52, a = esCuadrado(x) ? ev(q(2), (y / n) * 0.75, (y / n) * 0.75 + 0.05) : 1;
          P.push(texto(cx, 470, `${y}·${y}=${y * y}`, { tam: 13, mono: true, color: ok ? ORO : y * y > x ? ROSA : GRIS, alfa: a, brillo: ok ? 10 : 0 }));
        }
        P.push(texto(550, 520, esCuadrado(x) ? `encuentra y = ${Math.sqrt(x)} en ${n} intentos y se detiene` : 'ningún y sirve, pero el procedimiento no lo sabe: sigue probando', { tam: 16, color: esCuadrado(x) ? ORO : ROSA, alfa: ev(q(2), 0.7, 1) }));
        P.push(texto(550, 566, 'Dom(f) = {0, 1, 4, 9}: fuera del dominio, el procedimiento no se detiene', { tam: 15, color: GRIS, alfa: ev(q(2), 0.8, 1) }));
      }
      if (paso === 3) {
        const todas = cadenas('ab', 4), porLargo = [0, 1, 2, 3, 4].map((l) => todas.filter((w) => w.length === l));
        porLargo.forEach((fila, l) => fila.forEach((w, i) => {
          const n = fila.length, dx = Math.min(70, 1000 / n), x = 550 + (i - (n - 1) / 2) * dx, y = 110 + l * 92, idx = todas.indexOf(w);
          const a = ev(q(3), (idx / todas.length) * 0.6, (idx / todas.length) * 0.6 + 0.15), enL = w.endsWith('a'), oro = ev(q(3), 0.75, 0.95);
          P.push(texto(x, y, w || 'ε', { tam: l > 3 ? 13 : 18, mono: true, color: enL ? mezcla(VIOLETA, ORO, oro) : VIOLETA, alfa: a * (enL ? 1 : 1 - 0.5 * oro), brillo: enL ? 10 * oro : 0 }));
          if (l > 0) { const padre = w.slice(0, -1), pf = porLargo[l - 1], pi = pf.indexOf(padre), px = 550 + (pi - (pf.length - 1) / 2) * Math.min(70, 1000 / pf.length); P.push(linea([px, y - 80], [x, y - 14], { color: GRIS, ancho: 0.8, alfa: a * 0.35 })); }
        }));
        P.push(texto(60, 110, 'largo 0', { tam: 12, color: GRIS, ancla: 'l' }));
        P.push(texto(550, 585, 'Σ* = {ε, a, b, aa, ab, ba, bb, …}   ·   L = {cadenas que terminan en a}', { tam: 16, color: ORO, alfa: ev(q(3), 0.8, 1) }));
      }
      if (paso === 4) {
        const L = cadenas('ab', 4).filter((w) => w.endsWith('a'));
        // generador: una fuente que va soltando cadenas de L
        P.push(caja(90, 200, 200, 120, { color: VIOLETA, radio: 18, alfa: 0.9, alfaRelleno: 0.06 }));
        P.push(texto(190, 240, 'GENERADOR', { tam: 13, color: VIOLETA, espaciado: 1.5 }));
        P.push(texto(190, 275, 'produce L', { tam: 14, color: GRIS }));
        const salen = Math.floor(ev(q(4), 0, 0.8) * L.length);
        L.slice(0, salen).forEach((w, i) => P.push(texto(330 + (i % 4) * 46, 150 + Math.floor(i / 4) * 34 + 90, w, { tam: 15, mono: true, color: ORO, alfa: 0.9, ancla: 'l' })));
        // reconocedor: una cadena entra y se enciende sí o no
        const pruebas = ['aba', 'abb'], cual = q(4) < 0.5 ? 0 : 1, t = q(4) < 0.5 ? q(4) * 2 : Math.min(1, (q(4) - 0.5) * 2), w = pruebas[cual], si = w.endsWith('a');
        P.push(caja(720, 200, 200, 120, { color: ORO, radio: 18, alfa: 0.9, alfaRelleno: 0.06 }));
        P.push(texto(820, 240, 'RECONOCEDOR', { tam: 13, color: ORO, espaciado: 1.5 }));
        P.push(texto(mix(620, 760, ev(t, 0, 0.4)), 275, w, { tam: 18, mono: true, color: VIOLETA, alfa: 1 - ev(t, 0.4, 0.5), ancla: 'c' }));
        P.push(circulo(980, 230, 18, { color: ORO, alfa: t > 0.55 && si ? 1 : 0.25, relleno: ORO, alfaRelleno: t > 0.55 && si ? 0.4 : 0.02, brillo: t > 0.55 && si ? 20 : 0 }));
        P.push(texto(980, 266, 'sí', { tam: 14, color: ORO }));
        P.push(circulo(1040, 230, 18, { color: ROJO, alfa: t > 0.55 && !si ? 1 : 0.25, relleno: ROJO, alfaRelleno: t > 0.55 && !si ? 0.4 : 0.02, brillo: t > 0.55 && !si ? 20 : 0 }));
        P.push(texto(1040, 266, 'no', { tam: 14, color: ROJO }));
        P.push(texto(550, 470, 'Las máquinas de Turing de esta conferencia son reconocedores… y también calculan funciones.', { tam: 16, color: GRIS, alfa: ev(q(4), 0.7, 1) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 3 mueve $x$: con 0, 1, 4 o 9 el procedimiento para y responde; con cualquier otro valor, el contador de pasos no se detiene nunca.</li><li>Fíjate en que el procedimiento de la raíz no «sabe» que no va a encontrar nada: solo una persona que razona sabe que $\\sqrt{7}$ no es entero.</li><li>En el paso 4, el árbol de $\\Sigma^*$ tiene $2^\\ell$ cadenas de largo $\\ell$.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Para estudiar qué se puede calcular, la conferencia reduce todos los problemas a uno: calcular una función de números naturales. Un procedimiento mecánico la calcula si, con cada entrada, da la respuesta tras un número finito de pasos. Si hay entradas con las que el procedimiento nunca para, la función solo es parcialmente calculable.' },
    { tipo: 'ejemplo', texto: 'Dos procedimientos:', tabla: [['Sumar x + y', 'termina siempre: calculable'], ['Buscar y con y · y = x', 'termina solo si x es un cuadrado: parcialmente calculable'], ['Dominio de la raíz', '{0, 1, 4, 9, 16, …}']], cierre: 'Con $x = 7$ el procedimiento prueba 0, 1, 2, 3, 4… y nunca para: $7$ no está en el dominio.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Definición (función calculable)', tex: 'Una función $f : \\mathbb{N}^n \\to \\mathbb{N}$ es <b>calculable</b> (computable) si: (1) es total, o sea $\\mathrm{Dom}(f) = \\mathbb{N}^n$; (2) existe un procedimiento mecánico $P$ tal que dado $X = (x_1, x_2, \\ldots, x_n)$ se obtiene la respuesta de $f(X)$ en un número finito de pasos.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Definición (función parcialmente calculable)', tex: 'Una función $f : \\mathbb{N}^n \\to \\mathbb{N}$ es <b>parcialmente calculable</b> si: (1) si $X \\in \\mathrm{Dom}(f)$ entonces un procedimiento $P$ devuelve la respuesta $f(X)$ en un número finito de pasos; (2) si $X \\notin \\mathrm{Dom}(f)$ entonces el procedimiento $P$ no se detiene.' },
    { tipo: 'formal', fuente: 'Conferencia 9', titulo: 'Alfabeto, cadena, lenguaje', tex: 'Un <b>alfabeto</b> $\\Sigma$ es un conjunto finito de símbolos. Una <b>cadena</b> (palabra) es una secuencia finita de símbolos de un alfabeto. Un <b>lenguaje</b> es un conjunto de cadenas sobre un alfabeto. Sobre un conjunto infinito de cadenas se puede hablar de mecanismos generadores y de mecanismos reconocedores: <em>sí</em>, la cadena que recibe pertenece al lenguaje; <em>no</em>, la cadena que recibe no pertenece al lenguaje. Si $V$ es un lenguaje entonces $V^*$ son todas las cadenas que pueden obtenerse de $V$.', lee: '$V^*$ son las concatenaciones de cero o más cadenas de $V$. Con $V = \\Sigma$ salen todas las cadenas del alfabeto, incluida la vacía $\\varepsilon$: es el árbol del paso 4.' },
    { tipo: 'nota', titulo: 'Por qué importa el «no se detiene»', texto: 'La diferencia entre calculable y parcialmente calculable es toda la diferencia entre un procedimiento que siempre responde y uno que, a veces, te deja esperando para siempre sin avisar. Esa espera es el corazón de la próxima conferencia: el problema de la parada.' },
  ],
  tecnicas: [
    { titulo: 'Problemas como funciones o como lenguajes', texto: 'Una pregunta de sí o no sobre números es una función que vale 1 o 0; sobre cadenas, es un lenguaje (las cadenas cuya respuesta es sí). Las dos formas se usan indistintamente.' },
    { titulo: 'Buscar sin cota', texto: 'Un procedimiento que «prueba 0, 1, 2… hasta encontrar» termina si lo que busca existe y no termina si no existe. Es la forma típica de una función parcialmente calculable.' },
  ],
  retos: [
    { id: 'largo-3', tipo: 'calcular', enunciado: '¿Cuántas cadenas de largo 3 hay sobre $\\Sigma = \\{a, b, c\\}$?', respuesta: 27, pistas: ['Son palabras de tamaño 3 con 3 letras (Conferencia 8 de MD I).'], explicacion: '$3^3 = 27$.' },
    { id: 'hasta-2', tipo: 'calcular', enunciado: '¿Cuántas cadenas de largo como mucho 2 hay sobre $\\{a, b\\}$, contando la vacía?', respuesta: 7, pistas: ['1 + 2 + 4.'], explicacion: '$\\varepsilon$, a, b, aa, ab, ba, bb: 7.' },
    { id: 'para', tipo: 'manipular', enunciado: 'En el paso 3, pon un $x$ mayor que 10 con el que el procedimiento sí se detenga.', cumple: (e) => e.x > 10 && esCuadrado(e.x), pendiente: (e) => `Con x = ${e.x} ${esCuadrado(e.x) ? 'para, pero es pequeño' : 'no para'}.`, pistas: ['Busca un cuadrado.'], explicacion: '$x = 16$: prueba $y = 0, \\ldots, 4$ y para.' },
    { id: 'total', tipo: 'elegir', enunciado: '¿Cuál de estas funciones de $\\mathbb{N}$ en $\\mathbb{N}$ es calculable?', opciones: ['$f(x) = x^2$', '$f(x) = \\sqrt{x}$ (solo donde es entera)', '$f(x) = x - 5$ (solo si $x \\ge 5$)', '$f(x) = x / 2$ (solo si $x$ es par)'], correcta: 0, explicacion: 'Las otras no son totales: les faltan entradas en el dominio. Son parcialmente calculables.' },
    { id: 'generador-reconocedor', tipo: 'demostrar', enunciado: 'Si tienes un generador de $L$ que produce sus cadenas una a una (todas, alguna vez), construye un procedimiento que responda «sí» cuando una cadena $w$ está en $L$.', pistas: ['Espera a que salga $w$.'], solucion: [
      { texto: 'Pon el generador en marcha y compara cada cadena que produce con $w$.', porque: 'Es un procedimiento mecánico.' },
      { texto: 'Si $w \\in L$, en algún momento sale y respondes «sí».', porque: 'El generador produce todas las cadenas de $L$.' },
      { texto: 'Si $w \\notin L$, nunca sale y el procedimiento no se detiene: solo garantiza el «sí».', porque: 'Es un reconocedor que no siempre responde. En la Conferencia 10 esto se llamará «reconocible».' },
    ] },
  ],
};
