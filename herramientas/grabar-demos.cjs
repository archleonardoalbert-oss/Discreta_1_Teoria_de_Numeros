// Graba los vídeos del README con gestos reales sobre la web y un cursor visible. El tiempo es virtual: cada fotograma se
// calcula y se fotografía, así que el resultado no depende de lo rápido que vaya el ordenador.
// Salen en AVIF animado, que GitHub muestra en movimiento dentro del README (un .mp4 guardado en el repo no se reproduce).
// Uso, desde la raíz del repo; necesita ffmpeg con SVT-AV1:
//   NODE_PATH=.superpowers/dev/node_modules CHROMIUM=…/chrome node herramientas/grabar-demos.cjs [<nombre> …]
const { chromium } = require('playwright-core');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');

const RAIZ = path.resolve(__dirname, '..'), SALIDA = path.join(RAIZ, 'docs/videos'), PUERTO = Number(process.env.PUERTO) || 8861;
const FPS = 20, ANCHO = 1280, ALTO = 800, COPIA = ['-c:v', 'libx264rgb', '-qp', '0', '-preset', 'veryfast', '-an'];
const suave = (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);


/** Dentro de la página: un reloj que solo avanza cuando se le pide, también para las animaciones de CSS. */
const relojVirtual = () => {
  let ahora = 0, n = 0; const cola = new Map(), D0 = Date.now();
  window.requestAnimationFrame = (f) => { cola.set(++n, f); return n; };
  window.cancelAnimationFrame = (id) => cola.delete(id);
  performance.now = () => ahora; Date.now = () => D0 + ahora;
  window.avanza = (ms) => {
    ahora += ms; const fs = [...cola.values()]; cola.clear(); fs.forEach((f) => f(ahora));
    document.getAnimations().forEach((a) => { if (a.playState !== 'paused') a.pause(); a.currentTime = (a.currentTime ?? 0) + ms; });
  };
};

/** Un ffmpeg que recibe PNG por la entrada y escribe `salida`. */
function codificador(salida, args) {
  const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(FPS), '-i', '-', ...args, salida], { stdio: ['pipe', 'inherit', 'inherit'] });
  return {
    async foto(b) { if (!p.stdin.write(b)) await once(p.stdin, 'drain'); },
    async fin() { p.stdin.end(); const [c] = await once(p, 'close'); if (c) throw new Error(`ffmpeg terminó con ${c} (${salida})`); },
  };
}

/** De la copia sin pérdida al AVIF animado que se publica. */
async function comprimir(copia, salida) {
  const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', copia, '-c:v', 'libsvtav1', '-crf', '40', '-preset', '5', '-g', '200', '-pix_fmt', 'yuv420p10le', '-loop', '0', '-an', salida], { stdio: 'ignore' });
  const [c] = await once(p, 'close'); if (c) throw new Error(`no se pudo comprimir ${salida}`);
}

/** La página con un cursor dibujado. Todo lo que tarda, tarda en fotogramas. */
async function actor(b, copias, ruta, salida, { x = 640, y = 760 } = {}) {
  const pg = await b.newPage({ viewport: { width: ANCHO, height: ALTO } });
  pg.on('pageerror', (e) => console.log('ERROR', salida, e.message));
  await pg.addInitScript(relojVirtual);
  await pg.goto(`http://127.0.0.1:${PUERTO}/${ruta}`, { waitUntil: 'domcontentloaded' });
  await pg.waitForTimeout(900); await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(() => {
    const c = document.createElement('div'); c.id = 'cursor-demo';
    c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;pointer-events:none;width:26px;height:26px';
    c.innerHTML = '<i style="position:absolute;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;background:#f4d345;opacity:0"></i><svg width="26" height="26" viewBox="0 0 26 26" style="position:absolute"><path d="M2 2 L2 20 L7 15.4 L10.4 23 L13.9 21.5 L10.6 14.1 L17.4 13.8 Z" fill="#fff" stroke="#05060d" stroke-width="1.6"/></svg>';
    document.body.append(c);
    window.cursorDemo = (x, y, pulso) => { c.style.transform = `translate(${x}px, ${y}px)`; c.firstChild.style.opacity = pulso; };
  });
  const cdp = await pg.context().newCDPSession(pg), foto = async () => Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true })).data, 'base64');
  const copia = path.join(copias, `${salida}.mkv`), cod = codificador(copia, COPIA);
  let pulso = 0, apretado = false;
  const cuadro = async () => {
    pulso = apretado ? 0.45 : Math.max(0, pulso - 0.07);
    await pg.evaluate(([cx, cy, p, ms]) => { window.cursorDemo(cx, cy, p); window.avanza(ms); }, [x, y, pulso, 1000 / FPS]);
    await cod.foto(await foto());
  };
  const A = {
    pg,
    async espera(s) { for (let i = 0; i < s * FPS; i++) await cuadro(); },
    async ve(x1, y1, s = 0.7) { const [x0, y0] = [x, y], n = Math.max(1, Math.round(s * FPS)); for (let i = 1; i <= n; i++) { const u = suave(i / n); x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u; await pg.mouse.move(x, y); await cuadro(); } },
    async clic() { apretado = true; await pg.mouse.down(); await cuadro(); await cuadro(); await pg.mouse.up(); apretado = false; await cuadro(); },
    async arrastra(x1, y1, s = 1) { apretado = true; await pg.mouse.down(); await cuadro(); await A.ve(x1, y1, s); await cuadro(); await pg.mouse.up(); apretado = false; await cuadro(); },
    /** El centro de un elemento: selector y, si hace falta, su número. */
    centro: (sel, i = 0) => pg.evaluate(([s, k]) => { const e = document.querySelectorAll(s)[k]; if (!e) throw new Error(`no hay ${s} [${k}]`); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [sel, i]),
    async pulsa(sel, i = 0, s = 0.6) { await A.ve(...await A.centro(sel, i), s); await A.clic(); },
    /** Un punto del lienzo de la película (1000 × 620), en la pantalla. */
    lienzo: (px, py) => pg.evaluate(([a, c]) => { const r = document.querySelector('.peli-lienzo canvas').getBoundingClientRect(); return [r.x + a * r.width / 1000, r.y + c * r.height / 620]; }, [px, py]),
    async escribe(txt) { for (const c of txt) { await pg.keyboard.type(c); await cuadro(); await cuadro(); await cuadro(); } },
  };
  return { A, async fin() { await cod.fin(); await pg.close(); await comprimir(copia, path.join(SALIDA, `${salida}.avif`)); return fs.statSync(path.join(SALIDA, `${salida}.avif`)).size; } };
}

const PARADA = (id, etapa) => `combinatoria/concepto.html?c=${id}#${etapa}`;
const DEMOS = {
  miralo: [PARADA('5-4-chino', 'mira'), async (A) => {
    // la película arranca; después se vuelve atrás con la barra y se salta a un capítulo
    await A.pg.evaluate(() => { const { tl } = window.pagina.peli; if (!tl.isActive()) tl.restart(); });
    await A.espera(1); await A.pulsa('.peli-marca', 2, 0.9); await A.espera(6.5);
    const r = await A.pg.evaluate(() => { const q = document.querySelector('.peli-tiempo').getBoundingClientRect(), p = window.pagina.peli.tl.progress(); return { x0: q.x + 8, w: q.width - 16, y: q.y + q.height / 2, p }; });
    await A.ve(r.x0 + r.w * r.p, r.y, 0.8);
    await A.arrastra(r.x0 + r.w * 0.36, r.y, 1.8); await A.espera(0.4);
    await A.pulsa('.peli-marca', 3, 0.7); await A.espera(5);
  }],
  'tocalo-islas': [PARADA('11-8-reducir', 'toca'), async (A) => {
    const isla = { parada: [500, 270], amt: [170, 130], hola: [830, 130], vacio: [830, 420], conexo: [170, 420] };
    const puente = async (a, b, s = 1) => { await A.ve(...await A.lienzo(...isla[a]), 0.6); await A.arrastra(...await A.lienzo(...isla[b]), s); };
    await A.espera(0.8);
    await puente('parada', 'conexo', 1.1); await A.espera(2.8); // decidible: el puente no aguanta
    await puente('parada', 'amt'); await A.espera(1.8);
    await puente('parada', 'hola'); await A.espera(1.6);
    await puente('parada', 'vacio'); await A.espera(5);
  }],
  'tocalo-permutar': [PARADA('7-4-permutacion', 'toca'), async (A) => {
    const X = (i) => 500 + (i - 1.5) * 82, mover = async (i) => { await A.ve(...await A.lienzo(X(i), 566), 0.42); await A.arrastra(...await A.lienzo(X(i + 1), 566), 0.55); await A.espera(0.75); };
    await A.espera(0.8);
    for (const i of [0, 1, 2, 0, 1, 0]) await mover(i); // abcd → dcba, con los 6 intercambios justos
    await A.espera(3);
  }],
  retos: [PARADA('1-5-division', 'demuestra'), async (A) => {
    await A.espera(0.8);
    const datos = await A.pg.$$eval('.reto-casos .caso-dato', (x) => x.map((e) => [...e.querySelectorAll('annotation')].map((a) => a.textContent).join(' ') + ' ' + e.textContent.split(/\d/)[0]));
    const bien = datos.map((d) => { const [a, b] = (d.match(/-?\d+/g) ?? []).map(Number), q = Math.floor(a / b); return d.includes('resto') ? a - b * q : q; });
    for (let i = 0; i < bien.length; i++) { await A.pulsa('.reto-casos .caso input', i, 0.45); await A.escribe(String(i === 1 ? bien[i] + 1 : bien[i])); }
    await A.pulsa('.reto-casos .reto-acciones button'); await A.espera(2.4); // uno mal: no se aprueba
    await A.ve(...await A.centro('.reto-casos .caso input', 1), 0.6); await A.clic(); await A.pg.keyboard.press('Control+A'); await A.escribe(String(bien[1]));
    await A.pulsa('.reto-casos .reto-acciones button'); await A.espera(2.4);
    await A.pulsa('.pestanas-reto button', 3, 0.8); await A.espera(1.2); // ¿dónde falla?
    await A.pulsa('.reto-error .paso-error', 0, 0.7); await A.espera(1.6);
    await A.pulsa('.reto-error .paso-error', 1, 0.6); await A.espera(2.6);
  }],
};

(async () => {
  const pedidos = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(DEMOS);
  fs.mkdirSync(SALIDA, { recursive: true });
  const copias = fs.mkdtempSync(path.join(process.env.COPIAS || os.tmpdir(), 'demos-'));
  const srv = spawn('python3', ['-m', 'http.server', String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 700));
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM }); let mal = 0;
  try {
    await Promise.all(pedidos.map(async (n) => {
      try { const [ruta, guion] = DEMOS[n], { A, fin } = await actor(b, copias, ruta, n); await guion(A); console.log(`${n} · ${((await fin()) / 1e6).toFixed(2)} MB`); }
      catch (e) { mal++; console.log('✗', n, e.message.split('\n')[0]); }
    }));
  } finally { await b.close(); srv.kill(); fs.rmSync(copias, { recursive: true, force: true }); }
  process.exit(mal ? 1 : 0);
})();
