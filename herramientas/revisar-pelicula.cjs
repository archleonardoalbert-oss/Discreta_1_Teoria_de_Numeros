// Revisión a fondo de una película en el navegador real (sin ventana). Para cada id:
//   · busca textos que se pisan o se salen del lienzo, con las medidas reales de la fuente, en 60 instantes;
//   · entra en «Tócalo», pulsa cada botón varias veces y arrastra por el lienzo, y repite la búsqueda tras cada gesto;
//   · avisa de errores de la página, de fórmulas KaTeX rotas y de NaN o undefined escritos en pantalla;
//   · comprueba que «Tócalo» no estropea la película: al volver, el estado en cada instante es el de antes;
//   · guarda una hoja de contactos: tres fotogramas por capítulo y cinco de «Tócalo».
// Uso (desde la raíz del repo):
//   NODE_PATH=.superpowers/dev/node_modules CHROMIUM=…/chrome node herramientas/revisar-pelicula.cjs <id> [<id> …]
const { chromium } = require('playwright-core'); const { spawn, execFileSync } = require('node:child_process'); const fs = require('node:fs');

const espia = () => {
  const pr = CanvasRenderingContext2D.prototype, ft = pr.fillText, cr = pr.clearRect;
  let actual = []; window.__textos = [];
  const alfa = (s) => { const m = /rgba\([^)]*,\s*([\d.]+)\)/.exec(s); return m ? +m[1] : 1; };
  pr.clearRect = function (...a) { if (this.canvas.closest?.('.peli-lienzo')) { window.__textos = actual; actual = []; } return cr.apply(this, a); };
  pr.fillText = function (t, x, y, ...r) {
    if (this.canvas.closest?.('.peli-lienzo')) {
      const m = this.getTransform(), k = this.canvas.width / 1000, w = this.measureText(t).width, tam = parseFloat(/([\d.]+)px/.exec(this.font)?.[1] ?? 12);
      const x0 = this.textAlign === 'center' ? x - w / 2 : this.textAlign === 'right' || this.textAlign === 'end' ? x - w : x;
      const yb = this.textBaseline === 'middle' ? y + tam * 0.35 : y, e = Math.hypot(m.a, m.b) / k;
      actual.push({ t: String(t), x: (m.a * x0 + m.c * yb + m.e) / k, y: (m.b * x0 + m.d * yb + m.f) / k, w: w * e, h: tam * 0.72 * e, a: this.globalAlpha * alfa(this.fillStyle) });
    }
    return ft.call(this, t, x, y, ...r);
  };
};
const mirarTextos = () => {
  const T = window.__textos.filter((q) => q.a > 0.22 && q.t.trim()), malos = [];
  for (const q of T) {
    if (/NaN|undefined|Infinity|\[object/.test(q.t)) malos.push(`texto roto «${q.t}»`);
    if (q.x < -2 || q.x + q.w > 1002 || q.y - q.h < -2 || q.y > 622) malos.push(`fuera «${q.t}» (${Math.round(q.x)}, ${Math.round(q.y)})`);
  }
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
    const p = T[i], q = T[j]; if (p.t === q.t && Math.abs(p.x - q.x) < 2 && Math.abs(p.y - q.y) < 2) continue;
    const ix = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x), iy = Math.min(p.y, q.y) - Math.max(p.y - p.h, q.y - q.h);
    if (ix > 1 && iy > 1 && ix * iy > 0.14 * Math.min(p.w * p.h, q.w * q.h)) malos.push(`se pisan «${p.t}» y «${q.t}» (${Math.round(q.x)}, ${Math.round(q.y)})`);
  }
  return malos;
};

// Los números del estado que la película mueve, en cinco instantes: sirven para ver si «Tócalo» la ha dejado como estaba.
const huella = () => {
  const { tl, st } = window.pagina.peli, F = [0.1, 0.3, 0.5, 0.7, 0.9]; tl.pause();
  const V = F.map((f) => { tl.progress(f); return Object.fromEntries(Object.entries(st).filter(([k, v]) => typeof v === 'number' && !k.startsWith('_'))); });
  return Object.fromEntries(Object.keys(V[0]).filter((k) => new Set(V.map((v) => v[k])).size > 1).map((k) => [k, V.map((v) => Math.round(v[k] * 1000) / 1000)]));
};

(async () => {
  const soloVuelta = process.env.SOLO === 'vuelta';
  const ids = process.argv.slice(2), dir = '.superpowers/fotos'; fs.mkdirSync(dir, { recursive: true });
  const srv = spawn('python3', ['-m', 'http.server', '8832', '--bind', '127.0.0.1'], { cwd: process.cwd(), stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 700));
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const revisar = async (id) => {
    const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }), avisos = new Map();
    const anota = (txt, cuando) => { if (!avisos.has(txt)) avisos.set(txt, []); avisos.get(txt).push(cuando); };
    pg.on('pageerror', (e) => anota(`ERROR ${e.message}`, '')); pg.on('console', (m) => { if (m.type() === 'error') anota(`CONSOLA ${m.text()}`, ''); });
    await pg.addInitScript(espia);
    for (const f of fs.readdirSync(dir)) if (f.startsWith(`r-${id}-`)) fs.unlinkSync(`${dir}/${f}`);
    await pg.goto(`http://127.0.0.1:8832/combinatoria/concepto.html?c=${id}#mira`, { waitUntil: 'domcontentloaded' });
    await pg.waitForFunction(() => window.pagina?.peli, null, { timeout: 15000 });
    await pg.evaluate(() => document.fonts.ready);
    const dosCuadros = () => pg.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))));
    let nf = 0; const antes = await pg.evaluate(huella);
    const foto = async () => {
      const c = await pg.evaluate(() => { const r = document.querySelector('.peli-lienzo canvas, canvas').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
      await pg.screenshot({ path: `${dir}/r-${id}-${String(nf++).padStart(2, '0')}.png`, clip: c });
    };
    const ir = async (f) => { await pg.evaluate((g) => { const { tl } = window.pagina.peli; tl.pause(); tl.progress(g); }, f); await dosCuadros(); };
    const { L, d, nombres } = await pg.evaluate(() => { const { tl } = window.pagina.peli; tl.pause(); const e = Object.entries(tl.labels).sort((p, q) => p[1] - q[1]); return { L: e.map((q) => q[1]), nombres: e.map((q) => q[0]), d: tl.duration() }; });
    const cap = (f) => { let k = 0; L.forEach((t, i) => { if (f * d >= t - 1e-6) k = i; }); return `${nombres[k]} ${Math.round(f * d * 10) / 10}s`; };
    if (!soloVuelta) for (let i = 0; i <= 60; i++) { await ir(i / 60); for (const m of await pg.evaluate(mirarTextos)) anota(m, cap(i / 60)); if (await pg.evaluate(() => document.querySelectorAll('.pelicula .katex-error').length)) anota('KaTeX roto en la leyenda', cap(i / 60)); }
    if (!soloVuelta) for (let k = 0; k < L.length; k++) { const fin = L[k + 1] ?? d; for (const u of [0.3, 0.6, 0.97]) { await ir((L[k] + (fin - L[k]) * u) / d); await foto(); } }
    // --- «Tócalo»
    await pg.evaluate(() => window.pagina.irA(2)); await pg.waitForTimeout(900); await foto();
    const revisa = async (gesto) => { await dosCuadros(); for (const m of await pg.evaluate(mirarTextos)) anota(m, `tocar: ${gesto}`); if (await pg.evaluate(() => document.querySelectorAll('.pelicula .katex-error, .peli-panel .katex-error').length)) anota('KaTeX roto en «Tócalo»', gesto); };
    await revisa('al entrar');
    const caja = await pg.evaluate(() => { const r = document.querySelector('.peli-lienzo canvas, canvas').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    const nb = await pg.evaluate(() => window.pagina.peli.panel.querySelectorAll('button').length);
    const pulsa = async (i, veces) => { for (let v = 0; v < veces; v++) { const n = await pg.evaluate((j) => { const q = window.pagina.peli.panel.querySelectorAll('button')[j]; q?.click(); return q ? (q.dataset.v ?? q.textContent) : ''; }, i); if (v === veces - 1) { await pg.waitForTimeout(250); await revisa(`botón ${n} ×${veces}`); } } };
    for (let i = 0; i < nb; i++) { await pulsa(i, 1); await pulsa(i, 3); if (i < 4 && !soloVuelta) { await pg.waitForTimeout(1000); await revisa('reposo'); await foto(); } }
    const [cx, cy] = [caja.x + caja.w / 2, caja.y + caja.h / 2];
    for (const [ax, ay, bx, by] of [[0, 0, 120, -60], [-150, 60, 80, 90], [100, -80, -160, 40]]) { await pg.mouse.move(cx + ax, cy + ay); await pg.mouse.down(); await pg.mouse.move(cx + (ax + bx) / 2, cy + (ay + by) / 2, { steps: 4 }); await pg.mouse.move(cx + bx, cy + by, { steps: 4 }); await revisa('arrastrando'); await pg.mouse.up(); await pg.waitForTimeout(300); await revisa('al soltar'); }
    if (!soloVuelta) { await pg.waitForTimeout(1500); await foto(); }
    // ida y vuelta: la película sigue intacta, y el panel y la escena coinciden
    await pg.evaluate(() => window.pagina.irA(1)); await pg.waitForTimeout(500);
    const despues = await pg.evaluate(huella); await pg.waitForTimeout(200);
    for (const k of Object.keys({ ...antes, ...despues })) if (JSON.stringify(antes[k]) !== JSON.stringify(despues[k])) anota(`«Tócalo» estropea la película: ${k} era ${antes[k]} y ahora es ${despues[k]}`, '');
    await pg.evaluate(() => window.pagina.irA(2)); await pg.waitForTimeout(1500); await revisa('al volver'); await foto();
    const salida = [`\n=== ${id} · ${Math.round(d)} s`];
    for (const [txt, c] of avisos) salida.push(` · ${txt}${c.length ? `  [${[...new Set(c)].slice(0, 3).join(' | ')}${c.length > 3 ? ` … ×${c.length}` : ''}]` : ''}`);
    console.log(salida.join('\n'));
    await pg.close();
    if (!soloVuelta) try { execFileSync('python3', ['herramientas/hoja-contactos.py', id], { stdio: 'inherit' }); } catch { console.log('sin hoja de contactos'); }
  };
  // seis páginas a la vez: la espera es casi toda de animación, no de procesador
  const cola = [...ids];
  await Promise.all(Array.from({ length: Math.min(6, cola.length) }, async () => { while (cola.length) { const id = cola.shift(); try { await revisar(id); } catch (e) { console.log(`\n=== ${id} · NO SE PUDO REVISAR: ${e.message.split('\n')[0]}`); } } }));
  await b.close(); srv.kill();
})();
