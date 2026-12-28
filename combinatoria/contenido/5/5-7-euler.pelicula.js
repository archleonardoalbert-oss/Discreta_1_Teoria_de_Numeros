// Película 5-7 · Teorema de Euler: al multiplicar por a, las horas con inverso se reparten en ruedas, todas de la misma
// longitud, que giran a la vez. En φ(n) pasos cada rueda da vueltas enteras y todas las horas vuelven a casa a la vez.
import { COL, rgba, mezcla, clamp, lerp, cubica, brillo, cuenta, rotulo, rotuloColores, aPasos } from '../../motor/pinceles.js';

const TAU = Math.PI * 2;
const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const SUP = (k) => [...String(k)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
export const buenas = (n) => Array.from({ length: n }, (_, h) => h).filter((h) => mcd(h, n) === 1);

/** Las ruedas de «multiplicar por a» en las horas buenas de n: [[x, ax, a²x, …], …], todas igual de largas. */
export function ruedas(a, n) {
  const visto = new Set(), r = [];
  for (const x of buenas(n)) { if (visto.has(x)) continue; const o = []; for (let y = x; !visto.has(y); y = (y * a) % n) { visto.add(y); o.push(y); } r.push(o); }
  return r;
}

const reloj = (h, n, cx, cy, R) => [cx + Math.cos(-Math.PI / 2 + (h / n) * TAU) * R, cy + Math.sin(-Math.PI / 2 + (h / n) * TAU) * R];

/** Sitio de cada rueda en una rejilla que llena la caja (x0, y0, an, al). */
function sitios(m, [x0, y0, an, al]) {
  let mejor = null;
  for (let c = 1; c <= m; c++) { const f = Math.ceil(m / c), R = Math.min(an / c, al / f) / 2; if (!mejor || R > mejor.R) mejor = { c, f, R }; }
  const { c, f, R } = mejor;
  return Array.from({ length: m }, (_, i) => { const fila = Math.floor(i / c), enFila = fila === f - 1 ? m - c * (f - 1) : c; return [x0 + an / 2 + ((i % c) - (enFila - 1) / 2) * (an / c), y0 + (fila + 0.5) * (al / f), Math.min(R * 0.74, 120)]; });
}

/** Dibuja las ruedas en el paso `s`. `sale` lleva cada hora desde el reloj a su rueda (0 → 1). */
function dibujar(ctx, n, a, s, caja, alfa, sale = 1, origen = null) {
  const rs = ruedas(a, n), L = rs[0].length, S = sitios(rs.length, caja), k = aPasos(s), casa = 1 - clamp(Math.abs(k / L - Math.round(k / L)) * L * 3), enCasa = s >= L * 0.9 ? casa : 0;
  rs.forEach((o, w) => {
    const [cx, cy, R] = S[w], rf = Math.max(9, Math.min(20, R * 0.3)), llegada = cubica(sale);
    // el aro y sus casillas, con el nombre de cada hora por fuera
    ctx.strokeStyle = rgba(mezcla(COL.gris, COL.oro, enCasa * 0.8), (0.35 + 0.4 * enCasa) * alfa * llegada); ctx.lineWidth = 1.4 + enCasa; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
    o.forEach((h, j) => {
      const t = -Math.PI / 2 + (j / L) * TAU, rn = R + rf + 13;
      ctx.strokeStyle = rgba(COL.gris, 0.45 * alfa * llegada); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx + Math.cos(t) * R, cy + Math.sin(t) * R, rf + 3, 0, TAU); ctx.stroke();
      if (R > 34) rotulo(ctx, h, cx + Math.cos(t) * rn, cy + Math.sin(t) * rn + 4, COL.cian, 12, 'center', 600, alfa * clamp(sale * 3 - 2));
      // las puntas de flecha del giro
      if (L > 1) { const f = t + TAU / L / 2, x = cx + Math.cos(f) * R, y = cy + Math.sin(f) * R, d = f + Math.PI / 2; ctx.fillStyle = rgba(COL.gris, 0.7 * alfa * llegada); ctx.beginPath(); ctx.moveTo(x + Math.cos(d) * 6, y + Math.sin(d) * 6); ctx.lineTo(x + Math.cos(d + 2.4) * 6, y + Math.sin(d + 2.4) * 6); ctx.lineTo(x + Math.cos(d - 2.4) * 6, y + Math.sin(d - 2.4) * 6); ctx.fill(); }
    });
    // las fichas: cada una lleva escrita la hora de la que salió
    o.forEach((h, j) => {
      const t = -Math.PI / 2 + ((j + k) / L) * TAU; let x = cx + Math.cos(t) * R, y = cy + Math.sin(t) * R;
      if (origen && sale < 1) { const [x0, y0] = origen(h), f = cubica(clamp(sale * 1.4 - w * 0.1)); x = lerp(x0, x, f); y = lerp(y0, y, f) - Math.sin(Math.PI * f) * 30; }
      if (enCasa > 0) brillo(ctx, x, y, rf * 2.2, COL.oro, 0.55 * enCasa * alfa);
      cuenta(ctx, x, y, rf, mezcla(COL.violeta, COL.oro, enCasa), alfa, h, 0);
    });
  });
  return { rs, L };
}

const N = 28, A = 9, PHI = 12;

export default {
  W: 1000, H: 620,
  descripcion: 'Multiplicar por 9 reparte las 12 horas buenas del reloj de 28 en cuatro ruedas de 3 que giran a la vez; a los 12 pasos todas han vuelto a casa: 9¹² ≡ 1.',
  estado: () => ({ n: 12, a: 5, k: 0, doce: 0, salto: 0, reloj: 0, criba: 0, sale: 0, paso: 0, poster: 0, pasoT: 0, probadas: [] }),
  leyendas: {
    'Gancho': '¿Qué potencia de 5 da 1 en el reloj de 12? Una luz sale del 1 y multiplica por 5 en cada salto: 5, 1, 5, 1… El 1 vuelve a los 2 saltos, y también a los 4.',
    'Las horas buenas': 'Vamos a un reloj más grande, el de 28. Solo interesan las horas con inverso, las que cumplen $(h, 28) = 1$. Las demás caen: quedan $\\varphi(28) = 12$.',
    'El giro': 'Multiplicar por 9 mueve cada hora buena a otra hora buena. Siguiendo las flechas salen <b>ruedas</b>, y todas miden lo mismo: 3. La razón es que la rueda del $x$ es la del 1, $\\{1, 9, 25\\}$, multiplicada por $x$.',
    'Todos a casa': 'Cada 3 pasos, todas las fichas están en casa. Son 4 ruedas de 3, las 12 horas buenas: por eso el paso 12 también cae en casa, con 4 vueltas justas. $9^{12} \\equiv 1 \\pmod{28}$.',
    'Póster': 'Teorema de Euler: si $(a, n) = 1$, entonces $a^{\\varphi(n)} \\equiv 1 \\pmod n$. La longitud de las ruedas divide a $\\varphi(n)$.',
  },
  leyendaTocar: 'Elige $n$ y $a$, y avanza paso a paso. Cada ficha lleva escrita la hora de la que salió; los números de fuera son las horas fijas.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { doce: 1, duration: 1.2, ease: 'power2.out' }).to(st, { salto: 4, duration: 5, ease: 'none' }).to({}, { duration: 0.8 })
      .addLabel('Las horas buenas').to(st, { doce: 0, duration: 0.6 }).to(st, { reloj: 1, duration: 1.2, ease: 'power2.out' }).to(st, { criba: 1, duration: 3.4, ease: 'none' }).to({}, { duration: 1.2 })
      .addLabel('El giro').to(st, { sale: 1, duration: 2.6, ease: 'power1.inOut' }).to({}, { duration: 1 }).to(st, { paso: 3, duration: 4.2, ease: 'none' }).to({}, { duration: 1.4 })
      .addLabel('Todos a casa').to(st, { paso: 12, duration: 7, ease: 'power1.in' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st) {
    if (st.modo === 'tocar') return pintarTocar(ctx, st);
    // --- el reloj de 12 y la luz que multiplica por 5
    if (st.doce > 0) {
      const al = st.doce, cx = 500, cy = 350, R = 215, k = aPasos(st.salto), k0 = Math.floor(k + 1e-6), kr = Math.round(k), pot = (j) => 5 ** j % 12;
      ctx.strokeStyle = rgba(COL.gris, 0.3 * al); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
      const [x1, y1] = reloj(pot(k0), 12, cx, cy, R - 34), [x2, y2] = reloj(pot(k0 + 1), 12, cx, cy, R - 34), f = k - k0;
      if (st.salto > 0) { const [a1, b1] = reloj(1, 12, cx, cy, R - 34), [a5, b5] = reloj(5, 12, cx, cy, R - 34); ctx.strokeStyle = rgba(COL.cian, 0.35 * al * clamp(st.salto)); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a1, b1); ctx.lineTo(lerp(a1, a5, clamp(k)), lerp(b1, b5, clamp(k))); ctx.stroke(); }
      for (let h = 0; h < 12; h++) { const [x, y] = reloj(h, 12, cx, cy, R), b = mcd(h, 12) === 1; cuenta(ctx, x, y, 18, h === 1 ? COL.oro : b ? COL.violeta : COL.gris, al * (b ? 1 : 0.4), h, 0); }
      const lx = lerp(x1, x2, f), ly = lerp(y1, y2, f); brillo(ctx, lx, ly, 26, COL.oro, 0.8 * al); ctx.fillStyle = rgba(COL.oro, al); ctx.beginPath(); ctx.arc(lx, ly, 6, 0, TAU); ctx.fill();
      rotuloColores(ctx, [[`5${SUP(kr)} ≡ `, COL.texto], [`${pot(kr)}`, pot(kr) === 1 ? COL.oro : COL.violeta], ['  (mod 12)', COL.gris]], 500, 62, 26, 600, al, 'center');
    }
    // --- el reloj de 28: caen las horas que comparten factor
    const enReloj = (h) => reloj(h, N, 500, 330, 235);
    if (st.reloj > 0 && st.sale < 1) {
      const al = st.reloj, q = 1 - clamp(st.sale * 3);
      ctx.strokeStyle = rgba(COL.gris, 0.3 * al * q); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(500, 330, 235, 0, TAU); ctx.stroke();
      let vivas = 0;
      for (let h = 0; h < N; h++) {
        const [x, y] = enReloj(h), b = mcd(h, N) === 1, u = b ? 0 : clamp(st.criba * (N + 6) / 6 - h / 6); if (b || u < 0.5) vivas++;
        if (b && st.sale > 0) continue;
        cuenta(ctx, x + Math.sin(h * 7) * 14 * u, y + u * u * 90, 16, u > 0 ? COL.rosa : COL.violeta, al * (1 - u) * (b ? 1 : 0.75), h, 0);
      }
      rotuloColores(ctx, st.criba >= 1 ? [['φ(28) = ', COL.texto], ['12', COL.oro]] : [['quedan ', COL.gris], [`${vivas}`, COL.texto]], 500, 338, 28, 600, al * q, 'center');
    }
    // --- las ruedas
    if (st.sale > 0) {
      const { L } = dibujar(ctx, N, A, st.paso, [40, 92, 920, 470], 1, st.sale, enReloj);
      const k = Math.round(aPasos(st.paso)), pot = Array.from({ length: k }).reduce((p) => (p * A) % N, 1), v = clamp(st.sale * 3 - 2);
      rotuloColores(ctx, [['paso ', COL.gris], [`${k}`, COL.texto], [`     9${SUP(k)} ≡ `, COL.gris], [`${pot}`, pot === 1 ? COL.oro : COL.violeta], [k > 0 && k % L === 0 ? `     ${k / L} ${k === L ? 'vuelta' : 'vueltas'}: todos en casa` : '', COL.oro]], 500, 46, 20, 600, v, 'center');
      if (k === PHI) rotulo(ctx, '4 ruedas × 3 horas = 12 = φ(28)', 500, 76, COL.texto, 15, 'center', 600, clamp((st.paso - 11.6) * 3));
      if (st.poster > 0) rotuloColores(ctx, [['(a, n) = 1  ⇒  ', COL.texto], ['a', COL.oro], ['φ(n)', COL.oro, 1], [' ≡ 1  (mod n)', COL.oro]], 500, 602, 22, 600, st.poster, 'center');
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { pasoT: 0, probadas: [] }); P.decir('<b>Reto:</b> en el reloj de 12 hay $\\varphi(12) = 4$ horas buenas. Encuentra un $a$ cuya rueda mida 4.'); },
    salir(st) { Object.assign(st, { n: 12, a: 5, pasoT: 0 }); },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">reloj n</span><button type="button" data-v="n-">−</button><span class="valor vn"></span><button type="button" data-v="n+">+</button></div><div class="fila"><span class="etq">multiplicar por a</span><button type="button" data-v="a-">−</button><span class="valor va"></span><button type="button" data-v="a+">+</button></div><div class="fila"><button type="button" class="paso">un paso</button><button type="button" class="todo">hasta φ(n)</button><button type="button" class="cero">al principio</button></div>';
      const pintar = () => { div.querySelector('.vn').textContent = st.n; div.querySelector('.va').textContent = st.a; };
      const otra = (s) => { do st.a = ((st.a + s) % st.n + st.n) % st.n; while (mcd(st.a, st.n) !== 1); };
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        const s = bt.dataset.v[1] === '+' ? 1 : -1;
        if (bt.dataset.v[0] === 'n') { st.n = clamp(st.n + s, 3, 40); st.a = Math.min(st.a, st.n - 1); if (mcd(st.a, st.n) !== 1) otra(-1); } else otra(s);
        st.parar('pasoT'); st.pasoT = 0; pintar();
        const L = ruedas(st.a, st.n)[0].length, f = buenas(st.n).length;
        if (st.n === 12) {
          st.probadas = [...new Set([...st.probadas, st.a])];
          if (st.probadas.length === 4) { P.decir('<b class="o">No existe, y ya lo has probado todo.</b> En el reloj de 12, $1^2, 5^2 = 25, 7^2 = 49$ y $11^2 = 121$ dan todos 1: ninguna rueda pasa de 2. La longitud siempre divide a $\\varphi(n)$, pero no tiene por qué llegar.'); return; }
        }
        P.decir(`Con $a = ${st.a}$ en el reloj de ${st.n}: ${f / L} rueda${f / L === 1 ? '' : 's'} de ${L}. $\\varphi(${st.n}) = ${f} = ${f / L} \\cdot ${L}$.`);
      }));
      const ir = (k, d) => st.anima({ pasoT: k, duration: d, ease: 'none' });
      div.querySelector('.paso').addEventListener('click', () => ir(Math.floor(st.pasoT + 1e-6) + 1, 0.8));
      div.querySelector('.todo').addEventListener('click', () => { const f = buenas(st.n).length; st.pasoT = 0; ir(f, Math.min(6, 1 + f * 0.35)); });
      div.querySelector('.cero').addEventListener('click', () => ir(0, 0.01));
      pintar();
    },
  },
};

function pintarTocar(ctx, st) {
  const { n, a } = st, { rs, L } = dibujar(ctx, n, a, st.pasoT, [40, 100, 920, 500], 1), k = Math.round(aPasos(st.pasoT)), pot = Array.from({ length: k }).reduce((p) => (p * a) % n, 1 % n);
  rotuloColores(ctx, [['paso ', COL.gris], [`${k}`, COL.texto], [`     ${a}${SUP(k)} ≡ `, COL.gris], [`${pot}`, pot === 1 ? COL.oro : COL.violeta], [`  (mod ${n})`, COL.gris], [k > 0 && k % L === 0 ? '     todos en casa' : '', COL.oro]], 500, 44, 20, 600, 1, 'center');
  rotulo(ctx, `φ(${n}) = ${rs.length * L} = ${rs.length} × ${L}`, 500, 74, COL.texto, 15, 'center', 600, 1);
}
