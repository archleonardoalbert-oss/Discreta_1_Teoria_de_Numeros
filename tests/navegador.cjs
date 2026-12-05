// Tests en navegador real (Chromium headless). Uso:
//   NODE_PATH=.superpowers/dev/node_modules CHROMIUM=$HOME/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome node tests/navegador.cjs [filtro]
const { chromium } = require('playwright-core');
const { spawn } = require('node:child_process');
const path = require('node:path');

const RAIZ = path.resolve(__dirname, '..'), PUERTO = 8799, BASE = `http://127.0.0.1:${PUERTO}/`;
const FILTRO = process.argv[2] || '';
let ok = 0, mal = 0;
const pruebas = [];
const t = (nombre, fn) => pruebas.push({ nombre, fn });
const afirmar = (c, m) => { if (!c) throw new Error(m); };

// Abre una página y devuelve la lista (viva) de errores de consola/página.
const abrir = async (pg, ruta) => {
  const errores = [];
  pg.removeAllListeners('console'); pg.removeAllListeners('pageerror');
  pg.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  pg.on('pageerror', (e) => errores.push(e.message));
  await pg.goto(BASE + ruta, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  return errores;
};

// ---------------------------------------------------------------- pruebas

t('sin internet: ninguna petición sale del servidor local y las fuentes cargan', async (b) => {
  const ctx = await b.newContext();
  const pg = await ctx.newPage();
  const externas = [];
  await pg.route('**/*', (r) => {
    const u = new URL(r.request().url());
    if (!['127.0.0.1', 'localhost'].includes(u.hostname)) { externas.push(u.href); return r.abort(); }
    return r.continue();
  });
  try {
    await pg.goto(BASE + 'index.html', { waitUntil: 'networkidle' });
    const cargadas = await pg.evaluate(async () => {
      await document.fonts.ready;
      return ['Lectura', 'JetBrains Mono'].filter((n) => [...document.fonts].some((f) => f.family.replace(/"/g, '') === n && f.status === 'loaded'));
    });
    afirmar(cargadas.length === 2, `fuentes cargadas: ${cargadas.join(', ') || 'ninguna'}`);
    afirmar(!externas.length, `peticiones externas: ${externas.join(', ')}`);
  } finally { await ctx.close(); }
});

const BASE_ARS = 'combinatoria/';
const katexRotos = (pg) => pg.evaluate(() => [...document.querySelectorAll('.katex-error')].map((e) => e.title || e.textContent).slice(0, 3));

t('portada: cuatro estanterías (5 de Teoría de Números, 3 de Combinatoria, 2 de Computabilidad, 1 de Exámenes)', async (b, pg) => {
  const errores = await abrir(pg, 'index.html');
  await pg.waitForSelector('.tomo-ars');
  const filas = await pg.$$eval('.estante-ars', (es) => es.map((e) => e.querySelectorAll('.tomo-ars').length));
  afirmar(JSON.stringify(filas) === '[5,3,2,1]', `tomos por fila: ${filas}`);
  const ex = await pg.$eval('.estante-ars:last-of-type a.tomo-ars', (a) => a.getAttribute('href'));
  afirmar(ex === 'combinatoria/examenes.html', `enlace de Exámenes: ${ex}`);
  const tn = await pg.$$eval('.estante-ars:first-of-type a.tomo-ars, .estante-ars a.tomo-ars', (as) => as.slice(0, 5).map((a) => a.getAttribute('href')));
  afirmar(JSON.stringify(tn) === JSON.stringify([1, 2, 3, 4, 5].map((n) => `combinatoria/libro.html?l=${n}`)), `enlaces: ${tn}`);
  afirmar(!errores.length, errores.join(' | '));
});

for (const [vieja, nueva] of [
  ['libro.html?l=2', 'combinatoria/libro.html?l=2'],
  ['elemento.html?l=4&e=teo-fermat', 'combinatoria/concepto.html?c=4-4-fermat'],
  ['ejercicio.html?l=3&x=cp3-1', 'combinatoria/practica.html?l=3#cp3-1-menos'],
]) t(`enlace antiguo: ${vieja} lleva a ${nueva}`, async (b, pg) => {
  const errores = await abrir(pg, vieja);
  await pg.waitForURL((u) => u.href.endsWith(nueva), { timeout: 5000 });
  await pg.waitForSelector('#raiz > *');
  afirmar(!errores.length, errores.join(' | '));
});

const cargar = async () => (await import(path.join(RAIZ, 'combinatoria', 'contenido', 'catalogo.js'))).LIBROS.filter((l) => l.fila === 'teoria');
t('Teoría de Números: cada parada abre sus cuatro pestañas sin errores ni fórmulas rotas', async (b, pg) => {
  for (const l of await cargar()) for (const { id } of l.paradas) for (const pestana of ['', '#entiende', '#toca', '#demuestra']) {
    const errores = await abrir(pg, `${BASE_ARS}concepto.html?c=${id}${pestana}`);
    await pg.waitForSelector('.app');
    if (pestana === '#entiende') await pg.evaluate(() => window.pagina?.leerTodo?.());
    await pg.waitForTimeout(250);
    const rotos = await katexRotos(pg);
    afirmar(!rotos.length, `${id}${pestana}: KaTeX ${rotos.join(' | ')}`);
    afirmar(!errores.length, `${id}${pestana}: ${errores.join(' | ')}`);
    await pg.goto('about:blank');
  }
});

t('Teoría de Números: las cinco clases prácticas muestran todos sus ejercicios sin errores', async (b, pg) => {
  for (const l of await cargar()) {
    const { default: cp } = await import(path.join(RAIZ, 'combinatoria', 'contenido', String(l.numero), 'practica.js'));
    const errores = await abrir(pg, `${BASE_ARS}practica.html?l=${l.numero}`);
    await pg.waitForFunction(() => window.pagina);
    for (let i = 0; i < cp.ejercicios.length; i++) {
      await pg.evaluate((i) => window.pagina.mostrar(i), i);
      await pg.click('text=Ver la solución paso a paso');
      const rotos = await katexRotos(pg);
      afirmar(!rotos.length, `cp${l.numero} ejercicio ${i + 1}: KaTeX ${rotos.join(' | ')}`);
    }
    afirmar(!errores.length, `cp${l.numero}: ${errores.join(' | ')}`);
  }
});

t('CP 8: la solución animada sigue sincronizada con los pasos', async (b, pg) => {
  const errores = await abrir(pg, `${BASE_ARS}practica.html?l=8#cp8-1`);
  await pg.click('.ejercicio .boton-secundario');
  await pg.click('.solucion-sincronizada .razonamiento li:nth-child(3)');
  const actual = await pg.$eval('.solucion-sincronizada .razonamiento li:nth-child(3)', (li) => li.classList.contains('actual'));
  const contador = await pg.$eval('.sol-animacion .escena-contador', (e) => e.textContent);
  afirmar(actual, 'el paso 3 no quedó resaltado');
  afirmar(contador === '3 / 5', `contador: ${contador}`);
  afirmar(!errores.length, errores.join(' | '));
});

t('exámenes: lista y filtro', async (b, pg) => {
  const errores = await abrir(pg, `${BASE_ARS}examenes.html`);
  await pg.waitForSelector('.tarjeta-examen');
  // lo esperado sale del índice real, que crece examen a examen
  const { total, ordinarias } = await pg.evaluate(async () => { const { EXAMENES } = await import('./contenido/examenes/indice.js'); return { total: EXAMENES.length, ordinarias: EXAMENES.filter((e) => e.tipo === 'ordinaria').length }; });
  afirmar(total >= 1 && ordinarias >= 1, 'el índice debía tener al menos una ordinaria');
  afirmar(await pg.$$eval('.tarjeta-examen', (x) => x.length) === total, `esperaba ${total} tarjetas`);
  await pg.click('.filtro-examenes button:has-text("Ordinaria")');
  afirmar(await pg.$$eval('.tarjeta-examen', (x) => x.length) === ordinarias, `el filtro Ordinaria debía dejar ${ordinarias}`);
  afirmar(pg.url().includes('tipo=ordinaria'), `url: ${pg.url()}`);
  await abrir(pg, `${BASE_ARS}examenes.html?tipo=xyz`);
  await pg.waitForSelector('.tarjeta-examen');
  afirmar(await pg.$$eval('.tarjeta-examen', (x) => x.length) === total, 'un tipo desconocido debía mostrar todos');
  afirmar(!errores.length, errores.join(' | '));
});

t('examen en móvil: ni la hoja ni el foco se salen de lo ancho de la pantalla', async (b, pg) => {
  await pg.setViewportSize({ width: 390, height: 844 });
  for (const ruta of ['examen.html?e=extra-2025', 'examen.html?e=extra-2025#p2']) {
    await pg.goto('about:blank');
    const errores = await abrir(pg, `${BASE_ARS}${ruta}`);
    await pg.waitForSelector('.hoja-examen');
    await pg.waitForTimeout(300);
    const ancho = await pg.evaluate(() => ({ pagina: document.documentElement.scrollWidth, foco: document.querySelector('.foco-contenido')?.scrollWidth ?? 0, foc: document.querySelector('.foco-contenido')?.clientWidth ?? 0 }));
    afirmar(ancho.pagina <= 390, `${ruta}: la página mide ${ancho.pagina}px de ancho`);
    afirmar(ancho.foco <= ancho.foc + 1, `${ruta}: el foco mide ${ancho.foco}px para ${ancho.foc}px`);
    afirmar(!errores.length, errores.join(' | '));
  }
});

const EX = `${BASE_ARS}examen.html?e=prueba`;
t('examen: foco y navegación con el teclado', async (b, pg) => {
  const errores = await abrir(pg, EX);
  await pg.waitForSelector('.pregunta-hoja');
  await pg.click('.pregunta-hoja:nth-child(1)');
  await pg.waitForSelector('.foco:not([hidden])');
  afirmar(pg.url().endsWith('#p1'), `url: ${pg.url()}`);
  await pg.keyboard.press('ArrowLeft');
  afirmar(pg.url().endsWith('#p1'), '← en la primera no debía moverse');
  await pg.keyboard.press('ArrowRight');
  afirmar(pg.url().endsWith('#p2'), `→ debía ir a #p2: ${pg.url()}`);
  await pg.waitForFunction(() => document.querySelector('.foco-titulo').textContent === 'Pregunta 2 de 3');
  await pg.keyboard.press('ArrowLeft');
  afirmar(pg.url().endsWith('#p1'), '← debía volver a #p1');
  await pg.keyboard.press('Escape');
  await pg.waitForSelector('.foco', { state: 'hidden' });
  afirmar(!pg.url().includes('#'), `Esc debía limpiar el #: ${pg.url()}`);
  afirmar(!errores.length, errores.join(' | '));
});

t('examen: «Visualizar» solo donde hay visualización, y la escena no se lleva las flechas', async (b, pg) => {
  const errores = await abrir(pg, `${EX}#p1`);
  await pg.waitForSelector('.foco:not([hidden]) .boton-visualizar');
  await pg.click('.boton-visualizar');
  await pg.waitForSelector('.foco-visual:not([hidden]) canvas');
  await pg.keyboard.press('ArrowRight');
  afirmar(pg.url().endsWith('#p2'), 'con la escena abierta, → debía pasar a la pregunta 2');
  await pg.waitForFunction(() => document.querySelector('.foco-titulo').textContent === 'Pregunta 2 de 3');
  afirmar(!(await pg.$('.foco:not([hidden]) .boton-visualizar')), 'la pregunta 2 no debía tener «Visualizar»');
  afirmar(!errores.length, errores.join(' | '));
});

t('examen: abrir por dirección, pistas y solución', async (b, pg) => {
  const errores = await abrir(pg, `${EX}#p3`);
  await pg.waitForFunction(() => document.querySelector('.foco-titulo')?.textContent === 'Pregunta 3 de 3');
  afirmar(await pg.$('.foco:not([hidden]) .marca-fuera'), 'faltaba la marca «fuera del curso»');
  await pg.click('.foco:not([hidden]) .boton-pista');
  afirmar(await pg.$$eval('.foco:not([hidden]) .pistas li', (x) => x.length) === 1, 'una pista');
  await pg.click('.foco:not([hidden]) .boton-secundario');
  afirmar(await pg.$('.foco:not([hidden]) .solucion-ej:not([hidden])'), 'la solución debía verse');
  afirmar(!(await katexRotos(pg)).length, 'fórmulas rotas');
  afirmar(!errores.length, errores.join(' | '));
});

t('examen inexistente: mensaje y enlace de vuelta', async (b, pg) => {
  const errores = await abrir(pg, `${BASE_ARS}examen.html?e=nada`);
  await pg.waitForSelector('.mensaje');
  afirmar((await pg.textContent('.mensaje')).replace(/\s+/g, ' ').includes('no existe'), 'mensaje');
  afirmar(await pg.$('.mensaje a[href="examenes.html"]'), 'enlace de vuelta');
  afirmar(!errores.length, errores.join(' | '));
});

// ---------------------------------------------------------------- ejecución

(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 700));
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    for (const { nombre, fn } of pruebas) {
      if (FILTRO && !nombre.includes(FILTRO)) continue;
      const pg = await b.newPage({ viewport: { width: 1280, height: 900 } });
      pg.setDefaultTimeout(8000);
      try { await fn(b, pg); ok++; console.log('✓', nombre); }
      catch (e) { mal++; console.log('✗', nombre, '—', e.message.split('\n')[0]); }
      finally { await pg.close(); }
    }
  } finally {
    await b.close(); srv.kill();
    console.log(`\n${ok} bien, ${mal} mal`);
    process.exit(mal ? 1 : 0);
  }
})();

