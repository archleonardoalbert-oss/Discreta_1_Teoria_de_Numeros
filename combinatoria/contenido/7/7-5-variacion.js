import { CIAN, GRIS, ORO, VIOLETA, BLANCO } from '../../motor/colores.js';
import { caja, linea, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { variaciones } from '../../nucleo/cuentas.js';

const R = String.raw;
const L = 'abcdefghij';
const CARGOS = ['Presidente', 'Tesorero', 'Secretario'];
const ORDEN = [3, 0, 7, 5, 1, 8, 2, 4, 6, 9];

export const elegidos = (n, k) => ORDEN.filter((x) => x < n).slice(0, k);
export const candidato = (n, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [250 + 150 * Math.cos(a), 340 + 150 * Math.sin(a)]; };
export const silla = (k, i) => ({ x: 520 + ((i + 0.5) * 480) / k, y: 120, w: Math.min(116, 480 / k - 14) });
const nombre = (k, i) => (k === 3 ? CARGOS[i] : `Puesto ${i + 1}`);

/** Ventana de tiempo de la silla i: las dos primeras tienen su paso; las demás se reparten el paso 3. */
function ventana(k, i) {
  if (i < 2) return { paso: i + 1, a: 0, b: 1 };
  const m = Math.max(1, k - 2), j = i - 2;
  return { paso: 3, a: j / m, b: (j + 1) / m };
}
const local = (paso, p, v) => (paso > v.paso ? 1 : paso < v.paso ? 0 : Math.min(1, Math.max(0, (p - v.a) / (v.b - v.a))));

export default {
  id: '7-5-variacion',
  titulo: 'Variación',
  origen: 'Ejemplo de la Conferencia 7: el mismo comité, ahora con 10 candidatos.',
  pregunta: 'Siguen siendo tres cargos, pero ahora hay <span class="v">10 candidatos</span>. ¿De cuántas formas puede quedar el comité?',
  puente: 'Ya sabes contar cuando los puestos son distintos. ¿Y si los puestos se borran y solo importa <em>quién</em> entra?',
  escena: {
    id: 'variacion', W: 1100, H: 620,
    entradas: [
      { id: 'n', etiqueta: 'candidatos $n$', min: 3, max: 10, valor: 10 },
      { id: 'k', etiqueta: 'puestos $k$', min: 1, max: 5, valor: 3, maxDe: (e) => Math.min(5, e.n) },
    ],
    pasos: [
      { dur: 2200, texto: '<span class="v">10 candidatos</span> y <span class="c">3 cargos</span>. Ya no se sienta todo el mundo.' },
      { dur: 2600, texto: 'Para presidente puede salir cualquiera: <span class="o">10</span> opciones. Las líneas doradas son esas opciones.' },
      { dur: 2600, texto: 'El que ya es presidente no puede ser tesorero: quedan <span class="o">9</span>.' },
      { dur: 3000, texto: 'Para secretario quedan <span class="o">8</span>. Por el principio del producto: <span class="o">10 · 9 · 8 = 720</span>. Eso es una <b>variación</b>: elegir 3 de 10 <em>y darles un puesto</em>.' },
      { dur: 3600, texto: '¿Por qué se escribe $\\frac{10!}{7!}$? Si además pusiéramos en fila a los 7 de fuera, tendríamos una fila de los 10: $10!$. Pero esos <span class="r">7! órdenes</span> de los de fuera no nos importan.' },
    ],
    primitivas({ q, paso, p, e }) {
      const n = e.n, k = Math.min(e.k, n), P = [], ele = elegidos(n, k);
      const aparece = ev(q(0), 0, 0.5);
      // sillas
      for (let i = 0; i < k; i++) {
        const s = silla(k, i), v = ventana(k, i), t = local(paso, p, v);
        P.push(caja(s.x - s.w / 2, s.y - 30, s.w, 60, { color: CIAN, alfa: ev(q(0), 0.3, 0.7) }));
        P.push(texto(s.x, s.y - 46, nombre(k, i).toUpperCase(), { tam: k > 3 ? 11 : 12, color: CIAN, espaciado: 1.2, alfa: ev(q(0), 0.3, 0.7), brillo: 6 }));
        P.push(texto(s.x, s.y + 48, `${n - i} opciones`, { tam: 14, color: t > 0 && t < 1 ? ORO : GRIS, alfa: ev(t, 0.05, 0.25) }));
        // las opciones: una línea desde cada candidato libre
        if (t > 0 && t < 1) {
          const libres = Array.from({ length: n }, (_, j) => j).filter((j) => !ele.slice(0, i).includes(j));
          libres.forEach((j, m) => {
            const [cx, cy] = candidato(n, j), a = ev(t, 0, 0.15) * (1 - ev(t, 0.45, 0.8));
            P.push(linea([cx, cy], [s.x, s.y + 30], { color: ORO, ancho: 1.1, alfa: 0.55 * a, hasta: ev(t, 0.02 * m, 0.22 + 0.02 * m), brillo: 4 }));
          });
        }
      }
      // los de fuera, en el último paso, se ponen en una fila gris: sus órdenes no cuentan
      const fuera = Array.from({ length: n }, (_, j) => j).filter((j) => !ele.includes(j));
      const cola = paso === 4 ? ev(q(4), 0.1, 0.5) : 0;
      // candidatos
      for (let j = 0; j < n; j++) {
        const i = ele.indexOf(j);
        let [x, y] = candidato(n, j), color = VIOLETA, alfa = aparece;
        if (i >= 0) {
          const s = silla(k, i), t = ev(local(paso, p, ventana(k, i)), 0.45, 0.85);
          x = mix(x, s.x, t); y = mix(y, s.y, t) - Math.sin(t * Math.PI) * 40;
        } else if (cola > 0) {
          const m = fuera.indexOf(j), w = Math.min(64, 480 / Math.max(1, fuera.length));
          const dx = 520 + (m + 0.5) * w;
          x = mix(x, dx, cola); y = mix(y, 330, cola);
          color = [mix(VIOLETA[0], GRIS[0], cola), mix(VIOLETA[1], GRIS[1], cola), mix(VIOLETA[2], GRIS[2], cola)];
        }
        P.push(orbe(x, y, L[j], { alfa, color, r: cola > 0 && i < 0 ? mix(17, 15, cola) : 17 }));
      }
      if (cola > 0) {
        // las 7 sillas de espera se barajan: una ola que dice «estos órdenes no importan»
        const ola = ev(q(4), 0.5, 1);
        P.push(texto(760, 378, `los ${n - k} de fuera: ${n - k}! = ${variaciones(n - k, n - k)} órdenes que no importan`, { tam: 15, color: [255, 126, 182], alfa: ola }));
      }
      P.push(texto(250, 540, `${n} candidatos`, { tam: 14, color: GRIS, alfa: aparece * (1 - cola) }));
      // la cuenta
      const llenas = ele.filter((_, i) => local(paso, p, ventana(k, i)) > 0.05).length;
      if (llenas > 0) {
        const fac = Array.from({ length: llenas }, (_, i) => n - i).join(R` \cdot `);
        const todo = llenas === k && (paso > 3 || (paso === 3 && p > 0.9));
        const t = paso === 4 && q(4) > 0.55
          ? R`V^{${n}}_{${k}} = \frac{${n}!}{${n - k}!} = ${variaciones(n, k)}`
          : R`${fac}${todo ? R` = ${variaciones(n, k)}` : ''}`;
        P.push(tex(760, 222, t, { clave: 'cuenta', tam: 26, color: ORO, brillo: 10 }));
      }
      if (paso === 4) P.push(texto(760, 470, `${n}! filas completas  ÷  ${n - k}! órdenes de los de fuera  =  ${variaciones(n, k)} comités con cargos`, { tam: 15, color: BLANCO, alfa: ev(q(4), 0.65, 1) }));
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia el número de candidatos $n$ y de puestos $k$.</li><li>Mira la cuenta: siempre hay $k$ factores, empezando en $n$ y bajando de uno en uno.</li><li>Con $k = n$ no queda nadie fuera: vuelves a la permutación.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Una variación es <b>elegir k de n y darles un puesto a cada uno</b>. Es como la permutación, pero te paras cuando se acaban los puestos: no se sienta todo el mundo.' },
    { tipo: 'ejemplo', texto: 'El comité de la conferencia con 10 candidatos y 3 cargos:', tabla: [['Cargo', 'Presidente', 'Tesorero', 'Secretario'], ['Opciones', '10', '9', '8']], cierre: '$10 \\cdot 9 \\cdot 8 = 720$. Fíjate: tres puestos, tres factores, y se para en $8 = 10 - 3 + 1$.' },
    { tipo: 'simbolos', intro: 'La conferencia usa dos nombres para lo mismo.', piezas: [
      { tex: R`V^n_k`, dice: '«Variaciones de $n$ en $k$»: $n$ objetos, $k$ puestos.' },
      { tex: R`P(n, k)`, dice: 'Otro nombre: «$k$-permutación». Es una permutación que se para a los $k$ puestos.' },
      { tex: R`n - (k - 1)`, dice: 'Las opciones del último puesto: ya se han sentado $k - 1$ personas.' },
    ], todo: R`V^n_k = n \cdot (n-1) \cdots (n-k+1) = \frac{n!}{(n-k)!}`, lee: '«$k$ factores bajando desde $n$». La fracción dice lo mismo: el factorial completo, quitando la cola que no se usa.' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Definición', tex: 'Una $k$-permutación (conocido como variaciones) de un conjunto $S$ es una secuencia de $k$ elementos distintos de $S$. Se denota $P(n, k)$, o por $V^n_k$.' },
    { tipo: 'formal', fuente: 'Conferencia 7', titulo: 'Teorema', tex: '$V^n_k = \\dfrac{n!}{(n-k)!}$', lee: 'Aquí $n = |S|$ y $k \\le n$.' },
    { tipo: 'demo', fuente: 'Conferencia 7', titulo: '$V^n_k = \\frac{n!}{(n-k)!}$', plan: 'Igual que la permutación, pero con $k$ puestos. Al final, un truco: multiplicar y dividir por lo mismo.', pasos: [
      { texto: 'Hay que poner en fila $k$ objetos de $n$ posibles ($k \\le n$). El primer objeto se puede escoger de $n$ posibles objetos, el segundo de $n - 1$, el tercero de $n - 2$…', porque: 'Los objetos ya colocados no se repiten: es una secuencia de elementos <em>distintos</em>.' },
      { texto: '…y así sucesivamente hasta que el $k$-ésimo se puede escoger de entre $n - (k - 1)$ posibles objetos.', porque: 'Antes del $k$-ésimo ya se colocaron $k - 1$.' },
      { texto: 'Por el Principio del Producto, $V^n_k = n \\cdot (n-1) \\cdot (n-2) \\cdots (n-(k-1))$.', porque: 'En cada paso el número de opciones no depende de quién se eligió antes.' },
      { texto: 'Si se multiplica y se divide por $(n-k)!$: $V^n_k = \\dfrac{n \\cdot (n-1) \\cdots (n-(k-1)) \\cdot (n-k)!}{(n-k)!} = \\dfrac{n!}{(n-k)!}$.', porque: 'El numerador es $n \\cdot (n-1) \\cdots (n-k+1) \\cdot (n-k) \\cdots 1$: todos los números de $n$ a 1, es decir, $n!$. Es lo que mostraba el último paso de la escena: la fila completa, dividida entre los órdenes de los de fuera.' },
    ] },
    { tipo: 'ejemplo', etiqueta: 'El ejemplo de la conferencia', texto: 'Presidente, tesorero y secretario con 10 candidatos, por sorteo sucesivo:', tabla: [['', '$\\frac{10!}{(10-3)!}$', '$\\frac{10!}{7!}$', '$10 \\cdot 9 \\cdot 8$'], ['Valor', '720', '720', '720']], cierre: 'Hay 720 posibilidades u ordenaciones.' },
  ],
  tecnicas: [
    { titulo: 'Multiplica y divide por lo mismo', texto: 'Un producto que «se corta» antes de llegar a 1 se convierte en un cociente de factoriales: completas hasta 1 y divides entre lo que añadiste.' },
    { titulo: 'Lo que sobra, cuéntalo y divide', texto: 'Si un conteo cuenta de más, por ejemplo ordenando a gente que no importa, divide entre las veces que se repite cada caso. Es la idea que usarás en la combinación.' },
  ],
  retos: [
    { id: 'podio', tipo: 'calcular', enunciado: 'En una carrera hay 8 corredores. ¿De cuántas formas puede quedar el podio de oro, plata y bronce?', respuesta: 336, pistas: ['Tres puestos distintos: el orden importa.', '$8 \\cdot 7 \\cdot 6$.'], explicacion: '$V^8_3 = 8 \\cdot 7 \\cdot 6 = 336$.' },
    { id: 'clave', tipo: 'calcular', enunciado: '¿Cuántas claves de 4 letras distintas se pueden formar con un alfabeto de 26 letras?', respuesta: 358800, pistas: ['Distintas: ninguna se repite. Y «abcd» no es «dcba».', '$26 \\cdot 25 \\cdot 24 \\cdot 23$.'], explicacion: '$V^{26}_4 = 358\\,800$.' },
    { id: 'ciento-veinte', tipo: 'manipular', enunciado: 'Con 3 puestos, encuentra en la escena el número de candidatos que da exactamente <span class="o">120</span> comités con cargos.', cumple: (e) => e.k === 3 && variaciones(e.n, 3) === 120, pendiente: (e) => `Ahora salen ${variaciones(e.n, Math.min(e.k, e.n))}${e.k !== 3 ? ', y los puestos no son 3' : ''}.`, pistas: ['Busca tres números seguidos cuyo producto sea 120.'], explicacion: '$6 \\cdot 5 \\cdot 4 = 120$.' },
    { id: 'k-igual-n', tipo: 'elegir', enunciado: '¿Qué es $V^n_n$?', opciones: ['$1$', '$n$', '$n!$, la permutación', '$0$'], correcta: 2, explicacion: 'Con tantos puestos como personas, se sienta todo el mundo: $\\frac{n!}{0!} = n!$.' },
    { id: 'recursiva', tipo: 'demostrar', enunciado: 'Demuestra, contando, que $V^n_k = n \\cdot V^{n-1}_{k-1}$ para $1 \\le k \\le n$.', pistas: ['Decide primero el primer puesto.', '¿Cuántos candidatos quedan, y cuántos puestos?'], solucion: [
      { texto: 'El primer puesto se llena de $n$ formas.', porque: 'Cualquier candidato puede ocuparlo.' },
      { texto: 'Para cada elección, quedan $n - 1$ candidatos y $k - 1$ puestos distintos: $V^{n-1}_{k-1}$ formas de completarlo.', porque: 'Es una variación con un candidato y un puesto menos.' },
      { texto: 'Por el principio del producto, $V^n_k = n \\cdot V^{n-1}_{k-1}$.', porque: 'El número de formas de completar no depende de quién ocupó el primer puesto.' },
    ] },
  ],
};
