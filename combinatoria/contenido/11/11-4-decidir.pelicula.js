// Película 11-4 · Reconocer y decidir: el reconocedor garantiza el sí, pero su «no» puede ser un reloj de arena que nunca
// acaba de girar. Lo que lo convierte en decididor es una cota. En «Tócalo», dibujas grafos y CONEXO los inunda.
import { COL, TAU, rgba, mezcla, clamp, lerp, cubica, brillo, rotulo, rotuloColores, distanciaSegmento } from '../../motor/pinceles.js';
import { ejecutar } from '../../nucleo/turing.js';
import { TERMINA_A } from '../10/maquinas.js';
import { TRES } from '../10/10-7-aceptar.js';
import { correr, panel, reloj, tarjeta, tramo, veredicto, vis } from './piezas.js';

const G1 = { v: [[90, 250], [190, 160], [190, 340], [300, 250], [410, 160], [410, 340]], e: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 5]] }, G2 = { v: G1.v.map(([x, y]) => [x + 500, y]), e: [[0, 1], [0, 2], [1, 2], [3, 4], [4, 5]] };
/** La inundación: en qué ronda se marca cada vértice (Infinity si nunca). El primer vértice está marcado desde el principio. */
export function inunda(n, E) { const d = Array(n).fill(Infinity); d[0] = 0; for (let r = 1, hay = true; hay; r++) { hay = false; for (const [a, b] of E) for (const [p, q] of [[a, b], [b, a]]) if (d[p] === r - 1 && d[q] === Infinity) { d[q] = r; hay = true; } } return { d, rondas: Math.max(...d.filter((x) => x < Infinity)), conexo: d.every((x) => x < Infinity) }; }
/** El grafo en la ronda `f` (con decimales): la marca avanza por las aristas. */
function grafoInundado(ctx, V, E, f, a, { r = 24, fin = false, num = true, sobre = -1 } = {}) {
  const { d } = inunda(V.length, E); for (const [p, q] of E) { const [i, j] = d[p] <= d[q] ? [p, q] : [q, p], u = d[i] === Infinity ? 0 : d[i] === d[j] ? tramo(f, d[i], d[i] + 0.4) : cubica(tramo(f, d[i] + 0.1, d[i] + 0.8)); ctx.lineCap = 'round'; ctx.strokeStyle = rgba(COL.gris, 0.7 * a); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...V[i]); ctx.lineTo(...V[j]); ctx.stroke(); if (u > 0) { ctx.strokeStyle = rgba(COL.cian, a); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(...V[i]); ctx.lineTo(lerp(V[i][0], V[j][0], u), lerp(V[i][1], V[j][1], u)); ctx.stroke(); } }
  V.forEach(([x, y], i) => { const m = d[i] === 0 ? 1 : d[i] === Infinity ? 0 : tramo(f, d[i] - 0.25, d[i]), seco = fin && d[i] === Infinity, c = seco ? COL.rosa : mezcla(COL.violeta, COL.cian, m); if (m > 0) brillo(ctx, x, y, r * 2.1, COL.cian, 0.5 * m * a); ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.18 + 0.5 * m), a); ctx.strokeStyle = rgba(i === sobre ? COL.texto : c, a); ctx.lineWidth = i === sobre ? 4 : 2.6; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke(); if (num) rotulo(ctx, i + 1, x, y + 7, COL.texto, 20, 'center', 700, a); });
}
const PASOS = (M, w) => { const r = ejecutar(M, w, { max: 60 }); return r.fin === 'sigue' ? Infinity : r.reglas.length; };
/** Una fila: tarjeta que entra, máquina que corre y veredicto. `u` va de 0 (entra) a 1 (ha dado 14 pasos o ha acabado). */
function fila(ctx, M, w, u, y, t, a, { nombre, c, cota = 0 }) {
  const N = PASOS(M, w), dados = Math.min(N, cota || 99, tramo(u, 0.16, 0.95) * 15), entra = cubica(tramo(u, 0, 0.16)), fin = dados >= N || (cota && dados >= cota), acep = dados >= N && ejecutar(M, w, { max: 60 }).fin === 'acepta'; panel(ctx, 470, y, 470, 230, { c, a, luz: 0 }); rotulo(ctx, nombre, 250, y - 88, c, 21, 'left', 700, a); if (entra >= 1) correr(ctx, M, w, dados, 470, y + 30, { a, celda: 52, n: 3, c }); if (entra < 1) tarjeta(ctx, w, lerp(70, 470, entra), y + 20, { a: a * clamp(entra * 6) * clamp((1 - entra) * 6), tam: 32 });
  if (entra >= 1) { if (cota) { for (let i = 0; i < cota; i++) { const x = 756 + i * 25; ctx.fillStyle = rgba(i < Math.floor(dados + 0.001) ? c : COL.tinta, a); ctx.strokeStyle = rgba(c, a * 0.7); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.roundRect(x, y + 66, 19, 26, 4); ctx.fill(); ctx.stroke(); } if (fin) veredicto(ctx, acep ? 0 : 1, 850, y - 22, 48, t, a); else rotulo(ctx, Math.floor(dados), 850, y, COL.texto, 60, 'center', 700, a); } else if (fin) veredicto(ctx, acep ? 0 : 1, 850, y, 56, t, a); else if (N === Infinity) reloj(ctx, 850, y, 72, t * 0.42, a); }
}
const V10 = [[120, 230], [280, 130], [280, 330], [440, 230], [560, 110], [560, 350], [700, 230], [840, 130], [840, 340], [440, 440]], E0 = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6], [6, 7], [6, 8], [5, 9]];

export default {
  W: 1000, H: 620,
  descripcion: 'Dos máquinas reciben las mismas palabras: una responde siempre y la otra a veces se queda esperando para siempre. Una cota arregla el problema.',
  estado: () => ({ V: V10.map((p) => [...p]), E: E0.map((e) => [...e]), f: 0, mueve: false, de: -1, hasta: null, sobre: -1, esc: 0, g: 0, v1: 0, ron: 0, v3: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'Le has hecho una pregunta de sí o no a una máquina. Pasan los segundos. ¿Está a punto de contestar… o <b>no va a contestar nunca</b>?',
    'Dos oráculos': 'Las dos dicen <span class="o">sí</span> cuando la palabra termina en a. Con «ab», el <b>decididor</b> dice que no. El <b>reconocedor</b> no dice nada: sigue corriendo. Su silencio no es una respuesta.',
    'El giro': '¿Cómo se consigue una máquina que siempre conteste? Con una <b>cota</b>. ¿Es conexo este grafo? Marca un vértice y, en cada ronda, a sus vecinos. Con 6 vértices, a las 6 rondas <b>seguro</b> que ha acabado.',
    'Contar pasos': 'Hasta la pregunta incómoda se puede acotar: «¿acepta <b>en 8 pasos como mucho</b>?». Se cuentan, y al octavo se responde. Eso sí es decidible, aunque la máquina no pare.',
    'Póster': '<b>Reconocer</b>: garantizar el sí. <b>Decidir</b>: garantizar el sí y el no, siempre, en un tiempo finito.',
  },
  leyendaTocar: 'Arrastra de un vértice a otro para poner o quitar una arista. La inundación sale del 1.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { g: 1, duration: 6, ease: 'none' })
      .addLabel('Dos oráculos').to(st, { esc: 1, duration: 0.8, ease: 'none' }).to(st, { v1: 1, duration: 5, ease: 'none' }).to(st, { v1: 2, duration: 7.4, ease: 'none' })
      .addLabel('El giro').to(st, { esc: 2, duration: 0.8, ease: 'none' }).to({}, { duration: 1 }).to(st, { ron: 5, duration: 8.4, ease: 'none' }).to({}, { duration: 1.8 })
      .addLabel('Contar pasos').to(st, { esc: 3, duration: 0.8, ease: 'none' }).to(st, { v3: 1, duration: 8, ease: 'none' }).to({}, { duration: 1.4 })
      .addLabel('Póster').to(st, { esc: 4, duration: 0.8, ease: 'none' }).to(st, { poster: 1, duration: 2.2, ease: 'none' }).to({}, { duration: 3 });
  },
  pintar(ctx, st, t, dt) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, dt);
    const [e0, e1, e2, e3, e4] = [0, 1, 2, 3, 4].map((i) => vis(st.esc, i));
    if (e0 > 0) { const n = Math.floor(Math.pow(10, 0.6 + st.g * 5.6)); rotulo(ctx, '¿«ab» termina en a?', 500, 84, COL.texto, 34, 'center', 700, e0); reloj(ctx, 500, 306, 156, 0.05 + st.g * 2.35, e0); rotuloColores(ctx, [['paso ', COL.gris], [String(n).replace(/\B(?=(\d{3})+$)/g, ' '), COL.rosa]], 500, 548, 36, 700, e0, 'center'); }
    if (e1 > 0) { const k = st.v1 >= 1.0001 ? 1 : 0, u = st.v1 - k, w = ['ba', 'ab'][k]; fila(ctx, TRES, w, u, 160, t, e1, { nombre: 'reconocedor', c: COL.violeta }); fila(ctx, TERMINA_A, w, u, 450, t, e1, { nombre: 'decididor', c: COL.cian }); }
    if (e2 > 0) { const f = st.ron; for (const [G, x] of [[G1, 250], [G2, 750]]) { const q = inunda(6, G.e), fin = f >= q.rondas + 1; grafoInundado(ctx, G.v, G.e, Math.min(f, q.rondas), e2, { fin, num: false }); for (let i = 0; i < 6; i++) { const on = f >= i + 1 && i <= q.rondas, xx = x - 125 + i * 50; ctx.fillStyle = rgba(on ? mezcla(COL.tinta, COL.cian, 0.6) : COL.tinta, e2); ctx.strokeStyle = rgba(COL.cian, 0.7 * e2); ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(xx - 20, 420, 40, 40, 7); ctx.fill(); ctx.stroke(); rotulo(ctx, i + 1, xx, 448, on ? COL.texto : COL.gris, 21, 'center', 700, e2); } if (fin) { const al = e2 * tramo(f, q.rondas + 1, q.rondas + 1.3); veredicto(ctx, q.conexo ? 0 : 1, x - 92, 540, 30, t, al); rotulo(ctx, q.conexo ? 'conexo' : 'no conexo', x - 46, 549, q.conexo ? COL.oro : COL.rosa, 25, 'left', 700, al); } else rotulo(ctx, 'rondas', x, 500, COL.gris, 20, 'center', 600, e2); } rotulo(ctx, '¿es conexo?', 500, 70, COL.texto, 32, 'center', 700, e2); }
    if (e3 > 0) { fila(ctx, TRES, 'ba', st.v3, 160, t, e3, { nombre: '¿acepta en 8 pasos?', c: COL.cian, cota: 8 }); fila(ctx, TRES, 'ab', st.v3, 450, t, e3, { nombre: '¿acepta en 8 pasos?', c: COL.cian, cota: 8 }); }
    if (e4 > 0) { [['reconocedor', COL.violeta, 2], ['decididor', COL.cian, 1]].forEach(([n, c, no], i) => { const x = 265 + i * 470, a = e4 * clamp(st.poster * 3 - i * 0.8); panel(ctx, x, 310, 420, 460, { c, a }); rotulo(ctx, n, x, 132, c, 34, 'center', 700, a); rotulo(ctx, 'si es que sí', x - 170, 262, COL.gris, 21, 'left', 600, a); veredicto(ctx, 0, x + 110, 254, 44, t, a); rotulo(ctx, 'si es que no', x - 170, 432, COL.gris, 21, 'left', 600, a); if (no === 2) reloj(ctx, x + 110, 424, 62, t * 0.42, a); else veredicto(ctx, 1, x + 110, 424, 44, t, a); }); }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { V: V10.map((p) => [...p]), E: E0.map((e) => [...e]), f: 0, mueve: false, de: -1, hasta: null, sobre: -1 }); P.decir('<b>Reto:</b> este grafo se inunda en 5 rondas. Con los mismos 10 vértices, haz uno <b>conexo</b> que tarde lo máximo posible.'); },
    salir(st) { Object.assign(st, { V: V10.map((p) => [...p]), E: E0.map((e) => [...e]), f: 0, mueve: false, de: -1, hasta: null, sobre: -1 }); },
    abajo(x, y, st) { st.de = cerca(st, x, y); st.hasta = [x, y]; if (st.de < 0) { const i = st.E.findIndex(([a, b]) => distanciaSegmento(x, y, ...st.V[a], ...st.V[b]) < 12); if (i >= 0) { st.E.splice(i, 1); st.f = 0; } } },
    mover(x, y, st) { st.sobre = cerca(st, x, y); if (st.de < 0) return; if (st.mueve) st.V[st.de] = [clamp(x, 40, 960), clamp(y, 60, 480)]; else st.hasta = [x, y]; },
    arriba(st, P) { if (st.de >= 0 && !st.mueve && st.hasta) { const b = cerca(st, ...st.hasta), a = st.de; if (b >= 0 && b !== a) { const i = st.E.findIndex(([p, q]) => (p === a && q === b) || (p === b && q === a)); if (i >= 0) st.E.splice(i, 1); else st.E.push([a, b]); st.f = 0; const q = inunda(10, st.E); if (q.conexo && q.rondas === 9) P.decir('<b class="o">¡El máximo!</b> 9 rondas que marcan y una más para ver que ya no cambia nada: 10, tantas como vértices. Más es imposible, porque cada ronda útil marca al menos uno. Esa es la cota.'); else if (q.conexo && q.rondas > 5) P.decir(`Conexo, y tarda ${q.rondas} rondas. Todavía puede tardar más.`); } } st.de = -1; st.hasta = null; },
    panel(div, st) {
      div.innerHTML = '<div class="fila"><button type="button" data-m="0">unir</button><button type="button" data-m="1">mover</button><button type="button" class="pl">▶ inundar</button></div><div class="fila"><button type="button" data-g="ini">el del reto</button><button type="button" data-g="cic">ciclo</button><button type="button" data-g="isl">dos islas</button><button type="button" data-g="nada">sin aristas</button></div>'; const luz = () => div.querySelectorAll('[data-m]').forEach((b) => { b.style.opacity = (b.dataset.m === '1') === st.mueve ? '1' : '.5'; }); luz();
      div.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { st.mueve = b.dataset.m === '1'; luz(); })); div.querySelector('.pl').addEventListener('click', () => { st.f = 0; }); const CIC = [0, 1, 4, 7, 6, 8, 5, 9, 3, 2], PRE = { ini: E0, cic: CIC.map((v, i) => [v, CIC[(i + 1) % 10]]), isl: [[0, 1], [0, 2], [1, 3], [2, 3], [2, 9], [4, 6], [5, 6], [6, 7], [7, 8]], nada: [] }; div.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => { st.E = PRE[b.dataset.g].map((e) => [...e]); st.V = V10.map((p) => [...p]); st.f = 0; }));
    },
  },
};
const cerca = (st, x, y) => st.V.findIndex(([a, b]) => Math.hypot(a - x, b - y) < 32);
function pintarTocar(ctx, st, dt) {
  const q = inunda(10, st.E); st.f = Math.min(q.rondas + 1, st.f + Math.min(dt, 0.05) * 1.1); const fin = st.f >= q.rondas + 1; if (st.de >= 0 && !st.mueve && st.hasta) { ctx.strokeStyle = rgba(COL.texto, 0.8); ctx.lineWidth = 3; ctx.setLineDash([7, 7]); ctx.beginPath(); ctx.moveTo(...st.V[st.de]); ctx.lineTo(...st.hasta); ctx.stroke(); ctx.setLineDash([]); } grafoInundado(ctx, st.V, st.E, Math.min(st.f, q.rondas), 1, { fin, sobre: st.de >= 0 ? st.de : st.sobre });
  for (let i = 0; i < 10; i++) { const x = 290 + i * 48, on = st.f >= i + 1 && i <= q.rondas; ctx.fillStyle = rgba(on ? mezcla(COL.tinta, COL.cian, 0.6) : COL.tinta); ctx.strokeStyle = rgba(COL.cian, 0.7); ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - 19, 512, 38, 38, 7); ctx.fill(); ctx.stroke(); rotulo(ctx, i + 1, x, 538, on ? COL.texto : COL.gris, 19, 'center', 700, 1); } rotulo(ctx, 'rondas', 250, 538, COL.gris, 20, 'right', 600, 1); const marc = q.d.filter((x) => x <= Math.floor(st.f)).length; rotulo(ctx, `${marc} de 10 marcados`, 782, 538, COL.gris, 19, 'left', 600, 1); if (fin) rotulo(ctx, q.conexo ? `conexo: ${q.rondas} rondas y la de comprobar` : `no conexo: ${q.d.filter((x) => x === Infinity).length === 1 ? 'uno se queda' : `${q.d.filter((x) => x === Infinity).length} se quedan`} sin marcar`, 500, 594, q.conexo ? COL.oro : COL.rosa, 24, 'center', 700, 1);
}
