// Fotografía, sin ventana, cada paso de las visualizaciones y de las soluciones animadas de un examen (con
// movimiento reducido: cada paso en su estado final). Uso: node herramientas/fotos-examen.cjs <examen> <carpeta> [pregunta]
const { chromium } = require('playwright-core');
const { spawn } = require('node:child_process');
const path = require('node:path');
const [examen, salida, sola] = process.argv.slice(2);
const RAIZ = path.resolve(__dirname, '..'), PUERTO = 8794;
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 700));
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const pg = await b.newPage({ viewport: { width: 1500, height: 1000 }, reducedMotion: 'reduce' });
    pg.on('pageerror', (e) => console.log('ERROR', e.message));
    await pg.goto(`http://127.0.0.1:${PUERTO}/combinatoria/examen.html?e=${examen}`, { waitUntil: 'networkidle' });
    const n = await pg.$$eval('.pregunta-hoja', (x) => x.length);
    for (let i = 1; i <= n; i++) {
      if (sola && +sola !== i) continue;
      await pg.click(`.pregunta-hoja:nth-child(${i})`);
      const num = await pg.$eval(`.pregunta-hoja:nth-child(${i})`, (x) => x.value);
      await pg.waitForFunction((k) => { const t = document.querySelector('.foco-titulo')?.textContent ?? ''; return t.startsWith('Pregunta opcional') || /^Pregunta (\d+)/.exec(t)?.[1] === String(k); }, num);
      await pg.waitForTimeout(300);
      const panel = '.foco:not([hidden])';
      const der = `${panel} .mesa-der`;
      if (await pg.$(`${panel} [data-pestana=entender]`)) {
        await pg.click(`${panel} [data-pestana=entender]`);
        await pg.waitForTimeout(400);
        const pasos = await pg.$$eval(`${der} .tramos u`, (x) => x.length);
        for (let j = 1; j <= pasos; j++) {
          if (j > 1) await pg.click(`${der} [data-a=adelante]`);
          await pg.waitForTimeout(450);
          await (await pg.$(`${der} .escena-lienzo`)).screenshot({ path: `${salida}/p${i}-vis-${j}.png` });
        }
      }
      await pg.click(`${panel} [data-pestana=solucion]`);
      await pg.waitForTimeout(400);
      const items = await pg.$$(`${panel} .con-animacion .razonamiento li`);
      for (let j = 1; j <= items.length; j++) {
        await pg.click(`${panel} .razonamiento li:nth-child(${j})`);
        await pg.waitForTimeout(450);
        await (await pg.$(`${der} .escena-lienzo`)).screenshot({ path: `${salida}/p${i}-sol-${j}.png` });
      }
      console.log('pregunta', i);
      await pg.keyboard.press('Escape');
      await pg.waitForTimeout(300);
    }
  } finally { await b.close(); srv.kill(); }
})();
