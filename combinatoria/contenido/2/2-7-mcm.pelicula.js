// Película 2-7 · Mínimo común múltiplo: dos faros en la noche, uno cada 4 y otro cada 6. Debajo, su partitura.
// Coinciden con un destello dorado cada 12; el 12 sale de juntar 4 = 2·2 y 6 = 2·3 sin repetir el 2 común.
import { COL, rgba, clamp, lerp, suave, brillo, rotulo, rotuloColores } from '../../motor/pinceles.js';

const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const mcm = (a, b) => (a * b) / mcd(a, b);
const X0 = 80, X1 = 920, CABEZAL = 300, U_SCROLL = 40;
const FILAS = [370, 430, 490];
const COLORES = [COL.violeta, COL.cian, COL.rosa];

/** Intensidad del destello de un faro de periodo p en el instante t (decae tras cada múltiplo ≥ p). */
const destello = (p, t) => { const m = Math.floor(t / p + 1e-9) * p; return m >= p ? Math.exp(-(t - m) * 3.2) : 0; };
/** Horizonte de la partitura completa y paso entre rótulos del eje. */
const horizonte = (L, ps) => Math.min(420, Math.max(36, L + Math.max(...ps)));
const pasoEje = (U) => [1, 2, 4, 5, 10, 20, 25, 50, 100].find((s) => s * U >= 38) ?? 100;

function faro(ctx, x, y, c, f, oro, alfa, esc = 1) {
  if (alfa <= 0.01) return;
  if (esc !== 1) { ctx.save(); ctx.translate(x, y); ctx.scale(esc, esc); faro(ctx, 0, 0, c, f, oro, alfa); ctx.restore(); return; }
  const luz = oro > 0 ? COL.oro : c;
  // haces de luz
  if (f > 0.02) {
    for (const lado of [-1, 1]) {
      const g = ctx.createLinearGradient(x, y, x + lado * 150, y);
      g.addColorStop(0, rgba(luz, 0.4 * f * alfa)); g.addColorStop(1, rgba(luz, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + lado * 150, y - 26); ctx.lineTo(x + lado * 150, y + 26); ctx.closePath(); ctx.fill();
    }
    brillo(ctx, x, y, 30 + 50 * f, luz, 0.6 * f * alfa);
  }
  // la torre
  ctx.strokeStyle = rgba(c, 0.8 * alfa); ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x - 9, y + 12); ctx.lineTo(x - 17, y + 84); ctx.lineTo(x + 17, y + 84); ctx.lineTo(x + 9, y + 12); ctx.closePath(); ctx.stroke();
  for (const k of [0.35, 0.7]) { const yy = y + 12 + 72 * k, w = 9 + 8 * k; ctx.beginPath(); ctx.moveTo(x - w, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
  ctx.fillStyle = rgba(luz, (0.25 + 0.75 * f) * alfa); ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
}

/** El mar de noche, con el reflejo de cada faro cuando destella. */
function mar(ctx, y, luces, alfa, t) {
  ctx.strokeStyle = rgba(COL.gris, 0.35 * alfa); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(960, y); ctx.stroke();
  for (let k = 0; k < 7; k++) {
    const yy = y + 48 + k * 17, d = Math.sin(t * 0.8 + k) * 6;
    for (const [x, c, f] of luces) { const w = 26 + k * 13; ctx.strokeStyle = rgba(c, (0.1 + 0.75 * f) * (1 - k / 8) * alfa); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - w + d, yy); ctx.lineTo(x + w + d, yy); ctx.stroke(); }
  }
}

export default {
  W: 1000, H: 620,
  descripcion: 'Dos faros que destellan cada 4 y cada 6 y su partitura: coinciden con un destello dorado cada 12, el mínimo común múltiplo.',
  estado: () => ({ ps: [4, 6, 0], tiempo: 0, faros: 0, partitura: 0, vista: 0, porque: 0, poster: 0, corre: true, sonido: false }),
  leyendas: {
    'Gancho': 'Dos faros en la noche: el <span class="v">violeta</span> destella cada 4 segundos y el <span class="c">cian</span> cada 6. Acaban de destellar juntos. ¿Cuándo vuelven a coincidir?',
    'El ritmo': 'Debajo, su partitura: cada destello es una nota. Arriba caen en los <span class="v">múltiplos de 4</span>; abajo, en los <span class="c">múltiplos de 6</span>.',
    'El giro': 'A los 12 coinciden: destello <span class="o">dorado</span>. Y vuelve a pasar a los 24 y a los 36: el ritmo común se repite cada 12. Es el <span class="o">mínimo común múltiplo</span>, $[4, 6] = 12$.',
    'Por qué 12': '$4 = 2 \\cdot 2$ y $6 = 2 \\cdot 3$ comparten el factor $2 = (4, 6)$. Para coincidir basta juntar los factores sin repetir el común: $2 \\cdot 2 \\cdot 3 = \\frac{4 \\cdot 6}{2} = 12$.',
    'Póster': 'Los múltiplos comunes son los múltiplos de $[a, b]$, y $[a, b] \\cdot (a, b) = |ab|$.',
  },
  leyendaTocar: 'Cambia los periodos, enciende un tercer faro o el sonido. Arrastra sobre la partitura para moverte en el tiempo.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { faros: 1, duration: 1.2, ease: 'power2.out' }).to(st, { tiempo: 7, duration: 5.6, ease: 'none' })
      .addLabel('El ritmo').to(st, { partitura: 1, duration: 1, ease: 'power2.out' }).to(st, { tiempo: 11.6, duration: 3.8, ease: 'none' })
      .addLabel('El giro').to(st, { tiempo: 12.05, duration: 0.5, ease: 'none' }).to({}, { duration: 1.4 }).to(st, { tiempo: 36.05, duration: 9.5, ease: 'none' }).to({}, { duration: 0.6 }).to(st, { tiempo: 37.4, duration: 0.8, ease: 'none' })
      .addLabel('Por qué 12').to(st, { vista: 1, duration: 1.6, ease: 'power3.inOut' }).to(st, { porque: 1, duration: 2.2, ease: 'power1.inOut' }).to({}, { duration: 2 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.2 });
  },
  pintar(ctx, st, _t, dt) {
    const tocar = st.modo === 'tocar';
    const ps = st.ps.filter((p) => p > 0), L = ps.reduce(mcm, 1), Hz = horizonte(L, ps);
    // en «Tócalo» el tiempo corre solo y da la vuelta al final de la partitura
    if (tocar && st.corre && !st.arrastra) {
      const antes = st.tiempo; st.tiempo += dt * Hz / 12; if (st.tiempo > Hz) st.tiempo = 0.001;
      if (st.sonido && st.audio) sonar(st, ps, antes, st.tiempo, L);
    }
    const T = st.tiempo, vista = tocar ? 1 : suave(st.vista), U = (X1 - X0) / Hz;
    const X = (t) => lerp(CABEZAL + (t - T) * U_SCROLL, X0 + t * U, vista);
    const coinciden = T >= L && destello(L, T) > 0.02 ? destello(L, T) : 0;
    // --- los faros
    const xs = ps.length === 3 ? [150, 850, 500] : [150, 850];
    const cerca = tocar ? 0 : 1 - suave(st.partitura), yF = lerp(90, 210, cerca), eF = lerp(1, 2.3, cerca), sep = lerp(0, 110, cerca);
    if (cerca > 0) mar(ctx, yF + 84 * eF, ps.map((p, i) => [xs[i] + (i ? -sep : sep), coinciden > 0 ? COL.oro : COLORES[i], destello(p, T)]), st.faros * cerca, _t);
    ps.forEach((p, i) => {
      const xF = xs[i] + (i ? -sep : sep);
      faro(ctx, xF, yF, COLORES[i], destello(p, T), coinciden, st.faros || (tocar ? 1 : 0), eF);
      rotulo(ctx, `cada ${p}`, xF, yF + 84 * eF + 26, COLORES[i], lerp(15, 20, cerca), 'center', 600, st.faros || (tocar ? 1 : 0));
    });
    if (st.faros > 0 || tocar) {
      rotulo(ctx, `t = ${Math.floor(T + 1e-6)}`, 500, ps.length === 3 ? 240 : 120, COL.gris, 16, 'center', 600, tocar ? 1 : st.faros * (1 - st.porque));
      if (coinciden > 0) rotulo(ctx, `coinciden: ${Math.round(T / L) * L}`, 500, ps.length === 3 ? 268 : 150, COL.oro, 22, 'center', 600, Math.min(1, coinciden * 1.6) * (tocar ? 1 : 1 - st.porque));
    }
    // --- la partitura
    const aP = st.partitura || (tocar ? 1 : 0);
    if (aP > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(X0 - 24, FILAS[0] - 40, X1 - X0 + 48, 220); ctx.clip();
      const tMin = Math.max(0, vista > 0.99 ? 0 : T - CABEZAL / U_SCROLL - 1), tMax = vista > 0.99 ? Hz : Math.max(Hz, T + 20);
      const yEje = FILAS[ps.length - 1] + 40;
      // pentagramas
      ps.forEach((p, i) => { ctx.strokeStyle = rgba(COLORES[i], 0.22 * aP); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X0 - 20, FILAS[i]); ctx.lineTo(X1 + 20, FILAS[i]); ctx.stroke(); });
      // las coincidencias: rayas doradas verticales
      for (let m = L; m <= tMax; m += L) {
        const x = X(m); if (x < X0 - 20 || x > X1 + 20) continue;
        const pasado = m <= T + 1e-6 || st.poster > 0;
        ctx.strokeStyle = rgba(COL.oro, (pasado ? 0.85 : 0.15) * aP); ctx.lineWidth = pasado ? 2.2 : 1;
        ctx.beginPath(); ctx.moveTo(x, FILAS[0] - 24); ctx.lineTo(x, yEje - 8); ctx.stroke();
        if (pasado) brillo(ctx, x, (FILAS[0] + FILAS[ps.length - 1]) / 2, 34, COL.oro, 0.25 * aP);
      }
      // notas
      ps.forEach((p, i) => {
        for (let m = p; m <= tMax; m += p) {
          if (m < tMin) continue;
          const x = X(m); if (x < X0 - 20 || x > X1 + 20) continue;
          const sonada = m <= T + 1e-6 || st.poster > 0, comun = m % L === 0;
          ctx.fillStyle = rgba(comun && sonada ? COL.oro : COLORES[i], (sonada ? 0.95 : 0.25) * aP);
          ctx.beginPath(); ctx.arc(x, FILAS[i], sonada ? (vista > 0.5 && Hz > 120 ? 3.4 : 6) : 4, 0, Math.PI * 2); ctx.fill();
        }
      });
      // eje del tiempo
      ctx.strokeStyle = rgba(COL.gris, 0.4 * aP); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X0 - 20, yEje); ctx.lineTo(X1 + 20, yEje); ctx.stroke();
      const paso = pasoEje(lerp(U_SCROLL, U, vista));
      for (let m = 0; m <= tMax; m += paso) { const x = X(m); if (x >= X0 - 4 && x <= X1 + 4) rotulo(ctx, m, x, yEje + 18, m % L === 0 && m > 0 && (m <= T + 1e-6 || vista > 0.5) ? COL.oro : COL.gris, 11, 'center', 600, aP); }
      // el cabezal
      if (st.poster < 1 && T <= Hz) { const x = X(T); ctx.strokeStyle = rgba(COL.texto, 0.55 * aP * (1 - st.poster)); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, FILAS[0] - 30); ctx.lineTo(x, yEje); ctx.stroke(); }
      ctx.restore();
      if (vista > 0.5) rotulo(ctx, ps.length === 2 ? `[${ps[0]}, ${ps[1]}] = ${L}` : `[${ps.join(', ')}] = ${L}`, X1, FILAS[0] - 50, COL.oro, 16, 'right', 600, aP * clamp(vista * 2 - 1));
    }
    // --- por qué 12
    if (st.porque > 0 && !tocar) {
      const a = st.porque, u = (k) => clamp(a * 4 - k);
      rotuloColores(ctx, [['4 = 2 · ', COL.violeta], ['2', COL.oro]], 420, 100, 20, 600, u(0), 'center');
      rotuloColores(ctx, [['6 = ', COL.cian], ['2', COL.oro], [' · 3', COL.cian]], 580, 100, 20, 600, u(0.6), 'center');
      rotulo(ctx, 'el 2 común, una sola vez', 500, 134, COL.oro, 13, 'center', 600, u(1.4));
      rotuloColores(ctx, [['[4, 6] = 2 · ', COL.texto], ['2', COL.oro], [' · 3 = ', COL.texto], ['12', COL.oro]], 500, 180, 22, 600, u(2), 'center');
      rotuloColores(ctx, [['= 4 · 6 / (4, 6) = 24 / 2', COL.gris]], 500, 214, 16, 600, u(2.8), 'center');
    }
    if (st.poster > 0 && !tocar) rotuloColores(ctx, [['[4, 6] · (4, 6) = ', COL.texto], ['12', COL.oro], [' · 2 = 24 = 4 · 6', COL.texto]], 500, 270, 18, 600, st.poster, 'center');
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { tiempo: 0, corre: true }); P.decir('<b>Reto:</b> elige dos periodos <b>menores que 20</b> que tarden lo máximo posible en coincidir.'); },
    salir(st) { Object.assign(st, { ps: [4, 6, 0], tiempo: 0, sonido: false }); },
    abajo(x, y, st) { st.arrastra = y > FILAS[0] - 40; if (st.arrastra) arrastrar(x, st); },
    mover(x, y, st, P, agarrando) { if (agarrando && st.arrastra) arrastrar(x, st); },
    arriba(st) { st.arrastra = false; },
    panel(div, st, P) {
      const fila = (i, nom, c) => `<div class="fila"><span class="etq" style="color:var(--${c})">${nom}</span><button type="button" data-p="${i}-">−</button><span class="valor v${i}"></span><button type="button" data-p="${i}+">+</button></div>`;
      div.innerHTML = fila(0, 'faro 1', 'violeta') + fila(1, 'faro 2', 'cian') + fila(2, 'faro 3', 'rosa')
        + '<div class="fila"><button type="button" class="pausa">⏸ pausa</button><button type="button" class="son">🔇 sonido</button></div>';
      const pintar = () => st.ps.forEach((p, i) => { div.querySelector(`.v${i}`).textContent = p || 'apagado'; });
      div.querySelectorAll('[data-p]').forEach((bt) => bt.addEventListener('click', () => {
        const i = +bt.dataset.p[0], s = bt.dataset.p[1] === '+' ? 1 : -1, ps = [...st.ps];
        const min = i === 2 ? 0 : 2; let v = ps[i] + s; if (i === 2 && v === 1) v = s > 0 ? 2 : 0;
        ps[i] = clamp(v, min, 19); st.ps = ps; st.tiempo = 0; pintar();
        const act = ps.filter((p) => p > 0), L = act.reduce(mcm, 1);
        if (act.length === 2 && L === 342) P.decir(`<b class="o">¡Eso es!</b> $[18, 19] = 342$: son consecutivos, así que $(18, 19) = 1$ y no se ahorra nada: $18 \\cdot 19 = 342$. Ninguna pareja menor que 20 tarda más.`);
        else P.decir(act.length === 2 ? `$[${act[0]}, ${act[1]}] = \\frac{${act[0]} \\cdot ${act[1]}}{${mcd(act[0], act[1])}} = ${L}$.` : `Los tres coinciden cada $[${act.join(', ')}] = ${L}$.`);
      }));
      div.querySelector('.pausa').addEventListener('click', (e) => { st.corre = !st.corre; e.currentTarget.textContent = st.corre ? '⏸ pausa' : '▶ sigue'; });
      div.querySelector('.son').addEventListener('click', (e) => {
        st.sonido = !st.sonido; e.currentTarget.textContent = st.sonido ? '🔊 sonido' : '🔇 sonido';
        if (st.sonido && !st.audio) { try { st.audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { st.audio = null; } }
      });
      pintar();
    },
  },
};

function arrastrar(x, st) {
  const ps = st.ps.filter((p) => p > 0), Hz = horizonte(ps.reduce(mcm, 1), ps);
  st.tiempo = clamp((x - X0) / (X1 - X0) * Hz, 0, Hz);
}

/** Un clic corto por cada destello que el cabezal ha cruzado; las coincidencias suenan más graves y fuertes. */
function sonar(st, ps, antes, ahora, L) {
  if (ahora < antes) return;
  const cruza = (p) => Math.floor(ahora / p) > Math.floor(antes / p);
  if (cruza(L)) { clic(st.audio, 330, 0.35); return; }
  ps.forEach((p, i) => { if (cruza(p)) clic(st.audio, [660, 880, 990][i], 0.18); });
}
function clic(ac, f, vol) {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.16);
}
