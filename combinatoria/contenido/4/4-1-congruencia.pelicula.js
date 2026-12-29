// Película 4-1 · Congruencia: la recta se enrolla en una espiral de n radios. Los números con el mismo resto quedan
// en el mismo radio: eso es la congruencia. Con n = 7 los radios son los días de la semana.
import { COL, TAU, rgba, mezcla, clamp, lerp, suave, mod, brillo, cuenta, rotulo, rotuloColores, globo, letra } from '../../motor/pinceles.js';

const N = 64, CX = 500, CY = 318, R0 = 60;
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'], INI = 'LMXJVSD';

/** Separación entre vueltas: cabe siempre en el lienzo, sea cual sea n. */
const separacion = (n) => Math.min(30, 200 / (N / n));
const espiral = (t, n, dr) => { const th = -Math.PI / 2 + TAU * t / n, r = R0 + dr * t / n; return [CX + r * Math.cos(th), CY + r * Math.sin(th), th, r]; };

/** Posición de cada número: lo enrollado sigue la espiral; el resto, una recta tangente a ella, como una cuerda en un carrete. */
function posiciones(st) {
  const n = st.n, dr = separacion(n), L = st.w * (N - 1);
  const [ex, ey, th, r] = espiral(L, n, dr);
  let tx = (dr / n) * Math.cos(th) - r * Math.sin(th) * (TAU / n), ty = (dr / n) * Math.sin(th) + r * Math.cos(th) * (TAU / n);
  let m = Math.hypot(tx, ty); tx /= m; ty /= m;
  // antes de enrollar, la recta es horizontal; la cola toma la dirección tangente a medida que se enrolla
  const g = clamp(st.w * 6); tx = lerp(1, tx, g); ty = lerp(0, ty, g); m = Math.hypot(tx, ty); tx /= m; ty /= m;
  const paso = TAU * r / n, out = [];
  for (let i = 0; i < N; i++) out.push(i <= L ? espiral(i, n, dr) : [ex + tx * (i - L) * paso, ey + ty * (i - L) * paso]);
  return { out, dr };
}
const aPantalla = (st, x, y) => [(x - 500 + st.camX) * st.zoom + 500, (y - 310 + st.camY) * st.zoom + 310];

export default {
  W: 1000, H: 620,
  descripcion: 'La recta de los enteros enrollándose en una espiral de siete radios: los días de la semana.',
  estado: () => ({ n: 7, intro: 0, w: 0, camX: -340, camY: 100, zoom: 1.1, dias: 0, radios: 0, claseA: 0, clase: 2, eq: 0, hover: -1 }),
  leyendas: {
    'La recta': 'Hoy es <span class="v">lunes</span>, el día 0. ¿Qué día será el día <span class="o">100</span>? Los nombres se repiten cada <span class="c">7</span>.',
    'Enrollar': 'Enrollamos la recta en una espiral en la que cada vuelta tiene exactamente <span class="c">7</span> números.',
    'Los radios': 'Cada <span class="c">radio</span> es un resto: 0, 1, …, 6. Un número cae en el radio de su resto al dividir entre 7.',
    'La misma hora': '2, 9, 16, 23, … todos en el radio 2. Entre dos de ellos hay vueltas completas: su diferencia es un múltiplo de 7.',
    'Congruencia': 'Eso es $a \\equiv b \\pmod n$: caer en el mismo radio. $100 = 14 \\cdot 7 + 2$, así que el día 100 es <span class="o">miércoles</span>.',
  },
  leyendaTocar: 'Cambia <span class="c">n</span>: la espiral gira hasta formar sus nuevos radios. Pasa el ratón por un número y haz clic para ver toda su clase.',
  linea(tl, st) {
    tl.addLabel('La recta')
      .to(st, { intro: 1, duration: 2.2, ease: 'power2.out' })
      .to(st, { dias: 1, duration: 0.8 }, '-=0.6')
      .to({}, { duration: 2.2 })
      .addLabel('Enrollar')
      .to(st, { dias: 0, duration: 0.5 }, 'Enrollar')
      .to(st, { w: 1, duration: 6, ease: 'power2.inOut' }, 'Enrollar')
      .to(st, { camX: 0, camY: 0, zoom: 1, duration: 6, ease: 'power3.inOut' }, 'Enrollar')
      .to({}, { duration: 0.6 })
      .addLabel('Los radios')
      .to(st, { radios: 1, duration: 1.8, ease: 'power2.out' })
      .to({}, { duration: 1.6 })
      .addLabel('La misma hora')
      .to(st, { claseA: 1, duration: 1.6, ease: 'power2.inOut' })
      .to({}, { duration: 2.2 })
      .addLabel('Congruencia')
      .to(st, { camX: -170, zoom: 0.84, duration: 1.4, ease: 'power3.inOut' }, 'Congruencia')
      .to(st, { eq: 1, duration: 1.2, ease: 'power2.out' }, 'Congruencia+=1.05')
      .to({}, { duration: 2.4 });
  },
  pintar(ctx, st, t, dt, P) {
    const { out, dr } = posiciones(st), n = st.n, nEnt = Math.round(n), nitido = clamp(1 - Math.abs(n - nEnt) * 3), clase = mod(st.clase, nEnt);
    const semana = nEnt === 7;
    P.posiciones = out;
    ctx.save(); ctx.translate(500, 310); ctx.scale(st.zoom, st.zoom); ctx.translate(-500 + st.camX, -310 + st.camY);
    // radios: solo nítidos cuando n es entero
    const rMax = R0 + dr * ((N - 1) / n) + 14;
    for (let h = 0; h < nEnt; h++) {
      const th = -Math.PI / 2 + TAU * h / n, es = h === clase && st.claseA > 0;
      ctx.strokeStyle = es ? rgba(COL.oro, (0.6 * st.claseA + 0.15 * st.radios) * nitido) : rgba(COL.cian, 0.2 * st.radios * nitido);
      ctx.lineWidth = es ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(CX + (R0 - 24) * Math.cos(th), CY + (R0 - 24) * Math.sin(th)); ctx.lineTo(CX + rMax * Math.cos(th), CY + rMax * Math.sin(th)); ctx.stroke();
      // nombre del radio, por fuera
      const a = st.radios * nitido, cs = Math.cos(th), lx = CX + (rMax + 12) * cs, ly = CY + (rMax + 12) * Math.sin(th) + 5 + 8 * Math.sin(th);
      const col = es ? mezcla(COL.cian, COL.oro, st.claseA) : COL.cian, al = cs > 0.3 ? 'left' : cs < -0.3 ? 'right' : 'center';
      rotulo(ctx, semana ? `${h} · ${letra(13, 'dia') > 13 ? DIAS[h].slice(0, 3) : DIAS[h]}` : h, /* en el teléfono, «mié»: así la letra puede crecer */ lx, ly, col, semana ? 13 : 15, al, 700, a);
    }
    // el hilo de la recta
    const alfaN = (i) => clamp((st.intro * 1.3 - i / N) * 5);
    ctx.strokeStyle = rgba(COL.gris, 0.3); ctx.lineWidth = 1.2; ctx.beginPath();
    let empezado = false;
    out.forEach(([x, y], i) => { if (alfaN(i) <= 0) return; if (empezado) ctx.lineTo(x, y); else { ctx.moveTo(x, y); empezado = true; } });
    ctx.stroke();
    // semanas bajo la recta, antes de enrollar
    if (st.dias > 0) {
      const a = st.dias * clamp(1 - st.w * 5);
      for (let s = 0; s * 7 + 6 < N; s++) {
        const p0 = out[s * 7], p1 = out[s * 7 + 6], y = p0[1] + 44;
        if (aPantalla(st, p1[0], 0)[0] > 960) break;
        ctx.strokeStyle = rgba(COL.cian, 0.5 * a); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(p0[0] - 12, y - 6); ctx.lineTo(p0[0] - 12, y); ctx.lineTo(p1[0] + 12, y); ctx.lineTo(p1[0] + 12, y - 6); ctx.stroke();
        rotulo(ctx, `semana ${s + 1}`, (p0[0] + p1[0]) / 2, y + 18, COL.cian, 12, 'center', 600, a);
      }
      rotulo(ctx, 'hoy', out[0][0], out[0][1] - 24, COL.oro, 13, 'center', 600, a);
    }
    // los números
    out.forEach(([x, y], i) => {
      const a = alfaN(i); if (a <= 0) return;
      const [sx, sy] = aPantalla(st, x, y); if (sx < 18 || sx > 982 || sy < 18 || sy > 602) return; // fuera de cuadro
      const enClase = mod(i, nEnt) === clase, foco = st.claseA * nitido;
      const c = enClase ? mezcla(COL.violeta, COL.oro, foco) : COL.violeta;
      if (i === st.hover) brillo(ctx, x, y, 32, COL.cian, 0.35);
      cuenta(ctx, x, y, 12.5 * (0.6 + 0.4 * suave(a * 1.5)), c, a * (enClase ? 1 : 1 - 0.6 * foco), i, enClase ? foco * 0.7 : 0);
      if (st.dias > 0 && i < N) rotulo(ctx, INI[i % 7], x, y + 27, i % 7 === 0 ? COL.cian : COL.gris, 11, 'center', 600, a * st.dias * clamp(1 - st.w * 5));
    });
    ctx.restore();
    // la congruencia escrita, con números reales de la clase, en el hueco que deja la cámara a la derecha
    if (st.eq > 0) {
      const miembros = []; for (let i = clase; i < N && miembros.length < 4; i += nEnt) miembros.push(i);
      const ultimo = semana && clase === 2 ? 100 : miembros[3] + nEnt * 3, q = (ultimo - clase) / nEnt, x = 700;
      rotulo(ctx, 'LA MISMA HORA', x, 236, COL.gris, 11, 'left', 600, st.eq);
      rotulo(ctx, miembros.join(' ≡ '), x, 268, COL.oro, 19, 'left', 600, st.eq);
      rotuloColores(ctx, [[`≡ … ≡ ${ultimo}`, COL.oro], [`  (mod ${nEnt})`, COL.cian]], x, 298, 19, 600, st.eq);
      rotulo(ctx, 'porque la diferencia', x, 340, COL.gris, 13, 'left', 400, st.eq);
      rotulo(ctx, `${ultimo} − ${clase} = ${ultimo - clase} = ${q} · ${nEnt}`, x, 366, COL.texto, 16, 'left', 600, st.eq);
      rotulo(ctx, `son ${q} vueltas completas`, x, 390, COL.gris, 13, 'left', 400, st.eq);
      if (semana && clase === 2) rotulo(ctx, 'el día 100 es miércoles', x, 432, COL.oro, 16, 'left', 600, st.eq);
    }
    // el número bajo el ratón
    if (st.hover >= 0) {
      const [x, y] = out[st.hover], [sx, sy] = aPantalla(st, x, y);
      globo(ctx, `${st.hover} = ${Math.floor(st.hover / nEnt)} · ${nEnt} + ${mod(st.hover, nEnt)}`, sx, sy - 30, 1000);
    }
    if (st.modo === 'tocar') rotulo(ctx, `n = ${nEnt}`, 976, 604, COL.cian, 18, 'right', 600);
  },
  tocar: {
    entrar(st, P) { P.decir('<b>Reto:</b> si hoy es lunes, ¿qué día será dentro de <b>1000</b> días? Con <b>n = 7</b>, haz clic en un número que caiga en ese día.'); },
    salir(st) { st.hover = -1; },
    mover(x, y, st, P) {
      const [vx, vy] = [(x - 500) / st.zoom + 500 - st.camX, (y - 310) / st.zoom + 310 - st.camY];
      st.hover = -1; let mejor = 16;
      (P.posiciones ?? []).forEach(([px, py], i) => { const d = Math.hypot(px - vx, py - vy); if (d < mejor) { mejor = d; st.hover = i; } });
    },
    abajo(x, y, st, P) {
      if (st.hover < 0) return;
      const n = Math.round(st.n), r = mod(st.hover, n);
      st.clase = r; st.anima({ claseA: 1, duration: 0.5, ease: 'power2.out' });
      if (n === 7) P.decir(r === 1000 % 7 ? `<b class="o">¡Eso es!</b> $1000 = 142 \\cdot 7 + 6$: resto 6, <b>domingo</b>. Sin contar los mil días.` : `El ${st.hover} cae en ${DIAS[r]}. Pista: ¿qué resto deja 1000 al dividir entre 7?`);
    },
    panel(div, st) {
      div.innerHTML = '<span class="etq">vueltas de</span><button type="button" class="menos" aria-label="Restar 1 a n">−</button><span class="valor">7</span><button type="button" class="mas" aria-label="Sumar 1 a n">+</button><span class="etq">números</span>';
      const v = div.querySelector('.valor');
      const cambiar = (d) => { const o = clamp(Math.round(st.n) + d, 3, 16); v.textContent = o; st.anima({ n: o, duration: 1.6, ease: 'power3.inOut' }); };
      div.querySelector('.menos').addEventListener('click', () => cambiar(-1));
      div.querySelector('.mas').addEventListener('click', () => cambiar(1));
    },
  },
};
