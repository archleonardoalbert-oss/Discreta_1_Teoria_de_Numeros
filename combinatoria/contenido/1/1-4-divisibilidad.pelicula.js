// Película 1-4 · Dividir es saltar: a | b si saltando de a en a desde el 0 se cae justo en b. Un peine de filas,
// una por cada a, salta hacia el mismo b: las que aterrizan se encienden. b recorre los números como un estroboscopio.
import { COL, rgba, mezcla, clamp, lerp, suave, brillo, rotulo, rotuloColores } from '../../motor/pinceles.js';

const AMAX = 24, X0 = 82, SC = 32, Y0 = 70, FILA = 19;
const X = (v) => X0 + v * SC;
const yFila = (a) => Y0 + (a - 1) * FILA;
const divisores = (b) => Array.from({ length: b }, (_, i) => i + 1).filter((a) => b % a === 0);

/** Los saltos de una fila: arcos de a en a desde el 0 hasta pasar b (el último, si se pasa, en rosa). */
function fila(ctx, a, b, y, alfa, luz, grande = 1) {
  if (alfa <= 0.01) return;
  const q = Math.floor(b / a), cae = b % a === 0, alto = Math.min(9, 2 + a * 0.6) * grande;
  const c = cae ? mezcla(COL.cian, COL.oro, luz) : COL.cian;
  ctx.lineWidth = cae && luz > 0.5 ? 1.8 : 1.2;
  for (let k = 0; k < q; k++) {
    ctx.strokeStyle = rgba(c, alfa * (cae ? 0.6 + 0.4 * luz : 0.55));
    ctx.beginPath(); ctx.moveTo(X(k * a), y); ctx.quadraticCurveTo(X(k * a + a / 2), y - alto * 2, X((k + 1) * a), y); ctx.stroke();
  }
  if (!cae) {
    // el salto que se pasa, discontinuo, y el trozo que falta hasta b, en rosa
    ctx.setLineDash([3, 4]); ctx.strokeStyle = rgba(COL.gris, alfa * 0.5);
    ctx.beginPath(); ctx.moveTo(X(q * a), y); ctx.quadraticCurveTo(X(q * a + a / 2), y - alto * 2, X((q + 1) * a), y); ctx.stroke(); ctx.setLineDash([]);
    if (q > 0 || grande > 1) { ctx.strokeStyle = rgba(COL.rosa, alfa * (grande > 1 ? 0.9 : 0.6)); ctx.lineWidth = (grande > 1 ? 3 : 1.6) * grande; ctx.beginPath(); ctx.moveTo(X(q * a), y); ctx.lineTo(X(b), y); ctx.stroke(); }
  } else if (luz > 0) brillo(ctx, X(b), y, 16 * grande, COL.oro, 0.5 * luz * alfa);
}

export default {
  W: 1000, H: 620,
  descripcion: 'Filas de saltos de 1, 2, 3… hacia un mismo número: se encienden las que caen justo en él, que son sus divisores.',
  estado: () => ({ b: 12, una: 0, peine: 0, luz: 0, transit: 0, poster: 0, filaFoco: 0 }),
  leyendas: {
    'Saltar': '$3 \\mid 12$: saltando de 3 en 3 desde el 0 se cae <span class="o">justo</span> en el 12, $12 = 3 \\cdot 4$. Con el 13 el cuarto salto se queda corto y el quinto se pasa: <span class="r">falta un trozo</span>.',
    'El peine': 'Ahora una fila por cada tamaño de salto, 1, 2, …, 24, todas hacia el mismo $b = 12$. Se encienden las que aterrizan: 1, 2, 3, 4, 6 y 12, los <span class="o">divisores</span> de 12.',
    'El barrido': '$b$ recorre los números. Con cada uno se encienden sus divisores. Con un <span class="o">primo</span> solo se encienden dos filas: la del 1 y la suya.',
    'Transitividad': 'Si $3 \\mid 6$ y $6 \\mid 12$, cada salto de 6 está hecho de saltos de 3, y los de 12 de saltos de 6: los saltos de 3 caen en 12. $a \\mid b$ y $b \\mid c \\Rightarrow a \\mid c$.',
    'Póster': '$a \\mid b \\iff b = a \\cdot q$ para algún entero $q$: los saltos de $a$ caen justo en $b$.',
  },
  leyendaTocar: 'Arrastra la línea dorada para cambiar $b$. Haz clic en una fila para seguir sus saltos.',
  linea(tl, st) {
    tl.addLabel('Saltar')
      .fromTo(st, { una: 0 }, { una: 1, duration: 1.4, ease: 'power2.out' })
      .to({}, { duration: 1.6 })
      .to(st, { b: 13, duration: 0.8, ease: 'power2.inOut' })
      .to({}, { duration: 2 })
      .to(st, { b: 12, duration: 0.6 })
      .addLabel('El peine')
      .to(st, { peine: 1, duration: 2.2, ease: 'power2.out' })
      .to(st, { luz: 1, duration: 1, ease: 'power2.out' })
      .to({}, { duration: 1.8 })
      .addLabel('El barrido')
      .to(st, { b: 1, duration: 1.2, ease: 'power2.inOut' })
      .to(st, { b: 24, duration: 9, ease: 'none' })
      .to({}, { duration: 1 })
      .addLabel('Transitividad')
      .to(st, { b: 12, transit: 1, duration: 1.4, ease: 'power2.inOut' })
      .to({}, { duration: 3.2 })
      .addLabel('Póster')
      .to(st, { transit: 0, b: 24, poster: 1, duration: 1.4, ease: 'power2.inOut' })
      .to({}, { duration: 2 });
  },
  pintar(ctx, st, t) {
    const bE = Math.round(st.b), cerca = clamp(1 - Math.abs(st.b - bE) * 4);
    const p = suave(st.peine), sc = lerp(1.85, 1, p);
    ctx.save(); ctx.translate(X0, lerp(300, yFila(3), p)); ctx.scale(sc, sc); ctx.translate(-X0, -yFila(3));
    const divs = divisores(bE);
    // eje con marcas
    const yEje = yFila(AMAX) + 26;
    ctx.strokeStyle = rgba(COL.gris, 0.4); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(0), yEje); ctx.lineTo(X(AMAX), yEje); ctx.stroke();
    const yPant = (y) => (y - yFila(3)) * sc + lerp(300, yFila(3), p), ejeVisible = yPant(yEje + 22) < 616;
    for (let v = 0; v <= AMAX; v++) { ctx.beginPath(); ctx.moveTo(X(v), yEje - 4); ctx.lineTo(X(v), yEje + 4); ctx.stroke(); if (ejeVisible) rotulo(ctx, v, X(v), yEje + 20, COL.gris, 11, 'center', 400, 0.9); }
    // la meta b
    const xb = X(st.b);
    ctx.strokeStyle = rgba(COL.oro, 0.7); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xb, Y0 - 30); ctx.lineTo(xb, yEje); ctx.stroke();
    rotulo(ctx, `b = ${bE}`, xb, Y0 - 38, COL.oro, 15, 'center', 600);
    // capítulo 1: solo la fila del 3, vista de cerca
    if (st.una > 0 && st.peine < 1) {
      const a = 3, y = yFila(3), alfa = st.una * (1 - st.peine);
      fila(ctx, a, bE, y, alfa, cerca, 1.6);
      for (let k = 0; k * a <= bE + a; k++) rotulo(ctx, k * a, X(k * a), y + 16, COL.cian, 9, 'center', 600, alfa * (k * a <= bE ? 1 : 0.4));
      if (bE % a) rotulo(ctx, `falta ${bE - Math.floor(bE / a) * a}`, (X(Math.floor(bE / a) * a) + X(bE)) / 2, y - 12, COL.rosa, 9, 'center', 600, alfa);
      else rotulo(ctx, `${bE} = 3 · ${bE / 3}`, X(bE), y - 26, COL.oro, 11, 'center', 600, alfa * cerca);
    }
    // el peine (los saltos que se pasan se cortan al borde del eje)
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, X(AMAX) + 16, 620); ctx.clip();
    for (let a = 1; a <= AMAX; a++) {
      const alfa = st.peine * clamp((st.peine * 1.5 - (a - 1) / AMAX) * 3);
      if (alfa <= 0.01) continue;
      const y = yFila(a), divide = bE % a === 0, luz = st.luz * cerca * (divide ? 1 : 0);
      const enTrans = st.transit > 0 && [3, 6, 12].includes(a);
      const foco = st.transit > 0 ? (enTrans ? 1 : 1 - 0.75 * st.transit) : st.filaFoco && st.filaFoco !== a ? 0.35 : 1;
      fila(ctx, a, bE, y, alfa * foco, luz);
      if (yPant(y) < 606) rotulo(ctx, a, X0 - 16, y + 4, divide && st.luz > 0 ? mezcla(COL.cian, COL.oro, luz) : COL.cian, 12, 'right', 600, alfa * foco);
    }
    ctx.restore();
    ctx.restore();
    // transitividad: arcos grandes anidados encima
    if (st.transit > 0) {
      const y = yFila(1) - 4, a = st.transit;
      [[3, COL.cian, 22], [6, COL.violeta, 40], [12, COL.oro, 64]].forEach(([p, c, h]) => {
        ctx.strokeStyle = rgba(c, 0.9 * a); ctx.lineWidth = 1.8;
        for (let k = 0; k * p < 12; k++) { ctx.beginPath(); ctx.moveTo(X(k * p), y); ctx.quadraticCurveTo(X(k * p + p / 2), y - h, X((k + 1) * p), y); ctx.stroke(); }
      });
      rotuloColores(ctx, [['3 | 6', COL.cian], ['  y  ', COL.gris], ['6 | 12', COL.violeta], ['  ⇒  ', COL.gris], ['3 | 12', COL.oro]], 980, 330, 17, 600, a, 'right');
    }
    // cuenta de divisores
    if (st.peine > 0.5) {
      const a = (st.peine - 0.5) * 2 * (1 - st.transit);
      rotulo(ctx, 'DIVISORES', 980, 120, COL.gris, 11, 'right', 600, a);
      rotulo(ctx, divs.length, 980, 160, COL.oro, 34, 'right', 600, a * (0.4 + 0.6 * cerca));
      rotulo(ctx, divs.length === 2 ? 'primo' : bE === 1 ? 'el 1' : '', 980, 186, COL.oro, 14, 'right', 600, a * cerca);
    }
    if (st.poster > 0) rotuloColores(ctx, [['a | b', COL.cian], ['  ⟺  ', COL.gris], ['b = a · q', COL.oro]], 980, 606, 18, 600, st.poster, 'right');
  },
  tocar: {
    entrar(st, P) { Object.assign(st, { poster: 0, transit: 0, luz: 1, peine: 1 }); P.decir('<b>Reto:</b> encuentra el $b \\le 24$ que enciende más filas, y uno que encienda exactamente 6.'); },
    salir(st) { st.filaFoco = 0; },
    abajo(x, y, st) {
      if (Math.abs(x - X(st.b)) < 14 || y > yFila(AMAX) + 10) { st.arrastra = true; return; }
      const a = Math.round((y - Y0) / FILA) + 1; if (a >= 1 && a <= AMAX) st.filaFoco = st.filaFoco === a ? 0 : a;
    },
    mover(x, y, st, P, agarrando) {
      if (!agarrando || !st.arrastra) return;
      const b = clamp(Math.round((x - X0) / SC), 1, AMAX);
      if (b !== Math.round(st.b)) { window.gsap.to(st, { b, duration: 0.25, ease: 'power2.out', overwrite: true }); const d = divisores(b).length; P.decir(d === 8 ? `<b class="o">¡El máximo!</b> El 24 enciende 8 filas: 1, 2, 3, 4, 6, 8, 12, 24.` : d === 6 ? `<b class="o">Exactamente 6:</b> ${divisores(b).join(', ')}. (12, 18 y 20 lo cumplen.)` : `El ${b} enciende ${d} fila${d > 1 ? 's' : ''}: ${divisores(b).join(', ')}.`); }
    },
    arriba(st) { st.arrastra = false; },
    panel(div, st, P) {
      div.innerHTML = '<span class="etq">b</span><button type="button" class="menos" aria-label="Restar 1 a b">−</button><span class="valor">24</span><button type="button" class="mas" aria-label="Sumar 1 a b">+</button>';
      const v = div.querySelector('.valor');
      const poner = (b) => { b = clamp(b, 1, AMAX); v.textContent = b; window.gsap.to(st, { b, duration: 0.3, ease: 'power2.out', overwrite: true }); const d = divisores(b); P.decir(d.length === 8 ? '<b class="o">¡El máximo!</b> El 24 enciende 8 filas: 1, 2, 3, 4, 6, 8, 12, 24.' : d.length === 6 ? `<b class="o">Exactamente 6:</b> ${d.join(', ')}. (12, 18 y 20 lo cumplen.)` : `El ${b} enciende ${d.length} fila${d.length > 1 ? 's' : ''}: ${d.join(', ')}.`); };
      div.querySelector('.menos').addEventListener('click', () => poner(Math.round(st.b) - 1));
      div.querySelector('.mas').addEventListener('click', () => poner(Math.round(st.b) + 1));
      P.ponerB = (b) => { v.textContent = b; };
    },
  },
};
