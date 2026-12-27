// Película 2-5 · Euclides al revés: una balanza con dos platos, x copias de un número contra y copias del otro, siempre
// descompensada exactamente en 8. Subir por la tabla cambia las pesas, pero la aguja no se mueve de 8.
import { COL, rgba, clamp, brillo, rotulo, rotuloColores } from '../../motor/pinceles.js';

/** Filas de Euclides y la escalera de sustituciones: en cada peldaño, mcd = x·A + y·B. */
export function escalera(a, b) {
  const filas = []; let x = a, y = b;
  while (y) { filas.push({ a: x, b: y, q: Math.floor(x / y), r: x % y }); [x, y] = [y, x % y]; }
  const g = x, peldanos = [];
  // la última fila con resto no nulo: g = a − q·b
  let k = filas.length - 2;
  if (k < 0) return { filas, g, peldanos: [{ A: a, x: 0, B: b, y: 1, fila: 0 }] };
  let A = filas[k].a, cA = 1, B = filas[k].b, cB = -filas[k].q;
  peldanos.push({ A, x: cA, B, y: cB, fila: k });
  // subir: el más pequeño de la pareja (B) se sustituye por lo que vale según la fila de arriba
  for (k = k - 1; k >= 0; k--) {
    const f = filas[k]; // f.r = f.a − f.q·f.b, y f.r es el B actual
    const nA = f.a, nB = f.b, ncA = cB, ncB = cA - cB * f.q;
    A = nA; B = nB; cA = ncA; cB = ncB;
    peldanos.push({ A, x: cA, B, y: cB, fila: k });
  }
  return { filas, g, peldanos };
}
const E = escalera(3088, 456);
const num = (v) => String(v).replace('-', '−');
const TX = 640, TY = 120, TF = 34;

/** Una pila de c losetas de valor v sobre el plato: el área de cada loseta es proporcional a v, así que las dos pilas
 *  pesan lo mismo a la vista. `u` (0…1) las hace caer de una en una. */
function pila(ctx, x, y, c, v, escala, col, u, alfa) {
  const lado = Math.sqrt(v * escala), cols = Math.max(1, Math.min(c, Math.floor(132 / lado))), hueco = lado > 6 ? 1.5 : 0.6;
  for (let i = 0; i < c; i++) {
    const cae = clamp(u * (1 + 0.6) - 0.6 * (i / c)); if (cae <= 0) continue;
    const fila = Math.floor(i / cols), enFila = Math.min(cols, c - fila * cols), px = x + ((i % cols) - enFila / 2) * lado, py = y - (fila + 1) * lado - (1 - cae * cae) * 60;
    ctx.fillStyle = rgba(col, 0.28 * cae * alfa); ctx.fillRect(px + hueco / 2, py + hueco / 2, lado - hueco, lado - hueco);
    ctx.strokeStyle = rgba(col, 0.85 * cae * alfa); ctx.lineWidth = lado > 10 ? 1.3 : 0.7; ctx.strokeRect(px + hueco / 2, py + hueco / 2, lado - hueco, lado - hueco);
  }
}

export default {
  W: 1000, H: 620,
  descripcion: 'La tabla de Euclides de 3088 y 456 y una balanza que se recompone peldaño a peldaño sin dejar de descompensarse en 8.',
  estado: () => ({ tabla: 0, balanza: 0, peldano: 0, final: 0, poster: 0, t: 0 }),
  leyendas: {
    'La tabla': 'La tabla de Euclides de 3088 y 456. La fila dorada es la última con resto distinto de cero: su resto, <span class="o">8</span>, es el mcd.',
    'Despejar': 'De esa fila se despeja el mcd: $8 = 24 - 1 \\cdot 16$. En una balanza: 24 en un plato, 16 en el otro. La aguja marca la diferencia: <span class="o">8</span>.',
    'Subir': 'Ahora se sube: el número más pequeño se sustituye por lo que vale según la fila de arriba. Las pesas cambian de tamaño y de número, los totales crecen… y la aguja <b>no se mueve</b> de 8.',
    'Arriba': 'Al llegar arriba quedan los números del principio: $8 = 149 \\cdot 456 - 22 \\cdot 3088$. Comprobación: $67944 - 67936 = 8$.',
    'Póster': 'Euclides al revés da $x$ e $y$ con $ax + by = (a, b)$. Y no son únicas: $x = -22 + 57t$, $y = 149 - 386t$ también sirven.',
  },
  leyendaTocar: 'Sube y baja por la escalera, o cambia $t$ para moverte por todas las soluciones: la aguja sigue en 8.',
  linea(tl, st) {
    const n = E.peldanos.length - 1;
    tl.addLabel('La tabla').to(st, { tabla: 1, duration: 2.6, ease: 'power2.out' }).to({}, { duration: 1.4 })
      .addLabel('Despejar').to(st, { balanza: 1, duration: 1.6, ease: 'power3.out' }).to({}, { duration: 2 })
      .addLabel('Subir').to(st, { peldano: n - 1, duration: 9, ease: 'none' }).to({}, { duration: 0.6 })
      .addLabel('Arriba').to(st, { peldano: n, duration: 1.8, ease: 'power2.inOut' }).to(st, { final: 1, duration: 1.2 }).to({}, { duration: 1.6 })
      .addLabel('Póster').to(st, { poster: 1, duration: 1.4 }).to({}, { duration: 2.2 });
  },
  pintar(ctx, st) {
    const n = E.peldanos.length - 1, pk = clamp(st.peldano, 0, n);
    const kP = Math.min(n, Math.round(pk)), P = E.peldanos[kP], filaActual = P.fila;
    // cuánto lleva puesta la pila de este peldaño: cambia justo a mitad de camino entre dos
    const puesta = clamp(kP === 0 ? st.balanza + 0.0001 + pk * 2 : (pk - (kP - 0.5)) * 2.4);
    // --- la tabla de Euclides
    rotulo(ctx, 'EUCLIDES', TX, TY - 30, COL.gris, 11, 'left', 600, st.tabla);
    E.filas.forEach((f, i) => {
      const a = clamp(st.tabla * E.filas.length - i), y = TY + i * TF, ult = i === E.filas.length - 2;
      const usada = st.balanza > 0 && i === filaActual;
      if (usada) { ctx.fillStyle = rgba(COL.cian, 0.1); ctx.fillRect(TX - 8, y - 22, 344, 30); }
      rotuloColores(ctx, [[`${f.a}`, COL.texto], [' = ', COL.gris], [`${f.q}`, COL.texto], ['·', COL.gris], [`${f.b}`, COL.texto], [' + ', COL.gris], [`${f.r}`, ult ? COL.oro : f.r === 0 ? COL.gris : COL.texto]], TX, y, 16, 600, a);
    });
    // --- la balanza
    if (st.balanza > 0) {
      const ab = st.balanza, cx = 300, cy = 300, inclin = -0.12 * ab; // siempre la misma inclinación: la diferencia es 8
      const t = Math.round(st.t), x0 = P.x, y0 = P.y;
      // con t (solo arriba): soluciones generales
      const arriba = Math.round(pk) === n;
      const cA = arriba ? x0 + (E.peldanos[n].B / E.g) * t : x0, cB = arriba ? y0 - (E.peldanos[n].A / E.g) * t : y0;
      // la combinación es cA·A + cB·B: el término positivo va a un plato y el negativo al otro
      const tA = cA * P.A, tB = cB * P.B;
      const [izq, der] = tA >= tB ? [[cA, P.A, tA, COL.violeta], [-cB, P.B, -tB, COL.cian]] : [[cB, P.B, tB, COL.cian], [-cA, P.A, -tA, COL.violeta]];
      // el brazo
      const L = 210, dx = Math.cos(inclin) * L, dy = Math.sin(inclin) * L;
      ctx.strokeStyle = rgba(COL.gris, 0.8 * ab); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - dx, cy - dy); ctx.lineTo(cx + dx, cy + dy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 20, cy + 200); ctx.lineTo(cx + 20, cy + 200); ctx.closePath(); ctx.stroke();
      // los platos
      [[-1, izq], [1, der]].forEach(([lado, [c, v, total, col]]) => {
        const px = cx + lado * dx, py = cy + lado * dy;
        ctx.strokeStyle = rgba(col, 0.7 * ab); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 78, py + 120); ctx.moveTo(px, py); ctx.lineTo(px + 78, py + 120); ctx.stroke();
        ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(px - 86, py + 120); ctx.lineTo(px + 86, py + 120); ctx.stroke();
        pila(ctx, px, py + 119, Math.abs(c), v, 9200 / Math.max(izq[2], der[2]), col, puesta, ab);
        rotulo(ctx, `${num(c)} × ${v}`, px, py + 146, col, 17, 'center', 600, ab);
        rotulo(ctx, `= ${total}`, px, py + 168, col, 14, 'center', 600, ab);
      });
      // la aguja de la diferencia
      ctx.strokeStyle = rgba(COL.oro, ab); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(-inclin) * 90, cy - Math.cos(inclin) * 90); ctx.stroke();
      brillo(ctx, cx, cy - 96, 30, COL.oro, 0.4 * ab);
      rotulo(ctx, `diferencia: ${izq[2] - der[2]}`, cx, cy - 108, COL.oro, 18, 'center', 600, ab);
      // la ecuación del peldaño
      const xv = cA, yv = cB;
      rotuloColores(ctx, [[`${E.g} = `, COL.oro], [`${num(xv)}`, COL.texto], [' · ', COL.gris], [`${P.A}`, COL.violeta], [yv >= 0 ? ' + ' : ' − ', COL.gris], [`${Math.abs(yv)}`, COL.texto], [' · ', COL.gris], [`${P.B}`, COL.cian]], cx, 90, 22, 600, ab, 'center');
      if (st.final > 0) rotulo(ctx, `comprobación: ${izq[2]} − ${der[2]} = ${izq[2] - der[2]}`, cx, 128, COL.gris, 14, 'center', 600, st.final);
    }
    if (st.poster > 0) rotuloColores(ctx, [['x = −22 + 57t', COL.texto], ['    ', COL.gris], ['y = 149 − 386t', COL.texto]], TX + 160, TY + E.filas.length * TF + 40, 16, 600, st.poster, 'center');
  },
  tocar: {
    entrar(st, P) { P.decir('<b>Reto:</b> encuentra la solución con $x$ (el coeficiente de 3088) <b>positivo</b> más pequeño.'); },
    salir(st) { st.t = 0; },
    panel(div, st, P) {
      div.innerHTML = '<div class="fila"><span class="etq">peldaño</span><button type="button" class="baja">↓</button><button type="button" class="sube">↑</button></div><div class="fila"><span class="etq">t</span><button type="button" class="tm">−</button><span class="valor vt">0</span><button type="button" class="tp">+</button></div>';
      const n = E.peldanos.length - 1, vt = div.querySelector('.vt');
      div.querySelector('.sube').addEventListener('click', () => window.gsap.to(st, { peldano: Math.min(n, Math.round(st.peldano) + 1), duration: 0.8 }));
      div.querySelector('.baja').addEventListener('click', () => { st.t = 0; vt.textContent = 0; window.gsap.to(st, { peldano: Math.max(0, Math.round(st.peldano) - 1), duration: 0.8 }); });
      const mover = (d) => {
        if (Math.round(st.peldano) !== n) { P.decir('Las soluciones generales se mueven arriba del todo: sube primero.'); return; }
        st.t = clamp(st.t + d, -3, 3); vt.textContent = st.t;
        const x = -22 + 57 * st.t, y = 149 - 386 * st.t;
        P.decir(st.t === 1 ? `<b class="o">¡Eso es!</b> Con $t = 1$: $x = 35$, $y = -237$, y $35 \\cdot 3088 - 237 \\cdot 456 = 8$. Es el $x$ positivo más pequeño.` : `$x = ${x}$, $y = ${y}$: la diferencia sigue siendo 8.`);
      };
      div.querySelector('.tm').addEventListener('click', () => mover(-1));
      div.querySelector('.tp').addEventListener('click', () => mover(1));
    },
  },
};
