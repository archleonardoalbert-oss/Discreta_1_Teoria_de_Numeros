// Tests en navegador real (Chromium headless). Uso:
//   NODE_PATH=.superpowers/dev/node_modules CHROMIUM=$HOME/.cache/ms-playwright/chromium-1234/chrome-linux64/chrome node tests/navegador.cjs [filtro]
const { chromium } = require('playwright-core');
const { spawn } = require('node:child_process');
const path = require('node:path');

const RAIZ = path.resolve(__dirname, '..'), PUERTO = Number(process.env.PUERTO) || 8799, BASE = `http://127.0.0.1:${PUERTO}/`;
const FILTRO = process.argv[2] || '';
let ok = 0, mal = 0;
const pruebas = [];
const t = (nombre, fn) => pruebas.push({ nombre, fn });
const afirmar = (c, m) => { if (!c) throw new Error(m); };

// Abre una página y devuelve la lista (viva) de errores de consola/página.
/** Hace `fn(página, caso)` con cada caso, en seis páginas a la vez, y junta todos los fallos con el nombre de su caso. */
const enParalelo = async (b, casos, fn) => {
  const cola = [...casos], fallos = [];
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (cola.length) {
      const caso = cola.shift(), pg = await b.newPage({ viewport: { width: 1280, height: 900 } }); pg.setDefaultTimeout(8000);
      try { await fn(pg, caso); } catch (e) { fallos.push(`${caso}: ${e.message.split('\n')[0]}`); } finally { await pg.close(); }
    }
  }));
  afirmar(!fallos.length, fallos.join(' || '));
};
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

t('portada: cuatro capítulos con sus libros, sus enlaces y las cifras del catálogo', async (b, pg) => {
  const errores = await abrir(pg, 'index.html');
  await pg.waitForSelector('.capitulo');
  const libros = await pg.$$eval('.capitulo', (cs) => cs.map((c) => c.querySelectorAll('.libro').length));
  afirmar(JSON.stringify(libros) === '[5,3,3,0]', `libros por capítulo: ${libros}`);
  afirmar((await pg.$$('.indice .ficha')).length === 4, 'cuatro fichas en el índice');
  const tn = await pg.$$eval('#c1 .libro > a:first-child', (as) => as.map((a) => a.getAttribute('href')));
  afirmar(JSON.stringify(tn) === JSON.stringify([1, 2, 3, 4, 5].map((n) => `combinatoria/libro.html?l=${n}`)), `enlaces: ${tn}`);
  afirmar(await pg.$('#c3 a[href="combinatoria/taller.html"]'), 'el taller, en Computabilidad');
  afirmar(await pg.$('#c4 a[href="combinatoria/examenes.html"]'), 'los exámenes, en el capítulo 04');
  await pg.waitForFunction(() => document.querySelector('[data-cifra=ejercicios]')?.textContent !== '—');
  const cifras = await pg.$$eval('.cifras b', (bs) => bs.map((x) => x.textContent));
  afirmar(JSON.stringify(cifras) === '["81","84","43","24"]', `cifras: ${cifras}`);
  afirmar(!errores.length, errores.join(' | '));
});

t('portada: sin progreso, el botón dice «Empezar por el Libro I» y lleva a la primera parada', async (b, pg) => {
  const errores = await abrir(pg, 'index.html');
  await pg.evaluate(() => localStorage.clear()); await pg.reload(); await pg.waitForSelector('.portada .boton.oro');
  const boton = await pg.$eval('.portada .boton.oro', (a) => [a.textContent, a.getAttribute('href')]);
  afirmar(boton[0] === 'Empezar por el Libro I' && boton[1] === 'combinatoria/concepto.html?c=1-1-buen-orden', `botón: ${boton}`);
  afirmar(!(await pg.$('.seguir')), 'sin «Sigue donde lo dejaste»');
  afirmar(!errores.length, errores.join(' | '));
});

t('portada: con progreso, el botón continúa en la parada y la etapa exactas, y marca el libro', async (b, pg) => {
  const errores = await abrir(pg, 'index.html');
  await pg.evaluate(() => {
    localStorage.setItem('ars-ultimo-sitio', JSON.stringify({ url: 'concepto.html?c=4-3-operar#demuestra', titulo: 'Operar en el reloj', detalle: 'Libro IV · Demuéstralo', t: 1 }));
    localStorage.setItem('ars-paradas-terminadas', JSON.stringify(['4-1-congruencia', '4-2-clases']));
  });
  await pg.reload(); await pg.waitForSelector('.portada .boton.oro');
  const boton = await pg.$eval('.portada .boton.oro', (a) => [a.textContent, a.getAttribute('href')]);
  afirmar(boton[0] === 'Continuar: Operar en el reloj' && boton[1] === 'combinatoria/concepto.html?c=4-3-operar#demuestra', `botón: ${boton}`);
  afirmar((await pg.$eval('#c1 .libro.aqui .romano', (x) => x.textContent)) === 'IV', 'el Libro IV, marcado «estás aquí»');
  afirmar((await pg.$eval('#c1 .libro.aqui .cuenta', (x) => x.textContent)) === '2/6', 'dos de seis paradas terminadas');
  afirmar(await pg.$('.seguir a[href="combinatoria/concepto.html?c=4-3-operar#demuestra"]'), '«Sigue donde lo dejaste» con el mismo enlace');
  afirmar(!errores.length, errores.join(' | '));
});

t('portada: visitar una etapa de una parada la deja como sitio para continuar', async (b, pg) => {
  const errores = await abrir(pg, `${BASE_ARS}concepto.html?c=2-4-euclides#entiende`);
  await pg.waitForFunction(() => location.hash === '#entiende' && localStorage.getItem('ars-ultimo-sitio'));
  await abrir(pg, 'index.html');
  await pg.waitForSelector('.portada .boton.oro');
  const href = await pg.$eval('.portada .boton.oro', (a) => a.getAttribute('href'));
  afirmar(href === 'combinatoria/concepto.html?c=2-4-euclides#entiende', `continúa en: ${href}`);
  afirmar(!errores.length, errores.join(' | '));
});

t('portada: un sitio guardado que ya no existe se ignora, y en móvil no hay scroll horizontal', async (b, pg) => {
  await pg.setViewportSize({ width: 390, height: 844 });
  const errores = await abrir(pg, 'index.html');
  await pg.evaluate(() => localStorage.setItem('ars-ultimo-sitio', JSON.stringify({ url: 'concepto.html?c=no-existe#mira', titulo: 'Fantasma', t: 1 })));
  await pg.reload(); await pg.waitForSelector('.portada .boton.oro');
  afirmar((await pg.textContent('.portada .boton.oro')) === 'Empezar por el Libro I', 'un sitio inexistente no se ofrece');
  const ancho = await pg.evaluate(() => document.documentElement.scrollWidth);
  afirmar(ancho <= 390, `scroll horizontal: ${ancho}`);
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
t('cada parada de todos los libros abre sus cuatro pestañas sin errores ni fórmulas rotas', async (b) => {
  const ids = (await import(path.join(RAIZ, 'combinatoria', 'contenido', 'catalogo.js'))).LIBROS.flatMap((l) => (l.paradas ?? []).map((p) => p.id));
  await enParalelo(b, ids.flatMap((id) => ['', '#entiende', '#toca', '#demuestra'].map((p) => id + p)), async (pg, ruta) => {
    const errores = await abrir(pg, `${BASE_ARS}concepto.html?c=${ruta}`);
    await pg.waitForSelector('.app');
    if (ruta.endsWith('#entiende')) await pg.evaluate(() => window.pagina?.leerTodo?.());
    await pg.waitForTimeout(250);
    const rotos = await katexRotos(pg);
    afirmar(!rotos.length, `KaTeX ${rotos.join(' | ')}`);
    afirmar(!errores.length, errores.join(' | '));
  });
});

t('película: el viaje a un capítulo se corta al arrastrar la barra, al pausar y al entrar en «Tócalo»', async (b, pg) => {
  await abrir(pg, `${BASE_ARS}concepto.html?c=7-5-variacion#mira`);
  await pg.waitForSelector('.pelicula .peli-marca');
  const estado = () => pg.evaluate(() => { const { tl, st } = window.pagina.peli; return { p: tl.progress(), pausada: tl.paused(), modo: st.modo }; });
  await pg.click('.peli-marca:nth-child(3)'); await pg.waitForTimeout(150);
  await pg.$eval('.peli-tiempo', (r) => { r.value = 900; r.dispatchEvent(new Event('input')); });
  await pg.waitForTimeout(1300);
  const barra = await estado();
  afirmar(Math.abs(barra.p - 0.9) < 0.002 && barra.pausada, `la barra se soltó al 90 % y la película está al ${Math.round(barra.p * 100)} %`);
  await pg.click('.peli-marca:nth-child(2)'); await pg.waitForTimeout(150);
  await pg.click('.peli-play'); const parada = await estado(); await pg.waitForTimeout(1300);
  const luego = await estado();
  afirmar(luego.pausada && Math.abs(luego.p - parada.p) < 0.002, `en pausa, y pasó del ${Math.round(parada.p * 100)} % al ${Math.round(luego.p * 100)} %`);
  await pg.click('.peli-marca:nth-child(2)'); await pg.waitForTimeout(150);
  await pg.evaluate(() => window.pagina.irA(2)); await pg.waitForTimeout(1300);
  const toca = await estado();
  afirmar(toca.modo === 'tocar' && toca.p === 1 && !(await pg.evaluate(() => window.pagina.peli.tl.isActive())), `en «Tócalo» la película se movió al ${Math.round(toca.p * 100)} %`);
});
t('película: el botón de un capítulo no se mueve al pulsarlo, y un clic lento también cuenta', async (b, pg) => {
  await abrir(pg, `${BASE_ARS}concepto.html?c=5-4-chino#mira`);
  await pg.waitForSelector('.pelicula .peli-marca');
  for (const i of [3, 1, 4, 2]) {
    const r = await (await pg.$$('.peli-marca'))[i].boundingBox();
    await pg.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await pg.waitForTimeout(250);
    const x0 = await pg.$$eval('.peli-marca', (x, k) => x[k].getBoundingClientRect().x, i);
    await pg.mouse.down(); await pg.waitForTimeout(350);
    const x1 = await pg.$$eval('.peli-marca', (x, k) => x[k].getBoundingClientRect().x, i);
    await pg.mouse.up(); await pg.waitForTimeout(1200);
    afirmar(Math.abs(x1 - x0) < 3, `el botón ${i + 1} se desplaza ${Math.round(x1 - x0)} px al pulsarlo`);
    const cap = await pg.evaluate(() => { const { tl, capitulos } = window.pagina.peli; return capitulos.filter(([, s]) => tl.time() >= s).length - 1; });
    afirmar(cap === i, `se pulsó el capítulo ${i + 1} y está en el ${cap + 1}`);
  }
});
// en dos mitades, para poder lanzarlas a la vez (cada una con su PUERTO)
for (const mitad of [1, 2]) t(`películas, mitad ${mitad}: capítulos, leyenda que cambia, barra arrastrable y «Tócalo» sin errores`, async (b) => {
  const todas = (await import(path.join(RAIZ, 'combinatoria', 'contenido', 'catalogo.js'))).LIBROS.flatMap((l) => (l.paradas ?? []).map((p) => p.id));
  const ids = todas.filter((_, i) => i % 2 === mitad - 1);
  let peliculas = 0;
  await enParalelo(b, ids, async (pg, id) => {
    const errores = await abrir(pg, `${BASE_ARS}concepto.html?c=${id}#mira`);
    await pg.waitForSelector('.pelicula .peli-marca'); peliculas++;
    const marcas = await pg.$$eval('.peli-marca', (x) => x.length);
    afirmar(marcas >= 3, `${marcas} capítulos`);
    const ley1 = await pg.textContent('.peli-leyenda');
    await pg.click('.peli-marca:nth-child(3)');
    await pg.waitForFunction((antes) => { const l = document.querySelector('.peli-leyenda').textContent; return l !== antes && l.trim().length > 10; }, ley1).catch(() => afirmar(false, 'la leyenda no cambia de capítulo'));
    await pg.$eval('.peli-tiempo', (r) => { r.value = 1000; r.dispatchEvent(new Event('input')); });
    afirmar(await pg.evaluate(() => window.pagina.peli.tl.progress()) > 0.99, 'la barra no lleva al final');
    await pg.evaluate(() => window.pagina.irA(2)); await pg.waitForTimeout(500);
    const cv = await pg.$('.pelicula canvas'); const r = await cv.boundingBox();
    for (const [fx, fy] of [[0.5, 0.5], [0.3, 0.4], [0.7, 0.6]]) { await pg.mouse.move(r.x + r.width * fx, r.y + r.height * fy); await pg.mouse.down(); await pg.mouse.move(r.x + r.width * fx + 30, r.y + r.height * fy + 10); await pg.mouse.up(); }
    for (const bt of await pg.$$('.peli-panel button')) await bt.click({ timeout: 1500 }).catch(() => {});
    await pg.waitForTimeout(600);
    afirmar(!errores.length, errores.join(' | '));
  });
  afirmar(peliculas === ids.length && todas.length >= 81, `${peliculas} películas para ${ids.length} paradas`);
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

t('exámenes: tarjetas con título propio, avance por pregunta y filtro con colores', async (b, pg) => {
  await abrir(pg, `${BASE_ARS}examenes.html`);
  await pg.evaluate(() => localStorage.setItem('ars-combinatoria-progreso', JSON.stringify({ 'examen-final-2025': { p1: 1, p2: 0.5 } })));
  const errores = await abrir(pg, `${BASE_ARS}examenes.html`);
  await pg.waitForSelector('.tarjeta-examen');
  const esperado = await pg.evaluate(async () => { const m = await import('./contenido/examenes/indice.js'); return Object.fromEntries(m.EXAMENES.map((x) => [x.id, { titulo: m.tituloTarjeta(x), preguntas: x.preguntas }])); });
  const tarjetas = await pg.$$eval('.tarjeta-examen', (xs) => xs.map((x) => ({ id: new URL(x.href).searchParams.get('e'), titulo: x.querySelector('.titulo-examen').textContent, barras: x.querySelectorAll('.avance u').length, resumen: x.querySelector('.datos-examen').textContent })));
  for (const t of tarjetas) {
    afirmar(t.titulo === esperado[t.id].titulo, `${t.id}: título «${t.titulo}»`);
    afirmar(t.barras === esperado[t.id].preguntas, `${t.id}: ${t.barras} barras`);
  }
  const fin = tarjetas.find((t) => t.id === 'final-2025');
  afirmar(fin.resumen === '1 resuelta · 1 con pistas', `resumen: «${fin.resumen}»`);
  afirmar(await pg.$eval('.tarjeta-examen[href$="final-2025"] .avance u:nth-child(1)', (u) => u.classList.contains('resuelta')), 'la barra 1 debía ser resuelta');
  afirmar(await pg.$eval('.tarjeta-examen[href$="final-2025"] .avance u:nth-child(2)', (u) => u.classList.contains('con-pistas')), 'la barra 2 debía ser con pistas');
  afirmar(tarjetas.filter((t) => t.id !== 'final-2025').every((t) => t.resumen === 'sin empezar'), 'las demás: sin empezar');
  const puntos = await pg.$$eval('.filtro-examenes button', (bs) => bs.map((b) => !!b.querySelector('.punto-tipo')));
  afirmar(!puntos[0] && puntos.slice(1).every(Boolean), `puntos de color en el filtro: ${puntos}`);
  afirmar(await pg.$('.anio-curso'), 'faltaba el año del curso');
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
const F = '.foco:not([hidden])';
const tituloEs = (pg, t) => pg.waitForFunction((x) => document.querySelector('.foco-titulo')?.textContent === x, t);
const pestanaActiva = (pg) => pg.$eval(`${F} .pestanas-foco button.actual`, (b) => b.dataset.pestana);

t('examen: foco y navegación con el teclado', async (b, pg) => {
  const errores = await abrir(pg, EX);
  await pg.waitForSelector('.pregunta-hoja');
  await pg.click('.pregunta-hoja:nth-child(1)');
  await pg.waitForSelector(F);
  afirmar(pg.url().endsWith('#p1'), `url: ${pg.url()}`);
  await pg.keyboard.press('ArrowLeft');
  afirmar(pg.url().endsWith('#p1'), '← en la primera no debía moverse');
  await pg.keyboard.press('ArrowRight');
  afirmar(pg.url().endsWith('#p2'), `→ debía ir a #p2: ${pg.url()}`);
  await tituloEs(pg, 'Pregunta 2 de 3');
  await pg.click(`${F} .foco-puntos .punto[data-i="2"]`);
  await tituloEs(pg, 'Pregunta 3 de 3');
  afirmar(pg.url().endsWith('#p3'), `el punto 3 debía llevar a #p3: ${pg.url()}`);
  await pg.keyboard.press('Escape');
  await pg.waitForSelector('.foco', { state: 'hidden' });
  afirmar(!pg.url().includes('#'), `Esc debía limpiar el #: ${pg.url()}`);
  afirmar(!errores.length, errores.join(' | '));
});

t('examen: pestañas según lo que trae cada pregunta', async (b, pg) => {
  const errores = await abrir(pg, `${EX}#p1`);
  await tituloEs(pg, 'Pregunta 1 de 3');
  afirmar((await pg.$$(`${F} .pestanas-foco button`)).length === 3, 'p1 debía tener tres pestañas');
  afirmar((await pestanaActiva(pg)) === 'entender', 'p1 debía abrir en Entender');
  await pg.waitForSelector(`${F} .mesa-der canvas`);
  await pg.keyboard.press('ArrowRight');
  await tituloEs(pg, 'Pregunta 2 de 3');
  afirmar(!(await pg.$(`${F} .pestanas-foco [data-pestana=entender]`)), 'p2 no debía tener Entender');
  afirmar((await pestanaActiva(pg)) === 'pistas', 'p2 debía abrir en Pistas');
  afirmar(!errores.length, errores.join(' | '));
});

t('examen: pistas, solución y progreso', async (b, pg) => {
  const errores = await abrir(pg, `${EX}#p1`);
  await tituloEs(pg, 'Pregunta 1 de 3');
  await pg.click(`${F} [data-pestana=pistas]`);
  await pg.click(`${F} .b-pista`);
  await pg.click(`${F} .b-pista`);
  afirmar((await pg.$$(`${F} .tarjeta-pista`)).length === 2, 'dos pistas');
  afirmar(await pg.$(`${F} .tarjeta-pista:first-child .chips a`), 'la primera pista debía enlazar paradas');
  afirmar(!(await pg.isVisible(`${F} .b-pista`)), 'sin pistas restantes el botón se oculta');
  afirmar(await pg.$eval('.foco-puntos .punto[data-i="0"]', (x) => x.classList.contains('con-pistas')), 'el punto 1 debía marcar pistas');
  await pg.click(`${F} .b-solucion`);
  afirmar((await pestanaActiva(pg)) === 'solucion', '«Ver la solución» debía abrir la pestaña Solución');
  await pg.waitForSelector(`${F} .mesa-der .sol-animacion canvas`);
  await pg.click(`${F} .razonamiento li:nth-child(2)`);
  await pg.waitForFunction(() => document.querySelectorAll('.foco:not([hidden]) .tramos u.si').length === 2);
  afirmar(await pg.$eval('.foco-puntos .punto[data-i="0"]', (x) => x.classList.contains('resuelta')), 'el punto 1 debía marcar resuelta');
  afirmar(!(await katexRotos(pg)).length, 'fórmulas rotas');
  afirmar(!errores.length, errores.join(' | '));
});

t('examen: sin animación la derecha enseña la respuesta', async (b, pg) => {
  const errores = await abrir(pg, `${EX}#p2`);
  await tituloEs(pg, 'Pregunta 2 de 3');
  await pg.click(`${F} [data-pestana=solucion]`);
  await pg.waitForSelector(`${F} .mesa-der .respuesta-grande`);
  afirmar(!(await pg.$(`${F} .mesa-der canvas`)), 'no debía haber lienzo');
  afirmar(!errores.length, errores.join(' | '));
  await abrir(pg, `${BASE_ARS}examen.html?e=ejercicios-extra#p2`); await pg.click('[data-pestana=solucion]'); await pg.waitForTimeout(500);
  const crudo = await pg.$eval('.respuesta-grande', (e) => e.innerText); afirmar(!crudo.includes('$') && await pg.$('.respuesta-grande .katex'), `la fórmula sale sin dibujar: ${crudo.slice(0, 40)}`);
});

t('examen: cada pregunta conserva su estado', async (b, pg) => {
  const errores = await abrir(pg, `${EX}#p1`);
  await tituloEs(pg, 'Pregunta 1 de 3');
  await pg.click(`${F} [data-pestana=pistas]`);
  await pg.click(`${F} .b-pista`);
  await pg.keyboard.press('ArrowRight');
  await tituloEs(pg, 'Pregunta 2 de 3');
  await pg.keyboard.press('ArrowLeft');
  await tituloEs(pg, 'Pregunta 1 de 3');
  afirmar((await pestanaActiva(pg)) === 'pistas', 'debía seguir en Pistas');
  afirmar((await pg.$$(`${F} .tarjeta-pista`)).length === 1, 'debía conservar la pista pedida');
  afirmar(!errores.length, errores.join(' | '));
});

t('examen: la mesa usa la pantalla', async (b, pg) => {
  await pg.setViewportSize({ width: 1280, height: 800 });
  const errores = await abrir(pg, `${BASE_ARS}examen.html?e=final-2025#p5`);
  await tituloEs(pg, 'Pregunta 5 de 6');
  await pg.click(`${F} [data-pestana=solucion]`);
  await pg.waitForSelector(`${F} .mesa-der canvas`);
  await pg.waitForTimeout(300);
  const m = await pg.evaluate(() => { const d = document.querySelector('.foco:not([hidden]) .mesa-der'); return { lienzo: d.querySelector('canvas').getBoundingClientRect().width, alto: d.scrollHeight, cabe: d.clientHeight, fondo: d.getBoundingClientRect().bottom }; });
  afirmar(m.lienzo >= 0.55 * 1280, `el lienzo mide ${Math.round(m.lienzo)} px`);
  afirmar(m.alto <= m.cabe + 1 && m.fondo <= 801, `la columna de la animación no cabe: ${m.alto} px para ${m.cabe} px, termina en ${Math.round(m.fondo)}`);
  afirmar(!errores.length, errores.join(' | '));
});

t('examen: la hoja marca el avance al margen', async (b, pg) => {
  await abrir(pg, `${BASE_ARS}examenes.html`);
  await pg.evaluate(() => localStorage.setItem('ars-combinatoria-progreso', JSON.stringify({ 'examen-final-2025': { p1: 1, p3: 0.5 } })));
  for (const [ancho, fuera] of [[1440, true], [390, false]]) {
    await pg.setViewportSize({ width: ancho, height: 900 });
    await pg.goto('about:blank');
    const errores = await abrir(pg, `${BASE_ARS}examen.html?e=final-2025`);
    await pg.waitForSelector('.hoja-examen');
    const m = await pg.evaluate(() => { const hoja = document.querySelector('.hoja-examen').getBoundingClientRect(); const s1 = document.querySelector('.pregunta-hoja:nth-child(1) .sello.resuelta'); const s3 = document.querySelector('.pregunta-hoja:nth-child(3) .sello.con-pistas'); return { hay: !!s1 && !!s3, izq: s1?.getBoundingClientRect().left, der: s1?.getBoundingClientRect().right, borde: hoja.right, otros: document.querySelectorAll('.pregunta-hoja .sello:not([hidden])').length }; });
    afirmar(m.hay, `${ancho}: faltan los sellos de resuelta y con pistas`);
    afirmar(m.otros === 2, `${ancho}: solo las preguntas tocadas llevan sello (hay ${m.otros})`);
    if (fuera) afirmar(m.izq >= m.borde, `${ancho}: el sello debía quedar fuera del papel (${Math.round(m.izq)} < ${Math.round(m.borde)})`);
    else afirmar(m.der <= m.borde, `${ancho}: el sello debía quedar dentro del papel`);
    afirmar(!errores.length, errores.join(' | '));
  }
});

t('examen inexistente: mensaje y enlace de vuelta', async (b, pg) => {
  const errores = await abrir(pg, `${BASE_ARS}examen.html?e=nada`);
  await pg.waitForSelector('.mensaje');
  afirmar((await pg.textContent('.mensaje')).replace(/\s+/g, ' ').includes('no existe'), 'mensaje');
  afirmar(await pg.$('.mensaje a[href="examenes.html"]'), 'enlace de vuelta');
  afirmar(!errores.length, errores.join(' | '));
});

// ---------------------------------------------------------------- taller de máquinas
const TALLER = `${BASE_ARS}maquina.html`;
const esperarTaller = (pg) => pg.waitForFunction(() => window.pagina && document.querySelector('.grafo-taller .nodo'));

t('taller: ejecutar hasta el final, volver atrás y la frase de cada paso', async (b, pg) => {
  const errores = await abrir(pg, `${TALLER}?r=sumar1-bin&ref=1`);
  await esperarTaller(pg);
  await pg.fill('.entrada-taller', '1011');
  await pg.click('[data-a=fin]');
  let e = await pg.evaluate(() => window.pagina.estado());
  afirmar(e.fin === 'acepta' && e.cinta === '1100', `final: ${JSON.stringify(e)}`);
  afirmar(await pg.isVisible('.veredicto-ejec.v-acepta'), 'faltaba el veredicto verde');
  afirmar((await pg.textContent('.veredicto-ejec')).includes('1100'), 'el veredicto debía decir el resultado');
  const k = e.k;
  await pg.click('[data-a=atras]');
  e = await pg.evaluate(() => window.pagina.estado());
  afirmar(e.k === k - 1 && e.cinta === '1000' && e.q === 'q1', `un paso atrás deshace la última escritura: ${JSON.stringify(e)}`);
  await pg.click('[data-a=inicio]');
  await pg.click('[data-a=adelante]');
  const frase = await pg.textContent('.frase-paso');
  afirmar(/q0 lee 1: escribe 1, mueve a la derecha, sigue en q0/.test(frase), `frase: ${frase}`);
  afirmar(await pg.$('.grafo-taller .nodo.activo[data-estado="q0"]'), 'q0 debía estar activo');
  afirmar(await pg.$('.grafo-taller .flecha.activo'), 'la flecha usada debía iluminarse');
  afirmar((await pg.$$eval('.celda-cinta.bajo-cabezal', (x) => x.map((c) => c.textContent))).join() === '0', 'bajo el cabezal debía haber un 0');
  afirmar(!errores.length, errores.join(' | '));
});

t('taller: una máquina en bucle para en el límite con el aviso «no se detiene»', async (b, pg) => {
  const errores = await abrir(pg, `${TALLER}?r=libre`);
  await pg.waitForFunction(() => window.pagina);
  await pg.evaluate(() => { window.pagina.cargarTexto('inicial: q0\nq0, _ -> q0, _, D'); window.pagina.entrada(''); });
  const t0 = Date.now();
  await pg.click('[data-a=fin]');
  await pg.waitForSelector('.veredicto-ejec.v-limite');
  afirmar(Date.now() - t0 < 4000, 'tardó demasiado');
  afirmar((await pg.textContent('.veredicto-ejec')).includes('No se detiene'), 'aviso');
  afirmar(!errores.length, errores.join(' | '));
});

t('taller: con reglas en conflicto no se ejecuta y lo dice', async (b, pg) => {
  const errores = await abrir(pg, `${TALLER}?r=libre`);
  await pg.waitForFunction(() => window.pagina);
  await pg.evaluate(() => window.pagina.cargarTexto('inicial: q0\nq0, a -> q0, a, D\nq0, a -> q1, b, D'));
  afirmar((await pg.textContent('.frase-paso')).includes('dos reglas'), 'faltaba el aviso de conflicto');
  afirmar(await pg.$eval('[data-a=play]', (x) => x.disabled), 'el botón de ejecutar debía estar desactivado');
  afirmar(!errores.length, errores.join(' | '));
});

t('taller: un reto inexistente da un mensaje con enlace a la lista', async (b, pg) => {
  const errores = await abrir(pg, `${TALLER}?r=nada`);
  await pg.waitForSelector('.mensaje');
  afirmar(await pg.$('.mensaje a[href="taller.html"]'), 'enlace de vuelta');
  afirmar(!errores.length, errores.join(' | '));
});


// ---------------------------------------------------------------- taller: el editor
const centro = async (pg, sel) => { const b = await (await pg.$(sel)).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2, b.width / 2]; };
const nuevoTaller = async (pg) => {
  const errores = await abrir(pg, `${TALLER}?r=libre`);
  await pg.waitForFunction(() => window.pagina);
  await pg.evaluate(() => localStorage.clear());
  await pg.evaluate(() => window.pagina.cargarTexto(''));
  return errores;
};
const dobleClic = async (pg, fx, fy) => { const b = await (await pg.$('.zona-grafo')).boundingBox(); await pg.mouse.dblclick(b.x + b.width * fx, b.y + b.height * fy); };
const arrastrar = async (pg, [x1, y1], [x2, y2]) => { await pg.mouse.move(x1, y1); await pg.mouse.down(); for (let i = 1; i <= 8; i++) await pg.mouse.move(x1 + ((x2 - x1) * i) / 8, y1 + ((y2 - y1) * i) / 8); await pg.mouse.up(); };
const texto = (pg) => pg.evaluate(() => window.pagina.texto());

t('editor: doble clic crea estados y el primero es el inicial', async (b, pg) => {
  const errores = await nuevoTaller(pg);
  await dobleClic(pg, 0.3, 0.5);
  await dobleClic(pg, 0.6, 0.5);
  const estados = await pg.$$eval('.grafo-taller .nodo', (x) => x.map((n) => n.dataset.estado));
  afirmar(JSON.stringify(estados) === '["q0","q1"]', `estados: ${estados}`);
  afirmar((await texto(pg)).includes('inicial: q0'), 'q0 debía ser el inicial');
  afirmar(!errores.length, errores.join(' | '));
});

t('editor: con la máquina vacía hay un aviso y se construye entera con botones', async (b, pg) => {
  const errores = await nuevoTaller(pg);
  afirmar(await pg.isVisible('.vacio-grafo'), 'con la máquina vacía debía verse el aviso de cómo empezar');
  await pg.click('.vacio-grafo [data-accion=nuevo-estado]');
  afirmar(!(await pg.isVisible('.vacio-grafo')), 'el aviso debía irse con el primer estado');
  await pg.click('.construir-grafo [data-accion=nuevo-estado]');
  afirmar((await pg.$$('.grafo-taller .nodo')).length === 2, 'dos estados con el botón');
  await pg.click('.construir-grafo [data-accion=nueva-transicion]');
  await pg.waitForSelector('.form-regla:not([hidden]) select.sel-de');
  await pg.selectOption('.form-regla select.sel-de', 'q0');
  await pg.selectOption('.form-regla select.sel-a', 'q1');
  await pg.fill('.form-regla input[aria-label=lee]', 'a');
  await pg.fill('.form-regla input[aria-label=escribe]', 'b');
  await pg.click('.form-regla [data-m="-1"]');
  await pg.click('.form-regla .anadir');
  afirmar((await texto(pg)).includes('q0, a -> q1, b, I'), `texto: ${await texto(pg)}`);
  afirmar(!errores.length, errores.join(' | '));
});

t('editor: «Cómo se usa» abre la guía de gestos en cualquier momento y se cierra', async (b, pg) => {
  const errores = await nuevoTaller(pg);
  await dobleClic(pg, 0.3, 0.5);
  await pg.click('[data-accion=guia]');
  await pg.waitForSelector('.guia-taller:not([hidden])');
  const txt = await pg.textContent('.guia-taller');
  for (const k of ['Doble clic', 'borde', 'centro', 'Rueda', 'Ctrl+Z']) afirmar(txt.includes(k), `la guía debía explicar «${k}»`);
  await pg.keyboard.press('Escape');
  afirmar(!(await pg.isVisible('.guia-taller')), 'Escape debía cerrar la guía');
  afirmar(!errores.length, errores.join(' | '));
});

t('editor: en 1366×768 el grafo ocupa más de la mitad del alto y la entrada va en la barra', async (b, pg) => {
  await pg.setViewportSize({ width: 1366, height: 768 });
  const errores = await nuevoTaller(pg);
  const alto = await pg.$eval('.zona-grafo', (x) => x.getBoundingClientRect().height);
  afirmar(alto >= 768 * 0.6, `zona del grafo: ${alto}px`);
  afirmar(await pg.$('.barra-taller .entrada-taller'), 'la entrada debía ir en la barra superior');
  afirmar(!errores.length, errores.join(' | '));
});

t('editor: «Solo el grafo» oculta la cinta, agranda el grafo y se recuerda', async (b, pg) => {
  await pg.setViewportSize({ width: 1366, height: 768 });
  const errores = await nuevoTaller(pg);
  const antes = await pg.$eval('.zona-grafo', (x) => x.getBoundingClientRect().height);
  await pg.click('[data-accion=solo-grafo]');
  afirmar(!(await pg.isVisible('.zona-cinta')), 'la cinta debía ocultarse');
  const despues = await pg.$eval('.zona-grafo', (x) => x.getBoundingClientRect().height);
  afirmar(despues > antes + 80, `el grafo debía crecer: ${antes} → ${despues}`);
  await pg.reload({ waitUntil: 'load' }); await pg.waitForFunction(() => window.pagina);
  afirmar(!(await pg.isVisible('.zona-cinta')), 'debía recordarse tras recargar');
  await pg.click('[data-accion=solo-grafo]');
  afirmar(await pg.isVisible('.zona-cinta'), 'el mismo botón la devuelve');
  afirmar(!errores.length, errores.join(' | '));
});

t('editor: arrastrar del borde de un estado a otro crea una regla con el teclado', async (b, pg) => {
  const errores = await nuevoTaller(pg);
  await dobleClic(pg, 0.3, 0.5); await dobleClic(pg, 0.6, 0.5);
  const [x0, y0, r0] = await centro(pg, '.nodo[data-estado="q0"] .disco'), [x1, y1] = await centro(pg, '.nodo[data-estado="q1"] .disco');
  await arrastrar(pg, [x0 + r0 * 0.85, y0], [x1, y1]);
  await pg.waitForSelector('.form-regla');
  await pg.keyboard.type('1');
  await pg.keyboard.press('Tab'); await pg.keyboard.type('0');
  await pg.click('.form-regla [data-m="1"]');
  await pg.keyboard.press('Enter');
  afirmar((await texto(pg)).includes('q0, 1 -> q1, 0, D'), `texto: ${await texto(pg)}`);
  afirmar(await pg.$('.grafo-taller .etiqueta tspan'), 'la etiqueta debía aparecer');
  afirmar(!errores.length, errores.join(' | '));
});

t('editor: menú del estado (final), deshacer y rehacer', async (b, pg) => {
  const errores = await nuevoTaller(pg);
  await dobleClic(pg, 0.3, 0.5); await dobleClic(pg, 0.6, 0.5);
  await pg.click('.nodo[data-estado="q1"] .disco');
  await pg.click('.menu-estado [data-accion=final]');
  afirmar((await texto(pg)).includes('finales: q1'), 'q1 debía ser final');
  afirmar(await pg.$('.nodo.final[data-estado="q1"]'), 'el nodo final se dibuja con doble aro');
  await pg.keyboard.press('Control+z');
  afirmar(!(await texto(pg)).includes('finales'), 'deshacer debía quitar el final');
  await pg.keyboard.press('Control+y');
  afirmar((await texto(pg)).includes('finales: q1'), 'rehacer debía volver a ponerlo');
  afirmar(!errores.length, errores.join(' | '));
});

t('editor: arrastrar el centro de un estado lo mueve', async (b, pg) => {
  const errores = await nuevoTaller(pg);
  await dobleClic(pg, 0.3, 0.5);
  const antes = await pg.evaluate(() => window.pagina._interno.pos().q0.slice());
  const [x, y] = await centro(pg, '.nodo[data-estado="q0"] .disco');
  await arrastrar(pg, [x, y], [x + 120, y + 60]);
  const despues = await pg.evaluate(() => window.pagina._interno.pos().q0);
  afirmar(despues[0] - antes[0] > 40 && despues[1] - antes[1] > 20, `posición: ${antes} → ${despues}`);
  afirmar(!(await pg.$('.menu-estado:not([hidden])')), 'mover no debía abrir el menú');
  afirmar(!errores.length, errores.join(' | '));
});

t('editor: el modo texto y el grafo se reflejan; los choques se marcan', async (b, pg) => {
  const errores = await nuevoTaller(pg);
  await pg.click('.barra-taller [data-cajon=reglas]');
  await pg.click('.pestanas-reglas [data-p=texto]');
  await pg.fill('.texto-reglas', 'inicial: a\nfinales: c\na, x -> b, y, D\nb, _ -> c, _, P');
  await pg.waitForFunction(() => document.querySelectorAll('.grafo-taller .nodo').length === 3);
  await pg.fill('.texto-reglas', 'inicial: a\na, x -> b, y, D\na, x -> c, x, I\nmal');
  await pg.waitForSelector('.errores-texto li');
  afirmar((await pg.textContent('.errores-texto')).includes('línea 4'), 'el error debía decir su línea');
  afirmar(await pg.$('.grafo-taller tspan.choque'), 'las reglas en choque debían marcarse en rojo');
  afirmar(await pg.$eval('[data-a=play]', (x) => x.disabled), 'con choques no se ejecuta');
  afirmar(!errores.length, errores.join(' | '));
});

t('editor: la máquina se guarda al recargar y «Ordenar» separa los estados', async (b, pg) => {
  const errores = await nuevoTaller(pg);
  for (const [x, y] of [[0.2, 0.3], [0.22, 0.32], [0.24, 0.34], [0.26, 0.36]]) await dobleClic(pg, x, y);
  const t1 = await texto(pg);
  await pg.reload({ waitUntil: 'load' });
  await esperarTaller(pg);
  afirmar((await texto(pg)) === t1, 'la máquina debía seguir tras recargar');
  afirmar((await pg.$$('.grafo-taller .nodo')).length === 4, 'cuatro estados tras recargar');
  await pg.click('[data-accion=ordenar]');
  const pos = await pg.evaluate(() => Object.values(window.pagina._interno.pos()));
  let min = Infinity; for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) min = Math.min(min, Math.hypot(pos[i][0] - pos[j][0], pos[i][1] - pos[j][1]));
  afirmar(min > 90, `estados demasiado juntos: ${min}`);
  afirmar(!errores.length, errores.join(' | '));
});


// ---------------------------------------------------------------- taller: comprobar, pistas y la lista
t('taller: «Comprobar» con la máquina de referencia aprueba todo y marca el reto resuelto', async (b, pg) => {
  const errores = await abrir(pg, `${TALLER}?r=sumar1-bin&ref=1`);
  await esperarTaller(pg);
  await pg.evaluate(() => localStorage.clear());
  await pg.click('.b-comprobar');
  await pg.waitForSelector('.panel-comprobar.aprobado', { timeout: 15000 });
  afirmar((await pg.textContent('.panel-comprobar')).includes('Todas'), 'debía decir que pasan todas');
  afirmar((await pg.$$('.panel-comprobar .pruebas i.ok')).length > 10, 'cuadrícula de pruebas en verde');
  await abrir(pg, `${BASE_ARS}taller.html`);
  await pg.waitForSelector('.tarjeta-reto');
  afirmar(await pg.$('.tarjeta-reto.resuelto[href*="sumar1-bin"]'), 'el reto debía salir resuelto en la lista');
  afirmar(!errores.length, errores.join(' | '));
});

t('taller: una máquina rota muestra el primer fallo y «Ver esta ejecución» lo carga', async (b, pg) => {
  const errores = await abrir(pg, `${TALLER}?r=sumar1-bin`);
  await pg.waitForFunction(() => window.pagina);
  await pg.evaluate(() => window.pagina.cargarTexto('inicial: q0\nfinales: qf\nq0, 0 -> q0, 0, D\nq0, 1 -> q0, 1, D\nq0, _ -> q1, _, I\nq1, 1 -> q1, 0, I\nq1, 0 -> qf, 1, P'));
  await pg.click('.b-comprobar');
  await pg.waitForSelector('.panel-comprobar.fallo', { timeout: 15000 });
  const txt = (await pg.textContent('.panel-comprobar')).replace(/\s+/g, ' ');
  afirmar(txt.includes('Esperaba') && txt.includes('10') && txt.includes('q1'), `panel: ${txt}`);
  afirmar(await pg.$('.panel-comprobar .pruebas i.no'), 'la prueba que falla en rojo');
  await pg.click('.panel-comprobar [data-accion=ver]');
  afirmar(await pg.inputValue('.entrada-taller') === '1', 'debía cargar la entrada que falla');
  afirmar(!(await pg.isVisible('.panel-comprobar')), 'el panel debía cerrarse');
  afirmar(!errores.length, errores.join(' | '));
});

t('taller: pistas de una en una y la máquina de referencia con aviso', async (b, pg) => {
  const errores = await abrir(pg, `${TALLER}?r=termina-a`);
  await pg.waitForFunction(() => window.pagina);
  await pg.evaluate(() => { localStorage.clear(); window.pagina.cargarTexto(''); });
  await pg.click('.barra-taller [data-cajon=reto]');
  await pg.click('.b-pista-taller'); await pg.click('.b-pista-taller');
  afirmar((await pg.$$('.pista-taller')).length === 2, 'dos pistas');
  await pg.click('[data-accion=referencia]');
  await pg.click('[data-accion=confirmar-referencia]');
  const t1 = await pg.evaluate(() => window.pagina.texto());
  afirmar(t1.includes('q1, a -> qf, a, P'), `debía cargar la referencia: ${t1}`);
  afirmar((await pg.textContent('.cajon-reto')).includes('Avanza a la derecha'), 'debía mostrar la idea de la solución');
  afirmar(!errores.length, errores.join(' | '));
});

t('taller: la lista de retos filtra por tipo y nivel y enlaza al taller libre', async (b, pg) => {
  const errores = await abrir(pg, `${BASE_ARS}taller.html`);
  await pg.waitForSelector('.tarjeta-reto');
  afirmar((await pg.$$('.tarjeta-reto:not(.de-examen)')).length === 43, 'debían salir 43 retos');
  afirmar(await pg.$('.retos-de-examen .tarjeta-reto[href*="ex-cotejo"]'), 'los retos de examen, en su sección');
  await pg.click('.filtros-taller [data-f=calcular]');
  const calc = await pg.$$eval('.tarjeta-reto:not(.de-examen)', (x) => x.map((t) => t.dataset.tipo));
  afirmar(calc.length > 15 && calc.every((t) => t === 'calcular'), `filtro calcular: ${calc.length}`);
  await pg.click('.filtros-taller [data-f=nivel5]');
  afirmar((await pg.$$('.tarjeta-reto:not(.de-examen)')).length === 4, 'nivel 5: cuatro retos');
  afirmar(await pg.$('a[href="maquina.html?r=libre"]'), 'enlace al taller libre');
  afirmar(!errores.length, errores.join(' | '));
});


// ---------------------------------------------------------------- exámenes, fase 4: Discreta II y sin fecha
t('exámenes: el filtro Discreta II, la nota de la hoja y la numeración original', async (b, pg) => {
  const errores = await abrir(pg, `${BASE_ARS}examenes.html?tipo=md2`);
  await pg.waitForSelector('.tarjeta-examen');
  const n = (await pg.$$('.tarjeta-examen')).length;
  afirmar(n === 7, `debían salir 7 exámenes de Discreta II: ${n}`);
  afirmar((await pg.textContent('.lista-examenes')).includes('Sin fecha'), 'el grupo «Sin fecha»');
  await abrir(pg, `${BASE_ARS}examen.html?e=md2-final-a`);
  await pg.waitForSelector('.pregunta-hoja');
  afirmar(await pg.$('.nota-hoja'), 'la nota de que solo están las preguntas de computabilidad');
  afirmar((await pg.textContent('.ruta-examen')).includes('Sin fecha'), 'la ruta dice «Sin fecha»');
  await pg.click('.pregunta-hoja:nth-child(1)');
  await pg.waitForFunction(() => /^Pregunta 4$/.test(document.querySelector('.foco:not([hidden]) .foco-titulo')?.textContent ?? ''));
  afirmar(!errores.length, errores.join(' | '));
});


// ---------------------------------------------------------------- retos nuevos de las paradas
const irAReto = async (pg, i) => { await pg.click(`.pestanas-reto button:nth-child(${i})`); await pg.waitForTimeout(150); };

t('retos: varios casos — se aprueba solo acertándolos todos, y «Otros casos» cambia los datos', async (b, pg) => {
  const errores = await abrir(pg, `${BASE_ARS}concepto.html?c=1-5-division#demuestra`);
  await pg.waitForSelector('.reto-casos .caso');
  const datos = await pg.$$eval('.reto-casos .caso-dato', (x) => x.map((e) => [...e.querySelectorAll('annotation')].map((a) => a.textContent).join(' ') + ' ' + e.textContent.split(/\d/)[0]));
  // resolver con la misma regla que el reto (cociente o resto con 0 ≤ r < b)
  const respuestas = datos.map((d) => { const [a, b] = (d.match(/-?\d+/g) ?? []).map(Number); const q = Math.floor(a / b); return d.includes('resto') ? a - b * q : q; });
  const entradas = await pg.$$('.reto-casos .caso input');
  await entradas[0].fill(String(respuestas[0] + 1));
  for (let i = 1; i < entradas.length; i++) await entradas[i].fill(String(respuestas[i]));
  await pg.click('.reto-casos .reto-acciones button:first-child');
  afirmar((await pg.textContent('.reto-casos .reto-salida')).includes(`${entradas.length - 1} de ${entradas.length}`), 'uno mal: no se aprueba');
  afirmar(await pg.$('.reto-casos .caso.mal'), 'el caso fallado se marca');
  await entradas[0].fill(String(respuestas[0]));
  await pg.click('.reto-casos .reto-acciones button:first-child');
  afirmar((await pg.$eval('.reto-casos .reto-salida', (x) => x.dataset.nota)) !== undefined, 'todos bien: aprobado');
  await pg.click('.reto-casos .reto-acciones .secundario');
  const otros = await pg.$$eval('.reto-casos .caso-dato', (x) => x.map((e) => e.textContent));
  afirmar(JSON.stringify(otros) !== JSON.stringify(datos), 'otros casos distintos');
  afirmar(!errores.length, errores.join(' | '));
});

t('retos: elegir baraja las opciones, V/F en bloque y ¿dónde falla?', async (b, pg) => {
  const errores = await abrir(pg, `${BASE_ARS}concepto.html?c=1-5-division#demuestra`);
  await pg.waitForSelector('.pestanas-reto button');
  // elegir: el orden cambia entre visitas (con 4 opciones, 8 visitas iguales tendrían probabilidad 1/24^7)
  const ordenes = new Set();
  for (let k = 0; k < 8; k++) {
    await pg.reload(); await pg.waitForSelector('.pestanas-reto button'); await irAReto(pg, 2);
    ordenes.add(JSON.stringify(await pg.$$eval('.reto-elegir .opcion', (x) => x.map((e) => e.textContent))));
  }
  afirmar(ordenes.size > 1, 'las opciones se barajan');
  await pg.click('.reto-elegir .opcion:has-text("−2"), .reto-elegir .opcion:has-text("-2")');
  afirmar((await pg.textContent('.reto-elegir .reto-salida')).includes('%'), 'el distractor explica su error');
  // V/F: hay que marcar todas; una mal → no se aprueba y se ve el porqué
  await irAReto(pg, 3);
  const filas = await pg.$$('.reto-vf .afirmacion');
  for (const f of filas) await (await f.$('.vf-b')).click(); // todo V
  await pg.click('.reto-vf .reto-acciones button');
  afirmar(await pg.$('.reto-vf .afirmacion.mal'), 'marcar todo V falla en las falsas');
  // ¿dónde falla?: el paso 2 es el erróneo
  await irAReto(pg, 4);
  await pg.click('.reto-error .paso-error >> nth=0');
  afirmar(await pg.$('.reto-error .paso-error.mal'), 'un paso correcto se marca como no erróneo');
  await pg.click('.reto-error .paso-error >> nth=1');
  afirmar(await pg.$('.reto-error .paso-error.bien'), 'el paso erróneo se reconoce');
  afirmar(!errores.length, errores.join(' | '));
});

// ---------------------------------------------------------------- ejecución

// ---------------------------------------------------------------- en el teléfono

/** Una página como la ve un teléfono: táctil, con su tamaño y su densidad. */
const enTelefono = async (b, ruta, fn, { w = 390, h = 844, ...mas } = {}) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, ...mas }), pg = await ctx.newPage(); pg.setDefaultTimeout(8000);
  try { const errores = await abrir(pg, ruta); await fn(pg); afirmar(!errores.length, errores[0]); } finally { await ctx.close(); }
};
const caja = (pg, sel) => pg.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom }; });
const PARADA = `${BASE_ARS}concepto.html?c=5-4-chino`;

t('teléfono: en cada etapa de una parada nada se sale de lo ancho y los botones de avanzar están siempre a la vista', async (b) => {
  for (const [w, h] of [[360, 640], [390, 844], [430, 932]]) for (const etapa of ['pregunta', 'mira', 'toca', 'entiende', 'demuestra', 'llegada'])
    await enTelefono(b, `${PARADA}#${etapa}`, async (pg) => {
      await pg.waitForTimeout(400);
      const r = await pg.evaluate(() => { const s = document.querySelector('.escenario'); return { ancho: document.documentElement.scrollWidth, dentro: s.scrollWidth - s.clientWidth, alto: document.documentElement.scrollHeight }; });
      afirmar(r.ancho <= w && r.dentro <= 0, `${w} ${etapa}: sobra ancho (${r.ancho}, ${r.dentro})`);
      afirmar(r.alto <= h, `${w} ${etapa}: la página entera se desplaza (${r.alto} > ${h})`);
      if (etapa !== 'llegada') { const c = await caja(pg, '.pie-etapa .boton-seguir'); afirmar(c.b <= h && c.h >= 44 && c.h <= 64, `${w} ${etapa}: el botón de seguir mide ${Math.round(c.h)} y acaba en ${Math.round(c.b)}`); }
    }, { w, h });
});

t('teléfono: las pestañas de las etapas van en una línea y la actual queda a la vista', async (b) => {
  for (const etapa of ['pregunta', 'entiende', 'llegada']) await enTelefono(b, `${PARADA}#${etapa}`, async (pg) => {
    await pg.waitForTimeout(600);
    const c = await caja(pg, '.etapas .actual button'), alto = await pg.$eval('.etapas', (e) => e.getBoundingClientRect().height);
    afirmar(c.x >= 0 && c.r <= 390, `${etapa}: la pestaña actual va de ${Math.round(c.x)} a ${Math.round(c.r)}`); afirmar(alto <= 50 && c.h >= 40, `${etapa}: alto ${alto}, pestaña ${c.h}`);
  });
});

t('teléfono: la película ocupa todo el ancho, su letra crece y deslizar el dedo por encima no la para', async (b) => {
  await enTelefono(b, `${PARADA}#mira`, async (pg) => {
    await pg.waitForFunction(() => window.pagina?.peli?.tl.isActive());
    const c = await caja(pg, '.peli-lienzo canvas'); afirmar(c.w >= 388, `ancho ${c.w}`);
    const l = await pg.evaluate(async () => { const p = await import('/combinatoria/motor/pinceles.js'); await new Promise((r) => requestAnimationFrame(r)); return p.letra(14, 'zz'); });
    afirmar(l > 20, `una letra de 14 se pinta a ${l}`);
    const cdp = await pg.context().newCDPSession(pg), dedo = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 195, y }] });
    await dedo('touchStart', c.y + 150); for (let i = 1; i < 8; i++) await dedo('touchMove', c.y + 150 - 12 * i); await dedo('touchEnd');
    await pg.waitForTimeout(150); afirmar(await pg.evaluate(() => window.pagina.peli.tl.isActive()), 'deslizar la ha parado');
    await pg.touchscreen.tap(195, c.y + 100); await pg.waitForTimeout(150); afirmar(!(await pg.evaluate(() => window.pagina.peli.tl.isActive())), 'un toque no la para');
  });
});

t('teléfono: «En grande» gira la película a pantalla completa, el dedo sigue acertando y se sale con un toque', async (b) => {
  await enTelefono(b, `${PARADA}#toca`, async (pg) => {
    await pg.waitForSelector('.peli-lienzo canvas'); await pg.waitForTimeout(500);
    const antes = await caja(pg, '.peli-lienzo canvas');
    await pg.click('.peli-grande'); await pg.waitForTimeout(400);
    const c = await caja(pg, '.peli-lienzo canvas'); afirmar(c.w * c.h > 2.2 * antes.w * antes.h, `solo pasa de ${Math.round(antes.w)}×${Math.round(antes.h)} a ${Math.round(c.w)}×${Math.round(c.h)}`);
    // girada un cuarto de vuelta: la esquina superior izquierda de la película es la superior derecha de la pantalla
    const p = await pg.evaluate(([x, y]) => window.pagina.peli.P.punto({ clientX: x, clientY: y }), [c.r, c.y]); afirmar(Math.hypot(...p) < 5, `esquina en ${p}`);
    const q = await pg.evaluate(([x, y]) => window.pagina.peli.P.punto({ clientX: x, clientY: y }), [c.x, c.b]); afirmar(Math.abs(q[0] - 1000) < 5 && Math.abs(q[1] - 620) < 5, `esquina opuesta en ${q}`);
    for (const s of ['.peli-leyenda', '.peli-cerrar', '.peli-panel']) { const k = await caja(pg, s); afirmar(k.w > 0 && k.x >= -1 && k.r <= 391 && k.y >= -1 && k.b <= 845, `${s} fuera de la pantalla`); }
    await pg.click('.peli-cerrar'); await pg.waitForTimeout(300);
    const d = await caja(pg, '.peli-lienzo canvas'); afirmar(Math.abs(d.w - antes.w) < 2, 'no vuelve a su sitio'); afirmar(await pg.$('.toca-panel .peli-panel'), 'el panel no vuelve a su sitio');
  });
});

t('teléfono: un toque que cae cerca también acierta, y no hace falta «pasar por encima» antes', async (b) => {
  await enTelefono(b, `${BASE_ARS}concepto.html?c=9-7-conocidos#toca`, async (pg) => {
    await pg.waitForTimeout(900);
    const c = await caja(pg, '.peli-lienzo canvas'), centro = await pg.evaluate(() => { const q = Object.entries(window.pagina.peli.st).find(([, v]) => Array.isArray(v) && v.length === 6 && Array.isArray(v[0]) && v[0].length === 2 && v[0][0] > 50); return q ? q[1][0] : null; });
    const [x, y] = centro ?? await pg.evaluate(async () => { const { P, st } = window.pagina.peli, D = (await import('/combinatoria/contenido/9/9-7-conocidos.pelicula.js')).default; for (let x = 100; x < 900; x += 6) for (let y = 60; y < 600; y += 6) { D.tocar.abajo(x, y, st, P); if (st.sel >= 0) { st.sel = -1; st.arr = null; return [x, y]; } } return null; });
    // el primer punto que acierta está en el borde de la persona: 14 px reales más allá solo acierta el imán
    await pg.touchscreen.tap(c.x + (x - 14 / 0.39) * 0.39, c.y + y * 0.39); await pg.waitForTimeout(100);
    afirmar(await pg.evaluate(() => window.pagina.peli.st.sel >= 0), 'el toque cercano no selecciona a nadie');
  });
  await enTelefono(b, `${BASE_ARS}concepto.html?c=4-1-congruencia#toca`, async (pg) => {
    await pg.waitForTimeout(900);
    const c = await caja(pg, '.peli-lienzo canvas'), antes = await pg.evaluate(() => window.pagina.peli.st.clase);
    for (const [fx, fy] of [[0.45, 0.4], [0.5, 0.62], [0.38, 0.55]]) { await pg.touchscreen.tap(c.x + c.w * fx, c.y + c.h * fy); await pg.waitForTimeout(150); if (await pg.evaluate(() => window.pagina.peli.st.clase) !== antes) return; }
    afirmar(false, 'tocar un número no cambia la clase');
  });
});

t('teléfono: la constelación del libro va de arriba abajo, se lee y cada parada es un blanco grande', async (b) => {
  for (const [l, w] of [[5, 360], [8, 390], [11, 430]]) await enTelefono(b, `${BASE_ARS}libro.html?l=${l}`, async (pg) => {
    await pg.waitForSelector('.constelacion .estrella');
    const r = await pg.evaluate(() => { const k = document.querySelector('.constelacion').getScreenCTM().a; return { ancho: document.documentElement.scrollWidth, letra: [...document.querySelectorAll('.estrella text')].filter((t) => !t.matches('.num')).map((t) => parseFloat(getComputedStyle(t).fontSize) * k),
      cajas: [...document.querySelectorAll('.estrella')].map((e) => { const q = e.getBoundingClientRect(); return [q.left, q.right, q.height]; }), n: document.querySelectorAll('.estrella').length }; });
    afirmar(r.ancho <= w, `libro ${l}: sobra ancho`); afirmar(Math.min(...r.letra) >= 13, `libro ${l}: letra de ${Math.min(...r.letra).toFixed(1)} px`);
    afirmar(r.cajas.every(([a, z, h]) => a >= 0 && z <= w && h >= 48), `libro ${l}: ${JSON.stringify(r.cajas.find(([a, z, h]) => a < 0 || z > w || h < 48))}`);
  }, { w });
});

const MAQUINA = `${BASE_ARS}maquina.html?r=termina-a`;
/** Los botones a la vista: ninguno fuera de la pantalla, ninguno más bajo que un dedo y ninguno pisando a otro. */
const mandosSanos = (pg, raizSel = 'body') => pg.evaluate((raizSel) => {
  const W = innerWidth, H = innerHeight, malos = [];
  // lo que queda más abajo dentro de una zona que se desplaza no está fuera: se llega deslizando
  const enOtraAltura = (e, r) => { for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight) { const q = p.getBoundingClientRect(); return r.bottom > Math.min(q.bottom, H) || r.y < q.y; } return false; };
  const v = [...document.querySelector(raizSel).querySelectorAll('button, a, input, summary')].filter((e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true })).map((e) => ({ e, r: e.getBoundingClientRect(), n: (e.textContent || e.placeholder || e.className).trim().slice(0, 22) }))
    .filter(({ e, r }) => { const x = r.x + r.width / 2, y = r.y + r.height / 2, d = document.elementFromPoint(x, y); return r.width && !enOtraAltura(e, r) && (x < 0 || x > W || !d || e.contains(d) || d.contains(e)); });
  for (const { r, n } of v) { if (r.x < -1 || r.right > W + 1 || r.y < -1 || r.bottom > H + 1) malos.push(`fuera: ${n}`); if (r.height < 40 || r.width < 40) malos.push(`pequeño: ${n} ${Math.round(r.width)}×${Math.round(r.height)}`); }
  for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) { const a = v[i], b = v[j]; if (a.e.contains(b.e) || b.e.contains(a.e)) continue; if (Math.min(a.r.right, b.r.right) - Math.max(a.r.x, b.r.x) > 2 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.y, b.r.y) > 2) malos.push(`se pisan: ${a.n} / ${b.n}`); }
  return malos;
}, raizSel);

t('teléfono: en el taller se construye y ejecuta una máquina entera solo con toques, sin teclado', async (b) => {
  await enTelefono(b, MAQUINA, async (pg) => {
    await pg.tap('.vacio-grafo .b-oro'); await pg.tap('.construir-grafo [data-accion=nuevo-estado]');
    const enlazar = async (de, a, lee, escribe = null, m = 1) => {
      await pg.tap('.construir-grafo [data-accion=nueva-transicion]'); await pg.waitForSelector('.aviso-enlace:not([hidden])');
      await pg.tap(`.nodo[data-estado=${de}]`); await pg.tap(`.nodo[data-estado=${a}]`); await pg.waitForSelector('.form-regla:not([hidden])');
      afirmar(await pg.evaluate(() => !/INPUT/.test(document.activeElement.tagName)), 'se abre el teclado sin pedirlo');
      await pg.tap(`.fichas-lee button[data-s="${lee}"]`); if (escribe) await pg.tap(`.fichas-escribe button[data-s="${escribe}"]`);
      await pg.tap(`.mov[data-m="${m}"]`); await pg.tap('.form-regla .anadir');
    };
    await enlazar('q0', 'q0', 'a'); await pg.tap('.fichas-lee button[data-s=b]'); await pg.tap('.form-regla .anadir'); await pg.tap('.form-regla .cerrar-hoja');
    await enlazar('q0', 'q1', '□', 'b', -1); await pg.tap('.form-regla .cerrar-hoja');
    await pg.tap('.nodo[data-estado=q1]'); await pg.tap('.menu-estado [data-accion=final]');
    const txt = await pg.evaluate(() => window.pagina.texto());
    for (const r of ['inicial: q0', 'finales: q1', 'q0, a -> q0, a, D', 'q0, b -> q0, b, D', 'q0, □ -> q1, b, I']) afirmar(txt.includes(r), `falta «${r}» en: ${txt.replaceAll('\n', ' / ')}`);
    await pg.tap('.mandos-taller [data-a=fin]'); afirmar((await pg.evaluate(() => window.pagina.estado().fin)) === 'acepta', 'no acepta');
    await pg.tap('.construir-grafo [data-accion=deshacer]'); afirmar(!(await pg.evaluate(() => window.pagina.texto())).includes('finales: q1'), 'deshacer no quita el final');
  });
});

t('teléfono: en el taller ningún botón se pisa ni se sale, con cada panel abierto y en cada tamaño', async (b) => {
  const REGLAS = 'inicial: q0\nfinales: q1\nq0, a -> q0, a, D\nq0, b -> q0, b, D\nq0, _ -> q2, _, I\nq2, a -> q1, a, P';
  for (const [w, h] of [[360, 640], [390, 844], [430, 932], [667, 375], [844, 390], [932, 430]]) await enTelefono(b, MAQUINA, async (pg) => {
    const mirar = async (que) => { await pg.waitForTimeout(350); const m = await mandosSanos(pg); afirmar(!m.length, `${w}×${h} ${que}: ${m.slice(0, 4).join(' · ')}`); };
    await mirar('vacío'); await pg.evaluate((r) => window.pagina.cargarTexto(r), REGLAS); await mirar('con máquina');
    const letra = await pg.evaluate(() => Math.min(...[...document.querySelectorAll('.grafo-taller .etiqueta, .grafo-taller .nombre')].map((e) => parseFloat(getComputedStyle(e).fontSize) * e.getScreenCTM().a))); afirmar(letra >= 11.5, `${w}×${h}: la letra del grafo mide ${letra.toFixed(1)}`);
    for (const [abre, hoja] of [['[data-cajon=reto]', '.cajon-reto'], ['[data-cajon=reglas]', '.cajon-reglas'], ['[data-accion=mas]', '.herramientas-grafo']]) {
      await pg.tap(abre); await pg.waitForTimeout(400); const c = await caja(pg, hoja); afirmar(c.x >= 0 && c.r <= w && c.y >= 0 && c.b <= h + 1, `${w}×${h} ${hoja}: ${JSON.stringify(c)}`);
      const m = await mandosSanos(pg, hoja); afirmar(!m.length, `${w}×${h} ${hoja}: ${m.slice(0, 4).join(' · ')}`); await pg.tap(`${hoja} .cerrar-hoja`); afirmar(!(await pg.isVisible(hoja)), `${hoja} no se cierra`);
    }
    await pg.tap('.nodo[data-estado=q2]'); await pg.waitForTimeout(350); const m = await mandosSanos(pg, '.menu-estado'); afirmar(!m.length, `${w}×${h} menú: ${m.join(' · ')}`);
    await pg.tap('.menu-estado [data-accion=desde-aqui]'); await pg.tap('.nodo[data-estado=q0]'); await pg.waitForTimeout(350); const f = await mandosSanos(pg, '.form-regla'); afirmar(!f.length, `${w}×${h} regla: ${f.slice(0, 4).join(' · ')}`);
  }, { w, h });
});

t('teléfono: el grafo del taller se acerca pellizcando, se mueve arrastrando y un estado se lleva con el dedo', async (b) => {
  await enTelefono(b, MAQUINA, async (pg) => {
    await pg.evaluate(() => window.pagina.cargarTexto('inicial: q0\nfinales: q1\nq0, a -> q1, a, D')); await pg.waitForTimeout(300);
    const cdp = await pg.context().newCDPSession(pg), T = (type, ...p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y], id) => ({ x, y, id })) });
    const z = await caja(pg, '.grafo-taller'), cx = z.x + z.w / 2, cy = z.y + z.h / 2, vista = () => pg.evaluate(() => ({ ...window.pagina._interno.grafo.vista })), v0 = await vista();
    await T('touchStart', [40, z.y + 40]); await T('touchStart', [40, z.y + 40], [100, z.y + 40]); for (let i = 1; i <= 6; i++) await T('touchMove', [40, z.y + 40], [100 + 12 * i, z.y + 40]); await T('touchEnd');
    const v1 = await vista(); afirmar(v1.w < v0.w * 0.7, `pellizcar no acerca: ${v0.w} → ${v1.w}`); afirmar(Object.keys(await pg.evaluate(() => window.pagina._interno.pos())).length === 2, 'pellizcar crea estados');
    await pg.tap('[data-accion=mas]'); await pg.tap('[data-accion=encuadrar]'); await pg.waitForTimeout(400);
    const n = await caja(pg, '.nodo[data-estado=q1]'), p0 = await pg.evaluate(() => window.pagina._interno.pos().q1), x = n.x + n.w / 2 + 14, y = n.y + n.h / 2;
    await T('touchStart', [x, y]); for (let i = 1; i <= 6; i++) await T('touchMove', [x + 10 * i, y]); await T('touchEnd');
    const p1 = await pg.evaluate(() => window.pagina._interno.pos().q1); afirmar(p1[0] > p0[0] + 25, `el estado no se movió: ${p0} → ${p1}`); afirmar(await pg.isHidden('.form-regla') && await pg.isHidden('.menu-estado'), 'arrastrar abre un panel');
  });
});

t('teléfono: en «Tócalo» nada se amontona aunque no quepa: se desplaza', async (b) => {
  await Promise.all(['5-4-chino', '7-4-permutacion', '9-7-conocidos', '4-1-congruencia', '10-3-maquina'].map(async (c) => enTelefono(b, `${BASE_ARS}concepto.html?c=${c}#toca`, async (pg) => {
    await pg.waitForTimeout(700); if (!(await pg.$('.toca-panel'))) return;
    const m = await pg.evaluate(() => { const C = ['.toca .encaje', '.toca .peli-leyenda', '.toca .peli-reto', '.toca-panel .peli-panel', '.toca-panel > .peli-grande'].map((s) => [s, document.querySelector(s)]).filter(([, e]) => e?.checkVisibility()).map(([s, e]) => [s, e.getBoundingClientRect()]); for (let i = 1; i < C.length; i++) if (C[i][1].height && C[i][1].y < C[i - 1][1].bottom - 1) return `${C[i][0]} empieza en ${Math.round(C[i][1].y)} y ${C[i - 1][0]} acaba en ${Math.round(C[i - 1][1].bottom)}`; return ''; });
    afirmar(!m, `${c}: ${m}`);
  }, { w: 360, h: 640 })));
});

t('teléfono: ningún punto ni coma se queda solo tras una fórmula', async (b) => {
  await Promise.all(['concepto.html?c=5-4-chino#toca', 'concepto.html?c=5-4-chino#demuestra', 'practica.html?l=8', 'examen.html?e=ejercicios-extra'].map(async (u) => enTelefono(b, BASE_ARS + u, async (pg) => {
    await pg.waitForTimeout(600); const m = await pg.$$eval('.katex', (E) => E.filter((e) => { if (e.closest('.katex-display')) return false; let s = e; while (!s.nextSibling && /^(SPAN|B|I|EM|STRONG)$/.test(s.parentElement?.tagName)) s = s.parentElement; return s.nextSibling?.nodeType === 3 && /^[.,;:)]/.test(s.nextSibling.data); }).map((e) => e.parentElement.textContent.slice(0, 40)));
    afirmar(!m.length, `${u}: ${m[0]}`);
  })));
});

t('teléfono: en un examen «atrás» cierra primero la vista en grande y luego vuelve a la hoja', async (b) => {
  await enTelefono(b, `${BASE_ARS}examen.html?e=ejercicios-extra`, async (pg) => {
    await pg.tap('.pregunta-hoja >> nth=0'); await pg.waitForSelector('.foco [data-pestana=solucion]'); await pg.tap('.foco [data-pestana=solucion]'); await pg.waitForTimeout(500);
    const c = await caja(pg, '.foco .pie-escena'); afirmar(Math.abs(c.b - 844) < 2, `los mandos acaban en ${Math.round(c.b)}`); afirmar(c.h <= 100, `los mandos ocupan ${Math.round(c.h)} px: no caben en una fila`);
    await pg.tap('.foco .peli-grande'); await pg.waitForTimeout(400); const g = await caja(pg, '.con-grande.grande'); afirmar(g.w >= 389 && g.h >= 843, `en grande mide ${g.w}×${g.h}`);
    await pg.tap('.con-grande.grande [data-a=adelante]'); await pg.goBack(); await pg.waitForTimeout(300); afirmar(!(await pg.$('.con-grande.grande')) && await pg.isVisible('.foco'), 'atrás no cierra la vista en grande');
    await pg.goBack(); await pg.waitForTimeout(500); afirmar(await pg.isHidden('.foco') && /examen\.html/.test(pg.url()), `atrás no vuelve a la hoja: ${pg.url()}`);
  });
});

t('teléfono: ninguna pregunta de examen ni ejercicio de práctica ensancha la página, con pistas y solución abiertas', async (b) => {
  const EX = require('fs').readdirSync(path.join(RAIZ, 'combinatoria/contenido/examenes')).filter((f) => /\.js$/.test(f) && !/indice|comun/.test(f)).map((f) => `examen.html?e=${f.slice(0, -3)}`), cola = [...EX, ...[1, 2, 3, 4, 5, 7, 8, 9].map((l) => `practica.html?l=${l}`)], malos = []; let vistas = 0;
  await Promise.all([0, 1, 2, 3, 4, 5].map(async () => { while (cola.length) { const u = cola.shift(); await enTelefono(b, BASE_ARS + u, async (pg) => {
    await pg.waitForSelector('.pregunta-hoja, .pestanas-practica button');
    const r = await pg.evaluate(async (W) => {
      const espera = (ms) => new Promise((r) => setTimeout(r, ms)), malos = []; let n = 0;
      const mira = (d) => { n++; if (innerWidth > W || (document.querySelector('.foco')?.scrollWidth ?? 0) > W) malos.push(`${d} → ${innerWidth}`); };
      const pistas = (s) => { for (let k = 0; k < 6; k++) document.querySelectorAll(`${s} button`).forEach((x) => /pista/i.test(x.textContent) && !x.dataset.pestana && x.click()); };
      if (document.querySelector('.pregunta-hoja')) { const N = document.querySelectorAll('.pregunta-hoja').length; document.querySelector('.pregunta-hoja').click(); await espera(300);
        for (let i = 0; i < N; i++) { document.querySelectorAll('.foco-puntos .punto')[i].click(); await espera(120); for (const p of [...document.querySelectorAll('.foco [data-pestana]')].map((x) => x.dataset.pestana)) { document.querySelector(`.foco [data-pestana=${p}]`).click(); if (p === 'pistas') pistas('.foco'); await espera(120); mira(`pregunta ${i + 1}, ${p}`); } } }
      else { const N = document.querySelectorAll('.pestanas-practica button').length; for (let i = 0; i < N; i++) { document.querySelectorAll('.pestanas-practica button')[i].click(); await espera(60); pistas('.ejercicio'); document.querySelectorAll('.ejercicio button').forEach((x) => /ver la solución/i.test(x.textContent) && x.click()); await espera(200); mira(`ejercicio ${i + 1}`); } }
      return { n, malos };
    }, 320);
    vistas += r.n; malos.push(...r.malos.map((m) => `${u} ${m}`)); afirmar(r.n > 0, `${u}: no se miró nada`);
  }, { w: 320, h: 568 }); } }));
  afirmar(vistas > 300, `solo se miraron ${vistas} vistas`); afirmar(!malos.length, malos.slice(0, 5).join(' · '));
});

t('teléfono: donde la respuesta puede ser negativa hay un «±» (el teclado del iPhone no trae el signo), e Intro salta a la siguiente casilla', async (b) => {
  await enTelefono(b, `${BASE_ARS}concepto.html?c=1-5-division#demuestra`, async (pg) => {
    await pg.waitForSelector('.caso input'); const s = await caja(pg, '.caso .mas-menos'); afirmar(s.w >= 44 && s.h >= 44, `el «±» mide ${s.w}×${s.h}`);
    await pg.tap('.caso input'); await pg.tap('.caso .mas-menos'); afirmar(await pg.evaluate(() => document.activeElement.matches('.caso input')), 'al tocar «±» se cierra el teclado');
    await pg.keyboard.type('7'); afirmar(await pg.inputValue('.caso input') === '-7', `quedó «${await pg.inputValue('.caso input')}»`);
    await pg.tap('.caso .mas-menos'); afirmar(await pg.inputValue('.caso input') === '7', 'un segundo toque no quita el signo');
    await pg.keyboard.press('Enter'); afirmar(await pg.evaluate(() => [...document.querySelectorAll('.caso input')].indexOf(document.activeElement)) === 1, 'Intro no pasa a la segunda casilla');
  });
  await enTelefono(b, `${BASE_ARS}concepto.html?c=3-6-compuestos#demuestra`, async (pg) => { await pg.waitForSelector('.caso input'); afirmar(!(await pg.$('.mas-menos')), 'sobra el «±» donde nada es negativo'); });
});

t('teléfono: en ninguna página hay texto cortado por la derecha ni botones más bajos que un dedo', async (b) => {
  const raiz = BASE_ARS.replace(/combinatoria\/$/, ''), P = [`${raiz}index.html`, ...['libro.html?l=5', 'libro.html?l=9', 'practica.html?l=5', 'practica.html?l=8', 'examenes.html', 'examen.html?e=ejercicios-extra', 'examen.html?e=final-2026-27', 'examen.html?e=tc3-2024', 'taller.html'].map((x) => BASE_ARS + x)];
  await Promise.all([[360, 640], [430, 932], [844, 390]].map(async ([w, h]) => { for (const u of P) await enTelefono(b, u, async (pg) => {
    await pg.waitForTimeout(500);
    const malos = await pg.evaluate((W) => { // W es el ancho del teléfono: si algo no cabe, el navegador agranda innerWidth y no se notaría
      const out = innerWidth > W ? [`la página se ensancha a ${innerWidth}`] : [], desliza = (e) => { for (let p = e; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX) && p !== document.body && p !== document.documentElement) return true; return false; };
      if (document.documentElement.scrollWidth > W) out.push(`la página mide ${document.documentElement.scrollWidth}`);
      for (const e of document.querySelectorAll('h1,h2,h3,p,li,a,button,b,small,input,.nombre,.linea')) {
        const r = e.getBoundingClientRect(); if (!r.width || !e.checkVisibility() || e.closest('svg, .katex, [aria-hidden=true]') || desliza(e)) continue;
        const t = (e.textContent || e.className).trim().slice(0, 20);
        // el borde derecho de lo que se ve: los textos sueltos y cada fórmula (una fórmula larga dentro de su propia tira deslizable vale)
        const bordes = [r.right], tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), g = document.createRange();
        while (tw.nextNode()) if (!tw.currentNode.parentElement.closest('.katex')) { g.selectNodeContents(tw.currentNode); bordes.push(g.getBoundingClientRect().right); }
        for (const f of e.querySelectorAll('.katex-html .katex-base')) if (!desliza(f)) bordes.push(f.getBoundingClientRect().right);
        const d = Math.max(...bordes), c = e.closest('a, .ficha, .figura')?.getBoundingClientRect().right ?? W;
        if (d > Math.min(W, c + 1) + 1) out.push(`cortado: ${t} (${Math.round(d)} > ${Math.round(Math.min(W, c))})`);
        if (/^(A|BUTTON|INPUT)$/.test(e.tagName) && r.height < 40 && getComputedStyle(e).display !== 'inline') out.push(`bajo: ${t} ${Math.round(r.height)}`);
      }
      return out;
    }, w);
    afirmar(!malos.length, `${w}×${h} ${u.split('/').pop()}: ${malos.slice(0, 5).join(' · ')}`);
  }, { w, h }); }));
});

t('teléfono apaisado: la película llena la pantalla sola, con su leyenda y sus controles al lado', async (b) => {
  for (const [w, h] of [[667, 375], [844, 390]]) await enTelefono(b, `${PARADA}#mira`, async (pg) => {
    await pg.waitForTimeout(500);
    const c = await caja(pg, '.peli-lienzo canvas'); afirmar(c.h >= h * 0.75, `${w}×${h}: la película mide ${Math.round(c.w)}×${Math.round(c.h)}`);
    for (const s of ['.peli-leyenda', '.peli-play', '.peli-tiempo']) { const k = await caja(pg, s); afirmar(k.w > 0 && k.r <= w + 1 && k.b <= h + 1 && k.x >= -1, `${s} no se ve entero (${JSON.stringify(k)})`); }
  }, { w, h });
});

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

