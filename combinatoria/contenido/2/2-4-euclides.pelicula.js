// Película 2-4 · Algoritmo de Euclides: cortar los cuadrados más grandes posibles, bucear en la espiral que dejan y
// soltar la baldosa final, que cubre el suelo entero: es el mcd.
import { COL, TAU, MONO, rgba, clamp, brillo, rotulo } from '../../motor/pinceles.js';

const VX = 24, VY = 40, VW = 650, VH = 520, VCX = VX + VW / 2, VCY = VY + VH / 2;
function geometria(a, b) {
  const cuadrados = [], pasos = []; let r = { x: 0, y: 0, w: a, h: b };
  while (r.w > 0 && r.h > 0) {
    const horizontal = r.w >= r.h, lado = horizontal ? r.h : r.w, largo = horizontal ? r.w : r.h, q = Math.floor(largo / lado);
    const desde = cuadrados.length;
    for (let i = 0; i < q; i++) cuadrados.push(horizontal ? { x: r.x + i * lado, y: r.y, s: lado, paso: pasos.length } : { x: r.x, y: r.y + i * lado, s: lado, paso: pasos.length });
    pasos.push({ mayor: largo, menor: lado, q, resto: largo - q * lado, rect: { ...r }, desde, hasta: cuadrados.length });
    r = horizontal ? { x: r.x + q * lado, y: r.y, w: r.w - q * lado, h: r.h } : { x: r.x, y: r.y + q * lado, w: r.w, h: r.h - q * lado };
  }
  const g = cuadrados[cuadrados.length - 1].s, ult = cuadrados[cuadrados.length - 1];
  return { a, b, cuadrados, pasos, g, centro: [ult.x + g / 2, ult.y + g / 2] };
}
const encuadre = (r, margen = 1.14) => { const s = Math.min(VW / (r.w * margen), VH / (r.h * margen)); return { cx: r.x + r.w / 2, cy: r.y + r.h / 2, lz: Math.log(s) }; };
// récord de divisiones con a, b < 100
let RECORD = 0; for (let a = 1; a < 100; a++) for (let b = 1; b <= a; b++) { let x = a, y = b, k = 0; while (y) { [x, y] = [y, x % y]; k++; } RECORD = Math.max(RECORD, k); }

let G = geometria(3088, 456);
const inicio = encuadre({ x: 0, y: 0, w: G.a, h: G.b });

const leyendas = {
  'El suelo': 'Un suelo de <span class="v">3088 × 456</span>. Queremos cubrirlo con baldosas cuadradas iguales, lo más grandes posible, sin cortar ninguna.',
  'Cortar': 'Cortamos tantos cuadrados de <span class="c">456</span> como quepan: 6. Queda una franja de 352 × 456. Y repetimos con lo que queda.',
  'Bucear': 'Cada corte deja un rectángulo más pequeño. La cámara lo sigue hacia dentro de la espiral.',
  'La baldosa': 'El último cuadrado mide <span class="o">8</span> y encaja justo en el anterior: el algoritmo termina.',
  'La inundación': 'La baldosa de 8 cabe en cada cuadrado de la espiral… y por tanto en todo el suelo. Es el <span class="o">mcd</span>.',
  'Póster': '<span class="o">(a, b) = (b, r)</span>: quitar cuadrados de lado b no cambia lo que miden en común.',
};

const def = {
  W: 1000, H: 620,
  descripcion: 'Un suelo de 3088 por 456 que se corta en cuadrados cada vez más pequeños hasta la baldosa de 8, que después lo cubre entero.',
  estado: () => ({ suelo: 0, cut: 0, filas: 0, ...inicio, baldosa: 0, lr: Math.log(4), flood: 0, cadena: 0, cota: 0 }),
  leyendas,
  leyendaTocar: 'Arrastra los números del panel para cambiar el suelo. «Cortar» avanza un paso; «Inundar» suelta la baldosa.',
  linea(tl, st) {
    tl.addLabel('El suelo').to(st, { suelo: 1, duration: 1.4, ease: 'power2.out' }).to(st, { cota: 1, duration: .8 }, '-=.4').to({}, { duration: 1.2 });
    G.pasos.forEach((p, i) => {
      if (i === 0) tl.addLabel('Cortar');
      if (i === 2) tl.addLabel('Bucear');
      const dur = Math.min(2.2, .35 + .28 * p.q);
      tl.to(st, { cut: p.hasta, duration: dur, ease: 'power1.inOut' });
      tl.to(st, { filas: i + 1, duration: .3 }, '<.1');
      if (i === 0) tl.to(st, { cota: 0, duration: .4 });
      if (i < G.pasos.length - 1) { const e = encuadre(G.pasos[i + 1].rect); tl.to(st, { ...e, duration: i < 2 ? 1.5 : 1.25, ease: 'power3.inOut' }, '+=.25'); }
    });
    tl.addLabel('La baldosa', '+=.3').to(st, { baldosa: 1, duration: .9, ease: 'back.out(2)' }).to({}, { duration: 1.2 });
    tl.addLabel('La inundación')
      .to(st, { flood: 1, duration: .3 }, 'La inundación')
      .to(st, { ...inicio, duration: 4.6, ease: 'power2.in' }, 'La inundación')
      .to(st, { lr: Math.log(Math.hypot(G.a, G.b) * 1.05), duration: 4.6, ease: 'power2.in' }, 'La inundación')
      .to({}, { duration: .8 });
    tl.addLabel('Póster').to(st, { cadena: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 1.4 });
  },
  pintar(ctx, st, t, dt) {
    const s = Math.exp(st.lz), X = (x) => VCX + (x - st.cx) * s, Y = (y) => VCY + (y - st.cy) * s;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 690, 620); ctx.clip();
    // el suelo
    ctx.strokeStyle = rgba(COL.gris, .55 * st.suelo); ctx.lineWidth = 1.2; ctx.strokeRect(X(0), Y(0), G.a * s, G.b * s);
    ctx.fillStyle = rgba(COL.violeta, .03 * st.suelo); ctx.fillRect(X(0), Y(0), G.a * s, G.b * s);
    // inundación de baldosas doradas
    if (st.flood > 0 || st.baldosa > 0) {
      const rho = st.flood > 0 ? Math.exp(st.lr) : 0, [ox, oy] = G.centro, g = G.g, gp = g * s;
      ctx.fillStyle = rgba(COL.oro, .16); ctx.strokeStyle = rgba(COL.oro, .5); ctx.lineWidth = .8;
      const rejilla = new Path2D();
      for (let j = 0; j * g < G.b; j++) {
        const yc = j * g + g / 2, dy = yc - oy; if (Math.abs(dy) > rho) continue;
        const half = Math.sqrt(rho * rho - dy * dy), i0 = Math.max(0, Math.floor((ox - half) / g)), i1 = Math.min(G.a / g, Math.ceil((ox + half) / g));
        if (i1 <= i0) continue;
        const x0 = X(i0 * g), x1 = X(i1 * g), y0 = Y(j * g);
        if (x1 < 0 || x0 > 690 || y0 > 620 || y0 + gp < 0) continue;
        ctx.fillRect(x0, y0, x1 - x0, gp);
        if (gp >= 5) { const a0 = Math.max(i0, Math.floor((st.cx - VW / 2 / s) / g)), a1 = Math.min(i1, Math.ceil((st.cx + VW / 2 / s) / g) + 1); for (let i = a0; i < a1; i++) rejilla.rect(X(i * g), y0, gp, gp); }
      }
      if (gp >= 5) ctx.stroke(rejilla);
      if (st.flood > 0 && st.flood < 1.01 && rho < Math.hypot(G.a, G.b)) { ctx.strokeStyle = rgba(COL.oro, .7); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(ox), Y(oy), rho * s, 0, TAU); ctx.stroke(); brillo(ctx, X(ox), Y(oy), Math.min(400, rho * s), COL.oro, .08); }
    }
    // cuadrados cortados
    G.cuadrados.forEach((c, j) => {
      const r = clamp(st.cut - j); if (r <= 0) return;
      const x = X(c.x), y = Y(c.y), w = c.s * s;
      if (x > 700 || y > 630 || x + w < -10 || y + w < -10) return;
      ctx.fillStyle = rgba(COL.violeta, .07 * r * (1 - st.flood)); ctx.fillRect(x, y, w, w);
      ctx.strokeStyle = rgba(st.flood > 0 ? COL.oro : COL.cian, .7 * r); ctx.lineWidth = 1.2; ctx.strokeRect(x, y, w, w);
      if (r < 1) { const f = Math.sin(r * Math.PI); ctx.strokeStyle = rgba(COL.texto, .9 * f); ctx.lineWidth = 2.5; const p = G.pasos[c.paso], hor = p.rect.w >= p.rect.h; ctx.beginPath(); if (hor) { ctx.moveTo(x + w, y - 8); ctx.lineTo(x + w, y + w + 8); } else { ctx.moveTo(x - 8, y + w); ctx.lineTo(x + w + 8, y + w); } ctx.stroke(); }
      if (w > 46 && x + w / 2 > 40 && x + w / 2 < 650 && y + w / 2 > 20 && y + w / 2 < 600) rotulo(ctx, c.s, x + w / 2, y + w / 2 + 6, COL.violeta, Math.min(22, w / 4), 'center', 600, r * .9);
    });
    // lo que queda por cortar
    const k = Math.min(G.pasos.length - 1, Math.floor(st.filas)), resto = G.pasos[k]?.rect;
    if (resto && st.baldosa < 1 && st.cut < G.cuadrados.length) { ctx.setLineDash([5, 5]); ctx.strokeStyle = rgba(COL.oro, .5); ctx.lineWidth = 1.4; ctx.strokeRect(X(resto.x), Y(resto.y), resto.w * s, resto.h * s); ctx.setLineDash([]); }
    // la baldosa final
    if (st.baldosa > 0) { const u = G.cuadrados[G.cuadrados.length - 1], x = X(u.x), y = Y(u.y), w = u.s * s; brillo(ctx, x + w / 2, y + w / 2, Math.max(24, w * .7), COL.oro, .2 * st.baldosa * (1 - st.flood)); ctx.strokeStyle = rgba(COL.oro, st.baldosa); ctx.lineWidth = 2.4; ctx.strokeRect(x, y, w, w); if (w > 30 && st.flood < .5) rotulo(ctx, G.g, x + w / 2, y + w / 2 + 8, COL.oro, Math.min(28, w / 3), 'center', 600, st.baldosa); }
    ctx.restore();
    // cotas del suelo
    if (st.cota > 0 && X(0) - 10 > 50) { rotulo(ctx, `${G.a}`, X(G.a / 2), Y(G.b) + 26, COL.violeta, 16, 'center', 600, st.cota); rotulo(ctx, `${G.b}`, X(0) - 10, Y(G.b / 2) + 5, COL.violeta, 16, 'right', 600, st.cota); }
    // la tabla
    ctx.strokeStyle = rgba(COL.gris, .25); ctx.beginPath(); ctx.moveTo(700, 30); ctx.lineTo(700, 590); ctx.stroke();
    rotulo(ctx, 'DIVISIONES', 724, 60, COL.gris, 11, 'left', 600);
    G.pasos.forEach((p, i) => {
      const a = clamp(st.filas - i); if (a <= 0) return;
      const y = 96 + i * 34, actual = i === Math.min(G.pasos.length - 1, Math.ceil(st.filas) - 1) && st.baldosa < .5;
      if (actual) { ctx.fillStyle = rgba(COL.oro, .07); ctx.fillRect(712, y - 22, 280, 32); }
      ctx.globalAlpha = a; ctx.font = `600 15px ${MONO}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      const partes = [[`${p.mayor}`, COL.texto], [' = ', COL.gris], [`${p.q}`, COL.texto], ['·', COL.gris], [`${p.menor}`, COL.cian], [' + ', COL.gris], [`${p.resto}`, p.resto === 0 ? COL.gris : COL.oro]];
      let x = 724; partes.forEach(([txt, c]) => { ctx.fillStyle = rgba(c); ctx.fillText(txt, x, y); x += ctx.measureText(txt).width; });
      ctx.globalAlpha = 1;
    });
    if (st.cadena > 0) {
      const y0 = 96 + G.pasos.length * 34 + 26;
      rotulo(ctx, `(${G.a}, ${G.b})`, 724, y0, COL.texto, 15, 'left', 600, st.cadena);
      G.pasos.slice(0, -1).forEach((p, i) => rotulo(ctx, `= (${p.menor}, ${p.resto})`, 740, y0 + 24 * (i + 1), COL.texto, 14, 'left', 400, clamp(st.cadena * 3 - i * .3)));
      rotulo(ctx, `= ${G.g}`, 740, y0 + 24 * G.pasos.length, COL.oro, 22, 'left', 600, clamp(st.cadena * 2 - 1));
    }
    if (st.cadena > 0 && G.a % G.g === 0) { const fx = G.a / G.g, fy = G.b / G.g; rotulo(ctx, `${fx} × ${fy} = ${(fx * fy).toLocaleString('es')} baldosas de ${G.g} × ${G.g}`, X(G.a / 2), Y(G.b) + 34, COL.oro, 15, 'center', 600, st.cadena); }
    rotulo(ctx, `×${Math.exp(st.lz - inicio.lz).toFixed(st.lz - inicio.lz > 2.3 ? 0 : 1)}`, 676, 596, COL.gris, 12, 'right');
  },
  tocar: {
    entrar(st, P) { P.ponerSuelo(G.a, G.b); },
    salir(st, P) { G = geometria(3088, 456); P.tl.progress(.999).progress(1); },
    panel(div, st, P) {
      div.innerHTML = '<span class="etq">suelo</span><span class="arrastra" data-v="a" tabindex="0">3088</span><span class="etq">×</span><span class="arrastra" data-v="b" tabindex="0">456</span><button type="button" class="cortar">Cortar</button><button type="button" class="todo">Cortar todo</button><button type="button" class="inundar">Inundar</button><button type="button" class="fibo">89 × 55</button>';
      let a = 3088, b = 456, paso = 0;
      const ponerTexto = () => { div.querySelector('[data-v=a]').textContent = a; div.querySelector('[data-v=b]').textContent = b; };
      P.ponerSuelo = (na, nb) => {
        a = na; b = nb; ponerTexto(); G = geometria(a, b); paso = 0;
        window.gsap.killTweensOf(st);
        Object.assign(st, { suelo: 1, cut: 0, filas: 0, baldosa: 0, flood: 0, cadena: 0, cota: 1, lr: Math.log(4), ...encuadre({ x: 0, y: 0, w: a, h: b }) });
        const n = G.pasos.length;
        P.decir(`<b>Reto:</b> con los dos lados menores que 100, encuentra el suelo que necesita más divisiones. Este necesita <b>${n}</b>${a < 100 && b < 100 ? '' : ' (lados ≥ 100, no cuenta)'}; el récord es ${RECORD}.${a < 100 && b < 100 && n === RECORD ? ' <b class="o">¡Récord! Son números de Fibonacci consecutivos: casi todos los cocientes valen 1, el mínimo posible, y por eso los restos bajan lo más despacio que pueden.</b>' : ''}`);
      };
      const cortar = () => {
        if (paso >= G.pasos.length) return;
        const p = G.pasos[paso++];
        window.gsap.to(st, { cut: p.hasta, filas: paso, duration: Math.min(1.6, .3 + .2 * p.q), ease: 'power1.inOut' });
        if (paso < G.pasos.length) window.gsap.to(st, { ...encuadre(G.pasos[paso].rect), duration: 1, delay: .4, ease: 'power3.inOut' });
        else window.gsap.to(st, { baldosa: 1, cota: 0, duration: .8, delay: .3, ease: 'back.out(2)' });
      };
      div.querySelector('.cortar').onclick = cortar;
      div.querySelector('.todo').onclick = () => { window.gsap.killTweensOf(st); paso = G.pasos.length; Object.assign(st, { cut: G.cuadrados.length, filas: G.pasos.length, baldosa: 1, cota: 0, ...encuadre({ x: 0, y: 0, w: a, h: b }) }); };
      div.querySelector('.inundar').onclick = () => {
        paso = G.pasos.length; Object.assign(st, { cut: G.cuadrados.length, filas: G.pasos.length, baldosa: 1, cota: 0 });
        const ult = G.cuadrados[G.cuadrados.length - 1];
        Object.assign(st, encuadre({ x: ult.x - ult.s, y: ult.y - ult.s, w: ult.s * 3, h: ult.s * 3 }), { flood: 1, lr: Math.log(G.g / 2) });
        window.gsap.to(st, { ...encuadre({ x: 0, y: 0, w: a, h: b }), lr: Math.log(Math.hypot(a, b) * 1.05), duration: 3.4, ease: 'power2.in' });
        window.gsap.to(st, { cadena: 1, duration: 1, delay: 3.4 });
      };
      div.querySelector('.fibo').onclick = () => P.ponerSuelo(89, 55);
      div.querySelectorAll('.arrastra').forEach((el) => {
        let x0 = null, base = 0;
        const cambiar = (v) => { const nuevo = clamp(Math.round(v), 1, 5000); if (el.dataset.v === 'a') P.ponerSuelo(nuevo, b); else P.ponerSuelo(a, nuevo); };
        el.addEventListener('pointerdown', (e) => { x0 = e.clientX; base = el.dataset.v === 'a' ? a : b; el.setPointerCapture(e.pointerId); });
        el.addEventListener('pointermove', (e) => { if (x0 === null) return; const d = (e.clientX - x0) / 6, paso = base < 120 ? 1 : Math.max(1, Math.round(base / 60)); cambiar(base + Math.trunc(d) * paso); });
        el.addEventListener('pointerup', () => { x0 = null; });
        el.addEventListener('keydown', (e) => { const v = el.dataset.v === 'a' ? a : b; if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { cambiar(v + 1); e.preventDefault(); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { cambiar(v - 1); e.preventDefault(); } });
      });
    },
  },
};
export default def;
