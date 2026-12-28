// Película 8-5 · Un comité con líder: tres cintas transportadoras fabrican las mismas fichas (un comité con su estrella)
// por caminos distintos. Los tres montones salen idénticos, así que las tres cuentas valen lo mismo.
import { COL, rgba, mezcla, clamp, lerp, cubica, brillo, rotulo, rotuloColores, binomio, relevo } from '../../motor/pinceles.js';
import { C } from '../../motor/pascal.js';

const TAU = Math.PI * 2, LETRAS = 'abcdefg';
const subs = (L, k) => (k === 0 ? [[]] : L.flatMap((x, i) => subs(L.slice(i + 1), k - 1).map((r) => [x, ...r])));
/** Todas las fichas {comité, líder}, en el orden en que las fabrica cada cinta. */
export function fabrica(n, k, cinta) {
  const L = Array.from({ length: n }, (_, i) => i), orden = (c) => [...c].sort((a, b) => a - b);
  if (cinta === 1) return subs(L, k).flatMap((c) => c.map((l) => ({ c, l })));
  if (cinta === 2) return subs(L, k - 1).flatMap((b) => L.filter((x) => !b.includes(x)).map((l) => ({ c: orden([...b, l]), l })));
  return L.flatMap((l) => subs(L.filter((x) => x !== l), k - 1).map((b) => ({ c: orden([...b, l]), l })));
}
const clave = (f) => `${f.c.join('')}-${f.l}`;

function estrella(ctx, x, y, r, c, alfa) { ctx.fillStyle = rgba(c, alfa); ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * TAU) / 10, q = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); }
/** Una ficha: n puestos; los del comité, llenos, y el líder con estrella. `fase` dice qué se ha puesto ya: 0 nada, 1 la primera decisión, 2 todo. */
function ficha(ctx, x, y, n, f, cinta, fase, e, alfa, marco = COL.gris) {
  const an = (n * 17 + 12) * e, al = 30 * e; ctx.fillStyle = rgba(COL.tinta, 0.96 * alfa); ctx.strokeStyle = rgba(marco, 0.9 * alfa); ctx.lineWidth = Math.max(1, 1.6 * e); ctx.beginPath(); ctx.roundRect(x - an / 2, y - al / 2, an, al, 7 * e); ctx.fill(); ctx.stroke();
  for (let i = 0; i < n; i++) { const px = x + (i - (n - 1) / 2) * 17 * e, lider = i === f.l, en = f.c.includes(i), visto = fase >= 2 ? en : fase >= 1 ? (cinta === 1 ? en : cinta === 2 ? en && !lider : lider) : false, est = lider && (fase >= 2 || (fase >= 1 && cinta === 3)); if (est) estrella(ctx, px, y, 8.5 * e, COL.oro, alfa); else { ctx.fillStyle = rgba(visto ? COL.violeta : COL.gris, (visto ? 0.95 : 0.25) * alfa); ctx.beginPath(); ctx.arc(px, y, (visto ? 6 : 3) * e, 0, TAU); ctx.fill(); } }
}

/** El montón de N fichas de n puestos: las columnas que dejan las fichas más grandes. */
function monton(n, N) { let m = { e: 0 }; for (let cols = 1; cols <= 12; cols++) { const filas = Math.ceil(N / cols), e = Math.min(0.72, 322 / (cols * (n * 17 + 16)), 138 / (filas * 34)); if (e > m.e) m = { cols, filas, e, dx: (n * 17 + 16) * e, dy: 34 * e }; } return m; }
const TX = { ini: 40, e1: 235, e2: 445, fin: 640 };
const TONO = { 1: COL.violeta, 2: COL.cian, 3: COL.texto };
/** Una cinta con sus dos estaciones y su montón. `v` = fichas fabricadas (con decimales). */
function cinta(ctx, num, y, n, k, v, t, alfa, { corre = 1, marcada = null } = {}) {
  if (alfa <= 0.01) return; const F = fabrica(n, k, num), N = F.length, col = TONO[num], orden = new Map(fabrica(n, k, 1).map((f, i) => [clave(f), i]));
  ctx.strokeStyle = rgba(COL.gris, 0.8 * alfa); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(TX.ini, y + 26); ctx.lineTo(TX.fin, y + 26); ctx.stroke(); ctx.lineWidth = 1.5; for (let i = 0; i < 25; i++) { const x = TX.ini + ((i * 24 + (corre ? t * 60 : 0)) % (TX.fin - TX.ini)); ctx.strokeStyle = rgba(COL.gris, 0.45 * alfa); ctx.beginPath(); ctx.moveTo(x, y + 28); ctx.lineTo(x - 7, y + 37); ctx.stroke(); }
  const E = { 1: ['el comité', C(n, k), 'su líder', k], 2: ['la base', C(n, k - 1), 'el líder', n - k + 1], 3: ['el líder', n, 'los demás', C(n - 1, k - 1)] }[num];
  [[TX.e1, E[0], E[1]], [TX.e2, E[2], E[3]]].forEach(([x, nom, op], q) => { ctx.strokeStyle = rgba(col, 0.9 * alfa); ctx.fillStyle = rgba(col, 0.07 * alfa); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x - 58, y + 26); ctx.lineTo(x - 58, y - 38); ctx.lineTo(x + 58, y - 38); ctx.lineTo(x + 58, y + 26); ctx.fill(); ctx.stroke(); rotulo(ctx, nom, x, y - 48, col, 17, 'center', 600, alfa); rotulo(ctx, `${q ? '× ' : ''}${op}`, x, y + 62, COL.texto, 20, 'center', 700, alfa); });
  // el montón: cada ficha tiene su sitio, el mismo en las tres cintas
  const { cols, filas, e, dx, dy } = monton(n, N), sitio = (f) => { const i = orden.get(clave(f)); return [815 + ((i % cols) - (cols - 1) / 2) * dx, y + 4 + (Math.floor(i / cols) - (filas - 1) / 2) * dy]; };
  for (let i = 0; i < N; i++) { const [x, yy] = sitio(F[i]); ctx.strokeStyle = rgba(COL.gris, 0.16 * alfa); ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x - dx * 0.46, yy - dy * 0.42, dx * 0.92, dy * 0.84, 3); ctx.stroke(); }
  F.forEach((f, i) => { const u = (v - i) / 3.2; if (u <= 0) return; if (u >= 1) { const [x, yy] = sitio(f); ficha(ctx, x, yy, n, f, num, 2, e, alfa, marcada === clave(f) ? COL.oro : COL.gris); if (marcada === clave(f)) brillo(ctx, x, yy, 34, COL.oro, 0.7 * alfa); return; } const g = u / 0.72, x = lerp(TX.ini, TX.fin, clamp(g)), fase = x > TX.e2 ? 2 : x > TX.e1 ? 1 : 0; if (g < 1) ficha(ctx, x, y + 6, n, f, num, fase, 0.95, alfa * clamp(u * 12)); else { const w = cubica((u - 0.72) / 0.28), [sx, sy] = sitio(f); ficha(ctx, lerp(TX.fin, sx, w), lerp(y + 6, sy, w) - Math.sin(Math.PI * w) * 24, n, f, num, 2, lerp(0.95, e, w), alfa); } });
  return N;
}

export default {
  W: 1000, H: 620,
  descripcion: 'Tres cintas fabrican los 30 comités de 3 personas de 5 con líder: comité y líder, base y líder, líder y el resto. Los tres montones son idénticos.',
  estado: () => ({ n: 5, k: 3, vT: 0, sigue: 0, respuesta: 60, entra: 0, c1: 0, v1: 0, c2: 0, v2: 0, tres: 0, v3: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'De 5 personas se elige un comité de 3, y uno de los 3 es el <span class="o">líder</span>. ¿Cuántas fichas distintas se pueden hacer? Hay más de una manera de fabricarlas.',
    'Cinta 1': 'Primero el comité y después, de entre sus 3, el líder: $\\binom{5}{3} \\cdot 3 = 10 \\cdot 3 = 30$ fichas.',
    'Cinta 2': 'Otra: primero la base, los 2 que <b>no</b> mandan, y después el líder entre los 3 que quedan libres: $\\binom{5}{2} \\cdot 3 = 10 \\cdot 3 = 30$.',
    'El giro': 'Y otra: primero el líder, y después los otros 2: $5 \\cdot \\binom{4}{2} = 5 \\cdot 6 = 30$. Las tres a la vez: fabrican en distinto orden, pero los tres montones acaban <b>idénticos</b>.',
    'Póster': 'Contar lo mismo de varias maneras da igualdades gratis: $k\\binom{n}{k} = (n - k + 1)\\binom{n}{k-1} = n\\binom{n-1}{k-1}$. Se llama <b>doble conteo</b>.',
  },
  leyendaTocar: 'Pon en marcha las cintas y páralas cuando quieras. Haz clic en una ficha de un montón para encontrarla en los otros dos.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { entra: 1, duration: 3, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Cinta 1').to(st, { entra: 0, duration: 0.6 }).to(st, { c1: 1, duration: 0.8 }).to(st, { v1: 34, duration: 9, ease: 'power1.in' }).to({}, { duration: 1 })
      .addLabel('Cinta 2').to(st, { c2: 1, duration: 0.8 }).to(st, { v2: 34, duration: 7, ease: 'power1.in' }).to({}, { duration: 1 })
      .addLabel('El giro').to(st, { tres: 1, duration: 1.4, ease: 'none' }).to(st, { v3: 34, duration: 11, ease: 'power1.in' }).to({}, { duration: 1.6 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.6 }).to({}, { duration: 2.8 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    if (st.entra > 0) {
      const u = st.entra, al = clamp(u * 5), f = { c: [0, 2, 3], l: 2 }; for (let i = 0; i < 5; i++) { const en = f.c.includes(i), q = f.c.indexOf(i), a = en ? cubica(clamp(u * 3 - 0.8 - q * 0.2)) : 0, l = i === f.l ? cubica(clamp(u * 3 - 2)) : 0, x = 500 + (i - 2) * 130, y = 290 - a * 40; brillo(ctx, x, y, 70 * l, COL.oro, 0.7 * al * l); ctx.fillStyle = rgba(mezcla(COL.tinta, COL.violeta, 0.15 + 0.35 * a), al); ctx.strokeStyle = rgba(en ? mezcla(mezcla(COL.gris, COL.violeta, a), COL.oro, l) : COL.gris, al); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 42, 0, TAU); ctx.fill(); ctx.stroke(); rotulo(ctx, LETRAS[i], x, y + 13, a > 0.5 ? COL.texto : COL.gris, 38, 'center', 700, al); estrella(ctx, x, y - 72, 22 * l, COL.oro, al); }
      rotuloColores(ctx, [['comité ', COL.gris], ['{a, c, d}', COL.violeta], [u > 0.95 ? ', manda ' : '', COL.gris], [u > 0.95 ? 'c' : '', COL.oro]], 500, 440, 28, 600, al * clamp(u * 3 - 1.5), 'center');
    }
    const [solas, juntas] = relevo(st.tres), p = clamp(st.poster), Y = [110, 300, 490];
    if (st.c1 > 0 && solas > 0) { cinta(ctx, 1, lerp(300, 180, cubica(st.c2)), 5, 3, st.v1, t, st.c1 * solas); const v = Math.min(30, Math.max(0, Math.floor(st.v1 - 3.2) + 1)); rotulo(ctx, v, 980, lerp(300, 180, cubica(st.c2)) - 74, v === 30 ? COL.oro : COL.gris, 28, 'right', 700, st.c1 * solas); }
    if (st.c2 > 0 && solas > 0) { cinta(ctx, 2, 430, 5, 3, st.v2, t, st.c2 * solas); const v = Math.min(30, Math.max(0, Math.floor(st.v2 - 3.2) + 1)); rotulo(ctx, v, 980, 356, v === 30 ? COL.oro : COL.gris, 28, 'right', 700, st.c2 * solas); }
    if (juntas > 0) {
      const v = Math.min(30, Math.max(0, Math.floor(st.v3 - 3.2) + 1)); [1, 2, 3].forEach((c, i) => { cinta(ctx, c, Y[i], 5, 3, st.v3, t, juntas); rotulo(ctx, v, 986, Y[i] - 74, v === 30 ? COL.oro : COL.gris, 24, 'right', 700, juntas); });
      if (p > 0) Y.forEach((y, i) => { ctx.fillStyle = rgba(COL.tinta, 0.93 * p); ctx.beginPath(); ctx.roundRect(22, y - 78, 630, 156, 14); ctx.fill(); const F = [['k', ['n', 'k']], ['(n − k + 1)', ['n', 'k−1']], ['n', ['n−1', 'k−1']]][i], c = TONO[i + 1]; rotulo(ctx, F[0], 340, y + 12, c, 34, 'right', 700, p); rotulo(ctx, '·', 362, y + 10, COL.gris, 32, 'center', 700, p); binomio(ctx, ...F[1], 425, y, 30, c, p); rotulo(ctx, '= 30', 520, y + 12, COL.oro, 32, 'left', 700, p); });
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { vT: 0, marcada: null }); const N = st.k * C(st.n, st.k); st.anima({ vT: N + 4, duration: 6, ease: 'none' }); P.decir('<b>Reto:</b> ¿cuántos comités con líder hay con 5 personas si vale <b>cualquier tamaño</b>, de 1 a 5? Es $\\sum k\\binom{5}{k}$; busca la cinta que lo hace de un golpe y escribe tu total.'); },
    salir(st) { Object.assign(st, { n: 5, k: 3, vT: 0, marcada: null }); },
    abajo(x, y, st, P) {
      if (x < 660) return; const { n, k } = st, F = fabrica(n, k, 1), N = F.length, { cols, filas, dx, dy } = monton(n, N);
      for (const yb of [110, 300, 490]) { const c = Math.round((x - 815) / dx + (cols - 1) / 2), f = Math.round((y - yb - 4) / dy + (filas - 1) / 2), i = f * cols + c; if (c < 0 || c >= cols || f < 0 || f >= filas || i >= N) continue; const q = F[i]; st.marcada = clave(q); const nom = (L) => (L.length ? `{${L.map((z) => LETRAS[z]).join(', ')}}` : 'nadie'), base = q.c.filter((z) => z !== q.l); P.decir(`Comité ${nom(q.c)} con <b class="o">${LETRAS[q.l]}</b> al mando. Cinta 1: ${nom(q.c)} y luego ${LETRAS[q.l]}. Cinta 2: ${nom(base)} y luego ${LETRAS[q.l]}. Cinta 3: ${LETRAS[q.l]} y luego ${nom(base)}.`); return; }
    },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">personas n</span><button type="button" data-v="n-">−</button><span class="valor vn"></span><button type="button" data-v="n+">+</button></div><div class="fila"><span class="etq">comité de k</span><button type="button" data-v="k-">−</button><span class="valor vk"></span><button type="button" data-v="k+">+</button></div><div class="fila"><button type="button" class="ma">en marcha</button><button type="button" class="pa">parar</button></div><div class="fila"><span class="etq">mi total</span><button type="button" data-r="-10">−10</button><span class="valor vr"></span><button type="button" data-r="10">+10</button><button type="button" class="ok">comprobar</button></div>';
      const pintar = () => { div.querySelector('.vn').textContent = st.n; div.querySelector('.vk').textContent = st.k; div.querySelector('.vr').textContent = st.respuesta; }, N = () => st.k * C(st.n, st.k); pintar();
      const marcha = () => { const q = N() + 4; if (st.vT >= q - 0.01) st.vT = 0; st.anima({ vT: q, duration: Math.max(1, (1 - st.vT / q) * 8), ease: 'none' }); };
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { const c = bt.dataset.v[0], s = bt.dataset.v[1] === '+' ? 1 : -1; st.parar('vT'); if (c === 'n') { st.n = clamp(st.n + s, 2, 6); st.k = Math.min(st.k, st.n); } else st.k = clamp(st.k + s, 1, st.n); st.vT = 0; st.marcada = null; pintar(); marcha(); P.decir(`$${st.k}\\binom{${st.n}}{${st.k}} = ${st.n}\\binom{${st.n - 1}}{${st.k - 1}} = ${N()}$ fichas en cada montón.`); }));
      div.querySelector('.ma').addEventListener('click', marcha); div.querySelector('.pa').addEventListener('click', () => st.parar('vT'));
      div.querySelectorAll('[data-r]').forEach((bt) => bt.addEventListener('click', () => { st.respuesta = clamp(st.respuesta + +bt.dataset.r, 0, 200); pintar(); }));
      div.querySelector('.ok').addEventListener('click', () => P.decir(st.respuesta === 80 ? '<b class="o">¡80!</b> Con la cinta 3: el líder, 5 opciones; y los demás, <b>cualquier</b> subconjunto de los otros 4, $2^4 = 16$. Sale $\\sum k\\binom{n}{k} = n\\,2^{n-1}$ sin sumar nada.' : `No son ${st.respuesta}. Pista: elige primero al líder. Después, cada una de las otras 4 personas solo tiene que decidir si entra o no.`));
    },
  },
};
function pintarTocar(ctx, st, t) { const N = st.k * C(st.n, st.k), v = clamp(Math.floor(st.vT - 3.2) + 1, 0, N), Y = [110, 300, 490]; [1, 2, 3].forEach((c, i) => { cinta(ctx, c, Y[i], st.n, st.k, st.vT, t, 1, { corre: st.vT > 0 && st.vT < N + 4, marcada: st.marcada }); rotulo(ctx, v, 986, Y[i] - 74, v === N ? COL.oro : COL.gris, 24, 'right', 700, 1); }); }
