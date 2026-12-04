import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { arco, circulo, linea, luz, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { hora, reloj } from '../../motor/reloj.js';
import { barajaFermat, esPrimo, mod } from '../../nucleo/aritmetica.js';

const R = String.raw;
const C = { x: 320, y: 320, r: 210 };

/** Cuántas horas reciben a cada múltiplo: 1 en todas si es una baraja. */
const llegadas = (a, p) => { const c = Array(p).fill(0); barajaFermat(a, p).forEach((v) => c[v]++); return c; };
export const esBaraja = (a, p) => { const c = llegadas(a, p); return c[0] === 0 && c.slice(1).every((v) => v === 1); };

/** Las horas que saltan: cada k vuela a ka mod p por un arco interior, con su estela. */
function salto(P, a, p, u, { alfa = 1 } = {}) {
  const dest = barajaFermat(a, p), cuenta = llegadas(a, p);
  for (let k = 1; k < p; k++) {
    const d = dest[k - 1], t = ev(u, ((k - 1) / (p - 1)) * 0.45, ((k - 1) / (p - 1)) * 0.45 + 0.5);
    const p1 = hora(C.x, C.y, C.r - 46, p, k), p2 = hora(C.x, C.y, C.r - 46, p, d), camino = k === d ? [p1, p1] : arco(p1, p2, 0.28, 30);
    const choca = cuenta[d] > 1 || d === 0;
    if (t > 0 && k !== d) P.push(trazo(camino, { color: choca ? ROJO : ORO, ancho: 1.4, alfa: alfa * (t < 1 ? 0.5 : 0.22), hasta: t }));
    const pos = camino.length > 2 ? (() => { const i = Math.min(camino.length - 1, Math.round(t * (camino.length - 1))); return camino[i]; })() : p1;
    const col = t >= 1 ? (choca ? ROJO : mezcla(VIOLETA, ORO, 0.5)) : VIOLETA;
    P.push(orbe(pos[0], pos[1], t >= 1 ? String(d) : String(k), { r: Math.min(22, 120 / p + 8), color: col, alfa, brillo: t >= 1 ? 18 : 12 }));
    if (t >= 1 && choca && d !== 0) P.push(texto(pos[0], pos[1] - 32, `×${cuenta[d]}`, { tam: 14, color: ROJO, alfa }));
    // de dónde vino: la hora k aterrizada en ka
    if (t >= 1) { const [xo, yo] = hora(C.x, C.y, C.r - 90, p, d); P.push(texto(xo, yo, `${k}·${a}`, { tam: 12, color: choca ? ROJO : GRIS, alfa: alfa * 0.9 })); }
  }
  // horas que nadie ocupa: solo pasa si no es una baraja
  if (u >= 1) for (let h = 1; h < p; h++) if (!cuenta[h]) { const [x, y] = hora(C.x, C.y, C.r - 46, p, h); P.push(circulo(x, y, Math.min(22, 120 / p + 8), { color: ROSA, ancho: 1.5, alfa, discontinua: [3, 4] })); P.push(texto(x, y, 'vacía', { tam: 11, color: ROSA, alfa })); }
}

/** Collares de p cuentas con 2 colores, agrupados por giros: filas de p y los dos de un solo color. */
export function collares(p) {
  const vistos = new Set(), filas = [];
  for (let m = 0; m < 2 ** p; m++) {
    const s = [...Array(p).keys()].map((i) => (m >> i) & 1).join('');
    if (vistos.has(s)) continue;
    const giros = []; let g = s;
    for (let i = 0; i < p; i++) { if (!giros.includes(g)) giros.push(g); vistos.add(g); g = g.slice(1) + g[0]; }
    filas.push(giros);
  }
  return filas;
}
export function collar(P, x, y, s, { r = 15, alfa = 1 } = {}) {
  [...s].forEach((c, i) => { const ang = (i / s.length) * Math.PI * 2 - Math.PI / 2; P.push(luz(x + Math.cos(ang) * r, y + Math.sin(ang) * r, { r: 4.2, color: c === '1' ? ORO : CIAN, alfa, brillo: 8 })); });
  P.push(circulo(x, y, r, { color: GRIS, ancho: 0.8, alfa: alfa * 0.4 }));
}

export default {
  id: '4-4-fermat',
  titulo: 'Pequeño Teorema de Fermat',
  origen: 'El Pequeño Teorema de Fermat de la Conferencia 4, con su demostración por los múltiplos a, 2a, …, (p − 1)a.',
  pregunta: 'Toma un primo, 7, y un número que no sea múltiplo suyo, 3. Calcula 3⁶ = 729 y divídelo entre 7: el resto es 1. Prueba con 5⁶ = 15625: resto 1. ¿Siempre? ¿Por qué tendría que salir justo 1?',
  puente: 'Fermat pide que p sea primo. En el Libro V, Euler lo extiende a cualquier módulo con la función φ, y la idea es la misma baraja.',
  escena: {
    id: 'fermat', W: 1100, H: 620,
    entradas: [
      { id: 'p', etiqueta: 'módulo $p$', min: 2, max: 13, valor: 7 },
      { id: 'a', etiqueta: '$a$', min: 1, max: 12, valor: 3 },
    ],
    pasos: [
      { dur: 3400, texto: 'Un reloj de $p$ horas. Encendemos las horas $1, 2, \\ldots, p-1$: todas menos el 0.' },
      { dur: 6200, texto: 'Ahora cada hora $k$ salta a la hora $k \\cdot a$ (módulo $p$). Mira dónde aterrizan: <span class="o">ninguna choca con otra</span> y ninguna cae en el 0. Vuelven a ocupar exactamente las mismas $p - 1$ horas.' },
      { dur: 4800, texto: 'Es la <b>misma colección</b>, barajada: arriba $1, 2, \\ldots, p-1$; abajo $a, 2a, \\ldots, (p-1)a$ reducidos. Cada número de arriba tiene su pareja abajo.' },
      { dur: 5200, texto: 'Si es el mismo montón, <b>el producto es el mismo</b>. Arriba da $(p-1)!$; abajo, $a^{p-1}\\,(p-1)!$. Se tacha $(p-1)!$ de los dos lados y queda <span class="o">$a^{p-1} \\equiv 1 \\pmod p$</span>.' },
      { dur: 5600, texto: '¿Y si el módulo no es primo? Con $p = 6$ y $a = 4$, las horas <span class="rj">chocan</span> y alguna cae en el 0: ya no es una baraja, y el truco se rompe. $4^5 = 1024 \\equiv 4$, no 1.' },
      { dur: 6200, texto: 'Otra forma de verlo: collares de $p = 5$ cuentas con 2 colores. Al girarlos, se agrupan <span class="o">en filas de 5</span>, salvo los 2 de un solo color. Así que $5$ divide a $2^5 - 2 = 30$: es $p \\mid a^p - a$.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      const [p, a] = paso === 4 ? [6, 4] : [e.p, e.a];
      const primo = esPrimo(p), baraja = esBaraja(a, p);
      if (paso <= 4) {
        const ap = ev(q(0), 0, 0.4);
        reloj(P, C.x, C.y, C.r, p, { alfa: ap, marcar: { 0: paso >= 1 && !baraja ? ROJO : GRIS }, numeros: true });
        if (paso === 0) for (let k = 1; k < p; k++) { const [x, y] = hora(C.x, C.y, C.r - 46, p, k); P.push(orbe(x, y, String(k), { r: Math.min(22, 120 / p + 8), color: VIOLETA, alfa: ev(q(0), 0.2 + (k / p) * 0.5, 0.4 + (k / p) * 0.5) })); }
        else salto(P, a, p, paso === 1 || paso === 4 ? q(paso) : 1);
        P.push(texto(C.x, 40, paso === 0 ? `reloj de ${p} horas` : `cada hora k salta a k · ${a}  (mod ${p})`, { tam: 17, color: paso === 0 ? CIAN : ORO, alfa: ap }));
        if (paso >= 1 && !baraja && q(paso) > 0.8) P.push(texto(C.x, 600, a % p === 0 ? `${a} es múltiplo de ${p}: todas caen en el 0` : !primo ? `${p} no es primo: hay choques, no es una baraja` : '', { tam: 16, color: ROJO, brillo: 6 }));
      }
      if (paso === 2 || paso === 3) {
        const dest = barajaFermat(a, p), dx = Math.min(56, 420 / (p - 1)), x0 = 830 - ((p - 2) * dx) / 2, u = ev(q(2), 0, 0.5);
        for (let k = 1; k < p; k++) {
          const x = x0 + (k - 1) * dx;
          P.push(orbe(x, 120, String(k), { r: Math.min(18, dx * 0.38), color: VIOLETA, alfa: u }));
          P.push(orbe(x, 260, String(dest[k - 1]), { r: Math.min(18, dx * 0.38), color: baraja ? mezcla(VIOLETA, ORO, 0.5) : ROJO, alfa: u }));
          P.push(texto(x, 292, `${k}·${a}`, { tam: 11, color: GRIS, alfa: u }));
          // la pareja: el mismo número arriba y abajo
          const j = dest.indexOf(k);
          if (j >= 0 && paso === 2) P.push(linea([x, 140], [x0 + j * dx, 240], { color: ORO, ancho: 1.2, alfa: ev(q(2), 0.4 + (k / p) * 0.4, 0.55 + (k / p) * 0.4) * 0.8 }));
        }
        P.push(texto(x0 - 40, 120, '1 … p−1', { tam: 13, color: GRIS, alfa: u, ancla: 'r' }));
        P.push(texto(x0 - 40, 260, 'a … (p−1)a', { tam: 13, color: GRIS, alfa: u, ancla: 'r' }));
        if (paso === 2) P.push(texto(830, 340, baraja ? 'los mismos números, en otro orden' : 'no son los mismos: el truco falla', { tam: 17, color: baraja ? ORO : ROJO, alfa: ev(q(2), 0.7, 1) }));
      }
      if (paso === 3) {
        const a1 = Math.max(0.001, ev(q(3), 0, 0.3)), a2 = Math.max(0.001, ev(q(3), 0.3, 0.6)), a3 = Math.max(0.001, ev(q(3), 0.65, 0.95));
        P.push(tex(830, 380, R`1 \cdot 2 \cdots (${p}-1) \equiv (1\cdot ${a})(2 \cdot ${a})\cdots((${p}-1)\cdot ${a})`, { clave: `f1${p}${a}`, tam: 19, color: TEXTO, alfa: a1 }));
        P.push(tex(830, 440, R`(${p}-1)! \equiv ${a}^{${p - 1}}\,(${p}-1)! \pmod{${p}}`, { clave: `f2${p}${a}`, tam: 22, color: TEXTO, alfa: a2 }));
        if (baraja) {
          P.push(texto(830, 478, `se tacha (${p} − 1)! = ${[...Array(p - 1).keys()].reduce((s, k) => s * (k + 1), 1)} en los dos lados`, { tam: 15, color: ROSA, alfa: a3 }));
          P.push(tex(830, 520, R`${a}^{${p - 1}} \equiv 1 \pmod{${p}}`, { clave: `f3${p}${a}`, tam: 34, color: ORO, brillo: 14, alfa: a3 }));
        } else P.push(texto(830, 520, 'sin baraja no se puede tachar: no hay teorema', { tam: 17, color: ROJO, alfa: a3 }));
      }
      if (paso === 5) {
        const filas = collares(5), u = (i) => ev(q(5), (i / filas.length) * 0.6, (i / filas.length) * 0.6 + 0.25);
        filas.forEach((g, i) => {
          const y = 60 + i * 62, a = u(i);
          g.forEach((s, j) => collar(P, 300 + j * 80, y, s, { alfa: a }));
          P.push(texto(720, y, g.length === 5 ? 'una fila de 5 giros' : 'un solo color: no cambia al girar', { tam: 14, color: g.length === 5 ? ORO : CIAN, alfa: a, ancla: 'l' }));
        });
        P.push(tex(550, 575, R`2^5 = 32 = \underbrace{6 \cdot 5}_{\text{filas de 5}} + \underbrace{2}_{\text{lisos}} \;\Rightarrow\; 5 \mid 2^5 - 2`, { clave: 'collar', tam: 20, color: ORO, alfa: Math.max(0.001, ev(q(5), 0.75, 1)) }));
      }
      return P;
    },
  },
  manipulacion: '<ul><li>Cambia $a$: con cualquier $a$ que no sea múltiplo de $p$, las horas aterrizan sin chocar. Es siempre una baraja.</li><li>Pon un $p$ que no sea primo, como 8 o 9, y prueba varios $a$: casi siempre aparecen choques en rojo.</li><li>Con $a = p$ (o un múltiplo), todas las horas caen en el 0.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Multiplicar por $a$ en un reloj de $p$ horas (con $p$ primo y $a$ no múltiplo de $p$) no pierde ninguna hora: solo las <b>baraja</b>. Si dos montones son el mismo barajado, sus productos son iguales. Uno da $(p-1)!$ y el otro $a^{p-1}(p-1)!$, y de ahí sale $a^{p-1} \\equiv 1$.' },
    { tipo: 'ejemplo', texto: 'Con $p = 7$ y $a = 3$:', tabla: [['k', '1 2 3 4 5 6'], ['3k mod 7', '3 6 2 5 1 4'], ['Producto de arriba', '720 = 6!'], ['Producto de abajo', '3⁶ · 6!'], ['Conclusión', '3⁶ = 729 ≡ 1 (mod 7)']], cierre: 'La fila de abajo tiene los mismos seis números que la de arriba, en otro orden.' },
    { tipo: 'simbolos', intro: 'Las piezas del enunciado.', piezas: [
      { tex: R`p \nmid a`, dice: '$a$ no es múltiplo de $p$: en el reloj, $a$ no es la hora 0.' },
      { tex: R`a^{p-1}`, dice: 'Tantas veces $a$ como horas encendidas hay: una por cada múltiplo $ka$.' },
      { tex: R`\equiv 1 \pmod p`, dice: 'Deja resto 1 al dividir entre $p$.' },
    ], todo: R`p \text{ primo},\ p \nmid a \;\Longrightarrow\; a^{p-1} \equiv 1 \pmod p`, lee: '«Elevar a $p - 1$ cualquier número que no sea múltiplo de $p$ deja resto 1».' },
    { tipo: 'formal', fuente: 'Conferencia 4', titulo: 'Teorema (Pequeño Teorema de Fermat)', tex: 'Sea $p$ primo y $a \\in \\mathbb{Z}$, luego si $p \\nmid a$ entonces $a^{p-1} \\equiv 1 \\pmod p$.' },
    { tipo: 'demo', fuente: 'Conferencia 4', titulo: 'Pequeño Teorema de Fermat', plan: 'Es la baraja de la escena: los múltiplos de $a$ son las mismas horas reordenadas.', pasos: [
      { texto: 'Si se tienen los primeros $p - 1$ múltiplos positivos de $a$, que serían $a, 2a, 3a, \\ldots, (p-1)a$, ninguno de ellos es congruente con otro módulo $p$,', porque: 'Es el paso 2 de la escena: ninguna hora choca con otra.' },
      { texto: 'pues si eso pasara entonces se tendría $ra \\equiv sa \\pmod p$, $1 \\le r < s \\le p - 1$, lo que resultaría en que $r \\equiv s \\pmod p$, lo que es falso.', porque: 'Se puede cancelar $a$ porque $\\text{mcd}(a, p) = 1$ (aquí se usa que $p$ es primo y $p \\nmid a$). Y $r \\not\\equiv s$ porque son dos números distintos entre 1 y $p - 1$.' },
      { texto: 'Entonces el conjunto de múltiplos debe ser congruente módulo $p$ con $1, 2, 3, \\ldots, p - 1$, en algún orden.', porque: '$p - 1$ restos distintos, ninguno 0 (porque $p \\nmid ka$), caben justo en las $p - 1$ horas: es la baraja.' },
      { texto: 'Luego, si multiplicamos todas estas congruencias se tiene: $a \\cdot 2a \\cdot 3a \\cdots (p-1)a \\equiv 1 \\cdot 2 \\cdot 3 \\cdots (p-1) \\pmod p$.', porque: 'El mismo montón da el mismo producto.' },
      { texto: 'Lo que es lo mismo que $(p-1)!\\,a^{p-1} \\equiv (p-1)! \\pmod p$; luego $a^{p-1} \\equiv 1 \\pmod p$.', porque: 'Se cancela $(p-1)!$, que es primo con $p$ porque ninguno de sus factores es múltiplo de $p$.' },
    ] },
    { tipo: 'nota', titulo: 'Los collares', texto: 'Una prueba combinatoria del corolario $p \\mid a^p - a$: hay $a^p$ collares de $p$ cuentas con $a$ colores, contados con posición fija. Al girar, cada collar no liso tiene exactamente $p$ giros distintos (porque $p$ es primo), así que se agrupan en filas de $p$. Solo los $a$ collares lisos quedan sueltos. Por tanto $p$ divide a $a^p - a$.<span class="anadido">Esta prueba no está en la conferencia; es la del paso 6 de la escena.</span>' },
  ],
  tecnicas: [
    { titulo: 'Mismo montón, mismo producto', texto: 'Si dos listas son la misma colección reordenada, cualquier cosa que no dependa del orden (suma, producto) coincide. Es la idea de Fermat, de Wilson y de Euler.' },
    { titulo: 'Cancelar solo lo que es primo con el módulo', texto: 'De $ra \\equiv sa \\pmod n$ se puede pasar a $r \\equiv s$ solo si $\\text{mcd}(a, n) = 1$. Con $p$ primo y $p \\nmid a$, siempre se puede.' },
  ],
  retos: [
    { id: 'resto-5-6', tipo: 'calcular', enunciado: '¿Qué resto deja $5^{6}$ al dividir entre 7?', respuesta: 1, pistas: ['Fermat con $p = 7$.'], explicacion: '$7 \\nmid 5$, así que $5^6 \\equiv 1 \\pmod 7$.' },
    { id: 'resto-3-100', tipo: 'calcular', enunciado: '¿Qué resto deja $3^{100}$ al dividir entre 7?', respuesta: 4, pistas: ['$3^6 \\equiv 1$, y $100 = 6 \\cdot 16 + 4$.', '$3^{100} \\equiv 3^4 = 81$.'], explicacion: '$3^{100} = (3^6)^{16} \\cdot 3^4 \\equiv 81 \\equiv 4 \\pmod 7$.' },
    { id: 'romper', tipo: 'manipular', enunciado: 'En la escena, busca un $p$ que no sea primo y un $a$ que no sea múltiplo de $p$ con los que las horas choquen.', cumple: (e) => !esPrimo(e.p) && e.a % e.p !== 0 && !esBaraja(e.a, e.p), pendiente: (e) => (esPrimo(e.p) ? `${e.p} es primo: nunca chocan.` : e.a % e.p === 0 ? 'Ese a es múltiplo de p.' : 'Con ese a todavía es una baraja; prueba otro.'), pistas: ['Prueba $p = 6$ y $a = 2$.'], explicacion: 'Con $p$ compuesto, cualquier $a$ que comparta un factor con $p$ produce choques.' },
    { id: 'por-que-primo', tipo: 'elegir', enunciado: '¿En qué paso de la demostración se usa que $p$ es primo?', opciones: ['Al cancelar $a$ en $ra \\equiv sa$, que exige $\\text{mcd}(a, p) = 1$', 'Al contar que hay $p - 1$ múltiplos', 'Al multiplicar las congruencias', 'No se usa'], correcta: 0, explicacion: 'Y otra vez al cancelar $(p-1)!$. Con $p$ compuesto, las dos cancelaciones pueden fallar.' },
    { id: 'corolario', tipo: 'demostrar', enunciado: 'Demuestra que $p \\mid a^p - a$ para todo entero $a$ (corolario de la Conferencia 3).', pistas: ['Separa los casos $p \\mid a$ y $p \\nmid a$.'], solucion: [
      { texto: '$a^p - a = a(a^{p-1} - 1)$.', porque: 'Factor común.' },
      { texto: 'Si $p \\mid a$, entonces $p$ divide al producto.', porque: 'Divide a un factor.' },
      { texto: 'Si $p \\nmid a$, por Fermat $p \\mid a^{p-1} - 1$, y divide al producto.', porque: 'Divide al otro factor.' },
    ] },
  ],
};
