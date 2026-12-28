import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { arco, circulo, linea, luz, orbe, tex, texto, trazo } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { hora, reloj } from '../../motor/reloj.js';
import { barajaFermat, esPrimo, mod } from '../../nucleo/aritmetica.js';
import RETOS from './retos.js';
import pelicula from './4-4-fermat.pelicula.js';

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
  pelicula,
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
  retos: RETOS['4-4-fermat'],
};
