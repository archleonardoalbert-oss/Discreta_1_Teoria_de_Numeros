// Película 5-6 · La función de Euler: el primo 2 barre el reloj de 12 tachando sus múltiplos, luego el 3. A la vez,
// una tarta de 12 porciones pierde la mitad y después un tercio de lo que queda: 12 · ½ · ⅔ = 4 = φ(12).
import { COL, rgba, clamp, lerp, suave, brillo, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';

const TAU = Math.PI * 2;
const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const primos = (n) => { const r = []; for (let p = 2; p * p <= n; p++) if (n % p === 0) { r.push(p); while (n % p === 0) n /= p; } if (n > 1) r.push(n); return r; };
export const phi = (n) => primos(n).reduce((f, p) => (f / p) * (p - 1), n);

/** Reloj de n: cada barrido k (con su primo) tacha sus múltiplos con polvo rosa, avanzando como una aguja. */
function reloj(ctx, n, ps, barridos, cx, cy, R, alfa) {
  if (alfa <= 0.01) return;
  ctx.strokeStyle = rgba(COL.gris, 0.25 * alfa); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
  const rr = n > 24 ? 9 : 15;
  for (let h = 0; h < n; h++) {
    const a = -Math.PI / 2 + (h / n) * TAU, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
    let tachado = 0;
    ps.forEach((p, k) => { const u = clamp(barridos - k); if (h % p === 0 && u * n >= h - 0.01 && u > 0) { tachado = Math.max(tachado, clamp(u * n - h + 1)); } });
    const vivo = mcd(h, n) === 1, fin = barridos >= ps.length - 1e-6;
    const c = tachado > 0.5 ? COL.rosa : vivo && fin ? COL.oro : COL.texto;
    if (vivo && fin) brillo(ctx, x, y, rr * 2, COL.oro, 0.5 * alfa);
    ctx.fillStyle = rgba(COL.tinta, 0.95 * alfa); ctx.strokeStyle = rgba(c, (tachado > 0.5 ? 0.45 : 0.9) * alfa); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); ctx.stroke();
    if (tachado > 0) {
      ctx.strokeStyle = rgba(COL.rosa, 0.45 * alfa * tachado); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - rr, y + rr); ctx.lineTo(x - rr + 2 * rr * tachado, y + rr - 2 * rr * tachado); ctx.stroke();
      // el polvo rosa que suelta al tacharse
      if (tachado < 1) for (let j = 0; j < 6; j++) { const g = j * 1.05, d = 6 + tachado * 20; ctx.fillStyle = rgba(COL.rosa, (1 - tachado) * alfa); ctx.beginPath(); ctx.arc(x + Math.cos(g) * d, y + Math.sin(g) * d, 1.6, 0, TAU); ctx.fill(); }
    }
    rotulo(ctx, h, x, y + (rr > 10 ? 5 : 4), c, rr > 10 ? 14 : 10, 'center', 600, alfa * (tachado > 0.5 ? 0.85 : 1));
  }
  // la aguja del barrido en curso
  const k = Math.floor(barridos), u = barridos - k;
  if (k < ps.length && u > 0 && u < 1) {
    const a = -Math.PI / 2 + u * TAU;
    ctx.strokeStyle = rgba(COL.rosa, 0.8 * alfa); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (R - rr - 6), cy + Math.sin(a) * (R - rr - 6)); ctx.stroke();
    rotulo(ctx, `múltiplos de ${ps[k]}`, cx, cy - R - 34, COL.rosa, 16, 'center', 600, alfa);
  }
}

/** La tarta: n porciones; el barrido k se come 1/p de lo que queda. */
function tarta(ctx, n, ps, barridos, cx, cy, R, alfa) {
  if (alfa <= 0.01) return;
  let queda = 1;
  ps.forEach((p, k) => { const u = suave(clamp(barridos - k)); queda *= 1 - u / p; });
  const total = queda * TAU;
  // lo comido, en rosa tenue; lo que queda, dorado
  ctx.fillStyle = rgba(COL.rosa, 0.08 * alfa); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, -Math.PI / 2 + total, -Math.PI / 2 + TAU); ctx.closePath(); ctx.fill();
  ctx.fillStyle = rgba(COL.oro, 0.22 * alfa); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + total); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgba(COL.oro, 0.8 * alfa); ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = rgba(COL.gris, 0.3 * alfa); ctx.lineWidth = 1;
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i / n) * TAU; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
}

const frac = (p) => `(1 − 1/${p})`;

export default {
  W: 1000, H: 620,
  descripcion: 'El 2 y el 3 barren el reloj de 12 tachando sus múltiplos; quedan 1, 5, 7 y 11. Una tarta de 12 porciones pierde la mitad y luego un tercio: 12 · ½ · ⅔ = 4 = φ(12).',
  estado: () => ({ n: 12, orden: 0, gancho: 0, ver: 0, barre: 0, tartaA: 0, pot: 0, barre9: 0, poster: 0, barreT: 9 }),
  leyendas: {
    'Gancho': 'De las 12 horas del reloj de 12, ¿cuántas tienen inverso? Son las que no comparten ningún primo con 12: hay que quitar los múltiplos de 2 y los de 3.',
    'Tachar': 'El primo 2 barre el reloj y tacha sus múltiplos con polvo rosa. Después el 3 tacha los suyos (el 6 ya estaba tachado).',
    'El giro': 'A la vez, una tarta de 12 porciones: el 2 se come la mitad y el 3 un tercio de lo que queda. $12 \\cdot \\frac{1}{2} \\cdot \\frac{2}{3} = 4$. El reloj y la tarta llegan al mismo número: $\\varphi(12) = 4$.',
    'Potencias': 'Con $n = 9 = 3^2$ solo hay un barrido, el del 3: se va uno de cada tres. $\\varphi(9) = 9 - 3 = 6$. En general $\\varphi(p^k) = p^k - p^{k-1}$.',
    'Póster': '$\\varphi(n) = n \\prod_{p \\mid n} \\left(1 - \\frac{1}{p}\\right)$: cada primo de $n$ se lleva su parte de lo que queda.',
  },
  leyendaTocar: 'Elige $n$ y el orden de los barridos: el resultado no cambia.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { gancho: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 2.6 })
      .addLabel('Tachar').to(st, { gancho: 0, duration: 0.6 }).to(st, { ver: 1, duration: 1 }).to(st, { barre: 1, duration: 3, ease: 'none' }).to({}, { duration: 0.6 }).to(st, { barre: 2, duration: 3, ease: 'none' }).to({}, { duration: 0.8 })
      .addLabel('El giro').to(st, { tartaA: 1, duration: 1.2 }).fromTo(st, { barre: 0 }, { barre: 1, duration: 2.6, ease: 'none', immediateRender: false }).to({}, { duration: 1 }).to(st, { barre: 2, duration: 2.6, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Potencias').to(st, { pot: 1, duration: 1.2 }).to(st, { barre9: 1, duration: 3.4, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { pot: 0, poster: 1, duration: 1.6 }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st) {
    const tocar = st.modo === 'tocar';
    if (tocar) {
      const n = st.n, ps0 = primos(n), ps = st.orden ? [...ps0].reverse() : ps0;
      reloj(ctx, n, ps, st.barreT, 300, 320, n > 24 ? 220 : 200, 1);
      const hechos = Math.min(ps.length, Math.floor(st.barreT + 1e-6)), listo = hechos === ps.length;
      tarta(ctx, n, ps, st.barreT, 760, 320, 150, 1);
      rotuloColores(ctx, [[`${n}`, COL.texto], ...ps.slice(0, hechos).map((p) => [` · ${frac(p)}`, COL.rosa]), [listo ? ` = ${phi(n)}` : '', COL.oro]], 500, 40, 18, 600, 1, 'center');
      rotuloColores(ctx, [['φ(', COL.gris], [`${n}`, COL.texto], [') = ', COL.gris], [listo ? `${phi(n)}` : '…', COL.oro]], 760, 520, 22, 600, 1, 'center');
      return;
    }
    if (st.gancho > 0) {
      rotuloColores(ctx, [['¿cuántas horas de 12 tienen inverso?', COL.texto]], 500, 290, 26, 600, st.gancho, 'center');
      rotulo(ctx, '12 = 2² · 3', 500, 340, COL.gris, 20, 'center', 600, st.gancho);
    }
    const q = suave(st.poster), [sale, entra] = relevo(st.pot);
    const a12 = st.ver * sale, tA = st.tartaA, dx = lerp(0, -200, suave(tA));
    reloj(ctx, 12, [2, 3], st.barre, 500 + dx, 320, 200, a12);
    if (tA > 0) {
      const a = tA * sale, k = st.barre, hechos = Math.floor(k + 1e-6);
      tarta(ctx, 12, [2, 3], k, 760, 320, 150, a);
      rotuloColores(ctx, [['12', COL.texto], [hechos >= 1 ? ' · ½' : '', COL.rosa], [hechos >= 2 ? ' · ⅔' : '', COL.rosa], [hechos >= 1 ? ` = ${hechos >= 2 ? 4 : 6}` : ' porciones', hechos >= 2 ? COL.oro : COL.texto]], 760, 520, 22, 600, a, 'center');
      if (k > 0 && hechos < 2 && k > hechos) rotulo(ctx, hechos ? 'el 3 se come un tercio de lo que queda' : 'el 2 se come la mitad', 760, 550, COL.rosa, 14, 'center', 600, a);
      if (hechos >= 2) rotulo(ctx, 'φ(12) = 4:  1, 5, 7, 11', 300, 584, COL.oro, 18, 'center', 600, a);
    }
    if (entra > 0) {
      const lista = st.barre9 >= 1;
      reloj(ctx, 9, [3], st.barre9, 300, 320, 200, entra);
      tarta(ctx, 9, [3], st.barre9, 760, 320, 150, entra);
      rotuloColores(ctx, lista ? [['9 · ⅔ = ', COL.texto], ['6', COL.oro]] : [['9 porciones', COL.texto]], 760, 520, 22, 600, entra, 'center');
      if (!lista && st.barre9 > 0) rotulo(ctx, 'el 3 se come un tercio', 760, 550, COL.rosa, 14, 'center', 600, entra);
      if (lista) rotuloColores(ctx, [['φ(3²) = 3² − 3 = ', COL.texto], ['6', COL.oro]], 300, 584, 18, 600, entra, 'center');
    }
    if (q > 0) rotuloColores(ctx, [['φ(n) = n · ∏ (1 − 1/p)', COL.oro], ['     φ(pᵏ) = pᵏ − pᵏ⁻¹', COL.texto]], 500, 46, 20, 600, q, 'center');
  },
  tocar: {
    entrar(st, P) { st.barreT = 9; P.decir('<b>Reto:</b> encuentra <b>todos</b> los $n < 50$ con $\\varphi(n) = 12$.'); st.halladas = new Set(); },
    salir(st) { Object.assign(st, { n: 12, orden: 0 }); },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">n</span><button type="button" data-v="-1">−</button><span class="valor vn"></span><button type="button" data-v="1">+</button></div><div class="fila"><button type="button" class="ord">invertir el orden de los barridos</button></div>';
      const vn = div.querySelector('.vn'); vn.textContent = st.n;
      const barrer = () => { st.barreT = 0; window.gsap.to(st, { barreT: primos(st.n).length, duration: 1.6 * primos(st.n).length, ease: 'none' }); };
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        st.n = clamp(st.n + +bt.dataset.v, 2, 60); vn.textContent = st.n; barrer();
        if (phi(st.n) === 12 && st.n < 50) {
          st.halladas = st.halladas ?? new Set(); st.halladas.add(st.n);
          P.decir(st.halladas.size >= 6 ? '<b class="o">¡Eso es!</b> $\\varphi(n) = 12$ para $n = 13, 21, 26, 28, 36, 42$: seis números.' : `$\\varphi(${st.n}) = 12$. Llevas ${st.halladas.size}: ${[...st.halladas].sort((a, b) => a - b).join(', ')}.`);
        }
      }));
      div.querySelector('.ord').addEventListener('click', () => { st.orden = 1 - st.orden; barrer(); });
    },
  },
};
