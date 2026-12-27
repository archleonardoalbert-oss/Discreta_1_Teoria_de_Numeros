// Película 5-3 · El inverso módulo n: un láser dentro de un espejo circular salta de a en a horas y dibuja una
// estrella. El inverso de a es el número de saltos hasta tocar el 1: en el reloj de 31, con a = 7, son 9.
import { COL, rgba, mezcla, clamp, lerp, suave, brillo, rotulo, rotuloColores } from '../../motor/pinceles.js';

const TAU = Math.PI * 2, CX = 500, CY = 330, R = 225;
const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const P = (h, n, r = R) => [CX + Math.cos(-Math.PI / 2 + (h / n) * TAU) * r, CY + Math.sin(-Math.PI / 2 + (h / n) * TAU) * r];
export const inverso = (a, n) => { for (let k = 1; k < n; k++) if ((a * k) % n === 1) return k; return 0; };

function estrella(ctx, a, n, pasos, alfa, t) {
  if (alfa <= 0.01) return {};
  const L = n / mcd(a, n), inv = inverso(a, n), K = Math.min(pasos, L), k0 = Math.floor(K + 1e-9);
  ctx.strokeStyle = rgba(COL.gris, 0.35 * alfa); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(CX, CY, R + 8, 0, TAU); ctx.stroke();
  // los trazos del láser: los viejos violetas, el último cian y brillante
  for (let k = 0; k <= k0 && k < L; k++) {
    const f = k < k0 ? 1 : K - k0; if (f <= 0) continue;
    const [x1, y1] = P((a * k) % n, n), [x2, y2] = P((a * (k + 1)) % n, n), viejo = clamp((K - k - 1) / 6);
    ctx.strokeStyle = rgba(mezcla(COL.cian, COL.violeta, viejo), (0.9 - 0.45 * viejo) * alfa); ctx.lineWidth = 2.2 - viejo;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x1, x2, f), lerp(y1, y2, f)); ctx.stroke();
    if (k === k0 || (k === k0 - 1 && K === k0)) { const hx = lerp(x1, x2, f), hy = lerp(y1, y2, f); brillo(ctx, hx, hy, 22, COL.cian, 0.8 * alfa); }
  }
  // las horas del espejo
  const visto = new Set(); for (let k = 0; k <= k0 && k <= L; k++) visto.add((a * k) % n);
  const tocaUno = inv > 0 && K >= inv - 1e-9;
  for (let h = 0; h < n; h++) {
    const [x, y] = P(h, n, R + 26), uno = h === 1;
    const c = uno ? (tocaUno ? COL.oro : COL.rosa) : visto.has(h) ? COL.texto : COL.gris;
    if (uno && tocaUno) brillo(ctx, ...P(1, n), 40, COL.oro, 0.6 * alfa * (0.6 + 0.4 * Math.sin(t * 4)));
    rotulo(ctx, h, x, y + 4, c, n > 20 ? 12 : 15, 'center', uno ? 700 : 600, alfa);
    const [px, py] = P(h, n); ctx.fillStyle = rgba(c, (visto.has(h) || uno ? 0.95 : 0.35) * alfa); ctx.beginPath(); ctx.arc(px, py, uno ? 4.5 : 3, 0, TAU); ctx.fill();
  }
  return { L, inv, tocaUno, k0, cerrada: K >= L - 1e-9 };
}

export default {
  W: 1000, H: 620,
  descripcion: 'Un láser salta de 7 en 7 horas en un espejo de 31: al noveno salto toca el 1 (7 · 9 = 63 ≡ 1). Con 6 en el reloj de 15 la estrella se cierra en 5 puntas sin pasar por el 1.',
  estado: () => ({ a: 7, n: 31, vel: 1, gancho: 0, laser: 0, pasos: 0, pasos2: 0, sin: 0, poster: 0, pasosT: 0 }),
  leyendas: {
    'Gancho': 'En el reloj de 31, ¿quién hace de $\\frac{1}{7}$? Es decir: ¿por qué número hay que multiplicar a 7 para obtener 1?',
    'El láser': 'Un láser parte del 0 dentro de un espejo circular y salta de 7 en 7 horas: 7, 14, 21, 28, 4, 11… Cada salto suma 7.',
    'El giro': 'Al <span class="o">noveno</span> salto toca el 1: $7 \\cdot 9 = 63 = 2 \\cdot 31 + 1 \\equiv 1$. El inverso de 7 es 9. Y la estrella sigue hasta cerrarse con 31 puntas.',
    'Sin inverso': 'Con 6 en el reloj de 15, la estrella se cierra enseguida, con 5 puntas: 0, 6, 12, 3, 9. Nunca toca el 1: $(6, 15) = 3$ y 6 no tiene inverso.',
    'Póster': '$a$ tiene inverso módulo $n$ si y solo si $(a, n) = 1$. Si $p$ es primo, $\\bar a = a^{p-2}$.',
  },
  leyendaTocar: 'Elige el salto $a$ y el reloj $n$; frena o acelera el láser.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { gancho: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 2.4 })
      .addLabel('El láser').to(st, { gancho: 0, duration: 0.6 }).to(st, { laser: 1, duration: 1 }).to(st, { pasos: 8, duration: 7, ease: 'none' })
      .addLabel('El giro').to(st, { pasos: 9, duration: 1.2, ease: 'power1.in' }).to({}, { duration: 2.2 }).to(st, { pasos: 31, duration: 5, ease: 'power2.in' }).to({}, { duration: 1.4 })
      .addLabel('Sin inverso').to(st, { laser: 0, duration: 0.6 }).to(st, { sin: 1, duration: 0.8 }).to(st, { pasos2: 5, duration: 4, ease: 'none' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { sin: 0, duration: 0.6 }).to(st, { poster: 0.001, duration: 0.01 }).to(st, { laser: 1, poster: 1, duration: 1.2 }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st, t, dt) {
    const tocar = st.modo === 'tocar';
    if (tocar) {
      st.pasosT += (dt || 0) * st.vel * 2;
      const L = st.n / mcd(st.a, st.n); if (st.pasosT > L + 2.5) st.pasosT = 0;
      const r = estrella(ctx, st.a, st.n, st.pasosT, 1, t);
      rotuloColores(ctx, [[`salto ${st.a}, reloj ${st.n}:  `, COL.gris], [r.inv ? `inverso ${r.inv}` : 'sin inverso', r.inv ? COL.oro : COL.rosa], [r.inv ? `  (${st.a} · ${r.inv} = ${st.a * r.inv} ≡ 1)` : `  ((${st.a}, ${st.n}) = ${mcd(st.a, st.n)})`, COL.gris]], 500, 40, 18, 600, 1, 'center');
      rotulo(ctx, `saltos: ${Math.min(r.k0, r.L)}`, 60, 600, COL.gris, 15, 'left', 600, 1);
      return;
    }
    if (st.gancho > 0) {
      rotuloColores(ctx, [['7 · ', COL.texto], ['?', COL.oro], [' ≡ 1  (mod 31)', COL.texto]], 500, 300, 34, 600, st.gancho, 'center');
    }
    if (st.laser > 0) {
      const r = estrella(ctx, 7, 31, st.poster > 0 ? 31 : st.pasos, st.laser, t), k = Math.min(r.k0, 31);
      rotuloColores(ctx, [['saltos: ', COL.gris], [`${Math.min(k, 31)}`, COL.texto], ['   posición: ', COL.gris], [`7 · ${k} ≡ ${(7 * k) % 31}`, COL.texto]], 500, 40, 18, 600, st.laser * (st.poster > 0 ? 0 : 1), 'center');
      if (r.tocaUno) rotuloColores(ctx, [['7 · 9 = 63 ≡ 1', COL.oro], ['   el inverso de 7 es 9', COL.texto]], 500, 600, 19, 600, st.laser, 'center');
    }
    if (st.sin > 0) {
      const r = estrella(ctx, 6, 15, st.pasos2, st.sin, t);
      rotuloColores(ctx, [['salto 6, reloj 15:  ', COL.gris], [r.cerrada ? 'se cierra en 5 puntas sin tocar el 1' : `saltos: ${r.k0}`, r.cerrada ? COL.rosa : COL.texto]], 500, 40, 18, 600, st.sin, 'center');
      if (r.cerrada) rotulo(ctx, '(6, 15) = 3: el 6 no tiene inverso', 500, 600, COL.rosa, 18, 'center', 600, st.sin);
    }
    if (st.poster > 0) rotuloColores(ctx, [['a·ā ≡ 1  ⟺  (a, n) = 1', COL.texto], ['    p primo: ā = aᵖ⁻²', COL.oro]], 500, 40, 18, 600, st.poster, 'center');
  },
  tocar: {
    entrar(st, P) { st.pasosT = 0; P.decir('<b>Reto:</b> encuentra un salto $a$ con el que el láser toque el 1 <b>justo en el último salto</b> antes de volver al 0.'); },
    salir(st) { Object.assign(st, { a: 7, n: 31, vel: 1 }); },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">salto a</span><button type="button" data-v="a-">−</button><span class="valor va"></span><button type="button" data-v="a+">+</button></div><div class="fila"><span class="etq">reloj n</span><button type="button" data-v="n-">−</button><span class="valor vn"></span><button type="button" data-v="n+">+</button></div><div class="fila"><span class="etq">velocidad</span><button type="button" data-v="v-">−</button><span class="valor vv"></span><button type="button" data-v="v+">+</button></div>';
      const pintar = () => { div.querySelector('.va').textContent = st.a; div.querySelector('.vn').textContent = st.n; div.querySelector('.vv').textContent = `${st.vel}×`; };
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        const k = bt.dataset.v[0], s = bt.dataset.v[1] === '+' ? 1 : -1;
        if (k === 'v') st.vel = clamp(st.vel * (s > 0 ? 2 : 0.5), 0.25, 8); else { st[k] = clamp(st[k] + s, k === 'n' ? 3 : 1, k === 'n' ? 40 : 39); st.pasosT = 0; }
        pintar();
        const inv = inverso(st.a % st.n, st.n), L = st.n / mcd(st.a, st.n);
        if (k !== 'v' && inv && inv === L - 1) P.decir(`<b class="o">¡Eso es!</b> Con salto ${st.a} en el reloj de ${st.n}, el láser toca el 1 en el salto ${inv}, el último antes de volver al 0: $${st.a} \\equiv -1$, y $-1$ es su propio inverso.`);
      }));
      pintar();
    },
  },
};
