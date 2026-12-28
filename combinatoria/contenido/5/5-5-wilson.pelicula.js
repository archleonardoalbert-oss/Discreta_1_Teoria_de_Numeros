// Película 5-5 · Wilson con inversos: en el reloj de 13 cada hora busca a su inversa; bailan juntas y se funden en
// un 1 que se apaga en destellos. Solo quedan el 1 y el 12 ≡ −1, que son su propia pareja: 12! ≡ −1.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, cuenta, rotulo, rotuloColores } from '../../motor/pinceles.js';

const TAU = Math.PI * 2, CX = 500, CY = 320, R = 215;
const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const inverso = (a, n) => { for (let b = 1; b < n; b++) if ((a * b) % n === 1) return b; return 0; };
const P = (h, n, r = R) => [CX + Math.cos(-Math.PI / 2 + (h / n) * TAU) * r, CY + Math.sin(-Math.PI / 2 + (h / n) * TAU) * r];
/** Parejas {a, ā} con a < ā, y las solitarias (a = ā). */
export function parejas(n) { const pr = [], solas = []; for (let a = 1; a < n; a++) { const b = inverso(a, n); if (!b) continue; if (b === a) solas.push(a); else if (a < b) pr.push([a, b]); } return { pr, solas }; }

function chispas(ctx, x, y, u, alfa) {
  if (u <= 0 || u >= 1) return;
  for (let j = 0; j < 14; j++) {
    const ang = j * 2.399 + 0.3, r = 8 + u * (30 + (j % 4) * 12), a = (1 - u) * alfa;
    ctx.fillStyle = rgba(j % 3 ? COL.oro : COL.texto, a); ctx.beginPath(); ctx.arc(x + Math.cos(ang) * r, y + Math.sin(ang) * r - u * 10, 1.8, 0, TAU); ctx.fill();
  }
}

/** Una pareja que se busca (busca 0→1), baila (baila 0→1) y se funde en un 1 que se apaga (funde 0→1). */
function pareja(ctx, a, b, n, busca, baila, funde, alfa, i = 0, total = 1) {
  const [xa, ya] = P(a, n), [xb, yb] = P(b, n), ang = -Math.PI / 2 + ((i + 0.5) / total) * TAU, mx = CX + Math.cos(ang) * R * 0.5, my = CY + Math.sin(ang) * R * 0.5;
  const u = cubica(busca), d = Math.hypot(xb - xa, yb - ya) / 2 * (1 - u) + 26 * u, giro = Math.atan2(yb - ya, xb - xa) + baila * TAU * 1.5;
  const cx = lerp((xa + xb) / 2, mx, u), cy = lerp((ya + yb) / 2, my, u);
  const enc = 1 - cubica(clamp(funde * 1.6));
  if (enc > 0.01) {
    const p1 = [cx - Math.cos(giro) * d * enc, cy - Math.sin(giro) * d * enc], p2 = [cx + Math.cos(giro) * d * enc, cy + Math.sin(giro) * d * enc];
    cuenta(ctx, p1[0], p1[1], 17, COL.violeta, alfa * (funde > 0.5 ? 1 - (funde - 0.5) * 2 : 1), a, baila > 0 ? 0.3 : 0);
    cuenta(ctx, p2[0], p2[1], 17, COL.cian, alfa * (funde > 0.5 ? 1 - (funde - 0.5) * 2 : 1), b, baila > 0 ? 0.3 : 0);
  }
  if (funde > 0.35) {
    const v = clamp((funde - 0.35) / 0.3), apaga = clamp((funde - 0.7) / 0.3);
    rotulo(ctx, '1', cx, cy + 7, COL.oro, 22, 'center', 700, alfa * v * (1 - apaga));
    brillo(ctx, cx, cy, 30, COL.oro, 0.6 * alfa * v * (1 - apaga));
    chispas(ctx, cx, cy, apaga, alfa);
  }
}

export default {
  W: 1000, H: 620,
  descripcion: 'En el reloj de 13 cada hora se empareja con su inversa y la pareja se funde en un 1; solo quedan el 1 y el 12, y 12! ≡ −1 (mod 13).',
  estado: () => ({ n: 12, gancho: 0, reloj: 0, lineas: 0, busca: 0, baila: 0, funde: 0, solas: 0, poster: 0, hechas: [], intentos: [] }),
  leyendas: {
    'Gancho': 'Ahora que sabemos que cada hora del reloj de 13 tiene inverso, ¿cuánto vale $1 \\cdot 2 \\cdots 12 \\pmod{13}$?',
    'Buscar pareja': 'Cada hora busca a su inversa: $2 \\cdot 7 = 14 \\equiv 1$, $3 \\cdot 9 = 27 \\equiv 1$, $4 \\cdot 10$, $5 \\cdot 8$, $6 \\cdot 11$. Vuelan una hacia la otra.',
    'El giro': 'Las parejas bailan, giran juntas y se funden en un <span class="o">1</span>, que se apaga en destellos. En el producto, cada pareja vale 1.',
    'Las solitarias': 'Quedan el 1 y el $12 \\equiv -1$: son su propio inverso, porque $x^2 \\equiv 1$ obliga a $x \\equiv \\pm 1$. El producto es $12! \\equiv 1 \\cdot (-1) = -1$.',
    'Póster': '$(p - 1)! \\equiv -1 \\pmod p$ si $p$ es primo; y si $n > 4$ es compuesto, $(n - 1)! \\equiv 0 \\pmod n$.',
  },
  leyendaTocar: 'Arrastra una hora sobre otra: si su producto es 1, se funden. Elige el reloj con los botones.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { gancho: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 2.4 })
      .addLabel('Buscar pareja').to(st, { gancho: 0, duration: 0.6 }).to(st, { reloj: 1, duration: 1 }).to(st, { lineas: 1, duration: 2.4 }).to(st, { busca: 1, duration: 2.6, ease: 'power1.inOut' }).to({}, { duration: 0.8 })
      .addLabel('El giro').to(st, { baila: 1, duration: 3.2, ease: 'power1.inOut' }).to(st, { funde: 1, duration: 5, ease: 'none' }).to({}, { duration: 1 })
      .addLabel('Las solitarias').to(st, { solas: 1, duration: 1.4 }).to({}, { duration: 3 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st, t) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st, t);
    if (st.gancho > 0) rotuloColores(ctx, [['1 · 2 · 3 ⋯ 12', COL.texto], [' ≡ ', COL.gris], ['?', COL.oro], ['  (mod 13)', COL.gris]], 500, 300, 32, 600, st.gancho, 'center');
    const n = 13, a = st.reloj; if (a <= 0.01) return;
    const { pr, solas } = parejas(n);
    ctx.strokeStyle = rgba(COL.gris, 0.25 * a); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(CX, CY, R, 0, TAU); ctx.stroke();
    const [x0, y0] = P(0, n); rotulo(ctx, '0', x0, y0 + 4, COL.gris, 13, 'center', 400, 0.4 * a);
    // líneas a la pareja
    if (st.busca < 1) pr.forEach(([p, q], i) => {
      const u = clamp(st.lineas * 2 - i * 0.2); if (u <= 0) return; const [xa, ya] = P(p, n), [xb, yb] = P(q, n);
      ctx.strokeStyle = rgba(COL.gris, 0.5 * u * a * (1 - st.busca)); ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(lerp(xa, xb, u), lerp(ya, yb, u)); ctx.stroke(); ctx.setLineDash([]);
      });
    pr.forEach(([p, q], i) => rotuloColores(ctx, [[`${p}`, COL.violeta], [' · ', COL.gris], [`${q}`, COL.cian], [` = ${p * q} ≡ `, COL.gris], ['1', COL.oro]], 965, 230 + i * 34, 16, 600, clamp(st.lineas * 2 - i * 0.2) * a * (1 - clamp(st.solas * 3)), 'right'));
    // las parejas: cascada, una tras otra
    pr.forEach(([p, q], i) => {
      const fu = clamp(st.funde * (1 + 0.5 * (pr.length - 1)) - 0.5 * i);
      pareja(ctx, p, q, n, st.busca, st.baila, fu, a, i, pr.length);
    });
    // las solitarias
    solas.forEach((h) => {
      const [x, y] = P(h, n), luz = Math.max(st.solas, st.poster);
      if (luz > 0) brillo(ctx, x, y, 34, COL.oro, 0.6 * luz * a);
      cuenta(ctx, x, y, 19, luz > 0.5 ? COL.oro : COL.texto, a, h === 12 ? '12' : '1', luz * 0.6);
      if (luz > 0) rotulo(ctx, h === 12 ? '≡ −1' : '', x + 30, y + 5, COL.oro, 14, 'left', 600, luz * a);
    });
    if (st.solas > 0) rotuloColores(ctx, [['12! ≡ ', COL.texto], ['1 · 1 · 1 · 1 · 1', COL.gris], [' · 1 · (−1) ≡ ', COL.texto], ['−1', COL.oro], ['  (mod 13)', COL.gris]], 500, 46, 20, 600, st.solas, 'center');
    if (st.poster > 0) rotuloColores(ctx, [['(p − 1)! ≡ −1 (mod p)', COL.oro], ['    n > 4 compuesto: (n − 1)! ≡ 0', COL.texto]], 500, 600, 18, 600, st.poster, 'center');
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { hechas: [], intentos: [] }); P.decir('<b>Reto:</b> en el reloj de 12, encuentra <b>todas</b> las horas que no encuentran pareja.'); },
    salir(st) { Object.assign(st, { n: 12, hechas: [], intentos: [] }); },
    abajo(x, y, st) {
      for (let h = 1; h < st.n; h++) { const [hx, hy] = P(h, st.n); if (Math.hypot(hx - x, hy - y) < 22 && !st.hechas.includes(h)) { st.arr = { h, x, y }; return; } }
    },
    mover(x, y, st, P2, agarrando) { if (agarrando && st.arr) { st.arr.x = x; st.arr.y = y; } },
    arriba(st, Pf) {
      const a = st.arr; st.arr = null; if (!a) return;
      const n = st.n, h = a.h, inv = inverso(h, n);
      if (!inv) {
        st.intentos = [...new Set([...st.intentos, h])];
        const sin = Array.from({ length: n - 1 }, (_, i) => i + 1).filter((k) => mcd(k, n) > 1);
        const todas = sin.every((k) => st.intentos.includes(k));
        Pf.decir(todas && n === 12 ? `<b class="o">¡Eso es!</b> En el reloj de 12 no tienen pareja ${sin.join(', ')}: las que comparten factor con 12. Por eso $11! \\not\\equiv -1 \\pmod{12}$.` : `El ${h} no tiene pareja en el reloj de ${n}: $(${h}, ${n}) = ${mcd(h, n)}$, y $${h}x$ nunca da 1.`);
        return;
      }
      const dest = Array.from({ length: n - 1 }, (_, i) => i + 1).find((k) => { const [kx, ky] = P(k, n); return k !== h && Math.hypot(kx - a.x, ky - a.y) < 24; });
      if (!dest) return;
      if ((h * dest) % n === 1) { st.hechas = [...st.hechas, h, dest]; Pf.decir(`$${h} \\cdot ${dest} = ${h * dest} \\equiv 1$: se funden.`); }
      else Pf.decir(`$${h} \\cdot ${dest} = ${h * dest} \\equiv ${(h * dest) % n}$, no 1. La pareja del ${h} es el ${inv}.`);
    },
    panel(div, st) {
      div.innerHTML = '<div class="fila"><span class="etq">reloj</span><button type="button" data-v="-1">−</button><span class="valor vn"></span><button type="button" data-v="1">+</button></div><div class="fila"><button type="button" class="ok">emparejar todo</button></div>';
      const vn = div.querySelector('.vn'); vn.textContent = st.n;
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => { st.n = clamp(st.n + +bt.dataset.v, 3, 24); vn.textContent = st.n; st.hechas = []; st.intentos = []; }));
      div.querySelector('.ok').addEventListener('click', () => { const { pr } = parejas(st.n); st.hechas = pr.flat(); });
    },
  },
};

function pintarTocar(ctx, st, t) {
  const n = st.n;
  ctx.strokeStyle = rgba(COL.gris, 0.25); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(CX, CY, R, 0, TAU); ctx.stroke();
  let prod = 1; for (let k = 2; k < n; k++) prod = (prod * k) % n;
  for (let h = 1; h < n; h++) {
    if (st.hechas.includes(h) || (st.arr && st.arr.h === h)) continue;
    const [x, y] = P(h, n), sin = mcd(h, n) > 1, sola = !sin && inverso(h, n) === h, probada = st.intentos.includes(h);
    cuenta(ctx, x, y, 18, sin && probada ? COL.rojo : sola ? COL.oro : COL.violeta, 1, h, sola ? 0.4 : 0);
  }
  if (st.arr) { cuenta(ctx, st.arr.x, st.arr.y, 20, COL.cian, 1, st.arr.h, 0.5); }
  rotuloColores(ctx, [[`(${n} − 1)! ≡ `, COL.texto], [`${prod === n - 1 ? '−1' : prod}`, prod === n - 1 ? COL.oro : COL.rosa], [`  (mod ${n})`, COL.gris]], 500, 46, 20, 600, 1, 'center');
  void t;
}
