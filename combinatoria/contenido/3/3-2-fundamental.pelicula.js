// Película 3-2 · El Teorema Fundamental: dos árboles de factores brotan del 60, cada uno a su manera (6 · 10 y 4 · 15).
// En otoño las hojas primas caen girando a sus cestas, ordenadas… y las dos cestas quedan exactamente iguales.
import { COL, rgba, mezcla, clamp, lerp, suave, brillo, cuenta, rotulo, rotuloColores } from '../../motor/pinceles.js';

const BASE = 430, CESTA = 548, ANCHO = 400;
const divisores = (n) => { const r = []; for (let d = 2; d * d <= n; d++) if (n % d === 0) r.push(d); return r; };

/** Árbol de factores: en cada nudo `eleccion[camino]` dice por qué divisor partir (si no, `defecto`). */
export function construir(n, eleccion, defecto, camino = '') {
  const op = divisores(n); if (!op.length) return { n, camino, hijos: [] };
  const d = op.includes(eleccion[camino]) ? eleccion[camino] : defecto(op);
  return { n, camino, op, d, hijos: [construir(d, eleccion, defecto, camino + '0'), construir(n / d, eleccion, defecto, camino + '1')] };
}
const hojasDe = (t) => (t.hijos.length ? t.hijos.flatMap(hojasDe) : [t]);
const prof = (t) => (t.hijos.length ? 1 + Math.max(...t.hijos.map(prof)) : 0);
/** Coloca los nudos: cada hijo recibe un ancho proporcional a sus hojas; las hojas arriba, la raíz abajo. */
function colocar(t, x0, ancho, nivel, dy, out = []) {
  t.nivel = nivel; t.y = BASE - nivel * dy;
  if (!t.hijos.length) t.x = x0 + ancho / 2;
  else { let x = x0; const total = hojasDe(t).length; for (const h of t.hijos) { const w = ancho * hojasDe(h).length / total; colocar(h, x, w, nivel + 1, dy, out); x += w; } t.x = (t.hijos[0].x + t.hijos[1].x) / 2; }
  out.push(t); return out;
}
const huecos = (m, cx) => Array.from({ length: m }, (_, k) => [cx + (k - (m - 1) / 2) * Math.min(52, 250 / m), CESTA - 6]);

function hoja(ctx, x, y, ang, c, alfa, num, luz = 0) {
  if (alfa <= 0.01) return;
  if (luz > 0) brillo(ctx, x, y, 30, COL.oro, 0.5 * luz * alfa);
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(-23, 0); ctx.quadraticCurveTo(0, -19, 23, 0); ctx.quadraticCurveTo(0, 19, -23, 0); ctx.closePath();
  ctx.fillStyle = rgba(c, 0.22 * alfa); ctx.fill(); ctx.strokeStyle = rgba(c, 0.95 * alfa); ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
  rotulo(ctx, num, x, y + 5, COL.texto, 15, 'center', 700, alfa);
}

function cesta(ctx, cx, alfa) {
  if (alfa <= 0.01) return;
  ctx.strokeStyle = rgba(COL.gris, 0.7 * alfa); ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(cx - 140, CESTA - 30); ctx.lineTo(cx - 124, CESTA + 22); ctx.quadraticCurveTo(cx, CESTA + 34, cx + 124, CESTA + 22); ctx.lineTo(cx + 140, CESTA - 30); ctx.stroke();
}

/** Dibuja un árbol que crece (`crece` en niveles) y cuyas hojas caen (`caida` de 0 a 1) a la cesta centrada en `cc`. */
function arbol(ctx, t, nudos, cx, cc, st, tSeg, extra, pinta = true) {
  const crece = st.crece, hs = hojasDe(t), orden = hs.map((h, i) => [h.n, i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
  const slot = []; orden.forEach((i, k) => { slot[i] = k; });
  const H = huecos(hs.length + extra, cc), N = hs.length, s = 0.22;
  // ramas
  for (const nd of nudos) for (const h of nd.hijos) {
    const f = clamp(crece - nd.nivel); if (f <= 0) continue;
    const mx = (nd.x + h.x) / 2, my = (nd.y + h.y) / 2 + 12, x = lerp(nd.x, h.x, f), y = lerp(nd.y, h.y, f);
    ctx.strokeStyle = rgba(mezcla(COL.gris, COL.violeta, 0.35), 0.9); ctx.lineWidth = Math.max(1.5, 6 - nd.nivel * 1.5);
    ctx.beginPath(); ctx.moveTo(nd.x, nd.y); ctx.quadraticCurveTo(lerp(nd.x, mx, f), lerp(nd.y, my, f), x, y); ctx.stroke();
  }
  // el tronco
  if (crece > 0) { ctx.strokeStyle = rgba(mezcla(COL.gris, COL.violeta, 0.35), 0.9 * clamp(crece * 2)); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(t.x, BASE + 46); ctx.lineTo(t.x, BASE); ctx.stroke(); }
  // nudos compuestos
  for (const nd of nudos) if (nd.hijos.length) { const a = clamp((crece - nd.nivel) * 3 + (nd.nivel > 0 ? 1 : 0)); if (a > 0) cuenta(ctx, nd.x, nd.y, 19, COL.violeta, a, nd.n, 0); }
  if (!pinta) return { H, slot };
  // hojas: en la rama o cayendo a su hueco
  hs.forEach((h, i) => {
    const a = clamp((crece - h.nivel) * 3 + (h.nivel > 0 ? 1 : 0)); if (a <= 0) return;
    const u = clamp(st.caida * (1 + s * (N - 1)) - s * i), [sx, sy] = H[slot[i]], e = suave(u);
    const x = lerp(h.x, sx, e) + Math.sin(u * Math.PI * 3 + i) * 26 * (1 - u) * (u > 0 ? 1 : 0), y = lerp(h.y - 6, sy, u * u * (3 - 2 * u));
    const ang = u > 0 ? Math.sin(u * 11 + i) * 1.1 * (1 - u) : -0.5 + (i % 2) * 1;
    const k = slot[i], hecho = clamp((st.empareja - k - 1) * 4) * (1 - st.poster), luz = u >= 1 ? st.iguales * (1 - hecho) : 0;
    hoja(ctx, x, y, ang, mezcla(mezcla(COL.cian, COL.oro, luz), COL.rosa, hecho), a * (1 - 0.55 * hecho), h.n, luz);
    if (hecho > 0) { ctx.strokeStyle = rgba(COL.rosa, 0.8 * hecho); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(sx - 16, sy + 8); ctx.lineTo(sx + 16, sy - 8); ctx.stroke(); }
  });
  void tSeg; return { H, slot };
}

const PELI = { izq: { '': 6 }, der: { '': 4 } };
const menor = (op) => op[0], mayor = (op) => op[op.length - 1];

export default {
  W: 1000, H: 620,
  descripcion: 'Dos árboles de factores del 60, 6 · 10 y 4 · 15, sueltan sus hojas primas en dos cestas que quedan iguales: 2, 2, 3, 5.',
  estado: () => ({ n: 60, eligeI: { ...PELI.izq }, eligeD: { ...PELI.der }, semilla: 0, crece: 0, caida: 0, iguales: 0, empareja: 0, poster: 0, uno: false }),
  leyendas: {
    'Gancho': 'Una semilla con el 60.',
    'Crecer': 'Brotan dos árboles: uno parte el 60 en $6 \\cdot 10$ y el otro en $4 \\cdot 15$. Las ramas siguen bifurcándose hasta que ya no se puede partir: las hojas son primos.',
    'El giro': 'Otoño. Las hojas se sueltan y caen girando, cada una a su hueco en orden… y las dos cestas quedan <span class="o">exactamente iguales</span>: 2, 2, 3, 5.',
    'Por qué': 'Un primo de una cesta divide al producto de la otra, así que, por el lema de Euclides, es uno de sus primos. Se emparejan y se tachan de uno en uno: lo que queda es más pequeño, hasta vaciar las dos.',
    'Póster': 'Teorema Fundamental: $60 = 2^2 \\cdot 3 \\cdot 5$ por cualquier camino. La descomposición en primos existe y es única salvo el orden.',
  },
  leyendaTocar: 'Haz clic en un nudo violeta para partirlo de otra manera. Cambia $n$ con los botones.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { semilla: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 1 })
      .addLabel('Crecer').to(st, { crece: 3, duration: 5.4, ease: 'power1.inOut' }).to({}, { duration: 1.6 })
      .addLabel('El giro').to(st, { caida: 1, duration: 4.8, ease: 'none' }).to(st, { iguales: 1, duration: 1, ease: 'power2.out' }).to({}, { duration: 1.8 })
      .addLabel('Por qué').to(st, { empareja: 5, duration: 8, ease: 'none' }).to({}, { duration: 1.2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.8, ease: 'power2.inOut' }).to({}, { duration: 2.2 });
  },
  pintar(ctx, st, tSeg) {
    const tocar = st.modo === 'tocar';
    const A = construir(st.n, st.eligeI, menor), B = construir(st.n, st.eligeD, mayor);
    const dy = Math.min(85, 230 / Math.max(1, Math.max(prof(A), prof(B))));
    const xa = 270, xb = 730, m = suave(st.poster), ca = lerp(xa, 500, m), cb = lerp(xb, 500, m);
    const nA = colocar(A, xa - ANCHO / 2, ANCHO, 0, dy), nB = colocar(B, xb - ANCHO / 2, ANCHO, 0, dy);
    st._nudos = [...nA.map((n) => ({ ...n, lado: 'I' })), ...nB.map((n) => ({ ...n, lado: 'D' }))];
    // la semilla
    if (st.crece < 0.5) {
      const a = st.semilla * (1 - clamp(st.crece * 2));
      const ys = lerp(BASE + 40, BASE, clamp(st.crece * 2));
      [xa, xb].forEach((x) => { brillo(ctx, x, ys, 40, COL.violeta, 0.35 * a); cuenta(ctx, x, ys, 22, COL.violeta, a, st.n, 0.3); });
    }
    cesta(ctx, ca, st.semilla); cesta(ctx, cb, st.semilla * (1 - m * 0.999));
    const unos = tocar && st.uno ? [1, 2] : [0, 0];
    const rA = arbol(ctx, A, nA, xa, ca, st, tSeg, unos[0]);
    const rB = arbol(ctx, B, nB, xb, cb, st, tSeg, unos[1]);
    // con «el 1 es primo», cada cesta puede llevar los unos que quiera
    if (tocar && st.uno) {
      [[rA, hojasDe(A).length, unos[0]], [rB, hojasDe(B).length, unos[1]]].forEach(([r, n0, k]) => { for (let j = 0; j < k; j++) { const [x, y] = r.H[n0 + j]; hoja(ctx, x, y, 0, COL.rosa, 1, 1); } });
      rotulo(ctx, 'con el 1 como primo, las cestas ya no coinciden', 500, 602, COL.rojo, 15, 'center', 600, 1);
    }
    // por qué: se emparejan de uno en uno
    const hs = hojasDe(A).map((h) => h.n).sort((p, q) => p - q);
    if (st.empareja > 0 && st.poster < 1 && !tocar) {
      const k = Math.min(hs.length - 1, Math.floor(st.empareja - 1e-6)), f = clamp(st.empareja - k), p = hs[k];
      const resto = hs.slice(k).reduce((x, y) => x * y, 1);
      if (st.empareja < hs.length + 0.5) {
        const [x1, y1] = rA.H[k], [x2, y2] = rB.H[k], u = suave(clamp(f * 2));
        ctx.strokeStyle = rgba(COL.oro, 0.85); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, y1 - 18);
        ctx.quadraticCurveTo(500, y1 - 120, lerp(x1, x2, u), lerp(y1 - 18, y2 - 18, u)); ctx.stroke();
        rotuloColores(ctx, [[`${p}`, COL.oro], [` | ${resto}`, COL.texto], [' = producto de la otra cesta', COL.gris]], 500, 72, 18, 600, 1, 'center');
        rotuloColores(ctx, [['lema de Euclides  ⇒  ', COL.gris], [`${p} es uno de sus primos`, COL.oro]], 500, 104, 16, 600, clamp(f * 3 - 0.6), 'center');
      }
      const hechos = Math.max(0, Math.min(hs.length, Math.ceil(st.empareja - 1 - 1e-6))), queda = hs.slice(hechos).reduce((x, y) => x * y, 1);
      rotulo(ctx, st.empareja >= hs.length + 0.5 ? 'las dos cestas, vacías a la vez' : `quedan ${queda}`, 500, CESTA + 54, COL.texto, 15, 'center', 600, 1 - m);
    }
    // el póster
    if (st.poster > 0 && !tocar) {
      const cuenta2 = {}; hs.forEach((p) => { cuenta2[p] = (cuenta2[p] || 0) + 1; });
      const forma = Object.entries(cuenta2).map(([p, e]) => (e > 1 ? `${p}${'⁰¹²³⁴⁵⁶⁷⁸⁹'[e]}` : p)).join(' · ');
      rotuloColores(ctx, [[`${st.n} = `, COL.texto], [forma, COL.oro], ['  por cualquier camino', COL.gris]], 500, 80, 22, 600, st.poster, 'center');
    }
    if (tocar) rotuloColores(ctx, [[`${st.n} = `, COL.texto], [hs.join(' · '), COL.oro]], 500, 60, 20, 600, 1, 'center');
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { semilla: 1, crece: 9, caida: 1, iguales: 1, empareja: 0, poster: 0 }); P.decir('<b>Reto:</b> activa «el 1 es primo» y mira las cestas. ¿Por qué eso obliga a que el 1 <b>no</b> sea primo?'); },
    salir(st) { Object.assign(st, { n: 60, eligeI: { ...PELI.izq }, eligeD: { ...PELI.der }, uno: false }); },
    abajo(x, y, st) {
      const nd = (st._nudos ?? []).find((q) => q.hijos.length && Math.hypot(q.x - x, q.y - y) < 24); if (!nd) return;
      const tabla = nd.lado === 'I' ? 'eligeI' : 'eligeD', op = nd.op, i = op.indexOf(nd.d);
      st[tabla] = { ...st[tabla], [nd.camino]: op[(i + 1) % op.length] };
      st.caida = 0; st.crece = nd.nivel + 1; window.gsap.timeline().to(st, { crece: 9, duration: 1.4 }).to(st, { caida: 1, duration: 1.6 });
    },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">n</span><button type="button" data-v="-10">−10</button><button type="button" data-v="-1">−</button><span class="valor vn"></span><button type="button" data-v="1">+</button><button type="button" data-v="10">+10</button></div><div class="fila"><button type="button" class="uno">el 1 es primo: no</button></div>';
      const vn = div.querySelector('.vn'); vn.textContent = st.n;
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        st.n = clamp(st.n + +bt.dataset.v, 4, 360); vn.textContent = st.n; st.eligeI = {}; st.eligeD = {};
        st.crece = 0; st.caida = 0; window.gsap.timeline().to(st, { crece: 9, duration: 2 }).to(st, { caida: 1, duration: 1.6 });
      }));
      div.querySelector('.uno').addEventListener('click', (e) => {
        st.uno = !st.uno; e.currentTarget.textContent = `el 1 es primo: ${st.uno ? 'sí' : 'no'}`;
        P.decir(st.uno ? `<b class="o">¡Eso es!</b> Si el 1 fuera primo, $${st.n} = 1 \\cdot ${st.n} = 1 \\cdot 1 \\cdot ${st.n} = \\cdots$: cada cesta podría llevar los unos que quisiera y la descomposición dejaría de ser única.` : 'Sin el 1, las dos cestas vuelven a coincidir.');
      });
    },
  },
};
