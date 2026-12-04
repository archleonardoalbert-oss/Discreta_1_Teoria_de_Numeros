import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO, mezcla } from '../../motor/colores.js';
import { circulo, linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';

const R = String.raw;

/** Todas las particiones de {1, …, n}, como listas de bloques (cadenas de crecimiento restringido). */
export function particiones(n) {
  const out = [], a = [];
  (function rec(i, max) {
    if (i === n) { const b = []; a.forEach((g, j) => { (b[g] ??= []).push(j + 1); }); out.push(b); return; }
    for (let g = 0; g <= max + 1; g++) { a[i] = g; rec(i + 1, Math.max(max, g)); }
  })(0, -1);
  return out;
}
export function stirling(n, k) { if (n === 0 && k === 0) return 1; if (n === 0 || k === 0) return 0; return stirling(n - 1, k - 1) + k * stirling(n - 1, k); }
export const bell = (n) => { let s = 0; for (let k = 0; k <= n; k++) s += stirling(n, k); return s; };
const escribir = (p) => p.map((b) => `{${b.join(',')}}`).join(' ');
/** La partición de ejemplo: {1,3} {2} {4}, ampliada con lo que sobre. */
export function ejemplo(n) {
  if (n === 1) return [[1]];
  if (n === 2) return [[1], [2]];
  const b = [[1, 3], [2], ...Array.from({ length: n - 3 }, (_, i) => [i + 4])];
  if (n === 5) return [[1, 3], [2, 5], [4]];
  return b;
}

export default {
  id: '8-10-particiones',
  titulo: 'Stirling y Bell',
  origen: 'Las dos últimas definiciones de la Conferencia 8: particiones de un conjunto, números de Stirling de segundo tipo y números de Bell.',
  pregunta: 'Hay 4 amigos y quieren repartirse en grupos para trabajar, sin que los grupos tengan nombre ni orden. ¿De cuántas formas? ¿Y si tienen que ser exactamente 2 grupos?',
  puente: 'Has terminado el Libro VIII. La Clase práctica 8 mezcla todo: estrellas y barras, palabras con repetición y demostraciones por doble conteo.',
  escena: {
    id: 'particiones', W: 1100, H: 620,
    entradas: [{ id: 'n', etiqueta: 'elementos $n$', min: 1, max: 5, valor: 4 }],
    pasos: [
      { dur: 3800, texto: 'Una <b>partición</b> de $\\mathbb{N}_n = \\{1, \\ldots, n\\}$ reparte los elementos en grupos no vacíos, y cada elemento queda en exactamente uno. Los grupos <em>no tienen nombre</em>: son cajas idénticas.' },
      { dur: 4400, texto: 'Todas las particiones, ordenadas por el número $k$ de grupos. El número de cada columna es <span class="o">$S(n, k)$</span>, el número de Stirling de segundo tipo.' },
      { dur: 2800, texto: 'Sumando todas las columnas sale el total de particiones: <span class="o">$B(n)$</span>, el $n$-ésimo número de Bell.' },
      { dur: 5200, texto: '¿Cómo se calcula $S(n, k)$? Pregúntale al elemento $n$. O está <span class="c">solo</span> en su grupo, y el resto es una partición de $n - 1$ en $k - 1$; o se <span class="v">une</span> a uno de los $k$ grupos de una partición de $n - 1$ en $k$.' },
    ],
    primitivas({ q, paso, e }) {
      const n = e.n, P = [], todas = particiones(n);
      if (paso === 0) {
        const ej = ejemplo(n), k = ej.length, entra = ev(q(0), 0.3, 0.85);
        const bx = (g) => 550 + (g - (k - 1) / 2) * Math.min(230, 900 / k);
        ej.forEach((b, g) => P.push(circulo(bx(g), 330, 40 + 22 * (b.length - 1), { color: ORO, ancho: 1.6, alfa: entra, brillo: 10, relleno: ORO, alfaRelleno: 0.04 })));
        for (let i = 1; i <= n; i++) {
          const g = ej.findIndex((b) => b.includes(i)), j = ej[g].indexOf(i), sz = ej[g].length;
          const [x0, y0] = [550 + (i - 1 - (n - 1) / 2) * 80, 130], [x1, y1] = [bx(g) + (j - (sz - 1) / 2) * 44, 330];
          P.push(orbe(mix(x0, x1, entra), mix(y0, y1, entra) - Math.sin(entra * Math.PI) * 40, String(i), { color: VIOLETA, alfa: ev(q(0), 0, 0.3) }));
        }
        P.push(texto(550, 470, escribir(ej), { tam: 24, mono: true, color: ORO, alfa: ev(q(0), 0.75, 1), brillo: 6 }));
        P.push(texto(550, 510, `una partición de {1, …, ${n}} en ${k} grupo${k > 1 ? 's' : ''}`, { tam: 15, color: GRIS, alfa: ev(q(0), 0.75, 1) }));
      }
      if (paso === 1 || paso === 2) {
        const colW = Math.min(220, 1000 / n), cuenta = Array(n + 1).fill(0), maxS = Math.max(...Array.from({ length: n }, (_, k) => stirling(n, k + 1))), dy = Math.min(30, 400 / maxS);
        const tam = Math.min(17, dy * 0.75, colW / (n * 1.6 + 2));
        todas.forEach((p, i) => {
          const k = p.length, r = cuenta[k]++, x = 550 + (k - 1 - (n - 1) / 2) * colW, y = 120 + r * dy;
          P.push(texto(x, y, escribir(p), { tam, mono: true, color: VIOLETA, alfa: paso === 1 ? ev(q(1), (i / todas.length) * 0.6, (i / todas.length) * 0.6 + 0.25) : 1 }));
        });
        for (let k = 1; k <= n; k++) {
          const x = 550 + (k - 1 - (n - 1) / 2) * colW, a = paso === 1 ? ev(q(1), 0.6, 1) : 1;
          P.push(texto(x, 90, `k = ${k}`, { tam: 14, color: CIAN, alfa: a }));
          P.push(tex(x, 120 + stirling(n, k) * dy + 16, R`S(${n},${k}) = ${stirling(n, k)}`, { clave: `s${k}`, tam: 18, color: ORO, alfa: Math.max(0.001, a) }));
        }
        if (paso === 2) P.push(tex(550, 588, R`B(${n}) = ${Array.from({ length: n }, (_, k) => stirling(n, k + 1)).join(' + ')} = ${bell(n)}`, { clave: 'bell', tam: 26, color: ORO, brillo: 10, alfa: Math.max(0.001, ev(q(2), 0.2, 0.7)) }));
      }
      if (paso === 3) {
        // triángulo de Stirling con la regla marcada en (n, k)
        const k0 = Math.max(1, Math.min(n - 1, 2)), dx = 92, dyT = Math.min(64, 380 / Math.max(n, 1)), y0 = 110, a = ev(q(3), 0, 0.4);
        const pos = (f, j) => [550 + (j - (f + 1) / 2) * dx, y0 + (f - 1) * dyT];
        for (let f = 1; f <= n; f++) for (let j = 1; j <= f; j++) {
          const [x, y] = pos(f, j), meta = f === n && j === k0, izq = f === n - 1 && j === k0 - 1, der = f === n - 1 && j === k0;
          P.push(texto(x, y, String(stirling(f, j)), { tam: meta ? 26 : izq || der ? 22 : 17, color: meta ? ORO : izq ? CIAN : der ? VIOLETA : GRIS, alfa: a, brillo: meta ? 14 : izq || der ? 8 : 0 }));
        }
        if (n >= 2) {
          const [xm, ym] = pos(n, k0);
          if (k0 - 1 >= 1) { const [xi, yi] = pos(n - 1, k0 - 1); P.push(linea([mix(xi, xm, 0.2), mix(yi, ym, 0.25)], [mix(xi, xm, 0.78), mix(yi, ym, 0.72)], { color: CIAN, ancho: 2, alfa: a, brillo: 6 })); }
          const [xd, yd] = pos(n - 1, k0);
          P.push(linea([mix(xd, xm, 0.2), mix(yd, ym, 0.25)], [mix(xd, xm, 0.78), mix(yd, ym, 0.72)], { color: VIOLETA, ancho: 2, alfa: a, brillo: 6 }));
          P.push(texto(mix(xd, xm, 0.5) + 28, mix(yd, ym, 0.5), `× ${k0}`, { tam: 15, color: VIOLETA, alfa: a, ancla: 'l' }));
          P.push(tex(550, 520, R`S(${n},${k0}) = S(${n - 1},${k0 - 1}) + ${k0}\,S(${n - 1},${k0}) = ${stirling(n - 1, k0 - 1)} + ${k0}\cdot ${stirling(n - 1, k0)} = ${stirling(n, k0)}`, { clave: 'rec', tam: 22, color: ORO, brillo: 8, alfa: Math.max(0.001, ev(q(3), 0.4, 0.8)) }));
          P.push(tex(550, 580, R`S(n,k) = \underbrace{S(n-1,k-1)}_{n\ \text{solo}} + \underbrace{k\,S(n-1,k)}_{n\ \text{se une a un grupo}}`, { clave: 'gen', tam: 21, color: TEXTO, alfa: Math.max(0.001, ev(q(3), 0.6, 1)) }));
        }
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $n$: el paso 2 muestra las $B(n)$ particiones. Para $n = 5$ ya son 52.</li><li>Las columnas extremas siempre tienen 1: un solo grupo con todos, o cada uno solo.</li><li>En el paso 4, el número de oro sale del cian (el elemento $n$ va solo) más $k$ veces el violeta (se une a uno de $k$ grupos).</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Partir un conjunto es meter sus elementos en cajas <em>idénticas</em>, sin dejar ninguna vacía. Lo que distingue una partición de otra es quién va con quién, no qué caja es cuál.' },
    { tipo: 'ejemplo', texto: 'Las particiones de $\\{1, 2, 3\\}$:', tabla: [['1 grupo', '{1,2,3}'], ['2 grupos', '{1,2}{3}  {1,3}{2}  {1}{2,3}'], ['3 grupos', '{1}{2}{3}']], cierre: '$S(3,1) = 1$, $S(3,2) = 3$, $S(3,3) = 1$ y $B(3) = 5$.' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Definición', tex: 'Una <b>partición</b> de $\\mathbb{N}_n$ es una colección de conjuntos no vacíos tales que cada elemento de $\\mathbb{N}_n$ pertenezca a exactamente un conjunto de la colección. El número de particiones de $\\mathbb{N}_n$ en $k$ conjuntos no vacíos se denota por $S(n, k)$ y es llamado <b>número de Stirling de segundo tipo</b>.' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Definición', tex: 'El número de todas las particiones de $\\mathbb{N}_n$ es denotado como $B(n)$ y conocido como $n$-ésimo <b>número de Bell</b>.', lee: 'Por tanto $B(n) = \\sum_{k=1}^{n} S(n, k)$.' },
    { tipo: 'simbolos', intro: 'Qué cuenta cada uno, comparado con lo que ya conoces.', piezas: [
      { tex: R`k^n`, dice: '$n$ objetos distintos en $k$ cajas <em>distintas</em>, se permiten vacías (parada 1).' },
      { tex: R`k!\,S(n,k)`, dice: '$n$ objetos distintos en $k$ cajas distintas, <em>sin</em> vacías: se hace la partición y luego se da nombre a los $k$ grupos.' },
      { tex: R`S(n,k)`, dice: '$n$ objetos distintos en $k$ cajas <em>idénticas</em>, sin vacías.' },
    ], todo: R`B(n) = \sum_{k=1}^{n} S(n,k)`, lee: '«Todas las particiones, sumando por número de grupos».' },
    { tipo: 'demo', titulo: 'Una fórmula para calcularlos', plan: 'La conferencia solo define estos números. Esta recurrencia se demuestra con la misma idea de Pascal: fijarse en un elemento.<span class="anadido">La recurrencia y su demostración no están en la conferencia. La Clase práctica 9 pide otra fórmula para $S(n, m)$, con inclusión-exclusión.</span>', pasos: [
      { texto: 'Clasifiquemos las particiones de $\\mathbb{N}_n$ en $k$ grupos según dónde está el elemento $n$.', porque: 'Igual que en Pascal: con él o sin él.' },
      { texto: 'Si $n$ está solo, $\\{n\\}$ es un grupo y el resto es una partición de $\\mathbb{N}_{n-1}$ en $k - 1$ grupos: $S(n-1, k-1)$ casos.', porque: 'Quitar el grupo $\\{n\\}$ es una biyección.' },
      { texto: 'Si $n$ no está solo, al quitarlo queda una partición de $\\mathbb{N}_{n-1}$ en $k$ grupos, y $n$ estaba en uno de esos $k$: $k\\,S(n-1, k)$ casos.', porque: 'Cada partición de $n - 1$ en $k$ grupos se extiende de $k$ formas distintas, una por grupo.' },
      { texto: '$S(n, k) = S(n-1, k-1) + k\\,S(n-1, k)$.', porque: 'Principio de la suma.' },
    ] },
  ],
  tecnicas: [
    { titulo: 'Cajas idénticas: divide entre los nombres', texto: 'Si sabes contar con cajas distintas y sin vacías, divide entre $k!$ para pasar a cajas idénticas: cada partición se puede nombrar de $k!$ formas.' },
    { titulo: 'Las cuatro preguntas del reparto', texto: '¿Objetos distintos o iguales? ¿Cajas distintas o idénticas? ¿Se permiten vacías? Con esas tres respuestas sabes qué fórmula usar: $k^n$, $\\binom{n+k-1}{k-1}$, $\\binom{n-1}{k-1}$, $S(n,k)$…' },
  ],
  retos: [
    { id: 's42', tipo: 'calcular', enunciado: '¿Cuántas formas hay de repartir 4 amigos en exactamente 2 grupos (sin nombre, no vacíos)?', respuesta: 7, pistas: ['Cuenta con la recurrencia: $S(4,2) = S(3,1) + 2S(3,2)$.'], explicacion: '$1 + 2 \\cdot 3 = 7$.' },
    { id: 'b4', tipo: 'calcular', enunciado: '¿Cuánto vale $B(4)$?', respuesta: 15, pistas: ['$S(4,1) + S(4,2) + S(4,3) + S(4,4)$.'], explicacion: '$1 + 7 + 6 + 1 = 15$.' },
    { id: 'cincuenta-y-dos', tipo: 'manipular', enunciado: 'En la escena, pon el $n$ con 52 particiones.', cumple: (e) => bell(e.n) === 52, pendiente: (e) => `Con $n = ${e.n}$ hay ${bell(e.n)}.`, pistas: ['Es el mayor.'], explicacion: '$B(5) = 52$.' },
    { id: 'cual-cuenta', tipo: 'elegir', enunciado: 'Se reparten 5 juguetes distintos entre 3 niños y cada niño recibe al menos uno. ¿Cuál es la respuesta?', opciones: ['$3!\\,S(5,3) = 150$', '$S(5,3) = 25$', '$3^5 = 243$', '$\\binom{4}{2} = 6$'], correcta: 0, porQueNo: { 1: 'Los niños son distintos: hay que dar nombre a los grupos.', 2: 'Así se permitiría que un niño se quedara sin nada.', 3: 'Eso sería con juguetes iguales.' }, explicacion: 'Primero se parten los juguetes en 3 grupos ($S(5,3) = 25$) y luego se asigna cada grupo a un niño ($3! = 6$).' },
    { id: 'n-2', tipo: 'demostrar', enunciado: 'Demuestra contando que $S(n, 2) = 2^{n-1} - 1$.', pistas: ['El grupo del elemento 1 decide la partición.'], solucion: [
      { texto: 'En una partición en 2 grupos, llama $G$ al grupo que contiene al 1. El otro es el complemento.', porque: 'Nombrar el grupo del 1 elimina la simetría entre los dos grupos.' },
      { texto: '$G$ contiene al 1 y cualquier subconjunto de $\\{2, \\ldots, n\\}$, salvo todo: si no, el otro grupo quedaría vacío.', porque: 'Los dos grupos deben ser no vacíos.' },
      { texto: 'Hay $2^{n-1}$ subconjuntos de $\\{2, \\ldots, n\\}$, menos 1: $2^{n-1} - 1$.', porque: 'Principio del producto, restando el caso prohibido.' },
    ] },
  ],
};
