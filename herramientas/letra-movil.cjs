// Hasta dónde puede crecer la letra de cada película en un teléfono. Pinta cada una en 49 instantes y en «Tócalo» con la
// letra agrandada; si dos rótulos se pisan, uno se sale del lienzo o no cabe en su caja, baja el tope de esa clase de rótulo.
// Uso (desde la raíz del repo):
//   NODE_PATH=.superpowers/dev/node_modules CHROMIUM=…/chrome node herramientas/letra-movil.cjs             calcula todo
//   … node herramientas/letra-movil.cjs --comprobar      solo avisa de lo que se pisa con los topes guardados
//   … [<id> …]                                           solo esas películas
// El resultado va a combinatoria/motor/letra-movil.js.
const { chromium } = require('playwright-core'), { spawn } = require('node:child_process'), path = require('node:path'), fs = require('node:fs');
const R = path.resolve(__dirname, '..'), PUERTO = process.env.PUERTO || '8843', SALIDA = path.join(R, 'combinatoria/motor/letra-movil.js');

const enPagina = async ([id, n, MIN, comprobar, dados]) => {
  const pin = await import('/combinatoria/motor/pinceles.js'), def = (await import(`/combinatoria/contenido/${n}/${id}.pelicula.js`)); const D = def.default ?? def.pelicula ?? Object.values(def).find((v) => v?.pintar);
  const p = window.pagina.peli, { tl, st, P } = p; tl.pause();
  const cv = document.createElement('canvas'); cv.width = 1000; cv.height = 620; const c = cv.getContext('2d');
  let T = [], B = []; const pr = CanvasRenderingContext2D.prototype;
  const m = (x, y) => { const t = c.getTransform(); return [t.a * x + t.c * y + t.e, t.b * x + t.d * y + t.f]; };
  const alfa = (s) => { const q = /rgba\([^)]*,\s*([\d.]+)\)/.exec(s); return q ? +q[1] : 1; };
  c.fillText = function (t, x, y) { const w = c.measureText(t).width, tam = +/([\d.]+)px/.exec(c.font)[1], x0 = c.textAlign === 'center' ? x - w / 2 : /right|end/.test(c.textAlign) ? x - w : x, yb = c.textBaseline === 'middle' ? y + tam * 0.35 : y; const tr = c.getTransform(), e = Math.hypot(tr.a, tr.b), [X, Y] = m(x0, yb); T.push({ k: pin.claveLetra(), t: String(t), x: X, y: Y, w: w * e, h: tam * 0.72 * e, a: c.globalAlpha * alfa(c.fillStyle), gira: Math.abs(tr.b) > 0.01 }); };
  const caja = (x, y, w, h) => { const [a, b] = m(x, y), [d, e] = m(x + w, y + h); B.push([Math.min(a, d), Math.min(b, e), Math.max(a, d), Math.max(b, e)]); };
  for (const f of ['roundRect', 'rect', 'fillRect', 'strokeRect']) c[f] = function (...a) { caja(...a); return pr[f].apply(c, a); };
  c.arc = function (x, y, r, ...a) { if (r > 6) caja(x - r, y - r * 0.8, 2 * r, 1.6 * r); return pr.arc.call(c, x, y, r, ...a); };
  let topes = {}; const dibuja = (F) => { pin.letraMinima(F, topes); T = []; B = []; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; D.pintar(c, st, 3, 0, P); return { T, B }; };
  const contiene = (b, q, h = 0) => q.x >= b[0] - h && q.x + q.w <= b[2] + h && q.y <= b[3] + h && q.y - q.h >= b[1] - h;
  // cada problema es [descripción, [clases que intervienen]]
  const pisan = (T) => { const S = new Map(), V = T.filter((q) => q.a > 0.22 && q.t.trim() && !q.gira);
    for (const q of V) if (q.x < -2 || q.x + q.w > 1002 || q.y - q.h < -2 || q.y > 622) S.set(`fuera «${q.t}»`, [q.k]);
    for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) { const p = V[i], q = V[j]; if (p.t === q.t && Math.abs(p.x - q.x) < 2 && Math.abs(p.y - q.y) < 2) continue;
      const ix = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x), iy = Math.min(p.y, q.y) - Math.max(p.y - p.h, q.y - q.h); if (ix > -3 && iy > -1) S.set(`se pisan «${p.t}» y «${q.t}»`, [p.k, q.k]); else if (ix > -12 && iy > 4 && p.t.length + q.t.length > 2) S.set(`muy juntos «${p.t}» y «${q.t}»`, [p.k, q.k]); } return S; };
  const instantes = []; // [cuándo, foto del estado]
  const problemas = () => { const base = dibuja(0), S0 = pisan(base.T), r = dibuja(MIN), malos = [];
    for (const [x, k] of pisan(r.T)) if (!S0.has(x)) malos.push([x, k]);
    if (r.T.length === base.T.length && r.B.length === base.B.length) base.T.forEach((q, i) => { if (q.a < 0.22 || q.gira) return; let k = -1, area = Infinity; base.B.forEach((b, j) => { const A = (b[2] - b[0]) * (b[3] - b[1]); if (A < area && contiene(b, q)) { area = A; k = j; } }); if (k >= 0 && area < 90000 && r.T[i].h > q.h + 0.01 && !contiene(r.B[k], r.T[i], -1)) malos.push([`«${q.t}» no cabe en su caja`, [q.k]]); });
    pin.letraMinima(0); return malos; };
  const recorre = () => { const total = new Map(); const anota = (cuando) => { for (const [x, k] of problemas()) if (!total.has(x)) total.set(x, { k, cuando }); };
    if (window.pagina.peli.st.modo !== 'mirar') return total;
    const N = 48; for (let i = 0; i <= N; i++) { tl.progress(i / N); for (let k = 0; k < 3; k++) D.pintar(c, st, 3, 0.05, P); anota(`${Math.round(i / N * tl.duration())} s`); }
    return total; };
  const enTocar = () => { const total = new Map(); for (const [x, k] of problemas()) total.set(x, { k, cuando: 'Tócalo' }); return total; };
  const tamDe = (k) => parseFloat(k), actual = (k) => Math.min(MIN, tamDe(k) * 1.7, topes[k] ?? Infinity);
  // baja medio punto… hasta que no quede ninguno: de cada problema paga la letra que más ha crecido
  const ajusta = (mirar) => { for (let v = 0; v < 60; v++) { const M = mirar(); if (!M.size) return M; let bajo = false; const pagan = new Set();
      for (const { k } of M.values()) { const c = k.filter((q) => actual(q) > tamDe(q)); if (c.length) pagan.add(c.sort((a, b) => actual(b) / tamDe(b) - actual(a) / tamDe(a))[0]); }
      for (const q of pagan) { const nuevo = Math.max(tamDe(q), actual(q) - Math.max(0.5, (actual(q) - tamDe(q)) * 0.2)); topes[q] = Math.floor(nuevo * 10) / 10; if (topes[q] < tamDe(q)) topes[q] = tamDe(q); bajo = true; }
      if (!bajo) return M; } return mirar(); };
  if (dados) topes = dados;
  const hacer = (f) => (comprobar ? f() : ajusta(f));
  const quedan = [...hacer(recorre)];
  window.pagina.irA(2); await new Promise((r) => setTimeout(r, 700)); for (let k = 0; k < 40; k++) D.pintar(c, st, 3, 0.05, P);
  quedan.push(...hacer(enTocar));
  return { topes: Object.fromEntries(Object.entries(topes).sort()), quedan: quedan.map(([x, { cuando }]) => `${x} (${cuando})`) };
};

async function letraMovil(ids = [], comprobar = false) {
  const { LIBROS } = await import(path.join(R, 'combinatoria/contenido/catalogo.js')), { TOPES, MINIMO } = await import(`${SALIDA}?${Date.now()}`);
  const L = LIBROS.flatMap((l) => (l.paradas ?? []).map((p) => [p.id, l.numero])).filter(([id]) => !ids.length || ids.includes(id));
  const srv = spawn('python3', ['-m', 'http.server', PUERTO, '--bind', '127.0.0.1'], { cwd: R, stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 500));
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM }), sal = {}, cola = [...L];
  try {
    await Promise.all(Array.from({ length: 8 }, async () => { while (cola.length) {
      const [id, n] = cola.shift(), pg = await b.newPage({ viewport: { width: 1200, height: 900 }, reducedMotion: 'reduce' });
      try { await pg.goto(`http://127.0.0.1:${PUERTO}/combinatoria/concepto.html?c=${id}#mira`); await pg.waitForFunction(() => window.pagina?.peli); await pg.evaluate(() => document.fonts.ready); sal[id] = await pg.evaluate(enPagina, [id, n, MINIMO, comprobar, comprobar ? TOPES[id] ?? {} : null]); }
      catch (e) { sal[id] = { topes: TOPES[id] ?? {}, quedan: [`no se pudo mirar: ${e.message.split('\n')[0]}`] }; }
      await pg.close(); } }));
  } finally { await b.close(); srv.kill(); }
  return { sal, orden: L.map(([id]) => id), TOPES, MINIMO };
}
module.exports = { letraMovil };

if (require.main === module) (async () => {
  const args = process.argv.slice(2), comprobar = args.includes('--comprobar'), { sal, orden, TOPES } = await letraMovil(args.filter((a) => !a.startsWith('--')), comprobar);
  for (const id of orden) for (const x of sal[id].quedan) console.log(`${id}: ${x}`);
  if (!comprobar) {
    const T = { ...TOPES }; for (const id of orden) { delete T[id]; if (Object.keys(sal[id].topes).length) T[id] = sal[id].topes; }
    const t = fs.readFileSync(SALIDA, 'utf8'), i = t.indexOf('export const TOPES');
    fs.writeFileSync(SALIDA, `${t.slice(0, i)}export const TOPES = {\n${Object.keys(T).sort((a, b) => a.localeCompare(b, 'es', { numeric: true })).map((k) => `  '${k}': { ${Object.entries(T[k]).map(([q, v]) => `'${q}': ${v}`).join(', ')} },`).join('\n')}\n};\n`);
  }
  console.log(`${orden.length} películas miradas`);
})();
