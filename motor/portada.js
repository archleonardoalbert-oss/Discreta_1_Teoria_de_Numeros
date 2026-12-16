// Portada «Observatorio»: el reloj de restos como halo del título, un índice de cuatro capítulos y los capítulos
// (Teoría de Números, Combinatoria, Computabilidad, Exámenes) con su ilustración. El botón principal te devuelve
// exactamente a donde lo dejaste (parada y etapa, ejercicio o pregunta), o te lleva al Libro I si es tu primera vez.
import { LIBROS, buscarParada } from '../combinatoria/contenido/catalogo.js';
import { EXAMENES, agrupar } from '../combinatoria/contenido/examenes/indice.js';
import { RETOS, RETOS_EXAMEN } from '../combinatoria/contenido/taller/retos.js';
import { crearProgreso } from '../combinatoria/motor/progreso.js';
import { crearUltimo } from '../combinatoria/motor/ultimo.js';

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const C = 'combinatoria/';
// la hoja de ejercicios no es un examen: no cuenta en las cifras
const REALES = EXAMENES.filter((x) => x.tipo !== 'ejercicios');

// ---------------------------------------------------------------- los capítulos
const CAPITULOS = [
  { n: '01', id: 'c1', nombre: 'Teoría de Números', color: 'cian', libros: (l) => l.fila === 'teoria', conf: 'Conferencias 1 a 6', texto: 'La aritmética de los enteros, en relojes, rectas y rejillas.' },
  { n: '02', id: 'c2', nombre: 'Combinatoria', color: 'oro', libros: (l) => !l.fila, conf: 'Conferencias 7 a 9', texto: 'Contar sin contar uno a uno: elegir, ordenar, repartir y no contar dos veces.' },
  { n: '03', id: 'c3', nombre: 'Computabilidad', color: 'violeta', libros: (l) => l.fila === 'computabilidad', conf: 'Discreta II · Conferencias 9 y 10', texto: 'Qué se puede calcular con un algoritmo, y qué no.' },
  { n: '04', id: 'c4', nombre: 'Exámenes', color: 'rosa', libros: (l) => l.fila === 'examenes', conf: 'Las pruebas de la asignatura', texto: 'Exámenes reales de Discreta I y II, tal como se entregaron: entender, pistas de una en una y la solución animada.' },
];

// ---------------------------------------------------------------- dónde te quedaste
/** El último sitio, solo si todavía existe en el curso; con el libro y el capítulo al que pertenece. */
export function dondeSeguir(ultimo) {
  const u = ultimo.leer();
  if (!u) return null;
  const q = new URLSearchParams(u.url.split('#')[0].split('?')[1] ?? '');
  let libro = null, capitulo = null;
  if (u.url.startsWith('concepto.html')) { libro = buscarParada(q.get('c'))?.libro ?? null; if (!libro) return null; }
  else if (u.url.startsWith('practica.html')) { libro = LIBROS.find((l) => l.practica && String(l.numero) === q.get('l')) ?? null; if (!libro) return null; }
  else if (u.url.startsWith('examen.html')) { if (!EXAMENES.some((x) => x.id === q.get('e'))) return null; capitulo = 'c4'; }
  else if (!u.url.startsWith('maquina.html')) return null;
  capitulo ??= CAPITULOS.find((c) => libro && c.libros(libro))?.id ?? 'c3';
  return { ...u, href: C + u.url, libro, capitulo };
}

// ---------------------------------------------------------------- piezas
const barra = (hechas, total, color) => `<span class="barra c-${color}" style="--p: ${total ? (100 * hechas) / total : 0}%" aria-hidden="true"></span>`;

function filaLibro(l, color, terminadas, aqui) {
  const total = l.paradas.length, hechas = l.paradas.filter((p) => terminadas.has(p.id)).length;
  const enlace = l.enlace ?? `${C}libro.html?l=${l.numero}`;
  if (!total) {
    const n = RETOS.length + RETOS_EXAMEN.length;
    return `<li class="libro especial c-${color}"><a href="${enlace}"><span class="romano mono">${l.romano}</span><span class="nombre">${esc(l.titulo)}</span><span class="cuenta mono">${n} retos ▸</span></a></li>`;
  }
  return `<li class="libro c-${color}${aqui ? ' aqui' : ''}">
    <a href="${enlace}"><span class="romano mono">${l.romano}</span><span class="nombre">${esc(l.titulo)}${aqui ? ' <span class="estas mono">· estás aquí</span>' : ''}</span>${barra(hechas, total, color)}<span class="cuenta mono">${hechas}/${total}</span></a>
    ${l.practica ? `<a class="practica mono" href="${C}practica.html?l=${l.numero}" title="Clase práctica ${l.numero}">práctica</a>` : ''}
  </li>`;
}

// ---------------------------------------------------------------- ilustraciones (SVG en línea, animadas por CSS)
const RELOJ = (() => {
  const pos = Array.from({ length: 12 }, (_, i) => [720 + 380 * Math.sin((i * Math.PI) / 6), 470 - 380 * Math.cos((i * Math.PI) / 6)].map((v) => Math.round(v)));
  const estrella = Array.from({ length: 12 }, (_, k) => pos[(5 * k) % 12].join(',')).join(' ');
  const orbes = pos.map(([x, y], i) => `<g class="orbe" style="--i: ${i}"><circle cx="${x}" cy="${y}" r="${i ? 20 : 24}"${i ? '' : ' class="cero"'}></circle><text x="${x}" y="${y}">${i}</text></g>`).join('');
  return `<svg class="halo" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g class="estrellas-fondo"><circle cx="90" cy="150" r="1.2"></circle><circle cx="250" cy="560" r="1"></circle><circle cx="1350" cy="170" r="1.3"></circle><circle cx="1290" cy="610" r="1"></circle><circle cx="180" cy="840" r="1.2"></circle><circle cx="1240" cy="860" r="1"></circle><circle cx="610" cy="40" r="1"></circle></g>
    <circle class="aro aro-1" cx="720" cy="470" r="440"></circle>
    <circle class="aro aro-2" cx="720" cy="470" r="380"></circle>
    <polygon class="estrella" points="${estrella}" pathLength="1000"></polygon>
    <polygon class="cometa" points="${estrella}" pathLength="1000"></polygon>
    <circle class="disco" cx="720" cy="470" r="300"></circle>
    <g class="orbes">${orbes}</g>
    <g class="margen"><text x="120" y="300">a ≡ b (mod n)</text><text x="1200" y="230">C(n, k)</text><text x="1150" y="720">δ(q, a) = (p, b, D)</text><text x="110" y="760">mcd(a, b) = ax + by</text></g>
  </svg>`;
})();

const EUCLIDES = `<svg class="ilustracion euclides" viewBox="0 0 476 294" role="img" aria-label="El algoritmo de Euclides con 34 y 21: el rectángulo se llena de cuadrados hasta el de lado 1, el mcd">
  ${[[0.8, 0.8, 292.6], [294, 0.8, 181.2], [294, 182, 112], [406, 182, 70], [406, 252, 42], [448, 252, 28], [448, 280, 14], [462, 280, 14]]
    .map(([x, y, l], i) => `<rect class="cuadro${i >= 6 ? ' uno' : ''}" style="--i: ${i}" x="${x}" y="${y}" width="${l}" height="${l}"></rect>`).join('')}
  <text class="lado" x="147" y="160" style="--i: 0">21</text><text class="lado" x="384" y="104" style="--i: 1; font-size: 30px">13</text><text class="lado" x="350" y="246" style="--i: 2; font-size: 22px">8</text>
</svg>`;

const PASCAL = (() => {
  const C2 = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; };
  const palo = new Set(['2,2', '3,2', '4,2', '5,2']), suma = '6,3';
  let s = '';
  for (let n = 0; n <= 6; n++) for (let k = 0; k <= n; k++) {
    const x = 260 + (k - n / 2) * 60, y = 40 + n * 54, clave = `${n},${k}`;
    const cls = palo.has(clave) ? ' palo' : clave === suma ? ' suma' : '';
    const orden = palo.has(clave) ? n - 2 : clave === suma ? 4 : 0;
    s += `<g class="celda${cls}" style="--i: ${orden}"><circle cx="${x}" cy="${y}" r="${clave === suma ? 21 : 19}"></circle><text x="${x}" y="${y}">${C2(n, k)}</text></g>`;
  }
  return `<svg class="ilustracion pascal" viewBox="0 0 520 400" role="img" aria-label="Triángulo de Pascal con el palo de hockey: 1 + 3 + 6 + 10 = 20">
    <path class="recorrido" d="M 320 148 L 290 202 L 260 256 L 230 310 L 260 364" pathLength="100"></path>${s}</svg>`;
})();

const TURING = `<svg class="ilustracion turing" viewBox="0 0 500 360" role="img" aria-label="Una máquina de Turing: el grafo de estados arriba y la cinta con el cabezal abajo">
  <line class="arista activa" x1="130" y1="110" x2="232" y2="110"></line><polygon class="punta activa" points="232,104 244,110 232,116"></polygon>
  <line class="arista" x1="290" y1="110" x2="372" y2="110"></line><polygon class="punta" points="372,105 382,110 372,115"></polygon>
  <path class="arista" d="M 92 78 C 70 20, 150 20, 128 78"></path><path class="arista" d="M 252 78 C 230 20, 310 20, 288 78"></path>
  <circle class="estado" cx="110" cy="110" r="30"></circle><circle class="estado actual" cx="270" cy="110" r="30"></circle>
  <circle class="estado final" cx="414" cy="110" r="30"></circle><circle class="estado final aro-final" cx="414" cy="110" r="24"></circle>
  <g class="rotulos"><text x="110" y="115">q0</text><text x="270" y="115" class="cian">q1</text><text x="414" y="115">qf</text><text x="186" y="96" class="oro chico">□:□,I</text><text x="110" y="24" class="chico">1:1,D</text><text x="270" y="24" class="chico">1:0,I</text><text x="334" y="96" class="chico">0:1,P</text></g>
  <g class="cinta">${[16, 70, 124, 178, 232, 286, 340, 394, 448].map((x) => `<rect x="${x}" y="250" width="48" height="56" rx="8"></rect>`).join('')}</g>
  <g class="simbolos"><text x="148" y="287">1</text><text x="202" y="287">0</text><text x="256" y="287" class="escrito">1</text><text x="310" y="287" class="rosa">0</text></g>
  <g class="cabezal"><rect x="232" y="196" width="48" height="26" rx="13"></rect><text x="256" y="214">q1</text><polygon points="246,226 266,226 256,238"></polygon><rect class="marco" x="232" y="246" width="48" height="60" rx="8"></rect></g>
</svg>`;

const HOJAS = `<div class="ilustracion hojas" aria-hidden="true">
  <div class="hoja h1"></div><div class="hoja h2"></div>
  <div class="hoja h3"><p class="cab">Examen Final · 2026-2027</p><p>1. Halle el mayor entero que divide a n¹³ − n para todo entero n.</p><p>2. ¿Cuántos enteros positivos de tres dígitos no son divisores de 3960?</p><p class="tenue">3. Halle todos los enteros positivos n para los que existe…</p><span class="sello mono">resuelta</span></div>
</div>`;
const FIGURAS = { c1: [EUCLIDES, 'mcd(34, 21): cuadrados cada vez más pequeños, hasta el de lado <b>1</b>'], c2: [PASCAL, 'el palo de hockey: 1 + 3 + 6 + 10 = <b>20</b>'], c3: [TURING, 'q1 lee 1: escribe 0 y va a la izquierda'], c4: [HOJAS, 'las pruebas, tal como se entregaron'] };

// ---------------------------------------------------------------- montaje
export function montarPortada(raiz, { progreso = crearProgreso(), ultimo = crearUltimo() } = {}) {
  const terminadas = ultimo.terminadas();
  const seguir = dondeSeguir(ultimo);
  const primera = LIBROS[0].paradas[0];
  const principal = seguir
    ? `<a class="boton oro" href="${esc(seguir.href)}" data-accion="seguir">Continuar: ${esc(seguir.titulo)}</a>`
    : `<a class="boton oro" href="${C}concepto.html?c=${primera.id}" data-accion="empezar">Empezar por el Libro I</a>`;

  const totalParadas = LIBROS.reduce((s, l) => s + l.paradas.length, 0);
  const examenResuelto = (x) => Array.from({ length: x.preguntas }, (_, i) => progreso.nota(`examen-${x.id}`, `p${i + 1}`)).every((n) => n >= 1);
  const resueltos = REALES.filter(examenResuelto).length;

  const resumen = (cap) => {
    const libros = LIBROS.filter(cap.libros);
    if (cap.id === 'c4') return { linea: `${REALES.length} exámenes · de ${agrupar(EXAMENES).filter((g) => g.curso).map((g) => g.curso).slice(-1)[0]} a ${agrupar(EXAMENES)[0].curso}`, hechas: resueltos, total: REALES.length, cuenta: `${resueltos} resueltos` };
    const conParadas = libros.filter((l) => l.paradas.length);
    const total = conParadas.reduce((s, l) => s + l.paradas.length, 0), hechas = conParadas.reduce((s, l) => s + l.paradas.filter((p) => terminadas.has(p.id)).length, 0);
    const extra = cap.id === 'c3' ? ' · taller' : cap.id !== 'c4' ? ` · ${conParadas.length} prácticas` : '';
    return { linea: `${conParadas.length} libros · ${total} paradas${cap.id === 'c3' ? extra : ''}`, hechas, total, cuenta: `${hechas}/${total}` };
  };

  const ficha = (cap) => { const r = resumen(cap); return `<a class="ficha c-${cap.color}" href="#${cap.id}" data-capitulo="${cap.id}"><span class="numero">${cap.n}</span><span class="nombre">${cap.nombre}</span><span class="linea mono">${r.linea}</span><span class="avance">${barra(r.hechas, r.total, cap.color)}<span class="mono">${r.cuenta}</span></span></a>`; };

  const cursos = agrupar(EXAMENES).map((g) => `<a class="chip" href="${C}examenes.html">${g.curso ?? 'Sin fecha'}</a>`).join('');
  const capitulo = (cap, i) => {
    const [fig, pie] = FIGURAS[cap.id];
    const cuerpo = cap.id === 'c4'
      ? `<div class="chips">${cursos}</div><a class="boton rosa" href="${C}examenes.html">Ver todos los exámenes</a>`
      : `<ol class="libros">${LIBROS.filter(cap.libros).map((l) => filaLibro(l, cap.color, terminadas, seguir?.libro === l)).join('')}</ol>`;
    return `<section id="${cap.id}" class="capitulo c-${cap.color}${i % 2 ? ' al-reves' : ''}" aria-labelledby="t-${cap.id}">
      <figure class="figura">${fig}<figcaption class="mono">${pie}</figcaption></figure>
      <div class="texto">
        <p class="numero" aria-hidden="true">${cap.n}</p>
        <h2 id="t-${cap.id}">${cap.nombre}</h2>
        <p class="conf mono">${cap.conf}</p>
        <p class="descripcion">${cap.id === 'c4' ? `${REALES.length} ${cap.texto.charAt(0).toLowerCase()}${cap.texto.slice(1)}` : cap.texto}</p>
        ${cuerpo}
      </div>
    </section>`;
  };

  const tarjetaSeguir = seguir ? `<section class="seguir" aria-label="Sigue donde lo dejaste">
      <svg viewBox="0 0 64 64" aria-hidden="true"><circle class="fondo" cx="32" cy="32" r="27"></circle><circle class="hecho" cx="32" cy="32" r="27" pathLength="100" style="--p: ${Math.round((100 * terminadas.size) / totalParadas)}"></circle></svg>
      <div><p class="mono rotulo">Sigue donde lo dejaste · ${terminadas.size} de ${totalParadas} paradas terminadas</p><p class="donde">${esc(seguir.titulo)}${seguir.detalle ? ` <span>· ${esc(seguir.detalle)}</span>` : ''}</p></div>
      <a class="boton cian" href="${esc(seguir.href)}">Continuar</a>
    </section>` : '';

  raiz.innerHTML = `
    <nav class="barra-portada">
      <span class="marca mono">DISCRETA <span>·</span> MATCOM</span>
      <div class="enlaces mono">${CAPITULOS.map((c) => `<a class="c-${c.color}" href="#${c.id}">${c.n} ${c.nombre.split(' ').pop().toUpperCase()}</a>`).join('')}
        ${seguir ? `<a class="boton cian chico" href="${esc(seguir.href)}">Continuar</a>` : ''}</div>
    </nav>
    <header class="portada">
      ${RELOJ}
      <div class="centro">
        <p class="mono antetitulo">Un curso en cuatro capítulos</p>
        <h1>Discreta I<br><em>y Computabilidad</em></h1>
        <p class="lema">${LIBROS.length} libros que se leen viendo: los enteros dan vueltas en un reloj y las máquinas se ejecutan casilla a casilla.</p>
        <div class="acciones">${principal}<a class="boton linea" href="#indice">Ver los capítulos</a></div>
        ${seguir?.detalle ? `<p class="mono detalle-seguir">${esc(seguir.detalle)}</p>` : ''}
      </div>
    </header>
    <section class="cifras" aria-label="El curso en cifras">
      <div class="c-cian"><b>${totalParadas}</b><span class="mono">paradas</span></div>
      <div class="c-oro"><b data-cifra="ejercicios">—</b><span class="mono">ejercicios</span></div>
      <div class="c-violeta"><b>${RETOS.length}</b><span class="mono">retos de máquinas</span></div>
      <div class="c-rosa"><b>${REALES.length}</b><span class="mono">exámenes</span></div>
    </section>
    <section id="indice" class="indice" aria-label="Los cuatro capítulos">${CAPITULOS.map(ficha).join('')}</section>
    ${CAPITULOS.map(capitulo).join('')}
    ${tarjetaSeguir}
    <footer class="pie mono">Material de apoyo de Matemática Discreta I · MatCom</footer>`;

  // los ejercicios de las clases prácticas se cuentan al vuelo
  Promise.all(LIBROS.filter((l) => l.practica).map((l) => import(`../combinatoria/contenido/${l.numero}/practica.js`).then((m) => m.default.ejercicios.length).catch(() => 0)))
    .then((n) => { const el = raiz.querySelector('[data-cifra=ejercicios]'); if (el) el.textContent = String(n.reduce((a, b) => a + b, 0)); });

  animar(raiz);
  return { seguir };
}

// ---------------------------------------------------------------- movimiento: cada ilustración se anima al entrar en pantalla
function animar(raiz) {
  raiz.querySelector('.portada')?.classList.add('lista');
  const figuras = raiz.querySelectorAll('.capitulo .figura');
  if (!('IntersectionObserver' in window)) { figuras.forEach((f) => f.classList.add('visible')); return; }
  const io = new IntersectionObserver((entradas) => entradas.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } }), { threshold: 0.35 });
  figuras.forEach((f) => io.observe(f));
}
