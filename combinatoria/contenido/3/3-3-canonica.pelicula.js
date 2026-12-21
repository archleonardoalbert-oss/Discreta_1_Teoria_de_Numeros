// Película 3-3 · Forma canónica y primos 6q ± 1: las hojas de 360 se apilan en torres (los exponentes); luego los
// números del 1 al 200 se enrollan en una espiral de 6 radios y los primos mayores que 3 solo caen en dos de ellos.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, cuenta, rotulo, rotuloColores } from '../../motor/pinceles.js';

const N = 200, CX = 500, CY = 318, R0 = 40, PASO = 1.1;
const esPrimo = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const ang = (r, m) => -Math.PI / 2 + (r / m) * Math.PI * 2;
const punto = (k, m) => { const a = ang(k % m, m), rr = R0 + k * PASO; return [CX + Math.cos(a) * rr, CY + Math.sin(a) * rr]; };
const HOJAS = [2, 2, 2, 3, 3, 5], TORRES = [[2, 3], [3, 2], [5, 1]];
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const NOTAS = { 0: '6q, par', 1: '6q + 1', 2: '6q + 2, par', 3: '6q + 3, múltiplo de 3', 4: '6q + 4, par', 5: '6q + 5 = 6q′ − 1' };

export default {
  W: 1000, H: 620,
  descripcion: 'Las hojas de 360 se apilan en torres, 2³ · 3² · 5; después los números del 1 al 200 en una espiral de 6 radios: los primos mayores que 3 solo caen en los radios 1 y 5.',
  estado: () => ({ m: 6, fila: 0, torres: 0, espiral: 0, luz: 0, tacha: 0, oro: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'Las hojas primas de 360, en fila y ordenadas: 2, 2, 2, 3, 3, 5.',
    'Torres': 'Las iguales se apilan en torres. La altura de cada torre es el exponente: $360 = 2^3 \\cdot 3^2 \\cdot 5$. Es la <span class="o">forma canónica</span>, y es única.',
    'El giro': 'Ahora los números del 1 al 200 se enrollan en una espiral de 6 radios: el radio de cada número es su resto al dividir entre 6. Los primos se encienden… y casi todos caen en dos radios.',
    'Por qué': 'Los radios 0, 2 y 4 son pares y el 3 son múltiplos de 3: <span class="r">se tachan</span> (salvo el propio 2 y el propio 3). Solo sobreviven $6q + 1$ y $6q + 5 = 6q\' - 1$.',
    'Póster': 'Todo primo $p > 3$ es de la forma $6q \\pm 1$. Y no al revés: $25 = 6 \\cdot 4 + 1$ está en el radio 1 y no es primo.',
  },
  leyendaTocar: 'Cambia el número de radios. Los primos solo llenan los radios $r$ con $(r, m) = 1$.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { fila: 1, duration: 1.8, ease: 'power2.out' }).to({}, { duration: 1.2 })
      .addLabel('Torres').to(st, { torres: 1, duration: 2.4, ease: 'power3.inOut' }).to({}, { duration: 2.4 })
      .addLabel('El giro').to(st, { espiral: 1, duration: 2.2, ease: 'power2.inOut' }).to(st, { luz: N, duration: 5.5, ease: 'power1.in' }).to({}, { duration: 1.4 })
      .addLabel('Por qué').to(st, { tacha: 4, duration: 6, ease: 'none' }).to(st, { oro: 1, duration: 1.2, ease: 'power2.out' }).to({}, { duration: 1.6 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st, t) {
    const tocar = st.modo === 'tocar', m = tocar ? st.m : 6;
    // --- hojas y torres (se van hacia arriba cuando llega la espiral)
    const sale = cubica(st.espiral), aT = st.fila * (1 - sale);
    if (aT > 0.01 && !tocar) {
      const tr = suave(st.torres), alto = {};
      HOJAS.forEach((p, i) => {
        const j = TORRES.findIndex(([q]) => q === p), h = (alto[p] = (alto[p] ?? -1) + 1);
        const x = lerp(CX + (i - 2.5) * 72, 360 + j * 140, tr), y = lerp(300, 380 - h * 52, tr) - sale * 300;
        if (y > 24) cuenta(ctx, x, y, 22, COL.cian, clamp(st.fila * 6 - i * 0.8) * (1 - sale), p, 0.2);
      });
      TORRES.forEach(([p, e], j) => rotulo(ctx, e > 1 ? `${p}${SUP[e]}` : p, 360 + j * 140, 440 - sale * 300, COL.oro, 26, 'center', 600, tr * (1 - sale)));
      rotuloColores(ctx, [['360 = ', COL.texto], [tr > 0.5 ? '2³ · 3² · 5' : '2 · 2 · 2 · 3 · 3 · 5', COL.oro]], CX, 520 - sale * 300, 24, 600, aT, 'center');
    }
    // --- la espiral
    const aE = tocar ? 1 : sale;
    if (aE <= 0.01) return;
    const luz = tocar ? N : st.luz, tacha = tocar ? 0 : st.tacha, ORDEN = [0, 2, 4, 3];
    const tachado = (r) => { const i = ORDEN.indexOf(r); return i < 0 || m !== 6 ? 0 : clamp(tacha - i); };
    // radios
    for (let r = 0; r < m; r++) {
      const a = ang(r, m), tc = tachado(r), dorado = m === 6 && (r === 1 || r === 5) ? st.oro : 0;
      const fil = tocar ? (mcd(r, m) === 1 ? 1 : 0) : dorado;
      ctx.strokeStyle = fil > 0 ? rgba(COL.oro, (0.15 + 0.5 * fil) * aE) : rgba(COL.gris, 0.18 * aE); ctx.lineWidth = fil > 0 ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(CX + Math.cos(a) * R0 * 0.6, CY + Math.sin(a) * R0 * 0.6); ctx.lineTo(CX + Math.cos(a) * (R0 + N * PASO + 8), CY + Math.sin(a) * (R0 + N * PASO + 8)); ctx.stroke();
      if (tc > 0) {
        const L = R0 + (N * PASO) * suave(tc);
        ctx.strokeStyle = rgba(COL.rosa, 0.7 * aE); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(CX + Math.cos(a) * R0, CY + Math.sin(a) * R0); ctx.lineTo(CX + Math.cos(a) * L, CY + Math.sin(a) * L); ctx.stroke();
      }
      if (m <= 12) {
        const rr = R0 + N * PASO + 22, x = CX + Math.cos(a) * rr, y = CY + Math.sin(a) * rr + 5, al = Math.abs(Math.cos(a)) < 0.2 ? 'center' : Math.cos(a) > 0 ? 'left' : 'right';
        const nota = !tocar && ((ORDEN.includes(r) && tacha > ORDEN.indexOf(r)) || ((r === 1 || r === 5) && st.oro > 0)) && m === 6;
        rotulo(ctx, nota ? NOTAS[r] : `${r}`, x, y, nota ? (tc > 0 ? COL.rosa : COL.oro) : COL.gris, nota ? 14 : 13, al, 600, aE);
      }
    }
    // la estela de la espiral
    ctx.strokeStyle = rgba(COL.gris, 0.22 * aE); ctx.lineWidth = 1; ctx.beginPath();
    for (let k = 1; k <= N; k += 0.25) { const a = -Math.PI / 2 + (k / m) * Math.PI * 2, rr = R0 + k * PASO; const x = CX + Math.cos(a) * rr, y = CY + Math.sin(a) * rr; if (k === 1) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
    // los números
    for (let k = 1; k <= N; k++) {
      const [x, y] = punto(k, m), aparece = clamp(aE * 1.4 - (k / N) * 0.4); if (aparece <= 0) continue;
      const pr = esPrimo(k), enc = pr && k <= luz, tc = tachado(k % m), excep = (k === 2 || k === 3) && m === 6;
      if (enc) {
        const fresco = clamp(1 - (luz - k) / 12);
        if (fresco > 0) brillo(ctx, x, y, 16 + 10 * fresco, COL.oro, 0.5 * fresco * aparece);
        ctx.fillStyle = rgba(COL.oro, aparece * (tc > 0.5 && !excep ? 0.4 : 1)); ctx.beginPath(); ctx.arc(x, y, 4.2, 0, Math.PI * 2); ctx.fill();
        if (excep) rotulo(ctx, k, x + 8, y - 6, COL.oro, 11, 'left', 600, aparece);
      } else { ctx.fillStyle = rgba(COL.gris, 0.5 * aparece * (1 - 0.6 * (tc > 0.5 ? 1 : 0))); ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill(); }
    }
    if (!tocar && st.tacha > 1) { const [x2, y2] = punto(2, 6), [x3, y3] = punto(3, 6); void x2; void y2; void x3; void y3; rotulo(ctx, '↖ el 2 y el 3, los únicos', 512, 444, COL.oro, 12, 'left', 600, clamp(st.tacha - 1)); }
    // póster: el 25 no es primo aunque esté en el radio 1
    if (st.poster > 0 && !tocar) {
      const [x, y] = punto(25, 6);
      ctx.strokeStyle = rgba(COL.rosa, st.poster); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke();
      rotulo(ctx, '25 = 5²', x + 14, y + 16, COL.rosa, 13, 'left', 600, st.poster);
      rotuloColores(ctx, [['p > 3  ⇒  ', COL.texto], ['p = 6q ± 1', COL.oro]], 40, 60, 22, 600, st.poster, 'left');
      rotulo(ctx, 'y no al revés', 40, 90, COL.rosa, 15, 'left', 600, st.poster);
    }
    if (tocar) {
      let llenos = 0; for (let r = 0; r < m; r++) if (mcd(r, m) === 1) llenos++;
      rotuloColores(ctx, [[`${m} radios: los primos llenan `, COL.texto], [`${llenos} de ${m}`, COL.oro]], 30, 50, 18, 600, 1, 'left');
      rotulo(ctx, `(los r con (r, ${m}) = 1)`, 30, 76, COL.gris, 14, 'left', 600, 1);
    }
    void t;
  },
  tocar: {
    entrar(st, P) { P.decir('<b>Reto:</b> encuentra el número de radios (hasta 36) en el que los primos ocupan la <b>menor fracción</b> de los radios.'); },
    salir(st) { st.m = 6; },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">radios</span><button type="button" data-v="-1">−</button><span class="valor vm">6</span><button type="button" data-v="1">+</button></div>';
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        st.m = clamp(st.m + +bt.dataset.v, 2, 36); div.querySelector('.vm').textContent = st.m;
        let k = 0; for (let r = 0; r < st.m; r++) if (mcd(r, st.m) === 1) k++;
        P.decir(st.m === 30 ? `<b class="o">¡Eso es!</b> Con 30 radios los primos llenan solo 8: $\\frac{8}{30} \\approx 0{,}27$. Es porque $30 = 2 \\cdot 3 \\cdot 5$ tacha a la vez los múltiplos de 2, de 3 y de 5. (Es la función de Euler, que llega en el Libro IV.)` : `${st.m} radios: los primos llenan ${k}, una fracción de ${(k / st.m).toFixed(2).replace('.', ',')}.`);
      }));
    },
  },
};
