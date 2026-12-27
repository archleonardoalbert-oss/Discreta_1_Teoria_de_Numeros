// Película 3-5 · Fermat con collares: los 32 collares de 5 cuentas en dos colores se agrupan en carruseles de
// collares que son el mismo girado. Con p = 5 primo, cada carrusel tiene exactamente 5: 2⁵ − 2 = 5 · 6.
import { COL, rgba, clamp, lerp, cubica, rotulo, rotuloColores, relevo } from '../../motor/pinceles.js';

const COLORES = [COL.violeta, COL.cian, COL.texto];
const TAU = Math.PI * 2;

/** Todos los collares de p cuentas con a colores, agrupados en órbitas (carruseles) por rotación. */
export function carruseles(p, a) {
  const total = a ** p, visto = new Uint8Array(total), orbitas = [];
  const cuentas = (x) => { const d = []; for (let k = 0; k < p; k++) { d.push(x % a); x = Math.floor(x / a); } return d; };
  const valor = (d) => d.reduceRight((s, v) => s * a + v, 0);
  for (let x = 0; x < total; x++) {
    if (visto[x]) continue;
    const miembros = []; let d = cuentas(x);
    for (let j = 0; j < p; j++) { const v = valor(d); if (visto[v]) break; visto[v] = 1; miembros.push(d); d = [...d.slice(1), d[0]]; }
    orbitas.push(miembros);
  }
  return orbitas;
}

/** Dibuja un collar con su cuenta 0 arriba girada `psi`. */
function collar(ctx, x, y, cuentas, r, psi, alfa, borde) {
  if (alfa <= 0.01) return;
  const p = cuentas.length, rb = Math.max(2.2, Math.min(r * 0.27, (Math.PI * r) / p * 0.62));
  ctx.strokeStyle = rgba(borde ?? COL.gris, 0.45 * alfa); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  cuentas.forEach((c, k) => {
    const t = -Math.PI / 2 + (k * TAU) / p + psi;
    ctx.fillStyle = rgba(COLORES[c], 0.95 * alfa); ctx.beginPath(); ctx.arc(x + Math.cos(t) * r, y + Math.sin(t) * r, rb, 0, TAU); ctx.fill();
  });
}

/** Un carrusel: los miembros j en un aro, cada uno girado j pasos, todo girando `giro`. */
function carrusel(ctx, cx, cy, orbita, p, R, r, giro, alfa, corto, nombre = true) {
  const n = orbita.length;
  if (n === 1) { collar(ctx, cx, cy, orbita[0], r, 0, alfa); if (nombre) rotulo(ctx, 'quieto', cx, cy + r + 18, COL.gris, 11, 'center', 600, alfa); return; }
  ctx.strokeStyle = rgba(corto ? COL.rosa : COL.gris, (corto ? 0.6 : 0.25) * alfa); ctx.lineWidth = 1; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  orbita.forEach((d, j) => {
    const a = -Math.PI / 2 + (j * TAU) / n + giro;
    collar(ctx, cx + Math.cos(a) * R, cy + Math.sin(a) * R, d, r, (j * TAU) / p + giro, alfa, corto ? COL.rosa : null);
  });
  if (corto && nombre) rotulo(ctx, `se repite en ${n}`, cx, cy + R + r + 16, COL.rosa, 11, 'center', 600, alfa);
}

const O5 = carruseles(5, 2), O6 = carruseles(6, 2);
const GRID = (i) => [115 + (i % 8) * 110, 150 + Math.floor(i / 8) * 115];
const largos5 = O5.filter((o) => o.length > 1);
const RUEDA5 = (k) => [220 + (k % 3) * 280, 200 + Math.floor(k / 3) * 250];

export default {
  W: 1000, H: 620,
  descripcion: 'Los 32 collares de 5 cuentas en dos colores se agrupan en 6 carruseles de 5 que giran, más 2 collares de un solo color quietos: 2⁵ − 2 = 5 · 6.',
  estado: () => ({ p: 5, a: 2, gancho: 0, todos: 0, agrupa: 0, gira: 0, seis: 0, poster: 0, giro: 0, mio: [1, 0, 0, 0, 0] }),
  leyendas: {
    'Gancho': '$2^5 - 2 = 30$ es múltiplo de 5. Pero $2^6 - 2 = 62$ no es múltiplo de 6. ¿Por qué los primos?',
    'Todos': 'Los $2^5 = 32$ collares de 5 cuentas con dos colores, en una rejilla.',
    'El giro': 'Los collares que son el mismo girado se juntan en <b>carruseles</b> y empiezan a girar a la vez: al avanzar un puesto, cada collar se convierte en el siguiente. Hay 6 carruseles de 5. Los 2 de un solo color se quedan quietos.',
    'Con 6': 'Con 6 cuentas aparecen <span class="r">carruseles cortos</span>, de 2 o de 3, que se repiten antes de tiempo: $64 - 2 = 62 = 9 \\cdot 6 + 2 \\cdot 3 + 1 \\cdot 2$. Ahí se rompe la cuenta.',
    'Póster': 'Con $p$ primo ningún collar se repite antes de $p$ giros: $a^p - a = p \\cdot (\\text{número de carruseles})$. Es el pequeño teorema de Fermat.',
  },
  leyendaTocar: 'Haz clic en las cuentas de tu collar para cambiarlas de color: el carrusel en el que vive se rodea de <span class="o">oro</span>. Los carruseles cortos salen en rosa.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { gancho: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 2.4 })
      .addLabel('Todos').to(st, { gancho: 0, duration: 0.6 }).to(st, { todos: 1, duration: 2, ease: 'power2.out' }).to({}, { duration: 1.6 })
      .addLabel('El giro').to(st, { agrupa: 1, duration: 3, ease: 'power3.inOut' }).to(st, { gira: 1, duration: 1.2 }).to({}, { duration: 4 })
      .addLabel('Con 6').to(st, { seis: 1, duration: 1.6, ease: 'power2.inOut' }).to({}, { duration: 5.5 })
      .addLabel('Póster').to(st, { seis: 0, poster: 1, duration: 1.6, ease: 'power2.inOut' }).to({}, { duration: 2.4 });
  },
  pintar(ctx, st, t, dt) {
    const tocar = st.modo === 'tocar';
    st.giro = (st.giro + (dt || 0) * 0.55 * (tocar ? 1 : st.gira)) % (TAU * 60);
    if (tocar) return pintarTocar(ctx, st);
    if (st.gancho > 0) {
      rotuloColores(ctx, [['2⁵ − 2 = 30 = ', COL.texto], ['5', COL.oro], [' · 6', COL.texto]], 500, 260, 30, 600, st.gancho, 'center');
      rotuloColores(ctx, [['2⁶ − 2 = 62', COL.texto], ['  no es múltiplo de 6', COL.rosa]], 500, 330, 22, 600, st.gancho, 'center');
    }
    const [sale, entra] = relevo(st.seis), a5 = st.todos * sale, g = cubica(st.agrupa);
    if (a5 > 0.01) {
      let idx = 0; const pos = new Map();
      for (let x = 0; x < 32; x++) pos.set(x, GRID(x));
      O5.forEach((o, k) => {
        const largo = o.length > 1, kk = largos5.indexOf(o), [cx, cy] = largo ? RUEDA5(kk) : [k === 0 ? 60 : 940, 330];
        o.forEach((d, j) => {
          const v = d.reduceRight((s, b) => s * 2 + b, 0), [gx, gy] = pos.get(v);
          const ang = -Math.PI / 2 + (j * TAU) / o.length + st.giro, R = 78;
          const tx = largo ? cx + Math.cos(ang) * R : cx, ty = largo ? cy + Math.sin(ang) * R : cy;
          const x = lerp(gx, tx, g), y = lerp(gy, ty, g), psi = lerp(0, largo ? (j * TAU) / 5 + st.giro : 0, g);
          collar(ctx, x, y, d, 24, psi, a5 * clamp(st.todos * 3 - (idx++ / 32) * 2));
        });
        if (g > 0.9 && largo) { ctx.strokeStyle = rgba(COL.gris, 0.25 * a5 * (g - 0.9) * 10); ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.arc(cx, cy, 78, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
        if (g > 0.9 && !largo) rotulo(ctx, 'quieto', cx, cy + 44, COL.gris, 11, 'center', 600, a5 * (g - 0.9) * 10);
      });
      rotuloColores(ctx, [['2⁵ − 2 = 30 = ', COL.texto], ['6 carruseles × 5', COL.oro]], 500, 52, 20, 600, a5 * Math.max(st.gira, st.poster), 'center');
    }
    if (st.seis > 0) {
      const lista = [...O6].sort((x, y) => y.length - x.length);
      lista.forEach((o, k) => {
        const cx = 120 + (k % 5) * 190, cy = 150 + Math.floor(k / 5) * 170, corto = o.length > 1 && o.length < 6;
        carrusel(ctx, cx, cy, o, 6, 52, 15, st.giro, entra, corto);
      });
      rotuloColores(ctx, [['2⁶ − 2 = 62 = 9 · 6 + ', COL.texto], ['2 · 3 + 1 · 2', COL.rosa]], 500, 44, 20, 600, entra, 'center');
    }
    if (st.poster > 0) rotuloColores(ctx, [['p primo  ⇒  ', COL.texto], ['aᵖ − a = p · (carruseles)', COL.oro]], 500, 600, 20, 600, st.poster, 'center');
  },
  tocar: {
    entrar(st, P) { P.decir('<b>Reto:</b> con 7 cuentas y 3 colores, ¿cuántos carruseles de 7 hay? Calcúlalo y escríbelo <b>antes</b> de mirar.'); },
    salir(st) { Object.assign(st, { p: 5, a: 2, mio: [1, 0, 0, 0, 0], comprobado: false }); },
    abajo(x, y, st, P) {
      const k = st.mio.findIndex((_, i) => { const [bx, by] = cuentaMia(i, st.p); return Math.hypot(bx - x, by - y) < 24; });
      if (k < 0) return;
      st.mio = st.mio.map((c, i) => (i === k ? (c + 1) % st.a : c));
      const n = orbitaDe(st.mio).length;
      P.decir(n === 1 ? 'Un collar de un solo color es siempre el mismo al girarlo: se queda <b>quieto</b>.' : n === st.p ? `Tu collar tarda los ${st.p} giros en repetirse: vive en un carrusel de ${st.p}.` : `Tu collar se repite a los <b>${n}</b> giros, antes de los ${st.p}: vive en un carrusel <span class="r">corto</span>.`);
    },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">cuentas</span><button type="button" data-v="p-">−</button><span class="valor vp">5</span><button type="button" data-v="p+">+</button></div><div class="fila"><span class="etq">colores</span><button type="button" data-v="a-">−</button><span class="valor va">2</span><button type="button" data-v="a+">+</button></div><div class="fila"><span class="etq">tu cuenta</span><input type="number" class="tuya" min="0" style="width:5em"><button type="button" class="ok">comprobar</button></div>';
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        const k = bt.dataset.v[0]; st[k] = clamp(st[k] + (bt.dataset.v[1] === '+' ? 1 : -1), k === 'p' ? 2 : 2, k === 'p' ? 9 : 3);
        div.querySelector(`.v${k}`).textContent = st[k]; st.mio = Array.from({ length: st.p }, (_, i) => (i ? 0 : 1)); st.comprobado = false;
      }));
      div.querySelector('.ok').addEventListener('click', () => {
        const v = +div.querySelector('.tuya').value, O = carruseles(st.p, st.a), largos = O.filter((o) => o.length === st.p).length;
        st.comprobado = true;
        if (st.p === 7 && st.a === 3 && v === 312) P.decir('<b class="o">¡Eso es!</b> $(3^7 - 3) / 7 = 2184 / 7 = 312$ carruseles de 7, más los 3 collares de un solo color.');
        else P.decir(`Con ${st.p} cuentas y ${st.a} colores hay <b>${largos}</b> carruseles de ${st.p}${v === largos ? ': ¡bien contado!' : ''}.`);
      });
    },
  },
};

/** Las rotaciones distintas de un collar. */
function orbitaDe(d) { const o = [d]; for (let q = [...d.slice(1), d[0]]; q.join() !== d.join(); q = [...q.slice(1), q[0]]) o.push(q); return o; }
const cuentaMia = (i, p) => { const t = -Math.PI / 2 + (i * TAU) / p; return [140 + Math.cos(t) * 78, 310 + Math.sin(t) * 78]; };

function pintarTocar(ctx, st) {
  const clave = `${st.p}-${st.a}`; if (st._clave !== clave) { st._clave = clave; st._O = carruseles(st.p, st.a); }
  const O = st._O, total = st.a ** st.p, mono = st.a, MAX = 20, muchos = O.length > MAX && !st.comprobado;
  const tam = {}; O.forEach((o) => { if (o.length > 1) tam[o.length] = (tam[o.length] || 0) + 1; });
  const partes = Object.entries(tam).sort((x, y) => y[0] - x[0]).map(([n, k]) => `${k} · ${n}`).join(' + '), primo = Object.keys(tam).every((n) => +n === st.p);
  rotuloColores(ctx, [[`${st.a}${'⁰¹²³⁴⁵⁶⁷⁸⁹'[st.p]} − ${st.a} = ${total - mono} = `, COL.texto], [muchos ? '?' : partes, primo ? COL.oro : COL.rosa]], 500, 40, 18, 600, 1, 'center');
  // tu collar, grande, con sus cuentas que se pueden pulsar
  ctx.strokeStyle = rgba(COL.gris, 0.6); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(140, 310, 78, 0, TAU); ctx.stroke();
  st.mio.forEach((c, i) => { const [x, y] = cuentaMia(i, st.p); ctx.fillStyle = rgba(COL.tinta, 1); ctx.beginPath(); ctx.arc(x, y, 19, 0, TAU); ctx.fill(); ctx.fillStyle = rgba(COLORES[c], 0.9); ctx.beginPath(); ctx.arc(x, y, 16, 0, TAU); ctx.fill(); });
  rotulo(ctx, 'tu collar', 140, 440, COL.texto, 15, 'center', 600, 1);
  // los carruseles: el tuyo, el primero y rodeado de oro
  const mia = orbitaDe(st.mio), claves = new Set(mia.map((d) => d.join())), otros = O.filter((o) => !claves.has(o[0].join())).sort((x, y) => y.length - x.length);
  const ver = [mia, ...otros].slice(0, MAX), cols = 5, filas = Math.ceil(ver.length / cols), ch = Math.min(170, 480 / filas), R = Math.min(48, ch * 0.29), r = Math.max(6, Math.min(15, R * 0.32));
  ver.forEach((o, k) => {
    const cx = 345 + (k % cols) * 143, cy = 85 + ch / 2 + Math.floor(k / cols) * ch, n = o.length;
    if (k === 0) { ctx.strokeStyle = rgba(COL.oro, 0.9); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, (n === 1 ? 0 : R) + r + 9, 0, TAU); ctx.stroke(); }
    carrusel(ctx, cx, cy, o, st.p, R, r, st.giro, 1, n > 1 && n < st.p, ch > 130);
  });
  if (O.length > MAX) rotulo(ctx, `… y ${O.length - MAX} más`, 630, 604, COL.gris, 14, 'center', 600, 1);
}
