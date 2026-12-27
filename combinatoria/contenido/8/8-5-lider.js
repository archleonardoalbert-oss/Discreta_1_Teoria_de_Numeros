import { CIAN, GRIS, ORO, VIOLETA, ROSA, mezcla } from '../../motor/colores.js';
import { caja, circulo, luz, orbe, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { combinaciones, subconjuntos } from '../../nucleo/cuentas.js';
import { enRejilla } from './8-4-pascal.js';
import RETOS from './retos.js';
import pelicula from './8-5-lider.pelicula.js';

const R = String.raw;
const L = 'abcdef';
const PANEL = [185, 550, 915];

/** El comité de ejemplo, repartido, y su líder: el segundo miembro (o el único). */
export function ejemplo(n, k) {
  const m = Array.from({ length: k }, (_, i) => Math.round((i * (n - 1)) / Math.max(1, k - 1)));
  const miembros = k === 1 ? [Math.floor(n / 2)] : [...new Set(m)];
  return { miembros, lider: miembros[Math.min(1, miembros.length - 1)] };
}

const MODOS = [
  { titulo: 'Primero el comité, luego el líder', a: 'elige el comité', b: 'elige al líder entre ellos', f: (n, k) => [R`\binom{${n}}{${k}} \cdot ${k}`, combinaciones(n, k), k] },
  { titulo: 'Primero k − 1, luego el líder de fuera', a: 'elige k − 1 miembros', b: 'elige al líder entre los demás', f: (n, k) => [R`\binom{${n}}{${k - 1}} \cdot ${n - k + 1}`, combinaciones(n, k - 1), n - k + 1] },
  { titulo: 'Primero el líder, luego el resto', a: 'elige al líder entre todos', b: 'elige k − 1 de los demás', f: (n, k) => [R`${n} \cdot \binom{${n - 1}}{${k - 1}}`, n, combinaciones(n - 1, k - 1)] },
];

/** Un panel: las n personas y la construcción del comité con líder según el modo, con progreso t ∈ [0, 1]. */
function panel(P, modo, n, k, t, alfa) {
  const cx = PANEL[modo], { miembros, lider } = ejemplo(n, k), d = Math.min(48, 290 / n), y0 = 250;
  const a = ev(t, 0.05, 0.45), b = ev(t, 0.55, 0.95);
  // qué se elige en cada fase
  const faseA = modo === 0 ? miembros : modo === 1 ? miembros.filter((x) => x !== lider) : [lider];
  const candidatosB = modo === 0 ? miembros : modo === 1 ? [...Array(n).keys()].filter((x) => !faseA.includes(x)) : [...Array(n).keys()].filter((x) => x !== lider);
  const candidatosA = modo === 2 ? [...Array(n).keys()] : [];
  P.push(caja(cx - 170, 90, 340, 330, { color: GRIS, radio: 18, alfa: alfa * 0.5, brillo: 0, alfaRelleno: 0.02 }));
  P.push(texto(cx, 115, MODOS[modo].titulo.replace('k − 1', `${k - 1}`), { tam: 14, color: CIAN, alfa, peso: 600 }));
  for (let i = 0; i < n; i++) {
    const x = cx + (i - (n - 1) / 2) * d;
    const subeA = faseA.includes(i) ? a : 0, subeB = (modo === 2 ? faseA.concat(miembros.filter((m) => m !== lider)) : miembros).includes(i) && !faseA.includes(i) ? b : 0;
    const sube = Math.max(subeA, subeB), esLider = i === lider;
    const corona = esLider ? (modo === 0 ? b : modo === 1 ? b : a) : 0;
    const candidato = (candidatosB.includes(i) && t > 0.45 && t < 0.98 ? Math.sin(ev(t, 0.45, 0.98) * Math.PI) : 0) + (candidatosA.includes(i) && t < 0.45 ? Math.sin(ev(t, 0, 0.45) * Math.PI) : 0);
    const col = corona > 0.5 ? ORO : sube > 0.5 ? mezcla(VIOLETA, ORO, 0.55) : VIOLETA;
    if (candidato > 0.05) P.push(circulo(x, y0 - 60 * sube, d * 0.42, { color: CIAN, ancho: 1.3, alfa: alfa * candidato, discontinua: [3, 4] }));
    P.push(orbe(x, y0 - 60 * sube, L[i], { r: Math.min(16, d * 0.36), color: col, alfa, brillo: corona > 0.5 ? 26 : 14 }));
    if (corona > 0.02) P.push(texto(x, y0 - 60 * sube - 30, '★', { tam: 20, color: ORO, alfa: alfa * corona, brillo: 14 }));
  }
  P.push(texto(cx, 300, `1.º ${MODOS[modo].a.replace('k − 1', `${k - 1}`)}`, { tam: 13, color: GRIS, alfa: alfa * ev(t, 0, 0.2) }));
  P.push(texto(cx, 322, `2.º ${MODOS[modo].b.replace("k − 1", `${k - 1}`)}`, { tam: 13, color: GRIS, alfa: alfa * ev(t, 0.5, 0.6) }));
  const [f, x1, x2] = MODOS[modo].f(n, k);
  P.push(tex(cx, 375, R`${f} = ${x1} \cdot ${x2} = ${x1 * x2}`, { clave: `f${modo}`, tam: 19, color: ORO, alfa: Math.max(0.001, alfa * ev(t, 0.85, 1)), brillo: 6 }));
}

export default {
  id: '8-5-lider',
  titulo: 'Un comité con líder',
  origen: 'Tercera propiedad de los coeficientes en la Conferencia 8: tres formas de contar los comités con líder.',
  pregunta: 'De 5 personas se forma un comité de 3 y uno de ellos es el líder. Se puede contar eligiendo primero el comité, o primero el líder… ¿Da lo mismo? ¿Qué igualdad sale de ahí?',
  puente: 'La última propiedad es una suma de muchos términos. Se demuestra igual: un conjunto, contado de dos formas. Pero ahora se clasifica según el elemento más grande.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: 'Inventa un objeto, aquí «un comité con un líder», y cuéntalo construyéndolo en distinto orden. Cada orden de construcción da una fórmula. Como todas cuentan lo mismo, son iguales.' },
    { tipo: 'ejemplo', texto: 'De 5 personas, comités de 3 con líder:', tabla: [['Comité y luego líder', '10 · 3 = 30'], ['2 miembros y luego líder de fuera', '10 · 3 = 30'], ['Líder y luego 2 miembros', '5 · 6 = 30']], cierre: 'Tres caminos distintos, un único número: 30 comités con líder.' },
    { tipo: 'simbolos', intro: 'Cada factor es una decisión.', piezas: [
      { tex: R`k\binom{n}{k}`, dice: 'Comité, y luego el líder entre sus $k$ miembros.' },
      { tex: R`(n-k+1)\binom{n}{k-1}`, dice: 'Los $k - 1$ sin cargo, y luego el líder entre los $n - (k - 1)$ que quedan.' },
      { tex: R`n\binom{n-1}{k-1}`, dice: 'El líder entre los $n$, y luego los otros $k - 1$ entre los $n - 1$ que quedan.' },
    ], todo: R`k\binom{n}{k} = (n-k+1)\binom{n}{k-1} = n\binom{n-1}{k-1}`, lee: '«Tres formas de construir el mismo comité con líder».' },
    { tipo: 'formal', fuente: 'Conferencia 8', titulo: 'Propiedad 3', tex: '$$k\\binom{n}{k} = (n - k + 1)\\binom{n}{k-1} = n\\binom{n-1}{k-1}$$' },
    { tipo: 'demo', fuente: 'Conferencia 8', titulo: 'Tres formas de elegir un comité con líder', plan: 'Las tres expresiones cuentan el número de formas de seleccionar un subgrupo de $k$ personas de un grupo de $n$ personas y asignar a uno como líder.', pasos: [
      { texto: 'La primera expresión cuenta de cuántas formas se puede seleccionar $k$ de $n$ y de los $k$ seleccionados escoger uno de ellos para ser el líder, lo cual por principio de multiplicación queda $k\\binom{n}{k}$.', porque: 'Elegido el comité, el líder sale de sus $k$ miembros; el número de opciones no depende de qué comité fue.' },
      { texto: 'La segunda expresión cuenta de cuántas formas se puede seleccionar $k - 1$ personas del grupo y de las restantes seleccionar a una como líder y agregarla a la selección anterior, teniéndose finalmente cuántos subgrupos hay de $k$ personas y una de ellas líder: $(n - k + 1)\\binom{n}{k-1}$.', porque: 'Tras elegir $k - 1$ quedan $n - k + 1$ candidatos. Cada comité con líder sale exactamente una vez: los $k - 1$ son el comité sin el líder.' },
      { texto: 'La tercera expresión cuenta de cuántas formas se puede seleccionar al líder entre las $n$ personas del grupo y luego seleccionar a $k - 1$ miembros de las $n - 1$ personas restantes, contando de igual modo los subgrupos de $k$ personas donde una de ellas es líder.', porque: '$n$ opciones de líder, y para cada una $\\binom{n-1}{k-1}$ formas de completar.' },
      { texto: 'Las tres cuentan el mismo conjunto, luego son iguales.', porque: 'Doble (aquí, triple) conteo.' },
    ] },
    { tipo: 'nota', titulo: 'Por qué ninguna forma repite', texto: 'La clave es que cada construcción da <em>cada</em> comité con líder exactamente una vez. En la forma 2, por ejemplo, el comité {a, c, d} con líder c sale solo de elegir primero {a, d} y luego c. Si una construcción pudiera llegar al mismo objeto por dos caminos, habría que dividir.<span class="anadido">Esta observación no está en la conferencia: es lo que justifica el principio de la multiplicación en cada forma.</span>' },
  ],
  tecnicas: [
    { titulo: 'Construye en otro orden', texto: 'Si tienes una fórmula con un producto, léela como «primero esto, luego aquello». Cambiar el orden de las decisiones da otra fórmula para el mismo número.' },
    { titulo: 'Añade una marca', texto: 'Un objeto con una marca (un líder, un elemento distinguido) es un truco clásico: $k\\binom{n}{k}$ aparece en muchas identidades, como $\\sum_k k\\binom{n}{k} = n2^{n-1}$ de la Clase práctica 8.' },
  ],
  retos: RETOS['8-5-lider'],
};
