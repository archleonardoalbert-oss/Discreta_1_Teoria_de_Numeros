// Película 7-8 · ¿Cuál uso?: una máquina con dos compuertas, «¿importa el orden?» y «¿entran todos?». Los problemas
// caen como fichas y acaban en su cajón: combinación, permutación o variación.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores } from '../../motor/pinceles.js';

// t: las dos líneas de la ficha; c: su cajón; por: la prueba del intercambio, que es lo que decide.
export const FICHAS = [
  { t: ['comité de 3', 'entre 10'], c: 'C', por: 'Si cambias de sitio a dos personas del comité, el comité es <b>el mismo</b>: no importa el orden. Es $\\binom{10}{3}$.' },
  { t: ['podio: 3 medallas,', '8 corredores'], c: 'V', por: 'Si el oro y la plata se intercambian, el podio es <b>otro</b>: importa el orden. Y solo suben 3 de 8: $V^8_3$.' },
  { t: ['ordenar 6 libros', 'en un estante'], c: 'P', por: 'Intercambiar dos libros da otro orden, y se colocan <b>los 6</b>: $6!$.' },
  { t: ['rectángulo:', '2 de 5 cuerdas'], c: 'C', por: 'Pulsar primero una cuerda u otra da el mismo rectángulo: no importa el orden. $\\binom{5}{2}$.' },
  { t: ['PIN de 4 cifras', 'distintas'], c: 'V', por: '1234 y 2134 son claves <b>distintas</b>: importa el orden. Y se usan 4 cifras de 10: $V^{10}_4$.' },
  { t: ['anagramas', 'de ROMA'], c: 'P', por: 'ROMA y AMOR son palabras distintas, y se usan <b>las 4</b> letras: $4!$.' },
  { t: ['mano de 5 cartas', 'de una baraja de 48'], c: 'C', por: 'Da igual en qué orden te las repartan: la mano es la misma. $\\binom{48}{5}$.' },
  { t: ['cucurucho: 3 sabores', 'apilados, de 12'], c: 'V', por: 'No es lo mismo el chocolate arriba que abajo: importa el orden. Entran 3 de 12: $V^{12}_3$.' },
  { t: ['tarrina: 3 sabores', 'distintos, de 12'], c: 'C', por: 'En una tarrina los sabores van juntos: cambiar el orden no cambia nada. $\\binom{12}{3}$. Compárala con el cucurucho.' },
  { t: ['saludos entre', '7 personas'], c: 'C', por: 'Que $a$ salude a $b$ es lo mismo que $b$ a $a$: cada saludo es una pareja sin orden. $\\binom{7}{2}$.' },
  { t: ['turnos de guardia:', '5 días, 5 personas'], c: 'P', por: 'Cambiar a dos personas de día da otro reparto, y hacen guardia <b>las 5</b>: $5!$.' },
  { t: ['bandera de 3 franjas,', '3 de 6 colores'], c: 'V', por: 'Rojo-blanco-azul y azul-blanco-rojo son banderas distintas: importa el orden. Entran 3 de 6: $V^6_3$.' },
];
const TONO = { C: COL.violeta, P: COL.cian, V: COL.texto }, NOMBRE = { C: 'combinación', P: 'permutación', V: 'variación' }, CAJON = { C: 170, P: 560, V: 850 };
const G1 = [430, 190], G2 = [705, 335], SUELO = 556;

/** El camino de una ficha: baja a la primera compuerta y, según la respuesta, se desvía. `u` de 0 a 1. */
const RUTA = { C: [[430, 40], [430, 176], [300, 280], [170, 400], [170, 520]], P: [[430, 40], [430, 176], [570, 262], [705, 320], [630, 395], [560, 440], [560, 520]], V: [[430, 40], [430, 176], [570, 262], [705, 320], [780, 395], [850, 440], [850, 520]] };
export function enRuta(c, u) { const R = RUTA[c], L = R.slice(1).map((p, i) => Math.hypot(p[0] - R[i][0], p[1] - R[i][1])), tot = L.reduce((a, b) => a + b, 0); let d = clamp(u) * tot; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const f = d / L[i]; return [lerp(R[i][0], R[i + 1][0], f), lerp(R[i][1], R[i + 1][1], f)]; } d -= L[i]; } return R[0]; }
const U1 = { C: 0.27, P: 0.2, V: 0.2 }, U2 = 0.62; // cuándo cruza cada compuerta

function ficha(ctx, x, y, f, alfa, { esc = 1, c = null, borde = null } = {}) {
  if (alfa <= 0.01) return; const w = 214 * esc, h = 56 * esc, col = borde ?? (c ? TONO[c] : COL.oro);
  ctx.fillStyle = rgba(COL.tinta, 0.95 * alfa); ctx.strokeStyle = rgba(col, 0.95 * alfa); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 9 * esc); ctx.fill(); ctx.stroke();
  if (esc > 0.55) f.t.forEach((s, i) => rotulo(ctx, s, x, y - 5 * esc + i * 20 * esc, COL.texto, Math.round(15.5 * esc), 'center', 600, alfa));
}
/** Una compuerta: el letrero y una pala que se inclina a un lado (−1 no, 1 sí). */
function compuerta(ctx, [x, y], pregunta, inclina, alfa, viva) {
  const a = inclina * 0.62, L = 62; ctx.strokeStyle = rgba(viva ? COL.oro : COL.gris, 0.95 * alfa); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * L, y + 22 - Math.sin(a) * L); ctx.lineTo(x + Math.cos(a) * L, y + 22 + Math.sin(a) * L); ctx.stroke(); ctx.lineCap = 'butt';
  ctx.fillStyle = rgba(viva ? COL.oro : COL.gris, alfa); ctx.beginPath(); ctx.arc(x, y + 22, 7, 0, Math.PI * 2); ctx.fill(); if (viva) brillo(ctx, x, y + 22, 40, COL.oro, 0.5 * alfa);
  rotulo(ctx, pregunta, x + 120, y - 10, viva ? COL.oro : COL.texto, 19, 'left', 600, alfa);
}
function maquina(ctx, { alfa = 1, i1 = 0, i2 = 0, v1 = false, v2 = false, llenos = { C: 0, P: 0, V: 0 }, formulas = 1, luz = null }) {
  // las rampas
  ctx.strokeStyle = rgba(COL.gris, 0.35 * alfa); ctx.lineWidth = 2; ctx.setLineDash([3, 8]); for (const c of ['C', 'P', 'V']) { ctx.beginPath(); RUTA[c].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); } ctx.setLineDash([]);
  compuerta(ctx, G1, '¿importa el orden?', i1, alfa, v1); compuerta(ctx, G2, '¿entran todos?', i2, alfa, v2);
  rotulo(ctx, 'no', 325, 238, COL.gris, 17, 'center', 600, alfa); rotulo(ctx, 'sí', 535, 222, COL.gris, 17, 'center', 600, alfa); rotulo(ctx, 'sí', 632, 372, COL.gris, 17, 'center', 600, alfa); rotulo(ctx, 'no', 790, 372, COL.gris, 17, 'center', 600, alfa);
  for (const c of ['C', 'P', 'V']) {
    const x = CAJON[c], w = 122, col = TONO[c]; ctx.strokeStyle = rgba(luz === c ? COL.oro : col, 0.9 * alfa); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x - w, 478); ctx.lineTo(x - w, SUELO); ctx.lineTo(x + w, SUELO); ctx.lineTo(x + w, 478); ctx.stroke();
    for (let i = 0; i < llenos[c]; i++) { ctx.fillStyle = rgba(col, 0.16 * alfa); ctx.strokeStyle = rgba(col, 0.75 * alfa); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(x - 104 + (i % 2) * 7, SUELO - 14 - i * 13, 200, 10, 4); ctx.fill(); ctx.stroke(); }
    rotulo(ctx, NOMBRE[c], x - 8, 604, luz === c ? COL.oro : col, 18, 'right', 600, alfa * (formulas ? 1 : 1)); rotulo(ctx, { C: 'n!/(k!(n−k)!)', P: 'n!', V: 'n!/(n−k)!' }[c], x + 4, 604, COL.gris, 15, 'left', 600, alfa * formulas);
  }
}
/** Hacia dónde apuntan las palas cuando pasa una ficha de cajón c por el punto u de su camino. */
const palas = (c, u) => { const s = (u0) => Math.exp(-(((u - u0) / 0.09) ** 2)); return { i1: (c === 'C' ? -1 : 1) * s(U1[c]), i2: c === 'C' ? 0 : (c === 'P' ? -1 : 1) * s(U2), v1: Math.abs(u - U1[c]) < 0.08, v2: c !== 'C' && Math.abs(u - U2) < 0.08 }; };

const LLUVIA = [3, 4, 5, 6, 7, 8, 9, 10, 11];

export default {
  W: 1000, H: 620,
  descripcion: 'Una máquina con dos compuertas reparte problemas de contar en tres cajones: si no importa el orden, combinación; si importa y entran todos, permutación; si no, variación.',
  estado: () => ({ orden: [], pos: 0, resp1: null, resp2: null, bien: 0, cae: 0, mal: 0, t0: 0, fin: 0, jugando: false, llT: null, entra: 0, f1: 0, f2: 0, f3: 0, lluvia: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'Permutación, variación y combinación tienen fórmulas parecidas. Delante de un problema, ¿cuál toca? No hay que adivinarlo: hay que hacerle <b>dos preguntas</b>.',
    'Compuertas': 'Cae un problema: un comité de 3 entre 10. Primera compuerta: ¿importa el orden? Prueba a <b>intercambiar</b> dos elegidos. El comité es el mismo, así que no: <span class="v">combinación</span>.',
    'Segunda': 'En un podio, intercambiar el oro y la plata da <b>otro</b> podio: el orden importa. Segunda compuerta: ¿entran todos? Solo 3 de 8: variación. Al ordenar 6 libros sí entran los 6: <span class="c">permutación</span>.',
    'El giro': 'Una lluvia de problemas atraviesa la máquina, y cada uno acaba en su cajón. Fíjate en los helados: en un cucurucho el orden importa; en una tarrina, no.',
    'Póster': '¿Importa el orden? No: $\\binom{n}{k}$. Sí: ¿entran todos? Sí: $n!$. No: $\\frac{n!}{(n-k)!}$.',
  },
  leyendaTocar: 'Ahora la máquina eres tú: contesta «sí» o «no» en cada compuerta. Cada fallo te enseña el intercambio que lo delata.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 2, ease: 'power2.out' }).to({}, { duration: 2.6 })
      .addLabel('Compuertas').to(st, { f1: 1, duration: 6.4, ease: 'none' }).to({}, { duration: 1 })
      .addLabel('Segunda').to(st, { f2: 1, duration: 5.6, ease: 'none' }).to(st, { f3: 1, duration: 5.2, ease: 'none' }).to({}, { duration: 0.8 })
      .addLabel('El giro').to(st, { lluvia: 1, duration: 11, ease: 'power1.in' }).to({}, { duration: 1 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.6 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    // una ficha se detiene en cada compuerta: el tiempo de película se reparte entre bajar, pensar y seguir
    const reloj = (v, c) => { const a = U1[c]; if (c === 'C') return v < 0.2 ? (v / 0.2) * a : v < 0.62 ? a : a + ((v - 0.62) / 0.38) * (1 - a); return v < 0.14 ? (v / 0.14) * a : v < 0.42 ? a : v < 0.54 ? a + ((v - 0.42) / 0.12) * (U2 - a) : v < 0.76 ? U2 : U2 + ((v - 0.76) / 0.24) * (1 - U2); };
    const activas = [['f1', 0], ['f2', 1], ['f3', 2]].filter(([k]) => st[k] > 0 && st[k] < 1), llenos = { C: st.f1 >= 1 ? 1 : 0, V: st.f2 >= 1 ? 1 : 0, P: st.f3 >= 1 ? 1 : 0 };
    let p = { i1: 0, i2: 0 }, luz = null; const dibuja = [];
    if (activas.length) { const [k, i] = activas[0], F = FICHAS[i], v = st[k], u = reloj(v, F.c); p = palas(F.c, u); if (F.c === 'C' ? v < 0.55 : v < 0.38) p.i1 = 0; if (v < 0.72) p.i2 = 0; dibuja.push([F, u, v]); }
    if (st.lluvia > 0) {
      const n = LLUVIA.length, paso = 1 / (n + 2.2);
      LLUVIA.forEach((i, q) => { const F = FICHAS[i], u = (st.lluvia - q * paso) / (3.2 * paso); if (u >= 0.999) llenos[F.c]++; else if (u > 0) { dibuja.push([F, u, 1]); const r = palas(F.c, u); if (Math.abs(r.i1) > Math.abs(p.i1)) { p.i1 = r.i1; p.v1 = r.v1; } if (Math.abs(r.i2) > Math.abs(p.i2)) { p.i2 = r.i2; p.v2 = r.v2; } } if (u > 0.92 && u < 1.2) luz = F.c; });
    }
    maquina(ctx, { alfa: st.entra, ...p, llenos, luz: st.lluvia >= 1 ? null : luz });
    dibuja.reverse().forEach(([F, u]) => { const [x, y] = enRuta(F.c, u); ficha(ctx, x, y, F, clamp(u * 12) * clamp((1 - u) * 8 + 0.2), { esc: st.lluvia > 0 ? 0.78 : 1 }); });
    // en el gancho, un problema espera arriba y nadie sabe a qué cajón va
    if (st.f1 === 0) { const q = Math.floor(t / 1.6) % 3; ficha(ctx, 430, 62 + Math.sin(t * 2) * 5, FICHAS[q], st.entra * clamp(Math.sin(Math.PI * ((t / 1.6) % 1)) * 3)); }
    // la prueba del intercambio, al lado de la primera compuerta
    if (activas.length) {
      const [k, i] = activas[0], v = st[k], ini = i === 0 ? 0.2 : 0.14, fin = i === 0 ? 0.62 : 0.42, w = (v - ini) / (fin - ini);
      if (w > 0 && w < 1) {
        const al = clamp(w * 6) * clamp((1 - w) * 6), f = cubica(clamp((w - 0.2) * 2.6)), X = [90, 160, 230], n = [['a', 'b', 'c'], ['1.º', '2.º', '3.º'], ['1', '2', '3']][i];
        rotulo(ctx, 'intercambia dos:', 160, 70, COL.gris, 16, 'center', 600, al);
        ['a', 'b', 'c'].forEach((l, q) => { const des = q === 0 ? X[1] : q === 1 ? X[0] : X[2], x = lerp(X[q], des, f), y = 120 - Math.sin(Math.PI * f) * (q === 0 ? 26 : q === 1 ? -26 : 0); ctx.fillStyle = rgba(COL.tinta, al); ctx.strokeStyle = rgba(q < 2 ? COL.oro : COL.violeta, al); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); rotulo(ctx, l, x, y + 7, q < 2 ? COL.oro : COL.violeta, 20, 'center', 700, al); if (i) rotulo(ctx, n[q], X[q], 166, COL.cian, 15, 'center', 600, al); });
        if (w > 0.62) rotulo(ctx, i === 0 ? '= el mismo comité' : i === 1 ? '≠ es otro podio' : '≠ es otro orden', 160, i ? 194 : 172, i === 0 ? COL.oro : COL.rosa, 17, 'center', 600, clamp((w - 0.62) * 8) * al);
      }
      if (i > 0) { const z = (v - 0.54) / 0.22; if (z > 0 && z < 1) rotuloColores(ctx, i === 1 ? [['3', COL.oro], [' de ', COL.gris], ['8', COL.texto], [': no', COL.rosa]] : [['6', COL.oro], [' de ', COL.gris], ['6', COL.texto], [': sí', COL.oro]], 890, 356, 20, 600, clamp(z * 6) * clamp((1 - z) * 6), 'center'); }
    }
    if (st.poster > 0) rotuloColores(ctx, [['orden', COL.oro], ['  →  ', COL.gris], ['todos', COL.oro], ['  →  ', COL.gris], ['fórmula', COL.oro]], 760, 70, 25, 600, st.poster, 'center');
  },
  tocar: {
    entrar(st, P) { nueva(st); P.decir('<b>Reto:</b> clasifica las 10 fichas. Se cuenta el tiempo desde tu primera respuesta.'); },
    abajo(x, y, st, P) { for (const [q, [bx, by]] of BOTONES(st).entries()) if (Math.abs(x - bx) < 34 && Math.abs(y - by) < 21) { contestar(st, P, q === 1); return; } },
    panel(div, st, P) { div.innerHTML = '<div class="fila"><button type="button" class="si">sí</button><button type="button" class="no">no</button></div><div class="fila"><button type="button" class="otra">empezar de nuevo</button></div>'; div.querySelector('.si').addEventListener('click', () => contestar(st, P, true)); div.querySelector('.no').addEventListener('click', () => contestar(st, P, false)); div.querySelector('.otra').addEventListener('click', () => { nueva(st); P.decir('Diez fichas nuevas. ¿Las clasificas todas sin fallar?'); }); },
  },
};

const BOTONES = (st) => { const [x, y] = st.resp1 === null ? G1 : G2; return [[x - 56, y + 74], [x + 56, y + 74]].map((p, i) => (st.resp1 === null ? p : i === 0 ? [x + 56, y + 74] : [x - 56, y + 74])); };
function nueva(st) { const o = FICHAS.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } st.parar?.('cae'); Object.assign(st, { orden: o.slice(0, 10), pos: 0, resp1: null, resp2: null, bien: 0, cae: 0, mal: 0, fin: 0, t0: 0, llT: { C: 0, P: 0, V: 0 }, viaja: null, espera: false }); }
function contestar(st, P, si) {
  if (st.espera || st.pos >= 10) return; if (!st.t0) st.t0 = performance.now();
  const F = FICHAS[st.orden[st.pos]]; let c = null;
  if (st.resp1 === null) { if (si) st.resp1 = true; else c = 'C'; } else c = si ? 'P' : 'V';
  if (!c) { if (F.c === 'C') { fallo(st, P, F, 'V'); return; } st.anima({ cae: U2, duration: 0.45, ease: 'power1.inOut' }); return; }
  if (c !== F.c) { fallo(st, P, F, c); return; }
  st.espera = true; st.anima({ cae: 1, duration: 0.55, ease: 'power1.in', onComplete: () => { st.llT[F.c]++; st.bien += st.mal ? 0 : 1; siguiente(st, P); } });
}
function fallo(st, P, F, c) { st.mal = 1; st.tiembla = performance.now(); st.resp1 = null; st.anima({ cae: U1[F.c], duration: 0.3 }); P.decir(`<span class="r">No es ${NOMBRE[c]}.</span> ${F.por} Vuelve a probar.`); }
function siguiente(st, P) {
  st.pos++; Object.assign(st, { resp1: null, mal: 0, cae: 0, espera: false });
  if (st.pos < 10) { st.anima({ cae: 0.2, duration: 0.4, ease: 'power1.out' }); return; }
  st.fin = (performance.now() - st.t0) / 1000; const s = st.fin.toFixed(0);
  P.decir(st.bien === 10 ? `<b class="o">¡Pleno!</b> Las 10 a la primera, en ${s} segundos.` : `${st.bien} de 10 a la primera, en ${s} segundos. La prueba que nunca falla: intercambia dos elementos y mira si ha cambiado algo.`);
}

function pintarTocar(ctx, st) {
  if (!st.llT || !st.orden.length) nueva(st);
  const F = FICHAS[st.orden[st.pos]], en2 = st.resp1 !== null; let p = { i1: 0, i2: 0 }; if (F && st.pos === 0 && st.cae === 0) st.cae = 0.2;
  if (F) { p = palas(F.c, st.cae); if (!en2 && !st.espera) p.i1 = 0; if (!st.espera) p.i2 = 0; }
  maquina(ctx, { ...p, v1: F && !en2, v2: F && en2, llenos: st.llT });
  if (F) {
    const [x, y] = enRuta(F.c, st.cae), s = st.tiembla ? Math.exp(-(performance.now() - st.tiembla) / 160) : 0; ficha(ctx, x + Math.sin(performance.now() / 16) * 9 * s, y - (st.espera ? 0 : 20), F, clamp((1 - st.cae) * 8 + 0.2), { borde: s > 0.05 ? COL.rojo : null });
    if (!st.espera) BOTONES(st).forEach(([bx, by], q) => { ctx.fillStyle = rgba(COL.tinta, 0.95); ctx.strokeStyle = rgba(COL.oro, 0.9); ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(bx - 32, by - 19, 64, 38, 10); ctx.fill(); ctx.stroke(); rotulo(ctx, q ? 'sí' : 'no', bx, by + 7, COL.oro, 20, 'center', 700, 1); });
  }
  const s = st.fin || (st.t0 ? (performance.now() - st.t0) / 1000 : 0);
  rotuloColores(ctx, [['ficha ', COL.gris], [`${Math.min(10, st.pos + 1)}`, COL.texto], [' de 10', COL.gris]], 40, 50, 18, 600, 1); rotuloColores(ctx, [['a la primera: ', COL.gris], [`${st.bien}`, COL.oro]], 40, 78, 18, 600, 1); rotuloColores(ctx, [['tiempo: ', COL.gris], [`${s.toFixed(0)} s`, COL.texto]], 40, 106, 18, 600, 1);
}
