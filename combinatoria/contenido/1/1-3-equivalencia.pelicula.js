// Película 1-3 · El contraejemplo mínimo: si P fallara en algún sitio, habría un primer fallo m. El número de antes,
// m − 1, no falla, y la plantilla P(m − 1) ⇒ P(m) obliga a m a no fallar: contradicción.
import { COL, TAU, rgba, mezcla, clamp, lerp, suave, brillo, cuenta, rotulo } from '../../motor/pinceles.js';

const N = 20, X0 = 74, S = 46, Y = 330;
const xDe = (k) => X0 + (k - 1) * S;
const FALLOS = [7, 11, 16];

/** El primer fallo y si hay contradicción (base y plantilla intactas en ese punto). */
function culpable(st) {
  const m = [...st.fallos].sort((a, b) => a - b)[0];
  if (m === undefined) return null;
  const rompe = m === 1 ? !st.base : st.rotos.includes(m - 1);
  return { m, contradiccion: !rompe };
}

export default {
  W: 1000, H: 620,
  descripcion: 'Una fila de afirmaciones con algunos fallos supuestos: el primer fallo queda desmentido por la afirmación anterior y la suposición se rompe.',
  estado: () => ({ fallos: [...FALLOS], rotos: [], base: true, aparecer: 0, fallosA: 0, barrido: 0.4, culp: 0, antes: 0, hilo: 0, parpadeo: 0, rotura: 0, limpio: 0, zoom: 0 }),
  leyendas: {
    'Supongamos': 'Tenemos la base $P(1)$ y la plantilla $P(n) \\Rightarrow P(n + 1)$. Supongamos, para ver qué pasa, que aun así $P$ <span class="rj">falla</span> en algunos números.',
    'El primer fallo': 'El conjunto $C$ de fallos no es vacío y es de positivos: por el buen orden tiene un <b>mínimo</b> $m$. Es el primer número donde $P$ falla.',
    'El de antes': '$m \\ne 1$, porque la base vale. Así que $m - 1 \\ge 1$, y está antes del primer fallo: $P(m - 1)$ se <span class="v">cumple</span>.',
    'La plantilla': 'Pero la plantilla, aplicada en $m - 1$, dice que entonces $P(m)$ también se cumple. $m$ falla y no falla a la vez.',
    'Contradicción': 'La suposición se rompe: no hay ningún fallo. $P(n)$ es cierta para todo $n \\ge 1$.',
  },
  leyendaTocar: 'Haz clic en un número para marcarlo como fallo. Haz clic entre dos números para romper la plantilla ahí. «Buscar al culpable» hace el argumento.',
  linea(tl, st) {
    tl.addLabel('Supongamos')
      .to(st, { aparecer: 1, duration: 1.8, ease: 'power2.out' })
      .to(st, { fallosA: 1, duration: 1.2, ease: 'power2.inOut' })
      .to({}, { duration: 1.4 })
      .addLabel('El primer fallo')
      .to(st, { barrido: 7, duration: 3, ease: 'power1.inOut' })
      .to(st, { culp: 1, duration: 0.7, ease: 'back.out(2)' })
      .to(st, { zoom: 1, duration: 1.4, ease: 'power3.inOut' })
      .to({}, { duration: 0.6 })
      .addLabel('El de antes')
      .to(st, { antes: 1, duration: 1.2, ease: 'power2.out' })
      .to({}, { duration: 1.8 })
      .addLabel('La plantilla')
      .to(st, { hilo: 1, duration: 1.2, ease: 'power2.inOut' })
      .to(st, { parpadeo: 1, duration: 2.6, ease: 'power2.in' })
      .addLabel('Contradicción')
      .to(st, { rotura: 1, duration: 1.4, ease: 'power2.out' })
      .to(st, { zoom: 0, duration: 1.6, ease: 'power3.inOut' }, '-=0.6')
      .to(st, { limpio: 1, duration: 1.6, ease: 'power2.inOut' }, '-=0.4')
      .to({}, { duration: 2.2 });
  },
  pintar(ctx, st, t, dt, P) {
    const c = culpable(st), m = c?.m;
    // la cámara se acerca al culpable
    const z = suave(st.zoom), sz = lerp(1, 2, z), fx = m ? xDe(m - 0.5) : 500;
    ctx.save(); ctx.translate(500, 300); ctx.scale(sz, sz); ctx.translate(-lerp(500, fx, z), -lerp(300, Y, z));
    const visible = (x) => { const sx = (x - lerp(500, fx, z)) * sz + 500; return sx > 16 && sx < 984; };
    // la plantilla: un hilo entre cada número y el siguiente
    for (let k = 1; k < N; k++) {
      const a = clamp((st.aparecer * 1.4 - k / N) * 4) * 0.35, x1 = xDe(k), x2 = xDe(k + 1), roto = st.rotos.includes(k);
      const resalta = m && k === m - 1 ? st.hilo : 0;
      ctx.strokeStyle = roto ? rgba(COL.rojo, 0.9) : resalta ? rgba(COL.cian, a + 0.65 * resalta) : rgba(COL.gris, a);
      ctx.lineWidth = resalta ? 2.2 : 1.2; if (roto) ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(x1 + 8, Y - 22); ctx.quadraticCurveTo((x1 + x2) / 2, Y - 46, x2 - 8, Y - 22); ctx.stroke(); ctx.setLineDash([]);
      if (resalta > 0.05 && visible((x1 + x2) / 2)) rotulo(ctx, `P(${m - 1}) ⇒ P(${m})`, (x1 + x2) / 2, Y - 62, COL.cian, 14, 'center', 600, resalta);
    }
    // la base
    if (!st.base) rotulo(ctx, 'sin base', xDe(1), Y + 64, COL.rojo, 12, 'center', 600);
    // los números
    for (let k = 1; k <= N; k++) {
      const a = clamp((st.aparecer * 1.4 - k / N) * 4), x = xDe(k);
      if (!visible(x)) continue;
      const falla = st.fallos.includes(k), esM = k === m;
      let col = COL.violeta, luz = 0, r = 16;
      if (falla) col = mezcla(COL.violeta, COL.rojo, st.fallosA * (1 - st.limpio));
      if (esM && st.parpadeo > 0 && c.contradiccion) {
        const f = 3 + 22 * st.parpadeo, onda = 0.5 + 0.5 * Math.sin(t * f * TAU / 2);
        col = mezcla(COL.rojo, COL.violeta, onda); r = 16 * (1 + 0.08 * st.parpadeo * Math.sin(t * 40));
      }
      if (esM && st.rotura > 0 && c.contradiccion) {
        // se rompe en polvo rosa y vuelve, ya sin fallo
        for (let i = 0; i < 26; i++) {
          const ang = (i / 26) * TAU + i, v = 30 + (i * 37) % 50, u = st.rotura;
          ctx.fillStyle = rgba(COL.rosa, (1 - u) * 0.9);
          ctx.fillRect(x + Math.cos(ang) * v * u, Y + Math.sin(ang) * v * u + 60 * u * u, 2.4, 2.4);
        }
        col = mezcla(COL.rojo, COL.violeta, st.limpio); r = 16 * (0.4 + 0.6 * Math.max(st.limpio, 1 - st.rotura));
      }
      if (k === m - 1 && st.antes > 0) { luz = 0; brillo(ctx, x, Y, 40, COL.violeta, 0.35 * st.antes); }
      cuenta(ctx, x, Y, r, col, a, k, luz);
      if (falla && st.fallosA > 0) rotulo(ctx, '✗', x, Y + 40, COL.rojo, 16, 'center', 600, st.fallosA * (1 - st.limpio));
      if (k === m - 1 && st.antes > 0) rotulo(ctx, '✓', x, Y + 40, COL.violeta, 16, 'center', 600, st.antes * (1 - st.limpio));
    }
    // el barrido del buen orden
    if (st.barrido > 0.5 && m) {
      const b = Math.min(st.barrido, m), x = xDe(b);
      const g = ctx.createLinearGradient(x - 60, 0, x, 0); g.addColorStop(0, rgba(COL.cian, 0)); g.addColorStop(1, rgba(COL.cian, 0.22 * (1 - st.antes)));
      ctx.fillStyle = g; ctx.fillRect(x - 60, Y - 30, 60, 60);
      ctx.strokeStyle = rgba(COL.cian, 0.9 * (1 - st.antes)); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, Y - 30); ctx.lineTo(x, Y + 30); ctx.stroke();
    }
    if (m && st.culp > 0) {
      const x = xDe(m), a = st.culp * (1 - st.rotura);
      ctx.strokeStyle = rgba(COL.oro, a); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, Y, 24, 0, TAU); ctx.stroke();
      rotulo(ctx, `m = ${m}`, x, Y + 74, COL.oro, 16, 'center', 600, a);
      ctx.restore(); ctx.save();
      rotulo(ctx, `C = {${st.fallos.slice().sort((p, q) => p - q).join(', ')}, …}`, 40, 150, COL.rojo, 16, 'left', 600, st.fallosA * (1 - st.limpio));
    }
    ctx.restore();
    if (st.limpio > 0) {
      rotulo(ctx, 'C ≠ ∅  ⇒  hay mínimo m  ⇒  P(m − 1)  ⇒  P(m)', 500, 150, COL.texto, 17, 'center', 600, st.limpio);
      rotulo(ctx, 'contradicción: C = ∅', 500, 186, COL.oro, 19, 'center', 600, st.limpio);
    }
    if (st.modo === 'tocar' && c && st.parpadeo > 0 && !c.contradiccion) rotulo(ctx, 'sin contradicción: el fallo sobrevive', 500, 186, COL.rojo, 17, 'center', 600, st.parpadeo);
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { limpio: 0, rotura: 0, parpadeo: 0, hilo: 0, antes: 0, culp: 0, barrido: 0.4, fallosA: 1 }); P.decir('<b>Reto:</b> coloca un fallo que <b>no</b> produzca contradicción. ¿Qué hipótesis tienes que romper para conseguirlo?'); },
    salir(st) { st.fallos = [...FALLOS]; st.rotos = []; st.base = true; },
    abajo(x, y, st) {
      if (Math.abs(y - Y) < 26) { const k = Math.round((x - X0) / S) + 1; if (k >= 1 && k <= N && Math.abs(x - xDe(k)) < 20) { st.fallos = st.fallos.includes(k) ? st.fallos.filter((v) => v !== k) : [...st.fallos, k]; } }
      else if (y < Y - 14 && y > Y - 70) { const k = Math.floor((x - X0) / S) + 1; if (k >= 1 && k < N) st.rotos = st.rotos.includes(k) ? st.rotos.filter((v) => v !== k) : [...st.rotos, k]; }
      Object.assign(st, { limpio: 0, rotura: 0, parpadeo: 0, hilo: 0, antes: 0, culp: 0, barrido: 0.4 });
    },
    panel(div, st, P) {
      div.innerHTML = '<button type="button" class="buscar">Buscar al culpable</button><button type="button" class="base">Quitar la base</button><button type="button" class="limpiar">Sin fallos</button>';
      const gsap = window.gsap, bB = div.querySelector('.base');
      bB.addEventListener('click', () => { st.base = !st.base; bB.textContent = st.base ? 'Quitar la base' : 'Poner la base'; });
      div.querySelector('.limpiar').addEventListener('click', () => { st.fallos = []; st.rotos = []; Object.assign(st, { limpio: 0, rotura: 0, parpadeo: 0, culp: 0 }); });
      div.querySelector('.buscar').addEventListener('click', () => {
        const c = culpable(st);
        if (!c) { P.decir('No hay fallos: nada que buscar.'); return; }
        Object.assign(st, { limpio: 0, rotura: 0, parpadeo: 0, hilo: 0, antes: 0, culp: 0, barrido: 0.4 });
        const tl = gsap.timeline();
        tl.to(st, { barrido: c.m, duration: 0.4 + 0.1 * c.m }).to(st, { culp: 1, duration: 0.4 }).to(st, { antes: c.m > 1 ? 1 : 0, duration: 0.5 }).to(st, { hilo: 1, duration: 0.5 }).to(st, { parpadeo: 1, duration: 1.4, ease: 'power2.in' });
        if (c.contradiccion) tl.to(st, { rotura: 1, duration: 1 }).to(st, { limpio: 1, duration: 1 }, '-=0.3').call(() => P.decir(`El primer fallo, ${c.m}, queda desmentido por ${c.m === 1 ? 'la base' : `$P(${c.m - 1}) \\Rightarrow P(${c.m})$`}. Mientras base y plantilla valgan, ningún fallo sobrevive.`));
        else tl.call(() => P.decir(c.m === 1 ? '<b class="o">Lo conseguiste</b> quitando la <b>base</b>: si $P(1)$ puede fallar, el primer fallo puede ser el 1 y nada lo desmiente.' : `<b class="o">Lo conseguiste</b> rompiendo la <b>plantilla</b> entre ${c.m - 1} y ${c.m}: sin $P(${c.m - 1}) \\Rightarrow P(${c.m})$, nada obliga a ${c.m} a cumplirse.`));
      });
    },
  },
};
