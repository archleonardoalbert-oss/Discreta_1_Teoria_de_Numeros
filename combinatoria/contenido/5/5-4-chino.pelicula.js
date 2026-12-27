// Película 5-4 · Teorema Chino del Resto: dos relojes, de m y de n horas, son las dos vueltas de un donut. x avanza
// como un hilo que se enrolla en él; si (m, n) = 1 el hilo pasa por las mn casillas antes de cerrarse.
import { COL, rgba, mezcla, clamp, lerp, suave, brillo, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';

const TAU = Math.PI * 2;
const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const mod = (a, n) => ((a % n) + n) % n;

/** Punto del toro para el «tiempo» s (continuo): vuelta grande cada m, vuelta del tubo cada n. */
function toro(s, m, n, { cx, cy, Rg, rt, giro, incl }) {
  const u = (TAU * s) / m, v = (TAU * s) / n;
  const x = (Rg + rt * Math.cos(v)) * Math.cos(u + giro), y = (Rg + rt * Math.cos(v)) * Math.sin(u + giro), z = rt * Math.sin(v);
  const yy = y * Math.cos(incl) - z * Math.sin(incl), zz = y * Math.sin(incl) + z * Math.cos(incl);
  return [cx + x, cy + yy * 0.95, zz];
}
const celda = (i, j, m, n) => { for (let x = 0; x < m * n; x++) if (x % m === i && x % n === j) return x; return -1; };

function dibujarToro(ctx, m, n, hilo, alfa, vista, t) {
  if (alfa <= 0.01) return;
  const q = { ...vista };
  // la malla del donut
  ctx.lineWidth = 1;
  const malla = (fu, fv, pasos) => {
    ctx.beginPath();
    for (let k = 0; k <= pasos; k++) {
      const [u, v] = [fu(k / pasos), fv(k / pasos)];
      const x = (q.Rg + q.rt * Math.cos(v)) * Math.cos(u + q.giro), y = (q.Rg + q.rt * Math.cos(v)) * Math.sin(u + q.giro), z = q.rt * Math.sin(v);
      const yy = y * Math.cos(q.incl) - z * Math.sin(q.incl);
      if (k) ctx.lineTo(q.cx + x, q.cy + yy * 0.95); else ctx.moveTo(q.cx + x, q.cy + yy * 0.95);
    }
    ctx.stroke();
  };
  // el cuerpo del donut: un anillo relleno
  const ex = q.Rg + q.rt, ey = ex * Math.cos(q.incl) * 0.95 + q.rt * Math.sin(q.incl) * 0.95, ix = q.Rg - q.rt, iy = Math.max(4, ix * Math.cos(q.incl) * 0.95 - q.rt * Math.sin(q.incl) * 0.95);
  const gr = ctx.createRadialGradient(q.cx, q.cy, ix * 0.6, q.cx, q.cy, ex);
  gr.addColorStop(0, rgba(COL.violeta, 0.02 * alfa)); gr.addColorStop(0.6, rgba(COL.violeta, 0.12 * alfa)); gr.addColorStop(1, rgba(COL.cian, 0.04 * alfa));
  ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(q.cx, q.cy, ex, ey, 0, 0, TAU); ctx.ellipse(q.cx, q.cy, ix, iy, 0, 0, TAU); ctx.fill('evenodd');
  ctx.strokeStyle = rgba(COL.violeta, 0.3 * alfa);
  for (let i = 0; i < m; i++) malla(() => (TAU * i) / m, (f) => f * TAU, 48);
  ctx.strokeStyle = rgba(COL.cian, 0.26 * alfa);
  for (let j = 0; j < n; j++) malla((f) => f * TAU, () => (TAU * j) / n, 90);
  // las casillas: (x mod m, x mod n); se encienden al pasar el hilo
  const L = (m * n) / mcd(m, n), visto = new Set();
  for (let x = 0; x <= Math.min(Math.floor(hilo), L - 1); x++) visto.add(`${x % m},${x % n}`);
  const puntos = [];
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    const u = (TAU * i) / m, v = (TAU * j) / n;
    const x = (q.Rg + q.rt * Math.cos(v)) * Math.cos(u + q.giro), y = (q.Rg + q.rt * Math.cos(v)) * Math.sin(u + q.giro), z = q.rt * Math.sin(v);
    const yy = y * Math.cos(q.incl) - z * Math.sin(q.incl), zz = y * Math.sin(q.incl) + z * Math.cos(q.incl);
    puntos.push({ X: q.cx + x, Y: q.cy + yy * 0.95, z: zz, i, j, ok: visto.has(`${i},${j}`) });
  }
  puntos.sort((a, b) => a.z - b.z);
  const zmax = q.Rg + q.rt;
  const cerrado = hilo >= L - 1e-6;
  for (const p of puntos) {
    const f = 0.35 + 0.65 * clamp((p.z + zmax) / (2 * zmax)), c = p.ok ? (cerrado && mcd(m, n) === 1 ? COL.oro : COL.texto) : COL.gris;
    ctx.fillStyle = rgba(c, (p.ok ? 0.95 : 0.25) * f * alfa); ctx.beginPath(); ctx.arc(p.X, p.Y, p.ok ? 4.5 : 3, 0, TAU); ctx.fill();
    if (!p.ok && cerrado) { ctx.strokeStyle = rgba(COL.rosa, 0.9 * f * alfa); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.X, p.Y, 6, 0, TAU); ctx.stroke(); }
  }
  // el hilo de luz
  const S = Math.min(hilo, L), pasos = Math.max(2, Math.floor(S * 24));
  let prev = null;
  for (let k = 0; k <= pasos; k++) {
    const s = (k / pasos) * S, [X, Y, z] = toro(s, m, n, q), f = 0.3 + 0.7 * clamp((z + zmax) / (2 * zmax));
    if (prev) { ctx.strokeStyle = rgba(COL.oro, 0.85 * f * alfa); ctx.lineWidth = 1.2 + 1.4 * f; ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(X, Y); ctx.stroke(); }
    prev = [X, Y];
  }
  if (prev && hilo > 0) brillo(ctx, prev[0], prev[1], 22, COL.oro, 0.8 * alfa);
  void t;
}

function reloj(ctx, cx, cy, R, n, x, c, alfa, nombre) {
  ctx.strokeStyle = rgba(c, 0.6 * alfa); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
  for (let h = 0; h < n; h++) { const a = -Math.PI / 2 + (h / n) * TAU; rotulo(ctx, h, cx + Math.cos(a) * (R - 22), cy + Math.sin(a) * (R - 22) + 5, mod(Math.round(x), n) === h ? c : COL.gris, 16, 'center', 600, alfa); }
  const xe = Math.floor(x) + suave(x - Math.floor(x)), a = -Math.PI / 2 + (xe / n) * TAU;
  ctx.strokeStyle = rgba(c, alfa); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (R - 44), cy + Math.sin(a) * (R - 44)); ctx.stroke();
  rotulo(ctx, nombre, cx, cy + R + 30, c, 16, 'center', 600, alfa);
}

export default {
  W: 1000, H: 620,
  descripcion: 'Los relojes de 3 y de 5 se funden en un donut; el hilo de x pasa por sus 15 casillas antes de cerrarse. Con 4 y 6 se cierra a las 12 y deja casillas imposibles.',
  estado: () => ({ m: 3, n: 5, tres: false, x: 0, gancho: 0, relojes: 0, funde: 0, hilo: 0, otro: 0, hilo2: 0, poster: 0, giroU: 0, incl: 1.05, meta: -1, yaw: 0.6, pitch: 0.5 }),
  leyendas: {
    'Gancho': 'Un número deja resto 2 al dividir entre 3, resto 3 entre 5 y resto 2 entre 7. ¿Qué número es?',
    'Dos relojes': 'Empecemos con dos: un reloj de 3 y uno de 5 avanzan a la vez con $x$. Cada $x$ da una pareja de horas.',
    'El giro': 'Los dos relojes se funden en un donut: la vuelta grande es el reloj de 3, la del tubo el de 5. $x$ deja un hilo de luz que se enrolla… y pasa por las <span class="o">15 casillas</span> una sola vez antes de cerrarse.',
    'Con 4 y 6': 'Con 4 y 6, que comparten el 2, el hilo se cierra tras $[4, 6] = 12$ pasos y deja casillas <span class="r">vacías</span>: restos imposibles, como «impar entre 4 y par entre 6».',
    'Póster': 'Si $(m, n) = 1$, para cada pareja de restos hay un único $x$ módulo $mn$. El de la pregunta es 23.',
  },
  leyendaTocar: 'Haz clic en una casilla (una pareja de restos) y el hilo te lleva a su $x$. Arrastra para girar el donut.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { gancho: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 2.6 })
      .addLabel('Dos relojes').to(st, { gancho: 0, duration: 0.6 }).to(st, { relojes: 1, duration: 1.2 }).to(st, { x: 7, duration: 5, ease: 'none' }).to({}, { duration: 0.6 })
      .addLabel('El giro').to(st, { funde: 1, duration: 2, ease: 'power2.inOut' }).to(st, { hilo: 15, duration: 8, ease: 'none' }).to({}, { duration: 1.8 })
      .addLabel('Con 4 y 6').to(st, { otro: 1, duration: 1.4, ease: 'power2.inOut' }).to(st, { hilo2: 12, duration: 6, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { otro: 0, duration: 1, ease: 'none' }).to(st, { poster: 1, duration: 1.4, ease: 'power2.inOut' }).to({}, { duration: 2.6 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    if (st.gancho > 0) {
      ['x ≡ 2  (mod 3)', 'x ≡ 3  (mod 5)', 'x ≡ 2  (mod 7)'].forEach((s, i) => rotulo(ctx, s, 500, 230 + i * 50, [COL.violeta, COL.cian, COL.rosa][i], 28, 'center', 600, st.gancho));
      rotulo(ctx, 'x = ?', 500, 410, COL.oro, 28, 'center', 600, st.gancho);
    }
    const f = suave(st.funde), p = suave(st.poster), [sale, entra] = relevo(st.otro);
    if (st.relojes > 0 && f < 1) {
      const a = st.relojes * clamp(1 - 2 * f);
      reloj(ctx, 320, 300, 140, 3, st.x, COL.violeta, a, 'reloj de 3'); reloj(ctx, 680, 300, 140, 5, st.x, COL.cian, a, 'reloj de 5');
      rotuloColores(ctx, [['x = ', COL.gris], [`${Math.round(st.x)}`, COL.oro], [`   →   (${mod(Math.round(st.x), 3)}, ${mod(Math.round(st.x), 5)})`, COL.texto]], 500, 60, 24, 600, a, 'center');
    }
    const giro = t * 0.25;
    if (f > 0) {
      const o = entra, aT = f * sale;
      const vista = { cx: lerp(500, 330, p), cy: 330, Rg: lerp(140, 205, f) * (1 - 0.3 * p), rt: lerp(50, 84, f) * (1 - 0.3 * p), giro, incl: 1.05 };
      dibujarToro(ctx, 3, 5, st.hilo, aT, vista, t);
      if (aT > 0.01) {
        const k = Math.min(Math.floor(st.hilo + 1e-6), 14);
        rotuloColores(ctx, [['x = ', COL.gris], [`${k}`, COL.oro], [`  →  (${k % 3}, ${k % 5})`, COL.texto], [st.hilo >= 15 ? '   15 casillas, todas visitadas' : `   ${Math.min(k + 1, 15)} de 15`, st.hilo >= 15 ? COL.oro : COL.gris]], 500, 60, 20, 600, aT * clamp(2 * f - 1), 'center');
      }
      if (o > 0) {
        dibujarToro(ctx, 4, 6, st.hilo2, o, { cx: 500, cy: 330, Rg: 205, rt: 84, giro, incl: 1.05 }, t);
        rotuloColores(ctx, st.hilo2 >= 12 ? [['(4, 6) = 2:  ', COL.rosa], ['el hilo se cierra tras 12 pasos', COL.texto], ['  y deja 12 casillas vacías', COL.rosa]] : [['x = ', COL.gris], [`${Math.floor(st.hilo2 + 1e-6)}`, COL.oro], [`  →  (${Math.floor(st.hilo2 + 1e-6) % 4}, ${Math.floor(st.hilo2 + 1e-6) % 6})`, COL.texto], [`   ${Math.floor(st.hilo2 + 1e-6) + 1} de 24`, COL.gris]], 500, 60, 20, 600, o, 'center');
      }
    }
    // el póster: la rejilla aplanada con el camino en diagonal
    if (p > 0) {
      const gx = 650, gy = 220, c = 54;
      for (let x = 0; x < 15; x++) {
        const i = x % 3, j = x % 5, X = gx + j * c, Y = gy + i * c;
        ctx.strokeStyle = rgba(COL.gris, 0.4 * p); ctx.lineWidth = 1; ctx.strokeRect(X - c / 2, Y - c / 2, c, c);
        rotulo(ctx, x, X, Y + 5, COL.oro, 15, 'center', 600, p);
      }
      ctx.strokeStyle = rgba(COL.oro, 0.4 * p); ctx.lineWidth = 1.4; ctx.beginPath();
      for (let x = 0; x < 15; x++) { const X = gx + (x % 5) * c, Y = gy + (x % 3) * c; if (x === 0 || x % 3 === 0 || x % 5 === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); }
      ctx.stroke();
      for (let j = 0; j < 5; j++) rotulo(ctx, j, gx + j * c, gy - c / 2 - 10, COL.cian, 13, 'center', 600, p);
      for (let i = 0; i < 3; i++) rotulo(ctx, i, gx - c / 2 - 12, gy + i * c + 5, COL.violeta, 13, 'center', 600, p);
      rotulo(ctx, 'resto entre 5 →', gx + 2 * c, gy - c / 2 - 32, COL.cian, 13, 'center', 600, p);
      rotuloColores(ctx, [['(m, n) = 1  ⇒  ', COL.texto], ['un único x mod mn', COL.oro], ['   ·   2, 3, 2  →  23', COL.gris]], 500, 590, 19, 600, p, 'center');
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { hiloT: 0, meta: -1 }); P.decir('<b>Reto:</b> activa el tercer reloj (3, 5 y 7): el donut ya no basta y se convierte en una rejilla 3D. Gírala y encuentra la casilla del 23.'); },
    salir(st) { Object.assign(st, { m: 3, n: 5, tres: false, meta: -1 }); },
    abajo(x, y, st, P) {
      st.arr = { x, y, yaw: st.yaw, pitch: st.pitch, giroU: st.giroU, movido: false };
    },
    mover(x, y, st, P, agarrando) {
      if (!agarrando || !st.arr) return;
      const dx = x - st.arr.x, dy = y - st.arr.y; if (Math.hypot(dx, dy) > 4) st.arr.movido = true;
      st.giroU = st.arr.giroU + dx * 0.01; st.yaw = st.arr.yaw + dx * 0.01; st.pitch = clamp(st.arr.pitch + dy * 0.01, -1.4, 1.4);
    },
    arriba(st, P) {
      const a = st.arr; st.arr = null; if (!a || a.movido) return;
      const hit = (st._puntos ?? []).find((p) => Math.hypot(p.X - a.x, p.Y - a.y) < 12); if (!hit) return;
      if (st.tres) {
        st.meta = hit.x; P.decir(hit.x === 23 ? '<b class="o">¡Eso es!</b> La casilla (2, 3, 2) es el 23: $23 = 3 \\cdot 7 + 2 = 5 \\cdot 4 + 3 = 7 \\cdot 3 + 2$.' : `La casilla (${hit.x % 3}, ${hit.x % 5}, ${hit.x % 7}) es el ${hit.x}.`);
      } else if (hit.x < 0) P.decir(`La pareja (${hit.i}, ${hit.j}) es imposible: $(${st.m}, ${st.n}) = ${mcd(st.m, st.n)}$ y ningún $x$ deja esos restos.`);
      else { st.meta = hit.x; st.hiloT = 0; window.gsap.to(st, { hiloT: hit.x, duration: Math.min(3, 0.4 + hit.x * 0.12), ease: 'none' }); P.decir(`La pareja (${hit.i}, ${hit.j}) es $x = ${hit.x}$.`); }
    },
    panel(div, st) {
      div.innerHTML = '<div class="fila"><span class="etq">m</span><button type="button" data-v="m-">−</button><span class="valor vm"></span><button type="button" data-v="m+">+</button><span class="etq">n</span><button type="button" data-v="n-">−</button><span class="valor vn"></span><button type="button" data-v="n+">+</button></div><div class="fila"><button type="button" class="tres">tercer reloj (3, 5, 7): no</button></div>';
      const pintar = () => { div.querySelector('.vm').textContent = st.m; div.querySelector('.vn').textContent = st.n; };
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { const k = bt.dataset.v[0]; st[k] = clamp(st[k] + (bt.dataset.v[1] === '+' ? 1 : -1), 2, 9); st.hiloT = 0; st.meta = -1; pintar(); }));
      div.querySelector('.tres').addEventListener('click', (e) => { st.tres = !st.tres; e.currentTarget.textContent = `tercer reloj (3, 5, 7): ${st.tres ? 'sí' : 'no'}`; st.meta = -1; });
      pintar();
    },
  },
};

function pintarTocar(ctx, st, t) {
  if (st.tres) {
    // rejilla 3D de 3 × 5 × 7 que se gira con el ratón
    const pts = [], cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
    for (let x = 0; x < 105; x++) {
      const a = (x % 3) - 1, b = (x % 5) - 2, c = (x % 7) - 3, X0 = b * 52, Y0 = a * 52, Z0 = c * 52;
      const X1 = X0 * cy + Z0 * sy, Z1 = -X0 * sy + Z0 * cy, Y1 = Y0 * cp - Z1 * sp, Z2 = Y0 * sp + Z1 * cp;
      pts.push({ X: 500 + X1, Y: 320 + Y1, z: Z2, x });
    }
    st._puntos = pts; pts.sort((p, q) => p.z - q.z);
    for (const p of pts) {
      const f = 0.3 + 0.7 * clamp((p.z + 200) / 400), meta = p.x === st.meta;
      if (meta) brillo(ctx, p.X, p.Y, 24, COL.oro, 0.7);
      ctx.fillStyle = rgba(meta ? COL.oro : mezcla(COL.violeta, COL.cian, (p.x % 5) / 4), (meta ? 1 : 0.8) * f); ctx.beginPath(); ctx.arc(p.X, p.Y, meta ? 7 : 4, 0, TAU); ctx.fill();
      if (meta) rotulo(ctx, `${p.x} = (${p.x % 3}, ${p.x % 5}, ${p.x % 7})`, p.X + 12, p.Y - 10, COL.oro, 15, 'left', 700, 1);
    }
    rotulo(ctx, '105 casillas: (resto entre 3, entre 5, entre 7)', 500, 50, COL.gris, 16, 'center', 600, 1);
    return;
  }
  const m = st.m, n = st.n, vista = { cx: 500, cy: 330, Rg: 205, rt: 84, giro: st.giroU + (st.arr ? 0 : t * 0.08), incl: 1.05 };
  dibujarToro(ctx, m, n, st.meta >= 0 ? st.hiloT : (m * n) / mcd(m, n), 1, vista, t);
  // casillas clicables
  const pts = [];
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    const u = (TAU * i) / m, v = (TAU * j) / n, q = vista;
    const x = (q.Rg + q.rt * Math.cos(v)) * Math.cos(u + q.giro), y = (q.Rg + q.rt * Math.cos(v)) * Math.sin(u + q.giro), z = q.rt * Math.sin(v);
    pts.push({ X: q.cx + x, Y: q.cy + (y * Math.cos(q.incl) - z * Math.sin(q.incl)) * 0.95, i, j, x: celda(i, j, m, n) });
  }
  st._puntos = pts;
  const g = mcd(m, n);
  rotuloColores(ctx, [[`(${m}, ${n}) = ${g}`, g === 1 ? COL.oro : COL.rosa], [g === 1 ? `: el hilo pasa por las ${m * n} casillas` : `: el hilo se cierra en ${(m * n) / g} y deja ${m * n - (m * n) / g} casillas vacías`, COL.texto]], 500, 50, 18, 600, 1, 'center');
  if (st.meta >= 0) rotuloColores(ctx, [['x = ', COL.gris], [`${st.meta}`, COL.oro], [`  →  (${st.meta % m}, ${st.meta % n})`, COL.texto]], 500, 590, 20, 600, 1, 'center');
}
