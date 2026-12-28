// Fotos de revisión de una película dentro del curso: un fotograma al 85 % de cada capítulo, el fotograma final y
// la etapa «Tócalo». Uso (desde la raíz del repo):
//   NODE_PATH=.superpowers/dev/node_modules CHROMIUM=…/chrome node herramientas/fotos-pelicula.cjs <id> [<id> …]
// Las fotos van a .superpowers/fotos/<id>-<n>.png y los errores de la página salen por consola.
const { chromium } = require('playwright-core'); const { spawn } = require('node:child_process'); const fs = require('node:fs');
(async () => {
  const ids = process.argv.slice(2), dir = '.superpowers/fotos'; fs.mkdirSync(dir, { recursive: true });
  const srv = spawn('python3', ['-m', 'http.server', '8831', '--bind', '127.0.0.1'], { cwd: process.cwd(), stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 700));
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  pg.on('pageerror', (e) => console.log('ERROR', e.message));
  pg.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLA', m.text()); });
  for (const id of ids) {
    await pg.goto(`http://127.0.0.1:8831/combinatoria/concepto.html?c=${id}#mira`, { waitUntil: 'domcontentloaded' });
    await pg.waitForFunction(() => window.pagina?.peli, null, { timeout: 15000 });
    await pg.evaluate(() => document.fonts.ready);
    const fracs = await pg.evaluate(() => { const { tl } = window.pagina.peli; tl.pause(); const d = tl.duration(), L = Object.values(tl.labels).sort((a, b) => a - b); return [...L.map((t, i) => (t + ((L[i + 1] ?? d) - t) * 0.85) / d), 1]; });
    for (let i = 0; i < fracs.length; i++) {
      await pg.evaluate((f) => { const { tl } = window.pagina.peli; tl.pause(); tl.progress(f); }, fracs[i]);
      await pg.waitForTimeout(300);
      await pg.screenshot({ path: `${dir}/${id}-${i}.png` });
    }
    await pg.evaluate(() => window.pagina.irA(2));
    await pg.waitForTimeout(900);
    await pg.screenshot({ path: `${dir}/${id}-toca.png` });
    console.log(id, fracs.length, 'fotos');
  }
  await b.close(); srv.kill();
})();
