// Fotografía, sin ventana, cada paso de la solución animada de una clase práctica (con movimiento reducido: cada
// paso en su estado final). Uso: node herramientas/fotos-practica.cjs <libro> <carpeta-salida> [id-ejercicio]
const { chromium } = require('playwright-core');
const { spawn } = require('node:child_process');
const path = require('node:path');
const [libro, salida, solo] = process.argv.slice(2);
const RAIZ = path.resolve(__dirname, '..'), PUERTO = 8797;
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 700));
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const pg = await b.newPage({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    pg.on('pageerror', (e) => console.log('ERROR', e.message));
    pg.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLA', m.text()); });
    await pg.goto(`http://127.0.0.1:${PUERTO}/combinatoria/practica.html?l=${libro}`, { waitUntil: 'networkidle' });
    const ids = await pg.$$eval('.pestanas-practica button', (bs) => bs.length);
    for (let i = 0; i < ids; i++) {
      await pg.click(`.pestanas-practica button:nth-child(${i + 1})`);
      await pg.waitForTimeout(150);
      const id = await pg.$eval('.ejercicio', (e) => e.id.replace('ej-', ''));
      if (solo && id !== solo) continue;
      await pg.click('.ejercicio .boton-secundario');
      await pg.waitForTimeout(400);
      const n = await pg.$$eval('.solucion-sincronizada .razonamiento li', (l) => l.length);
      for (let j = 0; j < n; j++) {
        await pg.click(`.solucion-sincronizada .razonamiento li:nth-child(${j + 1})`);
        await pg.waitForTimeout(650);
        const el = await pg.$('.sol-animacion .escena-lienzo');
        await el.screenshot({ path: `${salida}/${id}-${j + 1}.png` });
      }
      if (!solo && i === 0) await pg.screenshot({ path: `${salida}/pagina-${libro}.png`, fullPage: false });
      console.log(id, n);
    }
  } finally { await b.close(); srv.kill(); }
})();
