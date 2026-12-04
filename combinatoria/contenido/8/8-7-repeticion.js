import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, linea, luz, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { factorial, permutaciones } from '../../nucleo/cuentas.js';

const R = String.raw;
const L = 'abcd';
const SUB = '₀₁₂₃₄₅';
/** Multiconjuntos de 6 objetos: el primero es el ejemplo de la conferencia con k = 3 (dos tipos, 3 de cada uno). */
export const MULTIS = [[3, 3], [4, 2], [2, 2, 2], [3, 2, 1], [5, 1], [2, 2, 1, 1]];
const FORMA = { 36: [6, 6], 48: [8, 6], 8: [4, 2], 12: [4, 3], 120: [12, 10], 4: [2, 2] };

const cache = new Map();
/** Las 720 filas de los 6 objetos con subíndice, agrupadas por la palabra que queda al borrar los subíndices. */
export function grupos(mult) {
  const clave = mult.join();
  if (cache.has(clave)) return cache.get(clave);
  const tipo = mult.flatMap((m, t) => Array(m).fill(t)), copia = mult.flatMap((m) => [...Array(m).keys()].map((c) => c + 1));
  const porPalabra = new Map();
  for (const p of permutaciones([0, 1, 2, 3, 4, 5])) {
    const w = p.map((i) => L[tipo[i]]).join('');
    if (!porPalabra.has(w)) porPalabra.set(w, []);
    porPalabra.get(w).push(p);
  }
  const out = { tipo, copia, palabras: [...porPalabra.keys()].sort(), filas: null };
  out.filas = out.palabras.map((w) => porPalabra.get(w));
  cache.set(clave, out);
  return out;
}
const etiqueta = (G, i) => `${L[G.tipo[i]]}${SUB[G.copia[i]]}`;
const tam = (mult) => mult.reduce((s, m) => s * factorial(m), 1);
/** La palabra de ejemplo: la del grupo que cae hacia la mitad. */
const ejemplo = (G) => G.palabras[Math.floor(G.palabras.length * 0.42)];

function rejilla(mult) {
  const s = tam(mult), [cw, ch] = FORMA[s], C = 720 / s, AW = 520, AH = 330;
  let mejor = null;
  for (let cols = 1; cols <= C; cols++) {
    const filas = Math.ceil(C / cols), d = Math.min(16, AW / (cols * cw + 0.9 * (cols - 1)), AH / (filas * ch + 0.9 * (filas - 1)));
    if (!mejor || d > mejor.d) mejor = { cols, filas, d };
  }
  return { C, cw, ch, ...mejor };
}
function posicion(Gr, g, j, hueco) {
  const { cols, filas, cw, ch, d } = Gr, gap = hueco * 0.9 * d;
  const W = cols * cw * d + (cols - 1) * gap, H = filas * ch * d + (filas - 1) * gap;
  const col = g % cols, fil = Math.floor(g / cols);
  return [800 - W / 2 + d / 2 + col * (cw * d + gap) + (j % cw) * d, 330 - H / 2 + d / 2 + fil * (ch * d + gap) + Math.floor(j / cw) * d];
}
const centro = (Gr, g, hueco) => { const [x, y] = posicion(Gr, g, 0, hueco); return [x + ((Gr.cw - 1) * Gr.d) / 2, y + ((Gr.ch - 1) * Gr.d) / 2]; };

export default {
  id: '8-7-repeticion',
  titulo: 'Letras repetidas',
  origen: 'Multiconjuntos y permutaciones con repetición de la Conferencia 8, con su ejemplo k!^{(k−1)!} | (k!)!, y el teorema de las particiones en categorías con tamaños fijos.',
  pregunta: '¿Cuántas palabras distintas se forman reordenando <span class="v">a a a b b b</span>? Si las seis letras fueran distintas serían $6! = 720$. Pero intercambiar dos a no cambia nada…',
  puente: 'Ahora los objetos que se reparten son todos iguales: solo importa cuántos van a cada caja. La próxima parada lo resuelve con estrellas y barras.',
  escena: {
    id: 'repeticion', W: 1100, H: 620,
    entradas: [{ id: 'm', etiqueta: 'multiconjunto', min: 0, max: MULTIS.length - 1, valor: 0 }],
    pasos: [
      { dur: 3200, texto: 'Pon un subíndice a cada letra: <span class="v">a₁ a₂ a₃ b₁ b₂ b₃</span>. Ahora son 6 objetos distintos y tienen <span class="o">$6! = 720$</span> filas. Cada punto es una.' },
      { dur: 3800, texto: 'Las filas de un grupito dan <em>la misma palabra</em> al borrar los subíndices: solo cambian las a entre sí ($3!$ formas) y las b entre sí ($3!$). Son $3! \\cdot 3! = 36$.' },
      { dur: 2400, texto: 'Ahora <span class="r">se borran los subíndices</span>: las tres a vuelven a ser iguales, y las tres b también.' },
      { dur: 4200, texto: 'Cada grupito se funde en una sola palabra: <span class="o">$720 \\div 36 = 20$</span>. Las 720 filas se reparten en grupos iguales, uno por palabra.' },
      { dur: 3600, texto: 'En general: $\\frac{n!}{n_1!\\,n_2!\\cdots n_k!}$. Y como es un número de palabras, <em>es un entero</em>. Esa es la idea del ejemplo de la conferencia: $(3!)^{2!} \\mid (3!)!$.' },
      { dur: 4200, texto: 'Una palabra también es un <b>reparto</b>: el objeto $j$ va a la categoría de la letra $j$. Las palabras con $n_1$ letras a, $n_2$ b… son los repartos de $n$ objetos distintos con $n_1$ en la categoría a, $n_2$ en la b…' },
    ],
    primitivas({ q, paso, e }) {
      const mult = MULTIS[e.m], G = grupos(mult), Gr = rejilla(mult), s = tam(mult), P = [];
      const wEj = ejemplo(G), gEj = G.palabras.indexOf(wEj), filasEj = G.filas[gEj];
      const borra = ev(q(2), 0, 0.7), hueco = paso >= 1 ? ev(q(1), 0, 0.5) * (1 - ev(q(3), 0.2, 0.6) * 0.4) : 0, funde = ev(q(3), 0.3, 0.85), reparto = paso >= 5 ? ev(q(5), 0, 0.4) : 0;
      const nombre = mult.map((m, t) => L[t].repeat(m)).join('');
      // las casillas de arriba a la izquierda: los 6 objetos con subíndice
      for (let i = 0; i < 6; i++) {
        const x = 90 + i * 58, ap = ev(q(0), i * 0.06, i * 0.06 + 0.3) * (1 - reparto);
        P.push(caja(x - 24, 64, 48, 48, { color: CIAN, radio: 9, alfa: ap * 0.8 }));
        P.push(texto(x - 3, 89, L[G.tipo[i]], { tam: 24, color: VIOLETA, alfa: ap }));
        P.push(texto(x + 11, 98, SUB[G.copia[i]], { tam: 16, color: ROSA, alfa: ap * (1 - borra) }));
        if (borra > 0 && borra < 1) P.push(linea([x + 4, 104], [x + 19, 90], { color: ROSA, ancho: 1.6, alfa: Math.sin(borra * Math.PI) }));
      }
      // la rejilla de 720
      for (let g = 0; g < Gr.C; g++) {
        const [cx, cy] = centro(Gr, g, hueco), esEj = g === gEj;
        for (let j = 0; j < s; j++) {
          if (funde > 0.98 && j > 0) continue;
          const idx = g * s + j, ap = paso === 0 ? ev(q(0), (idx / 720) * 0.55, (idx / 720) * 0.55 + 0.15) : 1;
          let [x, y] = posicion(Gr, g, j, hueco);
          x = mix(x, cx, funde); y = mix(y, cy, funde);
          const r = mix(Gr.d * 0.22, Math.min(Gr.d * 2.2, 9), funde);
          P.push(luz(x, y, { r, color: esEj && paso >= 1 ? ORO : mezcla(VIOLETA, ORO, funde), alfa: ap * 0.95 * (1 - reparto), brillo: esEj ? 10 : funde * 6 }));
        }
        if (esEj && paso >= 1 && paso <= 2) { const w = Gr.cw * Gr.d + 6, h = Gr.ch * Gr.d + 6; P.push(caja(cx - w / 2, cy - h / 2, w, h, { color: ORO, radio: 4, ancho: 1.1, alfaRelleno: 0, alfa: ev(q(1), 0.3, 0.7) * 0.9 })); }
        if (funde > 0.9 && Gr.C <= 30) P.push(texto(cx, cy + Math.min(Gr.d * 2.2, 9) + 12, G.palabras[g], { tam: 11, mono: true, color: g === gEj ? ORO : VIOLETA, alfa: ev(funde, 0.9, 1) * (1 - reparto) }));
      }
      P.push(texto(800, 535, paso < 3 || funde < 0.5 ? '720 filas con subíndices' : `${Gr.C} palabras de ${nombre}`, { tam: 15, color: funde > 0.5 ? ORO : GRIS, alfa: (paso === 0 ? ev(q(0), 0.6, 1) : 1) * (1 - reparto) * (paso === 4 ? 1 - ev(q(4), 0, 0.3) : 1) }));
      // a la izquierda, las filas del grupito del ejemplo
      if (paso >= 1 && paso <= 3) {
        const ap = ev(q(1), 0.3, 0.7) * (1 - ev(funde, 0.6, 0.9)), mostrar = filasEj.slice(0, 8);
        mostrar.forEach((p, r) => {
          let x = 70; const y = 170 + r * 34;
          p.forEach((i) => {
            P.push(texto(x, y, L[G.tipo[i]], { tam: 20, mono: true, color: VIOLETA, alfa: ap, ancla: 'l' }));
            P.push(texto(x + 13, y + 7, SUB[G.copia[i]], { tam: 13, color: ROSA, alfa: ap * (1 - borra), ancla: 'l' }));
            x += 40;
          });
        });
        if (filasEj.length > 8) P.push(texto(190, 170 + 8 * 34, `… ${filasEj.length} filas en total`, { tam: 14, color: GRIS, alfa: ap }));
        P.push(texto(190, 470, `todas dan «${wEj}»`, { tam: 18, color: ORO, alfa: ap, brillo: 6 }));
        P.push(texto(190, 500, `${G.palabras.length > 0 ? mult.map((m) => `${m}!`).join(' · ') : ''} = ${s} filas por palabra`, { tam: 15, color: GRIS, alfa: ap }));
      }
      if (paso >= 3 && paso <= 4) P.push(tex(240, 330, R`\frac{6!}{${mult.map((m) => `${m}!`).join(R`\,`)}} = \frac{720}{${s}} = ${Gr.C}`, { clave: 'div', tam: 30, color: ORO, brillo: 10, alfa: Math.max(0.001, paso === 3 ? ev(q(3), 0.6, 1) : 1) }));
      if (paso === 4) {
        const a = Math.max(0.001, ev(q(4), 0.2, 0.7));
        P.push(tex(550, 572, e.m === 0 ? R`k = 3:\ \ \frac{(3!)!}{\underbrace{3!\cdot 3!}_{(k-1)! = 2}} = \frac{720}{36} = 20 \in \mathbb{Z} \ \Rightarrow\ (3!)^{2!} \mid (3!)!` : R`\frac{n!}{n_1!\,n_2!\cdots n_k!}\ \text{cuenta palabras: siempre es un entero}`, { clave: `ej${e.m === 0}`, tam: 21, color: ORO, alfa: a }));
      }
      // la palabra como reparto
      if (paso === 5) {
        const tipos = mult.length, cajaX = (t) => 550 + (t - (tipos - 1) / 2) * Math.min(250, 960 / tipos), dentro = Array(tipos).fill(0);
        P.push(texto(550, 80, `la palabra  «${wEj}»`, { tam: 22, color: ORO, alfa: reparto, brillo: 8 }));
        [...wEj].forEach((c, j) => {
          const x = 550 + (j - 2.5) * 60;
          P.push(texto(x, 125, String(j + 1), { tam: 14, color: GRIS, alfa: reparto }));
          P.push(texto(x, 150, c, { tam: 22, mono: true, color: VIOLETA, alfa: reparto }));
        });
        for (let t = 0; t < tipos; t++) {
          P.push(caja(cajaX(t) - 100, 300, 200, 150, { color: CIAN, radio: 16, alfa: reparto * 0.9, alfaRelleno: 0.04 }));
          P.push(texto(cajaX(t), 282, `CATEGORÍA ${L[t]}  (${mult[t]})`, { tam: 13, color: CIAN, espaciado: 1.2, alfa: reparto }));
        }
        const vuela = ev(q(5), 0.35, 0.95);
        [...wEj].forEach((c, j) => {
          const t = L.indexOf(c), slot = dentro[t]++, [tx, ty] = [cajaX(t) - 50 + (slot % 3) * 50, 345 + Math.floor(slot / 3) * 55];
          const sx = 550 + (j - 2.5) * 60;
          P.push(orbe(mix(sx, tx, vuela), mix(200, ty, vuela) - Math.sin(vuela * Math.PI) * 50, String(j + 1), { color: VIOLETA, alfa: reparto }));
        });
        P.push(tex(550, 560, R`\frac{6!}{${mult.map((m) => `${m}!`).join(R`\,`)}} = ${Gr.C}\ \text{repartos}`, { clave: 'rep', tam: 24, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(5), 0.7, 1)) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia el multiconjunto: el tamaño de cada grupito es el producto de los factoriales de las repeticiones, y el número de grupitos es la respuesta.</li><li>Con $5 + 1$, los grupitos son enormes (120 puntos) y solo quedan 6 palabras: la b puede ir en 6 sitios.</li><li>El paso 6 muestra que cada palabra es un reparto en categorías de tamaños fijos.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Si hay letras repetidas, cuenta como si fueran distintas (con subíndices) y luego divide. Cada palabra aparece una vez por cada forma de permutar entre sí las letras iguales, y ese número es el mismo para todas las palabras.' },
    { tipo: 'ejemplo', texto: 'Con <b>a a a b b b</b>:', tabla: [['Con subíndices', '6! = 720'], ['Copias de cada palabra', '3! · 3! = 36'], ['Palabras distintas', '720 ÷ 36 = 20']], cierre: 'Comprobación: elegir las 3 posiciones de las a es $\\binom{6}{3} = 20$. Coincide.' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Definición (multiconjunto)', tex: 'Un <b>multiconjunto</b> es el par $\\langle A, m \\rangle$ donde $A$ es un conjunto y $m$ es una función $m : A \\to \\mathbb{N}$. Se dice que para cada $a$ de $A$ la <b>multiplicidad</b> de $a$ es el número $m(a)$. Si el conjunto $A$ es finito entonces el tamaño o longitud del multiconjunto $\\langle A, m \\rangle$ es la suma de todas las multiplicidades de los elementos de $A$, o sea, $\\sum_{a \\in A} m(a)$. Un submulticonjunto $\\langle B, n \\rangle$ del multiconjunto $\\langle A, m \\rangle$ cumple que $B \\subseteq A$ y $n : B \\to \\mathbb{N}$ tal que $n(x) \\le m(x)$ para todo $x \\in B$.', lee: 'En el ejemplo: $A = \\{a, b\\}$, $m(a) = 3$, $m(b) = 3$, tamaño 6.' },
    { tipo: 'simbolos', intro: 'La fórmula de las permutaciones con repetición.', piezas: [
      { tex: R`n!`, dice: 'Las filas si todas las letras fueran distintas.' },
      { tex: R`n_1!\,n_2!\cdots n_k!`, dice: 'Cuántas filas dan la misma palabra: se permutan las $n_1$ letras del tipo 1 entre sí, las $n_2$ del tipo 2… y se multiplica.' },
    ], todo: R`\frac{n!}{n_1!\,n_2!\cdots n_k!}`, lee: '«Las filas, divididas entre las copias de cada palabra».' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Teorema', tex: 'Sea un multiconjunto $N$ con $n$ objetos donde hay $n_1$ objetos de tipo 1, $n_2$ objetos de tipo 2 y así hasta $n_k$ objetos de tipo $k$, donde $n = \\sum_{i=1}^{k}$<span class="corregido" title="En el PDF: a_i. Son los n_i.">$n_i$</span>. Entonces el número de permutaciones distintas de $N$ es $$\\frac{n!}{n_1!\\,n_2! \\cdots n_k!}$$' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Permutaciones con repetición', plan: 'Es la fusión de la escena: contar las filas con subíndices de dos formas.', pasos: [
      { texto: 'Sea $P$ el número total de permutaciones de un conjunto de $n$ elementos; sabemos que $P = n!$. Luego sea $X$ el número total de permutaciones sin repeticiones.', porque: '$P$: las filas con subíndices. $X$: las palabras distintas, lo que se quiere contar.' },
      { texto: 'Por cada permutación que se haya contado en $X$, si en dicha permutación intercambiamos los $n_1$ objetos de tipo 1 seguimos obteniendo permutaciones iguales, pero que en $P$ se cuentan como diferentes; lo mismo con los $n_2$ objetos de tipo 2 y en general con los $n_i$ objetos de tipo $i$.', porque: 'Cada palabra tiene detrás un grupito de filas con subíndices: las que se obtienen permutando los subíndices de cada tipo.' },
      { texto: 'Esto por principio de la multiplicación sería $X\\,n_1!\\,n_2! \\cdots n_k!$.', porque: 'Los subíndices de las a se ordenan de $n_1!$ formas, los de las b de $n_2!$, independientemente.' },
      { texto: 'Y aquí como por cada permutación diferente estamos contando todas sus réplicas que se generan al permutar los objetos iguales entre sí, en general estamos contando todas las permutaciones del conjunto de $n$ elementos.', porque: 'Cada fila con subíndices está en el grupito de exactamente una palabra: la que sale al borrarlos.' },
      { texto: 'Luego $P = X\\,n_1!\\,n_2! \\cdots n_k!$, de donde $X = \\frac{n!}{n_1!\\,n_2! \\cdots n_k!}$.', porque: 'Despejando.' },
    ] },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Ejemplo', tex: 'Pruebe que $k!^{(k-1)!} \\mid (k!)!$.<br>Si se tiene un conjunto de $k!$ elementos donde hay $(k-1)!$ tipos diferentes y de cada tipo hay $k$ elementos, entonces la cantidad de permutaciones distintas de este conjunto es $$\\frac{(k!)!}{k!\\,k! \\cdots k!} = \\frac{(k!)!}{k!^{(k-1)!}}$$ luego como el número de permutaciones es un número entero entonces $k!^{(k-1)!} \\mid (k!)!$.', lee: 'Hay que comprobar que caben: $(k - 1)!$ tipos de $k$ elementos son $k \\cdot (k-1)! = k!$ elementos. Con $k = 3$: 2 tipos de 3, el a a a b b b de la escena.' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Teorema (particiones con tamaños fijos)', tex: 'El número de formas de particionar un conjunto de $n$ elementos distintos en $k$ categorías diferentes de forma que haya $n_1$ objetos en la categoría 1, $n_2$ objetos en la categoría 2 y así hasta llegar a $n_k$ objetos en la categoría $k$, donde $n = \\sum_{i=1}^{k} n_i$, es $\\frac{n!}{n_1!\\,n_2! \\cdots n_k!}$.' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Repartos con tamaños fijos', plan: 'Una biyección con las palabras: es el paso 6 de la escena.', pasos: [
      { texto: 'Podemos contar las palabras de tamaño $n$ donde haya $n_i$ letras del tipo $i$ y que la suma de los $n_i$ sea $n$.', porque: 'Son las permutaciones del multiconjunto con $n_i$ copias de la letra $i$: $\\frac{n!}{n_1! \\cdots n_k!}$.' },
      { texto: 'Y asociar cada palabra a una distribución de los $n$ objetos asignando el objeto $j$ a la letra que le corresponde y tratando dicha letra como una categoría.', porque: 'La letra en la posición $j$ dice la categoría del objeto $j$. La categoría $i$ recibe tantos objetos como letras $i$ hay: $n_i$. Y cada reparto da una única palabra, así que es una biyección.' },
    ] },
  ],
  tecnicas: [
    { titulo: 'Etiqueta, cuenta y quita las etiquetas', texto: 'Si hay objetos iguales, ponles subíndices para que sean distintos, cuenta, y divide entre las formas de permutar los subíndices. Es la misma fusión de la combinación.' },
    { titulo: 'Un número de algo es un entero', texto: 'Para probar que $a \\mid b$, busca algo que se cuente con $\\frac{b}{a}$. Si cuenta objetos, es entero.' },
  ],
  retos: [
    { id: 'banana', tipo: 'calcular', enunciado: '¿Cuántas palabras distintas se forman con las letras de BANANA?', respuesta: 60, pistas: ['B: 1, A: 3, N: 2.'], explicacion: '$\\frac{6!}{1!\\,3!\\,2!} = \\frac{720}{12} = 60$.' },
    { id: 'grupos', tipo: 'calcular', enunciado: 'Hay que repartir 10 personas en un equipo rojo de 5, uno azul de 3 y uno verde de 2. ¿De cuántas formas?', respuesta: 2520, pistas: ['Teorema de las particiones con tamaños fijos.'], explicacion: '$\\frac{10!}{5!\\,3!\\,2!} = 2520$.' },
    { id: 'noventa', tipo: 'manipular', enunciado: 'En la escena, busca el multiconjunto que da <span class="o">90</span> palabras.', cumple: (e) => 720 / tam(MULTIS[e.m]) === 90, pendiente: (e) => `Ese da ${720 / tam(MULTIS[e.m])}.`, pistas: ['$720 / 90 = 8 = 2! \\cdot 2! \\cdot 2!$.'], explicacion: 'Tres tipos con dos copias cada uno: $\\frac{6!}{2!\\,2!\\,2!} = 90$.' },
    { id: 'por-que-entero', tipo: 'elegir', enunciado: 'En el ejemplo $k!^{(k-1)!} \\mid (k!)!$, ¿por qué el cociente es entero?', opciones: ['Porque cuenta las permutaciones distintas de un multiconjunto', 'Porque $k!$ es par', 'Por el pequeño teorema de Fermat', 'Porque $(k-1)! < k!$'], correcta: 0, explicacion: 'Un número de palabras no puede ser fraccionario.' },
    { id: 'multinomial-2', tipo: 'demostrar', enunciado: 'Demuestra que $\\frac{n!}{n_1!\\,n_2!} = \\binom{n}{n_1}$ cuando $n_1 + n_2 = n$, contando palabras.', pistas: ['Una palabra con $n_1$ letras a y $n_2$ letras b, ¿qué queda decidido al elegir dónde van las a?'], solucion: [
      { texto: 'El lado izquierdo cuenta las palabras con $n_1$ letras a y $n_2$ letras b.', porque: 'Permutaciones con repetición.' },
      { texto: 'Una de esas palabras queda determinada por el conjunto de las $n_1$ posiciones de las a: el resto son b.', porque: 'Es una biyección entre palabras y subconjuntos de tamaño $n_1$ de las $n$ posiciones.' },
      { texto: 'Hay $\\binom{n}{n_1}$ de esos subconjuntos.', porque: 'Definición de combinación.' },
    ] },
  ],
};
