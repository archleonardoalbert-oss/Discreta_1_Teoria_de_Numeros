// Película 3-1 · Un primo no se puede repartir: los números como moléculas de átomos primos. El 6 = 2·3 divide a
// 4·9 robando un átomo de cada montón; un primo es un átomo: o está entero en un montón o no está.
import { COL, rgba, mezcla, clamp, lerp, suave, cubica, brillo, cuenta, rotulo, rotuloColores } from '../../motor/pinceles.js';

const atomos = (n) => { const r = []; for (let p = 2; p * p <= n; p++) while (n % p === 0) { r.push(p); n /= p; } if (n > 1) r.push(n); return r; };
const R = 22, CY = 360, AX = 370, BX = 630;

/** Posiciones de los átomos de un montón, en filas de 3, centradas en (cx, cy). */
const posiciones = (lista, cx, cy) => {
  const n = lista.length, cols = Math.min(3, n), filas = Math.ceil(n / 3);
  return lista.map((_, i) => { const f = Math.floor(i / 3), c = i % 3, enFila = f === filas - 1 ? n - 3 * f : cols; return [cx + (c - (enFila - 1) / 2) * 50, cy + (f - (filas - 1) / 2) * 50]; });
};
/** A cada átomo del divisor le busca un átomo igual sin usar, primero en a y luego en b. */
export function asignar(d, a, b) {
  const usa = { a: new Set(), b: new Set() };
  return d.map((p) => {
    for (const [k, lista] of [['a', a], ['b', b]]) { const i = lista.findIndex((q, j) => q === p && !usa[k].has(j)); if (i >= 0) { usa[k].add(i); return { pila: k, i }; } }
    return { pila: null, i: -1 };
  });
}

function molecula(ctx, lista, pos, c, alfa, luces = []) {
  if (alfa <= 0.01) return;
  ctx.strokeStyle = rgba(c, 0.4 * alfa); ctx.lineWidth = 2;
  for (let i = 1; i < pos.length; i++) { ctx.beginPath(); ctx.moveTo(...pos[i - 1]); ctx.lineTo(...pos[i]); ctx.stroke(); }
  lista.forEach((p, i) => cuenta(ctx, pos[i][0], pos[i][1], R, luces[i] ? mezcla(c, COL.oro, luces[i]) : c, alfa, p, (luces[i] ?? 0) * 0.7));
}

export default {
  W: 1000, H: 620,
  descripcion: 'Moléculas de átomos primos: el 6 divide a 4 · 9 robando un átomo de cada montón; el 3, que es un átomo, tiene que caer entero en el 9.',
  estado: () => ({ a: 4, b: 9, d: 6, aparece: 0, junta: 0, seis: 0, vuela: 0, limpia: 0, tres: 0, parte: 0, cae: 0, prueba: 0, poster: 0 }),
  leyendas: {
    'Gancho': 'Los números como moléculas de átomos primos: $4 = 2 \\cdot 2$ y $9 = 3 \\cdot 3$. Su producto, 36, es la unión de los dos montones.',
    'El 6': 'El $6 = 2 \\cdot 3$ busca sus átomos en el 36: toma un 2 del montón del 4 y un 3 del montón del 9. <span class="r">Se reparte</span>: divide al producto sin dividir a ninguno de los dos.',
    'El giro': 'Ahora un primo, el 3. Es un solo átomo: intenta partirse para imitar al 6… y no puede. Tiene que caer <span class="o">entero</span> en un montón: $3 \\mid 36$ obliga a $3 \\mid 9$.',
    'La prueba de verdad': 'La imagen usa que los átomos de un número son únicos, y eso aún no está probado. La prueba de verdad usa Bézout: $9 = 36 \\cdot 1 + 3 \\cdot (-9)$, y los dos sumandos son múltiplos de 3.',
    'Póster': 'Lema de Euclides: si $p$ es primo y $p \\mid ab$, entonces $p \\mid a$ o $p \\mid b$.',
  },
  leyendaTocar: 'Elige $a$, $b$ y el divisor $d$: sus átomos vuelan a buscar pareja en los montones.',
  linea(tl, st) {
    tl.addLabel('Gancho').to(st, { aparece: 1, duration: 1.4, ease: 'power2.out' }).to({}, { duration: 1 }).to(st, { junta: 1, duration: 2, ease: 'power3.inOut' }).to({}, { duration: 1.4 })
      .addLabel('El 6').to(st, { seis: 1, duration: 1, ease: 'power2.out' }).to({}, { duration: 0.8 }).to(st, { vuela: 1, duration: 2.4, ease: 'power2.inOut' }).to({}, { duration: 2.2 })
      .addLabel('El giro').to(st, { limpia: 1, duration: 0.8 }).to(st, { tres: 1, duration: 1, ease: 'power2.out' }).to(st, { parte: 1, duration: 2.6, ease: 'none' }).to(st, { cae: 1, duration: 1.4, ease: 'power2.in' }).to({}, { duration: 2 })
      .addLabel('La prueba de verdad').to(st, { prueba: 1, duration: 4.5, ease: 'power1.inOut' }).to({}, { duration: 2.4 })
      .addLabel('Póster').to(st, { prueba: 0, duration: 1, ease: 'power2.inOut' }).to(st, { poster: 1, duration: 1.2, ease: 'power2.out' }).to({}, { duration: 2.2 });
  },
  pintar(ctx, st, t) {
    const tocar = st.modo === 'tocar';
    const la = atomos(st.a), lb = atomos(st.b), ld = atomos(st.d);
    const j = cubica(st.junta), pr = suave(clamp(st.prueba * 3));
    // en «La prueba de verdad» toda la escena se encoge a la izquierda
    ctx.save(); ctx.translate(lerp(0, 40, pr), lerp(0, 120, pr)); ctx.scale(1 - 0.42 * pr, 1 - 0.42 * pr);
    const pa = posiciones(la, lerp(170, AX, j), CY), pb = posiciones(lb, lerp(830, BX, j), CY);
    // el anillo del producto
    if (j > 0) {
      ctx.strokeStyle = rgba(COL.gris, 0.5 * j); ctx.setLineDash([6, 6]); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(500, CY, 250, 125, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      rotuloColores(ctx, [[`${st.a}`, COL.violeta], [' · ', COL.gris], [`${st.b}`, COL.cian], [` = ${st.a * st.b}`, COL.texto]], 500, CY + 160, 20, 600, j, 'center');
    }
    // los átomos del divisor (el 6, o el de «Tócalo»)
    const luzA = [], luzB = [];
    const dAlfa = tocar ? 1 : st.seis * (1 - st.limpia);
    const asig = asignar(ld, la, lb), pd = posiciones(ld, 500, 110), v = tocar ? st.vuela : st.vuela;
    if (dAlfa > 0.01) {
      rotulo(ctx, ld.length > 1 ? `${st.d} = ${ld.join(' · ')}` : `${st.d}, primo`, 500, 58, COL.oro, 18, 'center', 600, dAlfa);
      ld.forEach((p, k) => {
        const { pila, i } = asig[k], u = suave(clamp(v * 1.3 - k * 0.3));
        let x = pd[k][0], y = pd[k][1], c = COL.oro;
        if (pila) { const [tx, ty] = (pila === 'a' ? pa : pb)[i]; x = lerp(x, tx, u); y = lerp(y, ty, u) - Math.sin(Math.PI * u) * 60; if (u > 0.98) (pila === 'a' ? luzA : luzB)[i] = 1; }
        else { const r = Math.sin(Math.PI * u); y += r * 140; c = mezcla(COL.oro, COL.rojo, r); x += Math.sin(t * 50) * 5 * r; }
        if (!(pila && u > 0.98)) cuenta(ctx, x, y, R, c, dAlfa, p, 0.5);
      });
    }
    // el 3: intenta partirse y cae entero en el montón del 9
    if (st.tres > 0 && !tocar) {
      const u = suave(st.cae), [tx, ty] = pb[0], ruido = Math.sin(Math.PI * st.parte) * (st.cae > 0 ? 0 : 1);
      let x = lerp(500, tx, u) + Math.sin(t * 55) * 6 * ruido, y = lerp(lerp(110, 230, suave(clamp(st.parte * 3))), ty, u);
      if (u > 0.98) luzB[0] = 1;
      else {
        const roto = st.parte > 0.25 && st.parte < 0.95 && st.cae === 0;
        cuenta(ctx, x, y, R, roto ? mezcla(COL.oro, COL.rojo, ruido) : COL.oro, st.tres, 3, 0.5);
        if (roto) {
          ctx.strokeStyle = rgba(COL.rojo, ruido); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 2, y - R - 6);
          [[4, -10], [-4, -2], [4, 6], [-2, R + 6]].forEach(([dx, dy]) => ctx.lineTo(x + dx, y + dy)); ctx.stroke();
          rotulo(ctx, 'un átomo no se parte', x, y - R - 18, COL.rojo, 15, 'center', 600, ruido);
        }
      }
      rotulo(ctx, '3, primo: un solo átomo', 500, 58, COL.oro, 18, 'center', 600, st.tres * (1 - st.cae));
    }
    molecula(ctx, la, pa, COL.violeta, st.aparece, luzA);
    molecula(ctx, lb, pb, COL.cian, st.aparece, luzB);
    rotulo(ctx, st.a, lerp(170, AX, j), CY + 74, COL.violeta, 18, 'center', 600, st.aparece);
    rotulo(ctx, st.b, lerp(830, BX, j), CY + 74, COL.cian, 18, 'center', 600, st.aparece);
    ctx.restore();
    // los veredictos
    const res = (txt, c, a) => rotulo(ctx, txt, 500, 584, c, 17, 'center', 600, a * (1 - pr));
    if (tocar) {
      const p = st.d, ab = st.a * st.b, todos = asig.every((s) => s.pila), entero = st.a % p === 0 || st.b % p === 0;
      if (st.vuela > 0.98) res(!todos ? `${p} ∤ ${ab}: algún átomo no encuentra pareja` : entero ? `${p} | ${ab} y cabe entero en ${st.a % p === 0 ? st.a : st.b}` : `${p} | ${ab}, pero ${p} ∤ ${st.a} y ${p} ∤ ${st.b}: se reparte`, !todos ? COL.rojo : entero ? COL.oro : COL.rosa, 1);
    } else {
      res('6 | 36, pero 6 ∤ 4 y 6 ∤ 9: se reparte', COL.rosa, clamp(st.vuela * 3 - 2) * (1 - st.limpia));
      res('3 | 36  ⇒  3 | 9', COL.oro, st.cae * (1 - st.poster));
      if (st.poster > 0) rotuloColores(ctx, [['p primo y p | ab  ⇒  ', COL.texto], ['p | a  o  p | b', COL.oro]], 500, 584, 19, 600, st.poster, 'center');
      if (st.poster > 0) {
        const q = st.poster, sep = 30 * q;
        // el compuesto se reparte: sus átomos se separan; el primo queda entero
        cuenta(ctx, 300 - 26 - sep, 110, 18, COL.rosa, q, 2, 0.2); cuenta(ctx, 300 + 26 + sep, 110, 18, COL.rosa, q, 3, 0.2);
        ctx.strokeStyle = rgba(COL.rosa, 0.6 * q); ctx.setLineDash([4, 4]); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(300 - 8 - sep, 110); ctx.lineTo(300 + 8 + sep, 110); ctx.stroke(); ctx.setLineDash([]);
        rotulo(ctx, '6, compuesto: se reparte', 300, 160, COL.rosa, 14, 'center', 600, q);
        cuenta(ctx, 700, 110, 18, COL.oro, q, 3, 0.6);
        rotulo(ctx, '3, primo: va entero', 700, 160, COL.oro, 14, 'center', 600, q);
      }
    }
    // la prueba de verdad: la balanza de Bézout
    if (pr > 0) {
      const u = (k) => clamp(st.prueba * 5.5 - k) * pr, X = 700;
      rotuloColores(ctx, [['3 ∤ 4  ⇒  (3, 4) = 1', COL.texto]], X, 120, 18, 600, u(0.8), 'center');
      rotuloColores(ctx, [['Bézout: ', COL.gris], ['4 · 1 + 3 · (−1) = 1', COL.texto]], X, 158, 17, 600, u(1.4), 'center');
      rotuloColores(ctx, [['× 9:  ', COL.gris], ['36 · 1', COL.violeta], [' + ', COL.gris], ['3 · (−9)', COL.cian], [' = 9', COL.oro]], X, 196, 18, 600, u(2), 'center');
      // dos platos, los dos múltiplos de 3
      [[X - 130, '36', '3 | 36', COL.violeta], [X + 130, '−27', '3 · (−9)', COL.cian]].forEach(([x, val, nota, c], i) => {
        const a = u(2.6 + i * 0.4); if (a <= 0) return;
        ctx.strokeStyle = rgba(c, 0.8 * a); ctx.lineWidth = 1.6; ctx.strokeRect(x - 70, 260, 140, 80);
        rotulo(ctx, val, x, 305, c, 26, 'center', 600, a); rotulo(ctx, nota, x, 330, COL.gris, 12, 'center', 600, a);
        rotulo(ctx, 'múltiplo de 3', x, 360, COL.oro, 13, 'center', 600, u(3.6));
      });
      rotulo(ctx, '+', X, 307, COL.gris, 24, 'center', 600, u(3));
      const a = u(4); ctx.strokeStyle = rgba(COL.oro, 0.8 * a); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X, 380); ctx.lineTo(X, 420); ctx.lineTo(X - 6, 412); ctx.moveTo(X, 420); ctx.lineTo(X + 6, 412); ctx.stroke();
      rotulo(ctx, '9 también es múltiplo de 3:  3 | 9', X, 456, COL.oro, 19, 'center', 600, a);
      if (a > 0) brillo(ctx, X, 450, 60, COL.oro, 0.2 * a);
    }
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { aparece: 1, junta: 1, vuela: 1, tres: 0, prueba: 0, poster: 0 }); P.decir('<b>Reto:</b> encuentra $a$ y $b$ con $4 \\mid ab$ pero $4 \\nmid a$ y $4 \\nmid b$. ¿Por qué con un primo no puedes?'); },
    salir(st) { Object.assign(st, { a: 4, b: 9, d: 6 }); },
    panel(div, st, P) {
      const fila = (k, nom, c, min, max) => `<div class="fila"><span class="etq" style="color:var(--${c})">${nom}</span><button type="button" data-v="${k}-" data-min="${min}" data-max="${max}">−</button><span class="valor v${k}"></span><button type="button" data-v="${k}+" data-min="${min}" data-max="${max}">+</button></div>`;
      div.innerHTML = fila('a', 'a', 'violeta', 2, 60) + fila('b', 'b', 'cian', 2, 60) + fila('d', 'divisor d', 'oro', 2, 12);
      const pintar = () => ['a', 'b', 'd'].forEach((k) => { div.querySelector(`.v${k}`).textContent = st[k]; });
      div.querySelectorAll('[data-v]').forEach((bt) => bt.addEventListener('click', () => {
        const k = bt.dataset.v[0]; st[k] = clamp(st[k] + (bt.dataset.v[1] === '+' ? 1 : -1), +bt.dataset.min, +bt.dataset.max); pintar();
        st.vuela = 0; window.gsap.to(st, { vuela: 1, duration: 1.4, ease: 'power2.inOut' });
        const { a, b, d } = st;
        if (d === 4 && (a * b) % 4 === 0 && a % 4 && b % 4) P.decir(`<b class="o">¡Eso es!</b> $4 \\mid ${a * b}$ pero $4 \\nmid ${a}$ y $4 \\nmid ${b}$: el 4 = 2 · 2 toma un 2 de cada montón. Un primo es un solo átomo y no puede hacer eso.`);
      }));
      pintar();
    },
  },
};
