// Película 9-7 · El mismo número de conocidos: cada persona levanta un cartel con cuántos conoce y lo lleva a su casilla.
// Las casillas 0 y n − 1 comparten un candado: nunca pueden estar ocupadas las dos.
import { COL, TAU, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';

const NOM = 'ABCDEFGH', clave = (i, j) => (i < j ? `${i}-${j}` : `${j}-${i}`);
// La fiesta de la película: i y j se conocen si i + j ≥ 7 (contando desde 1). Da 1, 2, 3, 3, 4 y 5 conocidos.
const LAZOS = []; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (i + j + 2 >= 7) LAZOS.push([i, j]);
export const grados = (n, L) => Array.from({ length: n }, (_, i) => L.filter((e) => e.includes(i)).length);
const G = grados(6, LAZOS), corro = (n, cx, cy, rx, ry) => Array.from({ length: n }, (_, i) => { const b = -Math.PI / 2 + ((i + 0.5) / n) * TAU; return [cx + Math.cos(b) * rx, cy + Math.sin(b) * ry]; });
const CX = 500, YC = 545, cajaX = (k, n, w = 118) => CX + (k - (n - 1) / 2) * w;

function persona(ctx, x, y, nom, c, a, luz = 0, e = 1) { if (a <= 0) return; if (luz > 0) brillo(ctx, x, y, 70 * e, COL.oro, 0.5 * luz * a); ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.3), a); ctx.strokeStyle = rgba(c, a); ctx.lineWidth = 2.6 * e; ctx.beginPath(); ctx.moveTo(x - 27 * e, y + 33 * e); ctx.quadraticCurveTo(x - 26 * e, y + 5 * e, x, y + 5 * e); ctx.quadraticCurveTo(x + 26 * e, y + 5 * e, x + 27 * e, y + 33 * e); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.42), a); ctx.beginPath(); ctx.arc(x, y - 10 * e, 16 * e, 0, TAU); ctx.fill(); ctx.stroke(); rotulo(ctx, nom, x, y - 4 * e, COL.texto, 17 * e, 'center', 700, a); }
function cartel(ctx, x, y, v, c, a, luz = 0, palo = 1, e = 1) { if (a <= 0) return; if (luz > 0) brillo(ctx, x, y, 46, COL.oro, 0.6 * luz * a); if (palo > 0) { ctx.strokeStyle = rgba(COL.gris, 0.9 * a * palo); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y + 16 * e); ctx.lineTo(x, y + 34 * e); ctx.stroke(); } ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.24), a); ctx.strokeStyle = rgba(c, a); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.roundRect(x - 20 * e, y - 17 * e, 40 * e, 33 * e, 6); ctx.fill(); ctx.stroke(); rotulo(ctx, v, x, y + 8 * e, c, 24 * e, 'center', 700, a); }
function lazo(ctx, p, q, u, c, a, w = 2.6) { if (u <= 0 || a <= 0) return; ctx.strokeStyle = rgba(c, a); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(lerp(p[0], q[0], u), lerp(p[1], q[1], u)); ctx.stroke(); }
/** Las casillas 0 … n − 1. `cierra` apaga la que el candado deja fuera (0 o n − 1). */
function casillas(ctx, n, a, { luz = {}, fuera = null, k = 0, w = 118 } = {}) { for (let h = 0; h < n; h++) { const x = cajaX(h, n, w), l = luz[h] ?? 0, off = h === fuera ? k : 0, c = mezcla(mezcla(COL.cian, COL.oro, l), COL.rojo, off); if (l > 0) { ctx.fillStyle = rgba(COL.oro, 0.14 * l * a); ctx.fillRect(x - w / 2 + 7, YC - 78, w - 14, 82); } ctx.strokeStyle = rgba(c, a * lerp(0.95, 0.55, off)); ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - w / 2 + 6, YC - 60); ctx.lineTo(x - w / 2 + 6, YC + 4); ctx.lineTo(x + w / 2 - 6, YC + 4); ctx.lineTo(x + w / 2 - 6, YC - 60); ctx.stroke(); ctx.lineJoin = 'miter'; rotulo(ctx, h, x, YC + 33, c, 22, 'center', 700, a); if (off > 0) { ctx.strokeStyle = rgba(COL.rojo, a * off); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 20, YC - 48); ctx.lineTo(x + 20, YC - 10); ctx.moveTo(x + 20, YC - 48); ctx.lineTo(x - 20, YC - 10); ctx.stroke(); } } }
function candado(ctx, n, a, w = 118, luz = 0, t = 0) { if (a <= 0) return; const x0 = cajaX(0, n, w), x1 = cajaX(n - 1, n, w), y = YC + 58, c = mezcla(COL.gris, COL.oro, luz), N = Math.max(8, Math.round((x1 - x0) / 17)); ctx.strokeStyle = rgba(c, 0.9 * a); ctx.lineWidth = 2.2; for (let i = 0; i < N; i++) { const u = (i + 0.5) / N; if (Math.abs(u - 0.5) * (x1 - x0) < 26) continue; ctx.beginPath(); ctx.ellipse(lerp(x0, x1, u), y - (Math.min(u, 1 - u) < 0.03 ? 6 : 0), 8, 4, i % 2 ? 0.5 : -0.5, 0, TAU); ctx.stroke(); } const s = luz > 0 ? Math.sin(t * 16) * 2.4 * luz : 0; ctx.fillStyle = rgba(mezcla(COL.tinta, c, 0.45), a); ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(CX + s, y - 8, 9, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.roundRect(CX - 15 + s, y - 9, 30, 22, 4); ctx.fill(); ctx.stroke(); ctx.fillStyle = rgba(c, a); ctx.beginPath(); ctx.arc(CX + s, y + 1, 3, 0, TAU); ctx.fill(); }

const GENTE = corro(6, 500, 222, 320, 118), ORDEN = [0, 1, 2, 4, 5, 3];

export default {
  W: 1000, H: 620,
  descripcion: 'Seis personas con 1, 2, 3, 3, 4 y 5 conocidos llevan su cartel a una casilla; un candado impide que se usen a la vez las casillas 0 y 5, y dos carteles comparten la 3.',
  estado: () => ({ n: 6, L: [], sel: -1, max: 0, entra: 0, sueña: 0, lazos: 0, carteles: 0, cajas: 0, prueba: 0, cand: 0, vuela: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'Seis personas en una fiesta. Cada una puede conocer a 0, 1, 2, 3, 4 o 5 de las demás. ¿Podrían tener <b>las seis</b> un número distinto?',
    'La fiesta': 'Cada línea une a dos que se conocen: conocerse es mutuo. Y cada cual levanta un cartel con <b>cuántos conoce</b>.',
    'El candado': 'Hay 6 casillas, de la 0 a la 5. Pero F conoce a <b>todos</b>, así que nadie puede tener un 0. Las casillas <span class="r">0 y 5</span> nunca se usan a la vez: un candado las une.',
    'El giro': 'Los 6 carteles van a sus casillas, y solo hay <b>5</b> disponibles. El último llega a la 3… y ya hay alguien: C y D conocen a los mismos <span class="o">3</span>.',
    'Póster': '$n$ personas en $n - 1$ casillas: por el palomar, dos tienen el mismo número de conocidos. En <b>cualquier</b> fiesta.',
  },
  leyendaTocar: 'Haz clic en dos personas para que se conozcan, o para que dejen de conocerse. También puedes arrastrar de una a otra.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.8, ease: 'none' }).to(st, { sueña: 1, duration: 2.6, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('La fiesta').to(st, { sueña: 2, duration: 0.7 }).to(st, { lazos: LAZOS.length, duration: 4, ease: 'none' }).to(st, { carteles: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 1.4 })
      .addLabel('El candado').to(st, { cajas: 1, duration: 1 }).to(st, { prueba: 1, duration: 3, ease: 'none' }).to(st, { cand: 1, duration: 1.4 }).to({}, { duration: 2 })
      .addLabel('El giro').to(st, { vuela: 6, duration: 7.2, ease: 'none' }).to({}, { duration: 2.4 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 3 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    const [re, po] = relevo(st.poster), junta = clamp((st.vuela - 5.8) * 5), P = GENTE.map(([x, y], i) => [x, y + Math.sin(t * 1.5 + i) * 2]), foco = st.prueba > 0 && st.cand < 1 ? clamp(st.prueba * 3) * (1 - st.cand) : 0;
    LAZOS.forEach(([i, j], e) => { const deF = j === 5, u = clamp(st.lazos - e); lazo(ctx, P[i], P[j], u, deF && foco > 0 ? mezcla(COL.violeta, COL.oro, foco) : COL.violeta, (foco > 0 && !deF ? lerp(0.75, 0.2, foco) : 0.75) * re, deF && foco > 0 ? 2.6 + 2 * foco : 2.6); });
    P.forEach(([x, y], i) => { const e = clamp(st.entra * 2.6 - i * 0.3), igual = (i === 2 || i === 3) ? junta : 0; persona(ctx, x, y, NOM[i], mezcla(COL.violeta, COL.oro, Math.max(igual, i === 5 ? foco : 0)), e * re, igual); });
    // --- el sueño del gancho: seis números distintos
    if (st.sueña > 0 && st.sueña < 2) P.forEach(([x, y], i) => cartel(ctx, x, y - 58, i, COL.gris, clamp(st.sueña * 3 - i * 0.35) * clamp(2 - st.sueña), 0)); if (st.sueña > 0 && st.sueña < 2) rotulo(ctx, '¿los seis distintos?', 500, 480, COL.oro, 30, 'center', 600, clamp(st.sueña * 3 - 2) * clamp(2 - st.sueña));
    // --- las casillas y el candado
    if (st.cajas > 0) { const l3 = Math.max(junta, po); casillas(ctx, 6, st.cajas, { luz: { 3: l3 }, fuera: 0, k: st.cand }); candado(ctx, 6, clamp(st.cand * 2)); }
    if (st.prueba > 0 && st.cand < 1) rotulo(ctx, 'F conoce a todos: nadie se queda en 0', 500, 428, COL.oro, 23, 'center', 600, clamp(st.prueba * 3 - 1) * (1 - clamp(st.cand * 2)));
    // --- los carteles, de la mano a la casilla
    G.forEach((v, i) => { const a = clamp(st.carteles * 2.4 - i * 0.28); if (a <= 0) return; const o = ORDEN.indexOf(i), u = clamp((st.vuela - o) / 0.85), w = cubica(u), [x, y] = P[i], tope = (i === 3 ? 1 : 0), X = cajaX(v, 6) + (v === 3 ? (i === 3 ? 24 : lerp(0, -24, clamp((st.vuela - 5.4) * 4))) : 0), Y = YC - 20, sx = lerp(x, X, w), sy = lerp(y - 58, Y, w) - Math.sin(w * Math.PI) * 24; void tope; cartel(ctx, sx, sy, v, mezcla(COL.texto, COL.oro, i === 2 || i === 3 ? Math.max(junta, po) : 0), a, i === 2 || i === 3 ? junta * re : 0, 1 - w); });
    if (junta > 0) rotulo(ctx, 'C y D conocen a 3', 500, 428, COL.oro, 25, 'center', 700, junta * re);
    if (po > 0) { rotuloColores(ctx, [['6 personas', COL.violeta], [', ', COL.gris], ['5 casillas', COL.cian]], 500, 170, 34, 700, po, 'center'); rotulo(ctx, 'n personas en n − 1 casillas', 500, 250, COL.gris, 25, 'center', 600, po); rotulo(ctx, 'dos comparten casilla', 500, 330, COL.oro, 34, 'center', 700, po); }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { n: 6, L: [], sel: -1, arr: null, max: 0 }); P.decir('<b>Reto:</b> consigue que las 6 personas tengan números <b>distintos</b>, o acércate todo lo que puedas.'); },
    salir(st) { Object.assign(st, { n: 6, L: [], sel: -1, arr: null }); },
    abajo(x, y, st, P) { const i = quien(st, x, y); if (i < 0) { st.sel = -1; return; } if (st.sel >= 0 && st.sel !== i) { cambia(st, st.sel, i, P); st.sel = -1; st.arr = null; } else { st.arr = { i, x, y }; st.sel = st.sel === i ? -1 : i; } },
    mover(x, y, st, P, agarrando) { if (agarrando && st.arr) Object.assign(st.arr, { x, y }); },
    arriba(st, P) { if (!st.arr) return; const j = quien(st, st.arr.x, st.arr.y); if (j >= 0 && j !== st.arr.i) { cambia(st, st.arr.i, j, P); st.sel = -1; } st.arr = null; },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">personas</span><button type="button" data-v="-1">−</button><span class="valor vn"></span><button type="button" data-v="1">+</button></div><div class="fila"><button type="button" class="z">fiesta al azar</button><button type="button" class="b">nadie se conoce</button></div>';
      const pinta = () => { div.querySelector('.vn').textContent = st.n; }; pinta(); div.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { st.n = clamp(st.n + +b.dataset.v, 2, 8); st.L = st.L.filter(([i, j]) => i < st.n && j < st.n); st.sel = -1; st.max = 0; pinta(); dice(st, P); }));
      div.querySelector('.z').addEventListener('click', () => { st.L = []; for (let i = 0; i < st.n; i++) for (let j = i + 1; j < st.n; j++) if (Math.random() < 0.5) st.L.push([i, j]); st.sel = -1; dice(st, P); }); div.querySelector('.b').addEventListener('click', () => { st.L = []; st.sel = -1; dice(st, P); });
    },
  },
};
const sitios = (st) => corro(st.n, 330, 235, 235, 150), quien = (st, x, y) => sitios(st).findIndex(([a, b]) => Math.hypot(a - x, b - y) < 38);
function cambia(st, i, j, P) { const k = clave(i, j), hay = st.L.some(([a, b]) => clave(a, b) === k); st.L = hay ? st.L.filter(([a, b]) => clave(a, b) !== k) : [...st.L, i < j ? [i, j] : [j, i]]; dice(st, P); }
function dice(st, P) {
  const g = grados(st.n, st.L), d = new Set(g).size, rep = [...new Set(g)].filter((v) => g.filter((q) => q === v).length > 1).sort((a, b) => a - b); st.max = Math.max(st.max, d);
  if (d === st.n - 1) { const v = rep[0], Q = g.map((q, i) => (q === v ? NOM[i] : '')).join(''); P.decir(`<b class="o">¡Solo una pareja repite!</b> ${Q[0]} y ${Q[1]} conocen a ${v}. Más cerca no se puede: el candado deja ${st.n - 1} casillas para ${st.n} personas.`); return; }
  P.decir(`Hay ${d} ${d === 1 ? 'número distinto' : 'números distintos'} para ${st.n} personas. ${g.includes(st.n - 1) ? 'Alguien conoce a todos: la casilla 0 está cerrada.' : g.includes(0) ? `Alguien no conoce a nadie: la casilla ${st.n - 1} está cerrada.` : 'De momento, ni el 0 ni el máximo.'}`);
}
function pintarTocar(ctx, st, t) {
  const { n } = st, P = sitios(st), g = grados(n, st.L), cta = (v) => g.filter((q) => q === v).length, d = new Set(g).size, w = Math.min(118, 940 / n), casi = d === n - 1, fuera = g.includes(n - 1) ? 0 : g.includes(0) ? n - 1 : null; st.L.forEach(([i, j]) => lazo(ctx, P[i], P[j], 1, st.sel === i || st.sel === j ? COL.cian : COL.violeta, 0.8)); if (st.arr && Math.hypot(st.arr.x - P[st.arr.i][0], st.arr.y - P[st.arr.i][1]) > 20) lazo(ctx, P[st.arr.i], [st.arr.x, st.arr.y], 1, COL.cian, 0.9);
  P.forEach(([x, y], i) => { const rep = casi && cta(g[i]) > 1; persona(ctx, x, y, NOM[i], i === st.sel ? COL.cian : rep ? COL.oro : COL.violeta, 1, rep ? 1 : 0, 0.92); }); const luz = {}; if (casi) for (let v = 0; v < n; v++) if (cta(v) > 1) luz[v] = 1; casillas(ctx, n, 1, { w, fuera, k: fuera === null ? 0 : 1, luz }); candado(ctx, n, n > 2 ? 1 : 0, w, casi ? 1 : 0, t);
  const uso = {}; g.forEach((v, i) => { const q = (uso[v] = (uso[v] ?? -1) + 1), m = cta(v), chica = m > 3, rr = chica ? 10.5 : 14, col = chica ? q % 4 : q, enFila = chica ? Math.min(4, m - Math.floor(q / 4) * 4) : m, x = cajaX(v, n, w) + (col - (enFila - 1) / 2) * 2 * rr, y = YC - (chica ? 11 : 18) - (chica ? Math.floor(q / 4) * 22 : 0); ctx.fillStyle = rgba(mezcla(COL.tinta, casi && m > 1 ? COL.oro : COL.violeta, 0.4)); ctx.strokeStyle = rgba(casi && m > 1 ? COL.oro : COL.violeta); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); ctx.stroke(); rotulo(ctx, NOM[i], x, y + 6, COL.texto, chica ? 14 : 16, 'center', 700, 1); });
  rotulo(ctx, 'números distintos', 815, 128, COL.gris, 20, 'center', 600, 1); rotuloColores(ctx, [[d, casi ? COL.oro : COL.texto], [` de ${n}`, COL.gris]], 815, 200, 54, 700, 1, 'center'); rotulo(ctx, 'tu mejor marca', 815, 278, COL.gris, 18, 'center', 600, 1); rotulo(ctx, Math.max(st.max, d), 815, 324, COL.texto, 34, 'center', 700, 1); rotulo(ctx, `casillas disponibles: ${fuera === null ? n : n - 1}`, 815, 392, COL.cian, 18, 'center', 600, 1);
}
