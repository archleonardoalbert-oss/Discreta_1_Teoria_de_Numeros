// Película 10-4 · Termina en a: un explorador con un farol que solo alumbra una casilla. No sabe dónde acaba la cadena
// hasta que pisa el vacío; entonces retrocede un paso y mira la última letra.
import { COL, TAU, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';
import { cabezal, cinta, grafo, momento, nombre, tapiz, teclado } from '../../motor/maquina.js';
import { cadenas, ejecutar } from '../../nucleo/turing.js';
import { TERMINA_A as M } from './maquinas.js';

const POS = { q0: [250, 470], q1: [500, 470], q2: [750, 470] }, SI = 'abba', NO = 'abab', nSI = ejecutar(M, SI).reglas.length, nNO = ejecutar(M, NO).reglas.length;

/** El explorador: un muñeco con farol sobre la cinta. `tamb` lo hace tambalearse. */
function explorador(ctx, x, y, q, a, t, { tamb = 0, mira = 1, fin = 0 } = {}) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(tamb * Math.sin(t * 19) * 0.2); const c = fin > 0 ? COL.oro : fin < 0 ? COL.rojo : COL.texto, paso = Math.sin(t * 9) * 5 * (fin || tamb ? 0 : 1); ctx.strokeStyle = rgba(c, a); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(-9 + paso, 0); ctx.moveTo(0, -34); ctx.lineTo(9 - paso, 0); ctx.moveTo(0, -66); ctx.lineTo(0, -34); if (fin > 0) { ctx.moveTo(0, -60); ctx.lineTo(-20, -84); ctx.moveTo(0, -60); ctx.lineTo(20, -84); } else { ctx.moveTo(0, -58); ctx.lineTo(mira * 25, -46); } ctx.stroke(); ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.3), a); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(0, -82, 15, 0, TAU); ctx.fill(); ctx.stroke(); if (fin <= 0) { ctx.fillStyle = rgba(COL.oro, a); ctx.beginPath(); ctx.roundRect(mira * 25 - 6, -46, 12, 17, 3); ctx.fill(); } ctx.lineCap = 'butt'; ctx.restore(); if (q) { const n = nombre(q), w = 52; ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.28), a); ctx.strokeStyle = rgba(c, a); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 148, w, 32, 16); ctx.fill(); ctx.stroke(); rotulo(ctx, n, x, y - 125, COL.texto, 20, 'center', 700, a); }
}
/** La cinta a oscuras: solo se ve la casilla que alumbra el farol. */
function escena(ctx, w, v, y, { a = 1, t = 0, celda = 92, x0 = null, luzTodo = 0 } = {}) {
  const m = momento(M, w, v), n = Math.max(1, w.length), x = x0 ?? 500 - ((n - 1) / 2) * celda, cab = m.cab[0], X = (i) => x + i * celda, xc = X(cab), vacio = m.k < m.N && m.regla && m.regla.lee[0] === '*' ? 1 : 0; brillo(ctx, xc, y, 135, COL.oro, 0.33 * a); ctx.fillStyle = rgba(COL.oro, 0.1 * a); ctx.beginPath(); ctx.moveTo(xc + 25, y - 88); ctx.lineTo(xc - 46, y + 46); ctx.lineTo(xc + 62, y + 46); ctx.closePath(); ctx.fill();
  cinta(ctx, m.cintas[0], { x, y, celda, desde: -1, hasta: n, blanco: '*', a, m, borde: false, alfaDe: (i) => Math.max(luzTodo, clamp(1.25 - Math.abs(i - cab) * 1.05)) }); const fin = v >= m.N ? (m.r.fin === 'acepta' ? 1 : -1) : 0; explorador(ctx, xc, y - 48, m.q, a, t, { tamb: vacio * (1 - m.mueve), mira: m.regla?.mueve[0] < 0 && m.mueve > 0 ? -1 : 1, fin }); return m;
}
const puerta = (ctx, x, y, a, bien) => { if (a <= 0) return; const c = bien ? COL.oro : COL.rojo; brillo(ctx, x, y, 110, c, 0.45 * a); ctx.fillStyle = rgba(mezcla(COL.tinta, c, bien ? 0.75 : 0.2), a); ctx.strokeStyle = rgba(c, a); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.roundRect(x - 34, y - 58, 68, 112, 6); ctx.fill(); ctx.stroke(); if (!bien) for (const d of [-14, 0, 14]) { ctx.beginPath(); ctx.moveTo(x + d, y - 54); ctx.lineTo(x + d, y + 50); ctx.stroke(); } };

export default {
  W: 1000, H: 620,
  descripcion: 'Un explorador recorre la cinta a oscuras con un farol; al pisar el blanco retrocede un paso y mira la última letra: con abba acepta y con abab se queda atrapado.',
  estado: () => ({ w: 'abba', v: 0, corre: true, R: null, entra: 0, si: 0, no: 0, graf: 0, tap: 0, poster: 0 }),
  leyendas: {
    'Gancho': '¿Termina en <span class="v">a</span>? A simple vista es fácil. Pero la máquina va a oscuras: su farol solo alumbra <b>una</b> casilla, y no sabe dónde acaba la cadena.',
    'Avanzar': 'En $q_0$ avanza sin tocar nada, lea lo que lea. Hasta que pisa el <b>vacío</b>: el blanco ∗. Ahora sí sabe dónde terminaba.',
    'El giro': 'Da un paso <b>atrás</b> y pasa a $q_1$: el estado que significa «lo que alumbro es la última letra». Es una <span class="v">a</span>: pasa a $q_2$, <span class="o">acepta</span>.',
    'Con abab': 'Con abab hace lo mismo, pero la última es una <span class="c">b</span>. En $q_1$ no hay regla para la b: <span class="r">atrapado</span>, y rechaza.',
    'Tapiz': 'Las dos ejecuciones, foto a foto. Van igual hasta el vacío; la diferencia está solo en el último vistazo.',
    'Póster': '$q_0$ avanza, $q_1$ mira hacia atrás, $q_2$ acepta. Tres estados bastan para cadenas de <b>cualquier</b> longitud.',
  },
  leyendaTocar: 'Haz clic en la tabla para cambiar las reglas: en el estado, cambia a cuál pasa; en la flecha, hacia dónde se mueve. Se prueba sola con todas las cadenas cortas.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 2.6, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Avanzar').to(st, { si: 4, duration: 5, ease: 'none' }).to(st, { si: 4.6, duration: 1.6, ease: 'none' })
      .addLabel('El giro').to(st, { si: nSI, duration: 3.2, ease: 'none' }).to({}, { duration: 2.2 })
      .addLabel('Con abab').to(st, { no: 0.001, duration: 0.1 }).to(st, { no: nNO + 1, duration: 6.4, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Tapiz').to(st, { tap: 1, duration: 5, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 3 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    const [re, po] = relevo(st.poster), [e1, tp] = relevo(clamp(st.tap * 4)), a = st.entra * e1, no = st.no > 0;
    if (a > 0) { const oscuro = 1 - clamp(st.entra * 2.6 - 1.4), w = no ? NO : SI, v = no ? Math.max(0, st.no - 1) : st.si, entraNo = no ? clamp(st.no * 2) : 1, al = clamp(st.entra * 3) * e1 * entraNo, m = escena(ctx, w, v, 260, { a: al, t, luzTodo: oscuro }); if (st.si <= 0) rotulo(ctx, '¿termina en a?', 625, 366, COL.oro, 30, 'center', 600, clamp(st.entra * 3 - 2)); const fin = v >= m.N; if (fin) puerta(ctx, 900, 258, al, m.r.fin === 'acepta'); grafo(ctx, M, POS, { a: clamp(st.entra * 3 - 2) * e1, activo: m.q, m, r: 34, tam: 19 }); const piso = m.regla?.lee[0] === '*'; if (piso && m.mueve < 0.9) rotulo(ctx, '¡el vacío!', 625, 366, COL.oro, 30, 'center', 700, al * clamp(m.f * 8)); if (fin) rotulo(ctx, m.r.fin === 'acepta' ? 'última letra: a. Acepta' : 'última letra: b. No hay regla', 625, 366, m.r.fin === 'acepta' ? COL.oro : COL.rojo, 27, 'center', 700, al); }
    // --- los dos tapices
    if (tp > 0) { const A = [[SI, nSI, 80], [NO, nNO, 570]]; if (po <= 0) A.forEach(([w, n, x], i) => { const r = ejecutar(M, w), al = tp * re, v = clamp(st.tap * 1.5 - 0.42) * (n + 1); tapiz(ctx, r, { x: x + 70, y: 130, celda: 54, alto: 46, desde: -1, hasta: 4, v, blanco: '*', a: al }); rotulo(ctx, w, x + 190, 72, COL.texto, 32, 'center', 700, al); rotulo(ctx, i ? 'rechaza' : 'acepta', x + 190, 520, i ? COL.rojo : COL.oro, 28, 'center', 700, al * clamp(st.tap * 8 - 7)); }); }
    if (po > 0) { grafo(ctx, M, { q0: [200, 170], q1: [500, 170], q2: [800, 170] }, { a: po, r: 44, tam: 24 }); [['avanza hasta el vacío', 200], ['mira la última letra', 500], ['acepta', 800]].forEach(([s, x], i) => rotulo(ctx, s, x, 262, i === 2 ? COL.oro : COL.gris, 21, 'center', 600, po)); escena(ctx, SI, nSI, 510, { a: po, t, celda: 74 }); }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { w: 'abab', v: 0, corre: true, R: copia(M) }); P.decir('<b>Reto:</b> cambia las reglas para que la máquina acepte justo las cadenas que terminan en <b>ab</b>. Tienes un estado más, $q_3$, sin usar.'); },
    salir(st) { Object.assign(st, { w: 'abba', v: 0, R: null }); },
    abajo(x, y, st, P) { const c = casilla(x, y); if (!c) return; const k = `${c.q}|${c.s}`, r = st.R[k]; if (c.flecha && r) st.R[k] = [r[0], r[1], r[2] > 0 ? -1 : 1]; else { const O = [null, 'q0', 'q1', 'q3', 'q2'], i = (O.indexOf(r ? r[0] : null) + 1) % O.length; if (O[i]) st.R[k] = [O[i], c.s, r ? r[2] : c.s === '*' ? -1 : 1]; else delete st.R[k]; } st.v = 0; st.corre = true; juzga(st, P); },
    panel(div, st, P) { div.innerHTML = '<div class="fila te"></div><div class="fila"><button type="button" class="co">correr otra vez</button></div><div class="fila"><button type="button" class="or">la máquina de «termina en a»</button></div>'; teclado(div.querySelector('.te'), 'ab', () => st.w, (w) => { st.w = w; st.v = 0; st.corre = true; }, 7); div.querySelector('.co').addEventListener('click', () => { st.v = 0; st.corre = true; }); div.querySelector('.or').addEventListener('click', () => { st.R = copia(M); st.v = 0; juzga(st, P); }); },
  },
};
const copia = (m) => Object.fromEntries(Object.entries(m.delta).map(([k, v]) => [k, [...v]])), FILAS = ['q0', 'q1', 'q3'], COLS = ['a', 'b', '*'], CX = (i) => 190 + i * 158, CY = (j) => 420 + j * 58;
const mia = (st) => ({ cintas: 1, blanco: '*', inicial: 'q0', finales: ['q2'], estilo: 'ID', alfabeto: 'ab', delta: st.R ?? copia(M) }), TODAS = cadenas('ab', 5);
function casilla(x, y) { const i = Math.round((x - 190) / 158), j = Math.round((y - 420) / 58); if (i < 0 || i > 2 || j < 0 || j > 2 || Math.abs(y - CY(j)) > 26) return null; return { q: FILAS[j], s: COLS[i], flecha: x > CX(i) + 14 }; }
const visto = new Map();
function corrige(st) { const k = JSON.stringify(st.R); if (!visto.has(k)) visto.set(k, corrigeDe(mia(st))); return visto.get(k); }
function corrigeDe(N) { const mal = TODAS.filter((w) => (ejecutar(N, w, { max: 60 }).fin === 'acepta') !== w.endsWith('ab')); return { mal, bien: TODAS.length - mal.length }; }
function juzga(st, P) { const { mal, bien } = corrige(st), w = mal[0]; if (!mal.length) { P.decir(`<b class="o">¡Conseguido!</b> Acierta con las ${TODAS.length} cadenas de hasta 5 letras: acepta justo las que terminan en ab.`); return; } const r = ejecutar(mia(st), w, { max: 60 }); P.decir(`Acierta ${bien} de ${TODAS.length}. Falla con «${w || 'ε'}»: ${r.fin === 'acepta' ? 'la acepta y no termina en ab' : r.fin === 'sigue' ? 'no se para nunca' : 'la rechaza y sí termina en ab'}.`); }
function pintarTocar(ctx, st, t) {
  st.R ??= copia(M); const N = mia(st), r = ejecutar(N, st.w, { max: 60 }), n = Math.max(1, st.w.length), celda = Math.min(84, 720 / (n + 2)), x0 = 500 - ((n - 1) / 2) * celda; if (st.corre && st.v < r.reglas.length) st.v = Math.min(r.reglas.length, st.v + 0.028); const m = momento(N, st.w, st.v, 60), cab = m.cab[0], xc = x0 + cab * celda; brillo(ctx, xc, 220, 130, COL.oro, 0.33); cinta(ctx, m.cintas[0], { x: x0, y: 220, celda, desde: -1, hasta: n, blanco: '*', m, borde: false, alfaDe: (i) => Math.max(0.22, clamp(1.25 - Math.abs(i - cab))) }); const fin = st.v >= r.reglas.length ? (r.fin === 'acepta' ? 1 : -1) : 0; if (xc > -40 && xc < 1040) explorador(ctx, clamp(xc, 30, 970), 220 - celda / 2, m.q, 1, t, { fin }); rotulo(ctx, fin ? (fin > 0 ? 'acepta' : r.fin === 'sigue' ? 'no se para' : 'rechaza') : '', 500, 316, fin > 0 ? COL.oro : COL.rojo, 28, 'center', 700, 1);
  // la tabla que se edita
  COLS.forEach((s, i) => rotulo(ctx, s === '*' ? '∗' : s, CX(i), 378, COL.texto, 23, 'center', 700, 1)); const lee = m.regla ? m.regla.lee[0] : m.cintas[0][m.conf.cab[0]] ?? '*', de = m.regla ? m.regla.de : m.conf.q; FILAS.forEach((q, j) => { rotulo(ctx, nombre(q), 72, CY(j) + 8, COL.violeta, 24, 'center', 700, 1); COLS.forEach((s, i) => { const g = st.R[`${q}|${s}`], on = q === de && s === lee; ctx.fillStyle = rgba(on ? COL.texto : COL.cian, on ? 0.2 : 0.06); ctx.strokeStyle = rgba(on ? COL.texto : COL.cian, on ? 1 : 0.5); ctx.lineWidth = on ? 2.6 : 1.4; ctx.beginPath(); ctx.roundRect(CX(i) - 72, CY(j) - 25, 144, 50, 9); ctx.fill(); ctx.stroke(); if (g) { rotulo(ctx, nombre(g[0]), CX(i) - 30, CY(j) + 8, g[0] === 'q2' ? COL.oro : COL.texto, 23, 'center', 700, 1); rotulo(ctx, g[2] > 0 ? '→' : '←', CX(i) + 38, CY(j) + 9, COL.texto, 27, 'center', 700, 1); } else rotulo(ctx, 'se para', CX(i), CY(j) + 6, COL.gris, 16, 'center', 600, 0.8); }); });
  const { mal } = corrige(st), por = 9; rotulo(ctx, 'termina en ab', 802, 378, COL.gris, 18, 'center', 600, 1); TODAS.forEach((w, i) => { const X = 802 + ((i % por) - (por - 1) / 2) * 30, Y = 408 + Math.floor(i / por) * 24, ok = !mal.includes(w); ctx.fillStyle = rgba(ok ? COL.oro : COL.rojo, ok ? 0.75 : 0.5); ctx.beginPath(); ctx.arc(X, Y, 8, 0, TAU); ctx.fill(); }); rotulo(ctx, `${TODAS.length - mal.length} de ${TODAS.length}`, 802, 596, mal.length ? COL.texto : COL.oro, 25, 'center', 700, 1);
}
