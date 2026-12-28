// Película 9-8 · Seis personas: con 6 siempre hay un triángulo de un solo color; con 5 no. «Tócalo» es el juego de Sim.
import { COL, TAU, rgba, mezcla, clamp, lerp, suave, cubica, cuenta, rotulo } from '../../motor/pinceles.js';

const NOM = 'ABCDEF', PARES = []; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) PARES.push([i, j]);
const idx = (i, j) => PARES.findIndex(([a, b]) => (a === Math.min(i, j) && b === Math.max(i, j)));
const TRIOS = []; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) TRIOS.push([a, b, c]);
const mono = (col, [a, b, c]) => { const x = col[idx(a, b)], y = col[idx(a, c)], z = col[idx(b, c)]; return x && x === y && y === z ? x : null; };
// El coloreado de la película: A conoce a B, C, D; no a E, F. Entre B, C, D solo B–D se conocen.
// El resto se elige para que haya el mínimo posible de triángulos de un color (dos, por el teorema de Goodman).
const FIJO = { '0-1': 'c', '0-2': 'c', '0-3': 'c', '0-4': 'r', '0-5': 'r', '1-3': 'c', '1-2': 'r', '2-3': 'r' };
const LIBRES = PARES.filter(([a, b]) => !FIJO[`${a}-${b}`]);
let COLORES = null, mejor = 99;
for (let m = 0; m < 1 << LIBRES.length; m++) {
  const col = PARES.map(([a, b]) => FIJO[`${a}-${b}`] ?? (m >> LIBRES.findIndex(([x, y]) => x === a && y === b) & 1 ? 'c' : 'r'));
  const n = TRIOS.filter((t) => mono(col, t)).length; if (n < mejor) { mejor = n; COLORES = col; }
}
const C = { c: COL.cian, r: COL.rosa };
const hex = (cx, cy, R) => Array.from({ length: 6 }, (_, i) => [cx + R * Math.cos(-Math.PI / 2 + TAU * i / 6), cy + R * Math.sin(-Math.PI / 2 + TAU * i / 6)]);
const pent = (cx, cy, R) => Array.from({ length: 5 }, (_, i) => [cx + R * Math.cos(-Math.PI / 2 + TAU * i / 5), cy + R * Math.sin(-Math.PI / 2 + TAU * i / 5)]);
const TRI5 = []; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) for (let c = b + 1; c < 5; c++) TRI5.push([a, b, c]);
const col5 = (i, j) => { const d = Math.abs(i - j); return d === 1 || d === 4 ? 'c' : 'r'; };

const leyendas = {
  'Seis personas': 'Seis personas. Cada pareja, una línea: <span class="c">cian</span> si se conocen, <span class="r">rosa</span> si no. Son 15 líneas.',
  'Mira a A': 'Mira solo a <b>A</b>: tiene 5 líneas y hay 2 colores. Por el palomar, al menos <span class="o">⌈5/2⌉ = 3</span> son del mismo color.',
  'La trampa': 'A conoce a B, C y D. Si dos de ellos se conocen, cierran un <span class="o">triángulo</span> con A…',
  'Sin salida': '…y si ninguno se conoce, B, C y D forman un triángulo <span class="r">rosa</span>. No hay escapatoria.',
  'Con cinco': 'Con cinco no pasa: el pentágono <span class="c">cian</span> y la estrella <span class="r">rosa</span> no tienen ningún triángulo de un color.',
  'Póster': 'En todo grupo de <span class="o">6</span> hay 3 que se conocen o 3 que no. Con 5 puede fallar: <span class="o">R(3, 3) = 6</span>.',
};

const def = {
  W: 1000, H: 620,
  descripcion: 'Seis personas unidas por quince líneas de dos colores: siempre aparece un triángulo de un solo color; con cinco personas, no.',
  estado: () => ({ nacer: 0, lineas: 0, foco: 0, cajas: 0, trio: 0, revisa: 0, cierre: 0, alt: 0, split: 0, scan: 0, poster: 0,
    juego: { col: Array(15).fill(null), turno: 'tu', fin: null, libre: false, empiezaIA: false } }),
  leyendas,
  leyendaTocar: 'El juego de Sim: tú pintas de <span class="c">cian</span> y el ordenador de <span class="r">rosa</span>. Pierde quien cierre un triángulo de su color.',
  linea(tl, st) {
    tl.addLabel('Seis personas').to(st, { nacer: 1, duration: 1.2, ease: 'power2.out' }).to(st, { lineas: 15, duration: 3.2, ease: 'none' }).to({}, { duration: .8 });
    tl.addLabel('Mira a A').to(st, { foco: 1, duration: .9, ease: 'power2.inOut' }).to(st, { cajas: 1, duration: 2.2, ease: 'power2.inOut' }).to({}, { duration: 1.2 });
    tl.addLabel('La trampa').to(st, { trio: 1, duration: .8 }).to(st, { revisa: 3, duration: 3.2, ease: 'none' }).to(st, { cierre: 1, duration: .5, ease: 'back.out(3)' }).to({}, { duration: 1.4 });
    tl.addLabel('Sin salida').to(st, { alt: 1, duration: 1.2, ease: 'power2.inOut' }).to({}, { duration: 1.6 }).to(st, { alt: 0, duration: .8 });
    tl.addLabel('Con cinco').to(st, { split: 1, foco: 0, trio: 0, cajas: 0, duration: 1.8, ease: 'power3.inOut' }).to(st, { scan: 10, duration: 3.4, ease: 'none' }).to({}, { duration: .6 });
    tl.addLabel('Póster').to(st, { poster: 1, duration: 1.2 }).to({}, { duration: 1.4 });
  },
  pintar(ctx, st, t, dt, P) {
    if (st.modo === 'tocar') return pintarJuego(ctx, st, t, P);
    const centro = [lerp(470, 280, st.split), lerp(330, 345, st.split)], R = lerp(200, 150, st.split), pos = hex(centro[0], centro[1], R);
    // sacudida al cerrarse el triángulo
    const golpe = st.cierre > 0 && st.cierre < 1 ? Math.sin(st.cierre * 40) * 4 * (1 - st.cierre) : 0;
    ctx.save(); ctx.translate(golpe, 0);
    // triángulo encontrado
    if (st.cierre > 0) { const [a, b, c] = [0, 1, 3].map((i) => pos[i]); ctx.fillStyle = rgba(COL.oro, .18 * st.cierre * (1 - st.alt * .7)); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.closePath(); ctx.fill(); }
    if (st.alt > 0) { const [a, b, c] = [1, 2, 3].map((i) => pos[i]); ctx.fillStyle = rgba(COL.rosa, .16 * st.alt); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.closePath(); ctx.fill(); }
    // líneas
    PARES.forEach(([i, j], e) => {
      const dibujo = clamp(st.lineas - e); if (dibujo <= 0) return;
      const deA = i === 0, entreTrio = [1, 2, 3].includes(i) && [1, 2, 3].includes(j);
      let c = C[COLORES[e]], alfa = .85;
      if (st.foco > 0 && !deA) alfa *= 1 - .8 * st.foco;
      if (st.trio > 0 && entreTrio) { const orden = { '1-2': 0, '2-3': 1, '1-3': 2 }[`${i}-${j}`], r = clamp(st.revisa - orden); alfa = Math.max(alfa, .25 + .75 * r); }
      if (st.trio > 0 && deA && j > 3) alfa *= 1 - .6 * st.trio;
      if (st.alt > 0 && i === 1 && j === 3) c = mezcla(c, COL.rosa, st.alt);
      if (st.cierre > 0 && ((i === 0 && (j === 1 || j === 3)) || (i === 1 && j === 3))) { c = mezcla(c, COL.oro, st.cierre * (1 - st.alt)); alfa = 1; }
      const [x1, y1] = pos[i], [x2, y2] = pos[j];
      ctx.strokeStyle = rgba(c, alfa * (1 - .5 * st.split * 0)); ctx.lineWidth = deA && st.foco > 0 ? 3 : 2;
      if (st.alt > 0 && i === 1 && j === 3) ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, suave(dibujo)), lerp(y1, y2, suave(dibujo))); ctx.stroke(); ctx.setLineDash([]);
    });
    // personas
    pos.forEach(([x, y], i) => {
      const a = clamp(st.nacer * 1.6 - i * .12), enTrio = [1, 2, 3].includes(i) && st.trio > 0;
      cuenta(ctx, x, y, 22 * suave(a), enTrio ? mezcla(COL.violeta, COL.oro, st.trio) : COL.violeta, a, NOM[i], i === 0 ? .6 * st.foco : (enTrio ? .4 * st.trio : 0));
    });
    ctx.restore();
    // las cajas del palomar
    if (st.cajas > 0) {
      const cajas = [[820, 250, 'c', 'se conocen'], [820, 410, 'r', 'no se conocen']];
      cajas.forEach(([x, y, k, nom]) => { ctx.strokeStyle = rgba(C[k], .6 * clamp(st.cajas * 3)); ctx.lineWidth = 1.4; ctx.strokeRect(x - 90, y - 40, 180, 80); rotulo(ctx, nom, x, y + 62, C[k], 13, 'center', 600, clamp(st.cajas * 3)); });
      [1, 2, 3, 4, 5].forEach((j, n) => {
        const e = idx(0, j), k = COLORES[e], dest = k === 'c' ? cajas[0] : cajas[1], orden = [1, 2, 3, 4, 5].filter((x) => COLORES[idx(0, x)] === k).indexOf(j);
        const u = cubica(clamp(st.cajas * 1.6 - n * .12)), [ax, ay] = pos[0], [bx, by] = pos[j];
        const sx = (ax + bx) / 2, sy = (ay + by) / 2, tx = dest[0] - 50 + orden * 50, ty = dest[1];
        const x = lerp(sx, tx, u), y = lerp(sy, ty, u) - Math.sin(u * Math.PI) * 60;
        ctx.strokeStyle = rgba(C[k], u); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 16, y + 10); ctx.lineTo(x + 16, y - 10); ctx.stroke();
      });
      rotulo(ctx, '3', 935, 258, COL.oro, 26, 'right', 600, clamp(st.cajas * 2 - 1));
      rotulo(ctx, '2', 935, 418, COL.rosa, 26, 'right', 600, clamp(st.cajas * 2 - 1));
    }
    // el pentágono
    if (st.split > 0) {
      const p5 = pent(760, 350, 150), a = st.split;
      for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) { ctx.strokeStyle = rgba(C[col5(i, j)], .85 * a); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...p5[i]); ctx.lineTo(...p5[j]); ctx.stroke(); }
      const k = Math.floor(st.scan);
      if (k < 10 && st.scan > 0) { const [x, y, z] = TRI5[k].map((i) => p5[i]); ctx.fillStyle = rgba(COL.texto, .1); ctx.strokeStyle = rgba(COL.texto, .8); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(...x); ctx.lineTo(...y); ctx.lineTo(...z); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      p5.forEach(([x, y], i) => cuenta(ctx, x, y, 20 * a, COL.violeta, a, NOM[i]));
      rotulo(ctx, `triángulos revisados: ${Math.min(10, Math.floor(st.scan))}/10 · de un color: 0`, 760, 560, COL.gris, 13, 'center', 600, a * clamp(st.scan));
    }
    if (st.poster > 0) rotulo(ctx, 'R(3, 3) = 6', 500, 600, COL.oro, 26, 'center', 600, st.poster);
  },
  tocar: {
    entrar(st, P) { P.nueva(); },
    abajo(x, y, st, P) { P.tocarLinea(x, y); },
    mover() {},
    panel(div, st, P) {
      div.innerHTML = '<button type="button" class="nueva">Nueva partida</button><button type="button" class="ia">Empieza el ordenador</button><button type="button" class="libre">Pintar libre</button><span class="etq marcador"></span>';
      const J = st.juego, marcador = div.querySelector('.marcador');
      const pos = () => hex(500, 330, 215);
      const triFin = (col, k) => TRIOS.find((t) => mono(col, t) === k);
      const contar = () => { marcador.textContent = `líneas: ${J.col.filter(Boolean).length}/15`; };
      P.nueva = () => {
        J.col = Array(15).fill(null); J.fin = null; J.turno = J.empiezaIA ? 'ia' : 'tu'; contar();
        P.decir(J.libre ? 'Pinta libre: cada clic cambia el color de una línea. Intenta colorear las 15 sin ningún triángulo de un color.' : '<b>Reto:</b> no cierres un triángulo cian. ¿Se puede llegar a las 15 líneas sin que nadie pierda?');
        if (J.turno === 'ia') setTimeout(juegaIA, 500);
      };
      const terminar = (quien, tri) => { J.fin = { quien, tri }; P.decir(quien === 'tu' ? '<b>Cerraste un triángulo cian: pierdes.</b> Y no es mala suerte: con 6 personas, alguien tenía que cerrarlo.' : '<b class="o">¡Ganas!</b> El ordenador tuvo que cerrar un triángulo rosa: no le quedaba otra.'); };
      function juegaIA() {
        if (J.fin) return;
        const libres = PARES.map((_, e) => e).filter((e) => !J.col[e]);
        if (!libres.length) return;
        const seguraPara = (e, k) => { const c = [...J.col]; c[e] = k; return !triFin(c, k); };
        const seguras = libres.filter((e) => seguraPara(e, 'r'));
        const grado = (v) => PARES.reduce((s, [a, b], e) => s + ((a === v || b === v) && J.col[e] === 'r' ? 1 : 0), 0);
        const elegir = (lista) => lista.map((e) => ({ e, s: grado(PARES[e][0]) + grado(PARES[e][1]) - (seguraPara(e, 'c') ? 1.5 : 0) + Math.random() * .4 })).sort((a, b) => a.s - b.s)[0].e;
        const e = elegir(seguras.length ? seguras : libres);
        J.col[e] = 'r'; contar();
        const tri = triFin(J.col, 'r'); if (tri) return terminar('ia', tri);
        J.turno = 'tu';
      }
      P.tocarLinea = (x, y) => {
        if (J.fin && !J.libre) return P.nueva();
        const p = pos(); let mejor = -1, d0 = 14;
        PARES.forEach(([i, j], e) => {
          const [x1, y1] = p[i], [x2, y2] = p[j], dx = x2 - x1, dy = y2 - y1, u = clamp(((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy), .08, .92);
          const d = Math.hypot(x - (x1 + u * dx), y - (y1 + u * dy)); if (d < d0) { d0 = d; mejor = e; }
        });
        if (mejor < 0) return;
        if (J.libre) { J.col[mejor] = J.col[mejor] === null ? 'c' : J.col[mejor] === 'c' ? 'r' : null; contar(); const n = TRIOS.filter((t) => mono(J.col, t)).length; if (J.col.every(Boolean)) P.decir(n ? `Las 15 coloreadas y hay <b>${n}</b> triángulos de un color. Siempre hay al menos dos.` : 'Imposible llegar aquí.'); return; }
        if (J.turno !== 'tu' || J.col[mejor]) return;
        J.col[mejor] = 'c'; contar();
        const tri = triFin(J.col, 'c'); if (tri) return terminar('tu', tri);
        J.turno = 'ia'; setTimeout(juegaIA, 450);
      };
      div.querySelector('.nueva').onclick = () => P.nueva();
      const bIA = div.querySelector('.ia'); bIA.onclick = () => { J.empiezaIA = !J.empiezaIA; bIA.textContent = J.empiezaIA ? 'Empiezo yo' : 'Empieza el ordenador'; P.nueva(); };
      const bL = div.querySelector('.libre'); bL.onclick = () => { J.libre = !J.libre; bL.textContent = J.libre ? 'Jugar al Sim' : 'Pintar libre'; P.nueva(); };
      P.posJuego = pos;
    },
  },
};
function pintarJuego(ctx, st, t, P) {
  const J = st.juego, p = P.posJuego(), tris = TRIOS.filter((tr) => mono(J.col, tr));
  tris.forEach((tr) => { const [a, b, c] = tr.map((i) => p[i]), fin = J.fin && J.fin.tri === tr; ctx.fillStyle = rgba(fin ? (J.fin.quien === 'tu' ? COL.rojo : COL.oro) : COL.oro, fin ? .25 + .08 * Math.sin(t * 6) : .12); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.closePath(); ctx.fill(); });
  PARES.forEach(([i, j], e) => {
    const k = J.col[e], [x1, y1] = p[i], [x2, y2] = p[j];
    ctx.strokeStyle = k ? rgba(C[k], .95) : rgba(COL.gris, .22); ctx.lineWidth = k ? 3 : 1.4; if (!k) ctx.setLineDash([3, 6]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]);
  });
  // línea bajo el ratón
  if (P.raton && !J.fin) {
    const [x, y] = P.raton; let mejor = -1, d0 = 14;
    PARES.forEach(([i, j], e) => { if (J.col[e] && !J.libre) return; const [x1, y1] = p[i], [x2, y2] = p[j], dx = x2 - x1, dy = y2 - y1, u = clamp(((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy), .08, .92); const d = Math.hypot(x - (x1 + u * dx), y - (y1 + u * dy)); if (d < d0) { d0 = d; mejor = e; } });
    if (mejor >= 0) { const [i, j] = PARES[mejor]; ctx.strokeStyle = rgba(COL.cian, .45); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(...p[i]); ctx.lineTo(...p[j]); ctx.stroke(); }
  }
  p.forEach(([x, y], i) => cuenta(ctx, x, y, 22, COL.violeta, 1, NOM[i]));
  if (!J.libre) rotulo(ctx, J.fin ? 'clic para jugar otra' : (J.turno === 'tu' ? 'tu turno' : 'piensa el ordenador…'), 500, 600, J.turno === 'tu' ? COL.cian : COL.rosa, 14, 'center', 600);
}
export default def;
