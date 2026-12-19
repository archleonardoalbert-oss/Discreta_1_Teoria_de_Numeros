// Barrido de formato en el navegador: pinta todos los latidos y retos de cada parada con el pipeline real y
// recorre las páginas enteras (libros, prácticas, exámenes, taller, portada). Busca .katex-error y $ o \comando
// visibles fuera de KaTeX. Uso (desde la raíz del repo):
//   NODE_PATH=.superpowers/dev/node_modules CHROMIUM=…/chrome node herramientas/barrido-formato.cjs
const { chromium } = require('playwright-core'); const { spawn } = require('node:child_process'); const fs = require('node:fs');

const BUSCAR = () => {
  const out = [];
  document.querySelectorAll('.katex-error').forEach((e) => out.push(`katex-error ${(e.title || e.textContent).slice(0, 80)}`));
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = w.nextNode());) {
    const p = t.parentElement; if (!p || p.closest('.katex, code, pre, script, style, svg, textarea')) continue;
    if (/\$|\\[a-zA-Z]{2,}/.test(t.textContent)) out.push(`texto crudo «${t.textContent.trim().slice(0, 90)}»`);
  }
  return out;
};

(async () => {
  const srv = spawn('python3', ['-m', 'http.server', '8824', '--bind', '127.0.0.1'], { cwd: process.cwd(), stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 700));
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const pg = await b.newPage({ viewport: { width: 1400, height: 900 }, reducedMotion: 'reduce' });
  const errores = []; pg.on('pageerror', (e) => errores.push(e.message));
  let fallos = 0;
  const informar = (donde, xs) => { for (const x of new Set(xs)) { fallos++; console.log(donde, x); } };

  // 1. Paradas: todos los latidos y retos.
  await pg.goto('http://127.0.0.1:8824/combinatoria/concepto.html?c=1-1-buen-orden', { waitUntil: 'networkidle' });
  const paradas = await pg.evaluate(async (buscar) => {
    const BUSCAR = new Function(`return (${buscar})`)();
    const { secuencia, tarjetaReto, pintarTex } = await import('/combinatoria/motor/concepto.js');
    const { LIBROS } = await import('/combinatoria/contenido/catalogo.js');
    const res = {};
    for (const l of LIBROS) for (const { id } of l.paradas ?? []) {
      const c = (await import(`/combinatoria/contenido/${l.numero}/${id}.js`)).default;
      document.body.innerHTML = '';
      const caja = document.createElement('div'); document.body.append(caja);
      for (const lt of secuencia(c).latidos) lt.pintar(caja);
      for (const r of c.retos) caja.append(tarjetaReto(r, { registrar() {}, notaInicial: 0 }));
      for (const x of [c.pregunta, c.origen, c.puente, c.manipulacion]) if (x) { const p = document.createElement('p'); p.innerHTML = x; caja.append(p); }
      pintarTex(caja);
      res[id] = BUSCAR();
    }
    return res;
  }, BUSCAR.toString());
  for (const [id, xs] of Object.entries(paradas)) informar(id, xs);

  // 2. Páginas enteras, con lo plegable abierto.
  const libros = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11];
  const examenes = fs.readdirSync('combinatoria/contenido/examenes').filter((f) => f.endsWith('.js')).map((f) => f.replace('.js', ''));
  const urls = ['/index.html', '/combinatoria/examenes.html', '/combinatoria/taller.html',
    ...libros.map((l) => `/combinatoria/libro.html?l=${l}`), ...libros.map((l) => `/combinatoria/practica.html?l=${l}`),
    ...examenes.map((e) => `/combinatoria/examen.html?e=${e}`)];
  for (const u of urls) {
    errores.length = 0;
    await pg.goto(`http://127.0.0.1:8824${u}`, { waitUntil: 'networkidle' }).catch(() => {});
    await pg.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
    for (const bt of await pg.$$('button:has-text("olución"), button:has-text("Ver")')) await bt.click({ timeout: 300 }).catch(() => {});
    await pg.waitForTimeout(300);
    informar(u, await pg.evaluate(BUSCAR));
    informar(u, errores.map((e) => `ERROR ${e}`));
  }
  console.log(`${Object.keys(paradas).length} paradas y ${urls.length} páginas; ${fallos} fallos`);
  await b.close(); srv.kill();
  process.exit(fallos ? 1 : 0);
})();
