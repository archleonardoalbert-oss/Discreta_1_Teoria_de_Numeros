// Película 10-3 · Configuraciones: cada paso de la máquina es una foto. Las fotos caen y se apilan en un tapiz, y el
// cabezal dibuja en él una línea en zigzag.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';
import { cabezal, cinta, momento, nombre, tapiz } from '../../motor/maquina.js';
import { ejecutar } from '../../nucleo/turing.js';
import { CEROS_UNOS_TABLA as M } from './maquinas.js';

const W0 = '0011', RUN = ejecutar(M, W0), N = RUN.reglas.length;
const TAPIZ = { x: 640, y: 66, celda: 44, alto: 26, desde: -1, hasta: 5 }, texto = (c) => Array.from({ length: 6 }, (_, i) => c.cintas[0][i] ?? '').join('');

/** Una foto: marco blanco, y dentro la cinta con su cabezal y su estado. */
function foto(ctx, c, x, y, e, a, giro = 0) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(giro); ctx.scale(e, e); ctx.fillStyle = rgba(COL.texto, a); ctx.beginPath(); ctx.roundRect(-190, -92, 380, 196, 8); ctx.fill(); ctx.fillStyle = rgba([14, 16, 32], a); ctx.fillRect(-176, -78, 352, 134); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.rotate(giro); ctx.scale(e, e); const X = cinta(ctx, c.cintas[0], { x: -132, y: 18, celda: 52, desde: 0, hasta: 5, blanco: '$', a, borde: false }); cabezal(ctx, X(clamp(c.cab[0], -0.4, 5.4)), 18, c.q, { celda: 52, a, tam: 19 }); ctx.restore();
}

export default {
  W: 1000, H: 620,
  descripcion: 'Cada paso de la máquina con entrada 0011 dispara una foto con su estado, su cinta y su posición; apiladas forman un tapiz en el que el cabezal dibuja un zigzag.',
  estado: () => ({ w: '0011', k: 0, modo2: 'ver', pq: 'q0', pm: 1, bien: 0, entra: 0, v: 0, datos: 0, flash: 0, teje: 0, salto: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'La máquina está a medias y hay que apagarla. ¿Qué apuntas en un papel para seguir <b>mañana</b> exactamente por donde iba?',
    'La foto': 'Tres datos bastan: el <span class="v">estado</span>, lo que hay en la <span class="c">cinta</span> y la <b>posición</b> del cabezal. Eso es una <span class="o">configuración</span>: una foto de la máquina.',
    'El giro': 'Cada paso es una foto nueva, y se escribe $C \\vdash C\'$. Apiladas forman un tapiz del tiempo, y el cabezal dibuja un <b>zigzag</b>: va, tacha, vuelve.',
    'Muchos pasos': '$C_0 \\vdash^* C$ significa «de $C_0$ se llega a $C$ <b>en algunos pasos</b>», sin decir cuántos. Aquí son 19.',
    'Póster': 'Una ejecución es una cadena de fotos: $C_0 \\vdash C_1 \\vdash C_2 \\vdash \\cdots$ La cadena 0011 se acepta porque la última está en un estado <span class="o">final</span>.',
  },
  leyendaTocar: 'Haz clic en una fila del tapiz: la máquina vuelve exactamente a ese momento.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 1.2 }).to(st, { v: 4, duration: 5.4, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('La foto').to(st, { datos: 3, duration: 4.4, ease: 'none' }).to(st, { flash: 1, duration: 1.4, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('El giro').to(st, { teje: N + 1, duration: 14, ease: 'none' }).to({}, { duration: 1.6 })
      .addLabel('Muchos pasos').to(st, { salto: 1, duration: 3, ease: 'none' }).to({}, { duration: 2.4 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.8, ease: 'none' }).to({}, { duration: 3 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    const [re, po] = relevo(st.poster), g = cubica(clamp(st.teje * 3 - 0.9)), sale = 1 - clamp(st.teje * 4), c4 = RUN.confs[4];
    // --- la máquina a medias
    if (st.teje < 1) { const a = st.entra * sale, tras = st.flash < 0.25 ? 1 : 0, m = momento(M, W0, st.v), X = cinta(ctx, m.cintas[0], { x: 500 - 1.5 * 88, y: 330, celda: 88, desde: -2, hasta: 5, a: a * tras, m }); cabezal(ctx, X(m.cab[0]), 330, m.q, { celda: 88, a: a * tras, tam: 23, luz: st.v < 4 ? 0.3 : 0 }); if (st.v >= 4 && st.datos <= 0) rotulo(ctx, 'apagada a medias: ¿qué apuntas?', 500, 120, COL.oro, 29, 'center', 600, a); if (st.datos > 0) { const al = a * tras, d = [0, 1, 2].map((i) => clamp(st.datos - i)), D = [['estado', nombre(c4.q), COL.violeta], ['cinta', texto(c4), COL.cian], ['posición', c4.cab[0] + 1, COL.texto]]; D.forEach(([n, v, c], i) => { const x = 230 + i * 270; rotulo(ctx, n, x, 480, COL.gris, 22, 'center', 600, al * d[i]); rotulo(ctx, v, x, 528, c, 36, 'center', 700, al * d[i]); }); const luz = clamp(d[0] * 2) * (1 - clamp(d[1] * 3)); if (luz > 0) brillo(ctx, X(c4.cab[0]), 246, 80, COL.violeta, 0.6 * luz * al); } }
    if (st.flash > 0 && st.teje < 1) { const f = st.flash, b = clamp(1 - Math.abs(f - 0.25) * 6); foto(ctx, c4, 500, 290, 1.45, (f >= 0.25 ? 1 : 0) * sale, 0); ctx.fillStyle = rgba(COL.texto, 0.85 * b); ctx.fillRect(0, 0, 1000, 620); rotuloColores(ctx, [['(', COL.gris], [nombre(c4.q), COL.violeta], [', ', COL.gris], [texto(c4), COL.cian], [', ', COL.gris], [c4.cab[0] + 1, COL.texto], [')', COL.gris]], 500, 520, 40, 700, clamp(f * 3 - 2) * sale, 'center'); }
    // --- el tapiz, que se teje foto a foto
    if (st.teje > 0) {
      const v = st.teje, k = Math.min(N, Math.floor(v)), f = v >= N + 1 ? 1 : v - k, T = po > 0 ? { ...TAPIZ, x: 610 } : TAPIZ, hechas = f >= 0.8 ? k : k - 1; const D = tapiz(ctx, RUN, { ...T, v: v >= N + 1 ? N : hechas, blanco: M.blanco, a: v > 0.8 ? 1 : 0 });
      if (po <= 0) { const c = RUN.confs[k], al = g; const X = cinta(ctx, c.cintas[0], { x: 122, y: 240, celda: 60, desde: -1, hasta: 5, a: al, borde: false }); cabezal(ctx, X(c.cab[0]), 240, c.q, { celda: 60, a: al }); rotuloColores(ctx, [['C', COL.oro], [k, COL.oro, -1], [' = (', COL.gris], [nombre(c.q), COL.violeta], [', ', COL.gris], [texto(c) || 'ε', COL.cian], [', ', COL.gris], [c.cab[0] + 1, COL.texto], [')', COL.gris]], 245, 100, 27, 700, al, 'center'); if (f < 0.8 && v < N + 1) { const u = clamp((f - (k ? 0 : 0.35)) / (k ? 0.8 : 0.45)), w = cubica(u), x = lerp(245, T.x + 3 * T.celda, w ** 0.6), y = lerp(450, D.Y(k), w ** 1.7); if (u > 0) foto(ctx, c, x, y, lerp(0.95, 0.5, w), clamp(u * 9) * clamp((1 - u) * 7), lerp(-0.05, 0.02, w)); } }
      if (st.salto > 0 && po <= 0) { const u = cubica(clamp(st.salto * 1.6)), x = TAPIZ.x + 6 * TAPIZ.celda + 34, y0 = D.Y(0), y1 = lerp(y0, D.Y(N), u); ctx.strokeStyle = rgba(COL.oro, 1); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 10, y0); ctx.lineTo(x + 6, y0); ctx.lineTo(x + 6, y1); ctx.lineTo(x - 10, y1); ctx.stroke(); const z = clamp(st.salto * 3 - 1.6); rotuloColores(ctx, [['C', COL.oro], [0, COL.oro, -1], [' ⊢* ', COL.texto], ['C', COL.oro], [N, COL.oro, -1]], 245, 410, 46, 700, z, 'center'); rotulo(ctx, 'en algunos pasos', 245, 458, COL.gris, 22, 'center', 600, z); }
      if (po > 0) { rotuloColores(ctx, [['C', COL.oro], [0, COL.oro, -1], [' ⊢ C', COL.oro], [1, COL.oro, -1], [' ⊢ C', COL.oro], [2, COL.oro, -1], [' ⊢ …', COL.oro]], 262, 150, 31, 700, po, 'center'); rotulo(ctx, 'una foto por paso:', 262, 250, COL.gris, 22, 'center', 600, po); rotuloColores(ctx, [['(', COL.gris], ['estado', COL.violeta], [', ', COL.gris], ['cinta', COL.cian], [', posición)', COL.gris]], 262, 292, 24, 700, po, 'center'); rotuloColores(ctx, [['acaba en ', COL.gris], ['q₃', COL.oro], [': acepta', COL.oro]], 262, 420, 26, 700, po, 'center'); }
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { w: '0011', k: 0, modo2: 'ver', bien: 0, pq: 'q0', pm: 1 }); P.decir('<b>Reto:</b> pulsa «adivinar» y predice la foto siguiente antes de soltarla. ¿Aguantas 8 seguidas?'); },
    salir(st) { Object.assign(st, { w: '0011', k: 0, modo2: 'ver', bien: 0 }); },
    abajo(x, y, st, P) { if (st.modo2 !== 'ver') return; const r = ejecutar(M, st.w), T = dim(r), k = Math.round((y - T.y) / T.alto); if (x < 520 || k < 0 || k >= r.confs.length) return; st.k = k; const c = r.confs[k]; P.decir(`Foto $C_{${k}}$: estado $${c.q.replace(/(\d)/, '_$1')}$, posición ${c.cab[0] + 1}. ${k < r.reglas.length ? 'Con esto solo ya se sabe todo lo que viene después.' : r.fin === 'acepta' ? 'Es la última, y está en el estado final: acepta.' : 'Es la última: no hay regla y el estado no es final. Rechaza.'}`); },
    panel(div, st, P) {
      const R = () => ejecutar(M, st.w); div.innerHTML = '<div class="fila"><span class="etq">entrada</span>' + ['01', '0011', '001', '0101'].map((w) => `<button type="button" data-w="${w}">${w}</button>`).join('') + '</div><div class="fila"><button type="button" data-k="-1">← paso</button><button type="button" data-k="1">paso →</button><button type="button" class="ad">adivinar</button></div><div class="fila pre"><span class="etq">estado</span>' + ['q0', 'q1', 'q2', 'q3'].map((q) => `<button type="button" data-q="${q}">${nombre(q)}</button>`).join('') + '</div><div class="fila pre"><span class="etq">va a la</span><button type="button" data-m="-1">izquierda</button><button type="button" data-m="1">derecha</button><button type="button" class="ok">soltar</button></div>';
      const pinta = () => { const ad = st.modo2 !== 'ver'; div.querySelectorAll('.pre').forEach((f) => { f.style.display = ad ? '' : 'none'; }); div.querySelector('.ad').textContent = ad ? 'dejar de adivinar' : 'adivinar'; div.querySelectorAll('[data-q]').forEach((b) => { b.style.opacity = b.dataset.q === st.pq ? '1' : '.5'; }); div.querySelectorAll('[data-m]').forEach((b) => { b.style.opacity = +b.dataset.m === st.pm ? '1' : '.5'; }); }; pinta();
      div.querySelectorAll('[data-w]').forEach((b) => b.addEventListener('click', () => { Object.assign(st, { w: b.dataset.w, k: 0 }); })); div.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => { if (st.modo2 === 'ver') st.k = clamp(st.k + +b.dataset.k, 0, R().confs.length - 1); }));
      div.querySelector('.ad').addEventListener('click', () => { const ad = st.modo2 === 'ver'; Object.assign(st, ad ? { modo2: 'adivina', k: 0, bien: 0 } : { modo2: 'ver' }); pinta(); if (ad) P.decir('Mira la foto y la tabla. ¿En qué estado estará la siguiente, y hacia dónde se mueve?'); }); div.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => { st.pq = b.dataset.q; pinta(); })); div.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { st.pm = +b.dataset.m; pinta(); }));
      div.querySelector('.ok').addEventListener('click', () => { const r = R(), g = r.reglas[st.k]; if (!g) return; const bien = g.q === st.pq && (g.mueve[0] === 0 || g.mueve[0] === st.pm); st.bien = bien ? st.bien + 1 : 0; st.k += 1; const fin = st.k >= r.reglas.length; P.decir(`${bien ? `<b class="o">Bien.</b> Llevas ${st.bien} ${st.bien === 1 ? 'seguida' : 'seguidas'}.` : `No: en $${g.de.replace(/(\d)/, '_$1')}$ leyendo ${g.lee[0]}, pasa a $${g.q.replace(/(\d)/, '_$1')}$ y ${g.mueve[0] < 0 ? 'va a la izquierda' : g.mueve[0] > 0 ? 'va a la derecha' : 'se queda quieta'}.`}${st.bien >= 8 ? ' <b class="o">¡Ocho seguidas: eres la máquina!</b>' : ''}${fin ? ` Aquí se para: ${r.fin}.` : ''}`); if (fin) { st.k = 0; } });
    },
  },
};
const dim = (r) => { const n = r.confs.length, alto = Math.min(30, 540 / n); return { x: 660, y: 40 + alto / 2, alto, celda: 44, desde: -1, hasta: 5 }; };
function pintarTocar(ctx, st, t) {
  const r = ejecutar(M, st.w), T = dim(r), ver = st.modo2 === 'ver', k = Math.min(st.k, r.confs.length - 1), c = r.confs[k]; tapiz(ctx, r, { ...T, v: ver ? 1e9 : k, blanco: M.blanco, foco: ver ? k : -1 }); if (!ver && k < r.reglas.length) rotulo(ctx, '?', T.x + 3 * T.celda, T.y + (k + 1) * T.alto + 14, COL.oro, 30, 'center', 700, 0.6 + 0.4 * Math.sin(t * 4)); const X = cinta(ctx, c.cintas[0], { x: 122, y: 160, celda: 60, desde: -1, hasta: 5, borde: false }), fin = k === r.reglas.length; cabezal(ctx, X(c.cab[0]), 160, c.q, { celda: 60, c: fin ? (r.fin === 'acepta' ? COL.oro : COL.rojo) : COL.texto, luz: fin && r.fin === 'acepta' ? 1 : 0 }); rotuloColores(ctx, [['C', COL.oro], [k, COL.oro, -1], [' = (', COL.gris], [nombre(c.q), COL.violeta], [', ', COL.gris], [texto(c) || 'ε', COL.cian], [', ', COL.gris], [c.cab[0] + 1, COL.texto], [')', COL.gris]], 245, 258, 25, 700, 1, 'center');
  // la tabla de la máquina, con la regla que toca
  const lee = c.cintas[0][c.cab[0]] ?? M.blanco, S = ['0', '1', 'X', '$']; S.forEach((s, i) => rotulo(ctx, s, 150 + i * 98, 338, s === lee && ver ? COL.texto : COL.gris, 21, 'center', 700, 1)); ['q0', 'q1', 'q2'].forEach((q, j) => { const y = 382 + j * 54; rotulo(ctx, nombre(q), 62, y + 7, q === c.q && ver ? COL.texto : COL.violeta, 21, 'center', 700, 1); S.forEach((s, i) => { const g = M.delta[`${q}|${s}`], on = q === c.q && s === lee; ctx.fillStyle = rgba(on ? COL.texto : COL.cian, on && ver ? 0.18 : 0.04); ctx.strokeStyle = rgba(on && ver ? COL.texto : COL.gris, on && ver ? 1 : 0.4); ctx.lineWidth = on && ver ? 2.4 : 1; ctx.beginPath(); ctx.roundRect(150 + i * 98 - 46, y - 21, 92, 44, 7); ctx.fill(); ctx.stroke(); if (g) rotulo(ctx, `${nombre(g[0])} ${g[1]} ${g[2] < 0 ? '←' : g[2] > 0 ? '→' : '·'}`, 150 + i * 98, y + 7, COL.texto, 18, 'center', 600, on ? 1 : 0.75); }); }); rotulo(ctx, 'q₃ es final', 245, 566, COL.oro, 18, 'center', 600, 1);
}
