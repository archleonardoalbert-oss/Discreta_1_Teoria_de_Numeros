import { CIAN, GRIS, ORO, VIOLETA, ROSA, TEXTO } from '../../motor/colores.js';
import { caja, linea, tex, texto } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { factorizar, mcd, phi } from '../../nucleo/aritmetica.js';
import { deParada } from '../tn/parada.js';
import RETOS from './retos.js';
import pelicula from './5-6-reducido.pelicula.js';

const R = String.raw;
const D = deParada('5-6-reducido');

/** Rejilla de 1..n en `cols` columnas; tacha los múltiplos de los primos de n según t (uno tras otro). */
function criba(P, n, cols, t, { y0 = 90, alto = 440, mostrarSuperv = false } = {}) {
  const primos = factorizar(n).map(([p]) => p), filas = Math.ceil(n / cols), w = Math.min(84, 960 / cols), h = Math.min(46, alto / filas), x0 = 550 - ((cols - 1) * w) / 2;
  for (let v = 1; v <= n; v++) {
    const c = (v - 1) % cols, f = Math.floor((v - 1) / cols), x = x0 + c * w, y = y0 + f * h;
    const j = primos.findIndex((p) => v % p === 0), tach = j >= 0 && t - j > (v / n) * 0.8;
    const queda = mcd(v, n) === 1;
    P.push(caja(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, { color: tach ? ROSA : mostrarSuperv && queda ? ORO : GRIS, radio: 6, alfa: tach ? 0.5 : mostrarSuperv && queda ? 1 : 0.35, alfaRelleno: mostrarSuperv && queda ? 0.14 : 0.03, brillo: mostrarSuperv && queda ? 10 : 0 }));
    P.push(texto(x, y, String(v), { tam: Math.min(17, h * 0.45), color: tach ? ROSA : mostrarSuperv && queda ? ORO : TEXTO, alfa: tach ? 0.55 : 1 }));
    if (tach) P.push(linea([x - w * 0.28, y + h * 0.25], [x + w * 0.28, y - h * 0.25], { color: ROSA, ancho: 1.4, alfa: 0.8 }));
  }
  return primos;
}

export default {
  id: '5-6-reducido',
  titulo: 'La función de Euler',
  origen: 'La función φ de Euler y el sistema residual reducido de la Conferencia 6, el teorema SRR · k, φ(p) = p − 1 y φ(pᵏ) = pᵏ − pᵏ⁻¹.',
  pregunta: 'De las 12 horas del reloj de 12, ¿cuántas tienen inverso? Recuerda: hace falta $(a, 12) = 1$.',
  puente: 'Las horas con inverso, multiplicadas por un $a$ con inverso, se barajan entre ellas. Es Fermat otra vez, para cualquier $n$: el Teorema de Euler.',
  pelicula,
  entender: [
    { tipo: 'idea', texto: '$\\varphi(n)$ cuenta las horas del reloj de $n$ que son primas relativas con $n$, es decir, las que tienen inverso. Se obtienen tachando los múltiplos de cada primo que divide a $n$.' },
    { tipo: 'ejemplo', texto: 'Algunos valores:', tabla: [['φ(12)', '1, 5, 7, 11: 4'], ['φ(7)', '6'], ['φ(9)', '9 − 3 = 6'], ['φ(1)', '1, por convenio']], cierre: '{1, 5, 7, 11} es un sistema residual reducido módulo 12.' },
    ...D.formales,
  ],
  tecnicas: D.tecnicas,
  retos: RETOS['5-6-reducido'],
};
