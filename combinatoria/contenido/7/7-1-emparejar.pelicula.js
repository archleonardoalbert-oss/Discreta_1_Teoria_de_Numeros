// Película 7-1 · Contar es emparejar: cada partido de un torneo deja caer un grano, el eliminado, en un reloj de arena.
// Da igual cómo se organice: con 8 jugadores caen 7 granos. Partidos y eliminados están emparejados.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, cuenta, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';

// Un torneo es una lista de partidos [gana, pierde], en el orden en que se juegan.
const ORDENADO = [[1, 2], [4, 3], [5, 6], [8, 7], [4, 1], [5, 8], [5, 4]];
const ABSURDO = [[2, 6], [2, 1], [2, 8], [4, 7], [2, 3], [2, 5], [2, 4]];

/** A cada partido, su columna: se juega cuando sus dos jugadores han acabado los anteriores. */
export function columnas(partidos) {
  const ronda = {}; return partidos.map(([g, p]) => { const r = 1 + Math.max(ronda[g] ?? 0, ronda[p] ?? 0); ronda[g] = ronda[p] = r; return r; });
}

/** Los carriles: cada jugador es una línea que avanza; el que pierde se para en su partido. `k` = partidos jugados (con decimales). */
function carriles(ctx, n, partidos, k, { x0, x1, y0, y1 }, alfa, { chico = false, elegido = null, hilos = 0, faltan = [] } = {}) {
  if (alfa <= 0.01) return { sitio: () => [x0, y0] };
  const col = columnas(partidos), total = Math.max(3, ...col, 0) + 0.6, X = (c) => x0 + (x1 - x0) * (c / total), dy = (y1 - y0) / Math.max(1, n - 1), Y = (j) => y0 + (j - 1) * dy, r = chico ? 7 : Math.min(17, dy * 0.36);
  const pierdeEn = {}; partidos.forEach(([, p], i) => { pierdeEn[p] = i; });
  const jugado = (i) => clamp(k - i), frente = partidos.reduce((x, _, i) => (jugado(i) > 0 ? Math.max(x, lerp(X(col[i] - 1), X(col[i]), cubica(clamp(jugado(i) * 2)))) : x), X(0.35));
  for (let j = 1; j <= n; j++) {
    const i = pierdeEn[j], fuera = i !== undefined && jugado(i) >= 0.5, xf = i !== undefined ? Math.min(frente, X(col[i])) : k >= n - 1 && partidos.length === n - 1 ? lerp(frente, x1, clamp((k - partidos.length + 1) * 2 - 1)) : frente;
    const campeon = !fuera && partidos.length === n - 1 && k >= n - 1, u = fuera ? clamp(jugado(i) * 2 - 1) : 0, c = campeon ? COL.oro : mezcla(COL.violeta, COL.rosa, u);
    ctx.strokeStyle = rgba(c, (campeon ? 0.95 : 0.75 - 0.5 * u) * alfa); ctx.lineWidth = chico ? 1.4 : campeon ? 3 : 2; ctx.beginPath(); ctx.moveTo(x0, Y(j)); ctx.lineTo(Math.max(x0, xf), Y(j)); ctx.stroke();
    if (elegido === j || faltan.includes(j)) brillo(ctx, x0, Y(j), r * 2.4, faltan.includes(j) ? COL.rojo : COL.cian, 0.8 * alfa);
    cuenta(ctx, x0, Y(j), r, faltan.includes(j) ? COL.rojo : campeon ? COL.oro : c, alfa * (1 - 0.45 * u), chico ? '' : j, 0);
    if (campeon && !chico) brillo(ctx, x1, Y(j), 26, COL.oro, 0.7 * alfa);
  }
  partidos.forEach(([g, p], i) => {
    const u = cubica(clamp(jugado(i) * 2 - 0.6)); if (u <= 0) return;
    const x = X(col[i]); ctx.strokeStyle = rgba(COL.cian, 0.95 * alfa); ctx.lineWidth = chico ? 1.6 : 2.6; ctx.beginPath(); ctx.moveTo(x, Y(g)); ctx.lineTo(x, lerp(Y(g), Y(p), u)); ctx.stroke();
    if (hilos > 0) brillo(ctx, x, Y(p), 14, COL.oro, 0.6 * hilos * alfa);
  });
  return { sitio: (i) => [X(col[i]), Y(partidos[i][1])], Y, X };
}

/** Sitio de cada grano en el montón del fondo: filas que menguan, como la arena. */
function monton(n, cx, base, r) {
  let f = 1; while ((f * (f + 1)) / 2 < n) f++;
  const P = []; for (let fila = 0; P.length < n; fila++) for (let i = 0; i < f - fila && P.length < n; i++) P.push([cx + (i - (f - fila - 1) / 2) * r * 2.1, base - r - fila * r * 1.85]);
  return P;
}

/** El reloj de arena centrado en (cx, cy), de alto 2·h. */
function ampolla(ctx, cx, cy, h, alfa, c = COL.gris) {
  const w = h * 0.62; ctx.strokeStyle = rgba(c, 0.75 * alfa); ctx.lineWidth = 2;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * w, cy - h); ctx.bezierCurveTo(cx + s * w, cy - h * 0.35, cx + s * 7, cy - h * 0.3, cx + s * 7, cy); ctx.bezierCurveTo(cx + s * 7, cy + h * 0.3, cx + s * w, cy + h * 0.35, cx + s * w, cy + h); ctx.stroke(); }
  ctx.lineWidth = 5; for (const y of [cy - h, cy + h]) { ctx.beginPath(); ctx.moveTo(cx - w - 8, y); ctx.lineTo(cx + w + 8, y); ctx.stroke(); }
}

/** Un grano que sale de (x0, y0), entra por la boca del reloj, pasa el cuello y cae a su sitio. */
function grano(u, [x0, y0], cx, cy, h, [xf, yf]) {
  if (u < 0.55) { const f = suave(u / 0.55); return [lerp(x0, cx, f), lerp(y0, cy - h * 0.55, f) - Math.sin(Math.PI * f) * 60]; }
  if (u < 0.75) { const f = (u - 0.55) / 0.2; return [cx, lerp(cy - h * 0.55, cy, f * f)]; }
  const f = (u - 0.75) / 0.25; return [lerp(cx, xf, f), lerp(cy, yf, f * f)];
}

function arena(ctx, partidos, k, sitio, { cx, cy, h }, alfa, { nombres = true, oro = 0 } = {}) {
  const r = nombres ? h * 0.085 : h * 0.07, M = monton(partidos.length || 1, cx, cy + h - 4, r);
  ampolla(ctx, cx, cy, h, alfa);
  partidos.forEach(([, p], i) => { const u = clamp((k - i) * 1.25 - 0.45); if (u <= 0) return; const [x, y] = u >= 1 ? M[i] : grano(u, sitio(i), cx, cy, h, M[i]); cuenta(ctx, x, y, r, mezcla(COL.rosa, COL.oro, oro), alfa, nombres ? p : '', 0); });
  return M;
}

const CAJA = { x0: 70, x1: 560, y0: 120, y1: 540 }, RELOJ = { cx: 800, cy: 330, h: 205 };

export default {
  W: 1000, H: 620,
  descripcion: 'Dos torneos de 8 jugadores muy distintos: en cada partido cae un grano, el eliminado, y los dos relojes de arena acaban con 7 granos. Con 100 jugadores caen 99.',
  estado: () => ({ n: 8, jug: [], elegido: null, faltan: [], kT: 0, entra: 0, k: 0, guarda: 0, otro: 0, k2: 0, hilos: 0, cien: 0, granos: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'Ocho jugadores. Quien pierde un partido queda fuera, y al final queda un campeón. ¿Cuántos partidos se juegan?',
    'Jugar': 'Un torneo ordenado, por rondas. Cada partido, en <span class="c">cian</span>, elimina a uno, que cae como un <span class="r">grano</span> al reloj de arena.',
    'El giro': 'Ahora un torneo absurdo: el 2 juega casi todos los partidos y el resto casi ninguno. El reloj acaba <b>igual de lleno</b>: 7 granos. Cada partido tiene su eliminado y cada eliminado, su partido.',
    'Escala': 'Con 100 jugadores no hace falta dibujar el cuadro. Al final queda 1, así que caen 99 granos: se juegan 99 partidos.',
    'Póster': 'Partidos y eliminados se emparejan uno a uno, y los eliminados son todos menos el campeón: $n - 1$. Para contar algo difícil, <span class="o">emparéjalo</span> con algo fácil.',
  },
  leyendaTocar: 'Diseña tu torneo: haz clic en el que gana y luego en el que pierde, en el orden que quieras.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 2, ease: 'power2.out' }).to({}, { duration: 1.8 })
      .addLabel('Jugar').to(st, { k: 7, duration: 8.5, ease: 'none' }).to(st, { k: 8, duration: 1 }).to({}, { duration: 1 })
      .addLabel('El giro').to(st, { guarda: 1, duration: 1.4, ease: 'power2.inOut' }).to(st, { otro: 1, duration: 0.8 }).to(st, { k2: 8, duration: 8.5, ease: 'none' }).to(st, { hilos: 1, duration: 1.8 }).to({}, { duration: 1.4 })
      .addLabel('Escala').to(st, { cien: 1, duration: 1.4, ease: 'none' }).to(st, { granos: 99, duration: 5.5, ease: 'power1.in' }).to({}, { duration: 1.4 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st);
    const [fuera, dentro] = relevo(st.cien), [cienSale, poster] = relevo(st.poster), g = cubica(st.guarda);
    // --- el torneo ordenado y su reloj; al guardarse, el reloj se aparta con sus 7 granos
    if (fuera > 0) {
      const al = st.entra * fuera, C1 = carriles(ctx, 8, ORDENADO, st.k, CAJA, al * (1 - clamp(g * 2)));
      const R1 = { cx: lerp(RELOJ.cx, 905, g), cy: lerp(RELOJ.cy, 335, g), h: lerp(RELOJ.h, 118, g) };
      arena(ctx, ORDENADO, st.k, C1.sitio, R1, al);
      const c1 = Math.min(7, Math.floor(st.k + 0.35));
      if (st.k > 0 && g < 0.5) rotuloColores(ctx, [['partidos: ', COL.gris], [`${c1}`, COL.cian], ['     eliminados: ', COL.gris], [`${c1}`, COL.rosa]], 500, 56, 20, 600, al * (1 - g * 2), 'center');
      if (g > 0.5) { rotulo(ctx, 'ordenado', R1.cx, R1.cy + 158, COL.gris, 15, 'center', 600, al * (g * 2 - 1)); rotulo(ctx, '7 granos', R1.cx, R1.cy + 180, COL.rosa, 15, 'center', 600, al * (g * 2 - 1)); }
      // --- el torneo absurdo
      if (st.otro > 0) {
        const a2 = st.otro * fuera, C2 = carriles(ctx, 8, ABSURDO, st.k2, CAJA, a2, { hilos: st.hilos }), R2 = { cx: 700, cy: 335, h: 165 }, M = arena(ctx, ABSURDO, st.k2, C2.sitio, R2, a2, { oro: 0 }), c2 = Math.min(7, Math.floor(st.k2 + 0.35));
        rotuloColores(ctx, [['partidos: ', COL.gris], [`${c2}`, COL.cian], ['     eliminados: ', COL.gris], [`${c2}`, COL.rosa]], 500, 56, 20, 600, a2, 'center');
        if (st.hilos > 0) ABSURDO.forEach((_, i) => { const u = clamp(st.hilos * 3 - i * 0.28), [x, y] = C2.sitio(i), [gx, gy] = M[i]; if (u <= 0) return; const cx = 610, cy = (y + gy) / 2 + 40; ctx.strokeStyle = rgba(COL.oro, 0.75 * a2); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(lerp(x, cx, u), lerp(y, cy, u), (1 - u) ** 2 * x + 2 * (1 - u) * u * cx + u * u * gx, (1 - u) ** 2 * y + 2 * (1 - u) * u * cy + u * u * gy); ctx.stroke(); });
        rotulo(ctx, 'absurdo', R2.cx, R2.cy + 205, COL.gris, 15, 'center', 600, a2); if (c2 === 7) rotulo(ctx, '7 granos', R2.cx, R2.cy + 227, COL.rosa, 15, 'center', 600, a2);
      }
    }
    // --- cien jugadores: solo la arena
    if (dentro > 0 && cienSale > 0) {
      const al = dentro * cienSale, cx = 650, cy = 330, h = 235, r = 8.2, M = monton(99, cx, cy + h - 4, r), k = st.granos;
      ampolla(ctx, cx, cy, h, al);
      for (let i = 0; i < 99; i++) { const u = clamp((k - i) / 6 + 0.1); if (k <= 0 || u <= 0) continue; const [x, y] = u >= 1 ? M[i] : grano(u, [cx + ((i * 37) % 90) - 45, 60], cx, cy, h, M[i]); ctx.fillStyle = rgba(COL.rosa, (0.65 + 0.3 * ((i * 7) % 5) / 5) * al); ctx.beginPath(); ctx.arc(x, y, r * 0.92, 0, Math.PI * 2); ctx.fill(); }
      rotulo(ctx, '100 jugadores', 240, 250, COL.violeta, 26, 'center', 600, al);
      rotuloColores(ctx, [['eliminados: ', COL.gris], [`${Math.floor(k)}`, COL.rosa]], 240, 310, 24, 600, al, 'center');
      rotuloColores(ctx, [['partidos: ', COL.gris], [`${Math.floor(k)}`, k >= 99 ? COL.oro : COL.cian]], 240, 356, 24, 600, al, 'center');
      if (k >= 99) { cuenta(ctx, 240, 440, 26, COL.oro, al, 1, 0.8); rotulo(ctx, 'queda uno: el campeón', 240, 496, COL.oro, 16, 'center', 600, al); }
    }
    // --- póster: dos torneos, un mismo reloj
    if (poster > 0) {
      carriles(ctx, 8, ORDENADO, 9, { x0: 70, x1: 340, y0: 130, y1: 290 }, poster, { chico: true }); carriles(ctx, 8, ABSURDO, 9, { x0: 70, x1: 340, y0: 350, y1: 510 }, poster, { chico: true });
      const R3 = { cx: 560, cy: 320, h: 190 }; arena(ctx, ABSURDO, 9, () => [0, 0], R3, poster, { oro: 1, nombres: false });
      for (const y of [210, 430]) { ctx.strokeStyle = rgba(COL.oro, 0.5 * poster); ctx.lineWidth = 1.6; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.moveTo(356, y); ctx.quadraticCurveTo(410, y, 440, lerp(y, 320, 0.7)); ctx.stroke(); ctx.setLineDash([]); }
      rotulo(ctx, 'partidos', 835, 250, COL.cian, 24, 'center', 600, poster); rotulo(ctx, '↕', 835, 288, COL.gris, 24, 'center', 600, poster); rotulo(ctx, 'eliminados', 835, 326, COL.rosa, 24, 'center', 600, poster);
      rotuloColores(ctx, [['= ', COL.gris], ['n − 1', COL.oro]], 835, 392, 34, 600, poster, 'center');
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { jug: [], elegido: null, faltan: [], kT: 0 }); P.decir('<b>Reto:</b> diseña un torneo de 8 jugadores con <b>menos de 7</b> partidos. Cuando creas que ha acabado, pulsa «se acabó».'); },
    salir(st) { Object.assign(st, { n: 8, jug: [], elegido: null, faltan: [] }); },
    abajo(x, y, st, P) {
      if (x > 620) return;
      const j = Math.round((y - CAJA.y0) / ((CAJA.y1 - CAJA.y0) / (st.n - 1))) + 1; if (j < 1 || j > st.n) return;
      if (st.jug.some(([, p]) => p === j)) { P.decir(`El ${j} ya está eliminado: no puede jugar más.`); return; }
      if (st.elegido === null || st.elegido === j) { st.elegido = st.elegido === j ? null : j; return; }
      jugar(st, st.elegido, j); st.elegido = null;
      if (st.jug.length === st.n - 1) P.decir(`Queda un campeón y han hecho falta <b>${st.jug.length}</b> partidos: ${st.n} − 1. Prueba otro torneo, lo más raro que puedas.`);
      else P.decir(`${st.jug.length} partido${st.jug.length === 1 ? '' : 's'}, ${st.jug.length} eliminado${st.jug.length === 1 ? '' : 's'}: quedan ${st.n - st.jug.length} jugadores.`);
    },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">jugadores</span><button type="button" data-v="-1">−</button><span class="valor vn"></span><button type="button" data-v="1">+</button></div><div class="fila"><button type="button" class="azar">un partido al azar</button><button type="button" class="atras">deshacer</button></div><div class="fila"><button type="button" class="fin">se acabó</button><button type="button" class="cero">empezar de nuevo</button></div>';
      const vn = div.querySelector('.vn'), cero = () => { Object.assign(st, { jug: [], elegido: null, faltan: [], kT: 0 }); vn.textContent = st.n; }; vn.textContent = st.n;
      const vivos = () => Array.from({ length: st.n }, (_, i) => i + 1).filter((j) => !st.jug.some(([, p]) => p === j));
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { st.n = clamp(st.n + +bt.dataset.v, 2, 12); cero(); }));
      div.querySelector('.azar').addEventListener('click', () => { const v = vivos(); if (v.length < 2) { P.decir('Ya solo queda el campeón.'); return; } const g = v.splice(Math.floor(Math.random() * v.length), 1)[0]; jugar(st, g, v[Math.floor(Math.random() * v.length)]); });
      div.querySelector('.atras').addEventListener('click', () => { st.jug = st.jug.slice(0, -1); st.kT = Math.min(st.kT, st.jug.length); st.faltan = []; });
      div.querySelector('.cero').addEventListener('click', cero);
      div.querySelector('.fin').addEventListener('click', () => {
        const v = vivos();
        if (v.length === 1) P.decir(`Sí, ha acabado: ${st.n - 1} partidos. Con menos no se puede, porque hay ${st.n - 1} jugadores que eliminar y cada partido elimina a uno solo.`);
        else { st.faltan = v; P.decir(`Todavía no: a ${v.join(', ')} <span class="r">nadie los ha eliminado</span>. Llevas ${st.jug.length} partidos y ${st.jug.length} eliminados; para dejar un solo campeón hay que eliminar a ${st.n - 1}.`); }
      });
    },
  },
};

function jugar(st, g, p) { st.jug = [...st.jug, [g, p]]; st.faltan = []; st.anima({ kT: st.jug.length + (st.jug.length === st.n - 1 ? 1 : 0.5), duration: 1.4, ease: 'none' }); }

function pintarTocar(ctx, st) {
  const C = carriles(ctx, st.n, st.jug, st.kT, CAJA, 1, { elegido: st.elegido, faltan: st.faltan });
  arena(ctx, st.jug, st.kT, C.sitio, RELOJ, 1);
  const k = st.jug.length; rotuloColores(ctx, [['partidos: ', COL.gris], [`${k}`, COL.cian], ['     eliminados: ', COL.gris], [`${k}`, COL.rosa], ['     quedan: ', COL.gris], [`${st.n - k}`, st.n - k === 1 ? COL.oro : COL.violeta]], 500, 56, 20, 600, 1, 'center');
}
