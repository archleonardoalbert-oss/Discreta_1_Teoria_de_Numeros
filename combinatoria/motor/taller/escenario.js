// La página de un reto del taller, vista «Escenario»: la cinta grande arriba con la frase del paso, el grafo a todo
// el ancho, los mandos abajo y el reto y las reglas en cajones. Aquí vive la ejecución paso a paso.
import { BLANCO, leerTexto, escribirTexto, validar, correr, reconstruir, textoCinta } from '../../nucleo/taller.js';
import { buscarReto } from '../../contenido/taller/retos.js';
import { crearGrafo, colocar } from './grafo.js';
import { crearCinta } from './cinta.js';
import { h } from '../concepto.js';

const MOV = { [-1]: 'mueve a la izquierda', 1: 'mueve a la derecha', 0: 'se queda quieto' };
const sim = (s) => (s === BLANCO ? '□' : s);
const LIBRE = { id: 'libre', titulo: 'Taller libre', nivel: 0, tipo: 'libre', alfabeto: '', enunciado: 'Diseña la máquina que quieras y pruébala con cualquier entrada.', ejemplos: [], pistas: [] };
const pips = (n) => h('span', { className: 'pips-taller', title: `dificultad ${n} de 5` }, ...[1, 2, 3, 4, 5].map((i) => h('i', { className: i <= n ? 'on' : '' })));

export async function montarMaquina(raiz, id, { referencia = false } = {}) {
  const reto = id === 'libre' ? LIBRE : buscarReto(id);
  if (!reto) {
    raiz.replaceChildren(h('main', { className: 'mensaje' }, h('h1', { textContent: 'Ese reto no existe' }), h('a', { className: 'boton-seguir', href: 'taller.html', textContent: 'Ver todos los retos' })));
    return null;
  }
  document.title = `${reto.titulo} · Taller de máquinas`;

  // ---------------------------------------------------------------- estado: la máquina y sus posiciones
  let M = { inicial: null, finales: [], reglas: [] }, pos = {};
  const cargarTexto = (txt) => { M = leerTexto(txt).maquina; pos = colocar(M); reiniciar(); };

  // ---------------------------------------------------------------- piezas de la página
  const bReto = h('button', { type: 'button', className: 'b b-fantasma', textContent: '☰ Reto' });
  const bReglas = h('button', { type: 'button', className: 'b b-fantasma', textContent: '≡ Reglas' });
  const bComprobar = h('button', { type: 'button', className: 'b b-oro b-comprobar', textContent: '✓ Comprobar' });
  const barra = h('header', { className: 'barra-taller' },
    h('a', { className: 'volver-taller', href: 'taller.html', textContent: '← Retos' }),
    h('h1', { className: 'titulo-taller', textContent: reto.titulo }),
    reto.nivel ? pips(reto.nivel) : null,
    reto.tipo !== 'libre' ? h('span', { className: `chip-tipo t-${reto.tipo}`, textContent: reto.tipo }) : null,
    h('span', { className: 'hueco' }), bReto, bReglas, reto.tipo !== 'libre' ? bComprobar : null);

  const entrada = h('input', { className: 'entrada-taller', type: 'text', spellcheck: false, autocomplete: 'off', placeholder: reto.ejemplos[0]?.[0] || 'escribe la entrada', value: reto.ejemplos[0]?.[0] ?? '' });
  const zonaCinta = h('div', { className: 'zona-cinta' });
  const cinta = crearCinta(zonaCinta);
  const frase = h('p', { className: 'frase-paso', ariaLive: 'polite' });
  const escenaCinta = h('section', { className: 'escena-cinta' },
    h('label', { className: 'fila-entrada' }, h('span', { textContent: 'Entrada' }), entrada),
    zonaCinta, frase);

  const zonaGrafo = h('section', { className: 'zona-grafo' });
  const grafo = crearGrafo(zonaGrafo);

  const boton = (a, t, tit) => { const b = h('button', { type: 'button', className: `r-taller${a === 'play' ? ' play' : ''}`, textContent: t, title: tit }); b.dataset.a = a; return b; };
  const bInicio = boton('inicio', '⏮', 'Volver al principio'), bAtras = boton('atras', '◀', 'Un paso atrás (←)'), bPlay = boton('play', '▶', 'Ejecutar / pausa (espacio)'), bAdelante = boton('adelante', '▶❘', 'Un paso adelante (→)'), bFin = boton('fin', '⏭', 'Hasta el final');
  const velocidad = h('input', { type: 'range', min: '1', max: '40', value: '4', className: 'velocidad', ariaLabel: 'velocidad' });
  const contador = h('span', { className: 'contador-taller' });
  const veredicto = h('div', { className: 'veredicto-ejec', hidden: true });
  const mandos = h('footer', { className: 'mandos-taller' },
    contador,
    h('span', { className: 'botones-taller' }, bInicio, bAtras, bPlay, bAdelante, bFin),
    h('label', { className: 'vel-taller' }, h('span', { textContent: 'lento' }), velocidad, h('span', { textContent: 'rápido' })));

  const cajonReto = h('aside', { className: 'cajon-taller cajon-reto', hidden: true },
    h('h2', { textContent: 'El reto' }),
    h('div', { className: 'enunciado-taller', innerHTML: reto.enunciado }),
    reto.ejemplos.length ? h('ul', { className: 'ejemplos-taller' }, ...reto.ejemplos.map(([w, s]) => h('li', {},
      h('code', { textContent: w === '' ? '(vacía)' : w }), ' → ',
      h('b', { textContent: typeof s === 'boolean' ? (s ? 'acepta' : 'rechaza') : s === '' ? '(vacía)' : s })))) : null,
    h('div', { className: 'zona-pistas-taller' }));
  const listaReglas = h('ol', { className: 'reglas-taller' });
  const cajonReglas = h('aside', { className: 'cajon-taller cajon-reglas', hidden: true }, h('h2', { textContent: 'Reglas' }), listaReglas);
  bReto.addEventListener('click', () => { cajonReto.hidden = !cajonReto.hidden; bReto.classList.toggle('actual', !cajonReto.hidden); });
  bReglas.addEventListener('click', () => { cajonReglas.hidden = !cajonReglas.hidden; bReglas.classList.toggle('actual', !cajonReglas.hidden); });

  raiz.replaceChildren(h('main', { className: 'pagina-taller' }, barra, escenaCinta, zonaGrafo, mandos, veredicto, cajonReto, cajonReglas));

  // ---------------------------------------------------------------- la ejecución
  let ej = null, temporizador = null;
  const indiceRegla = () => { const m = new Map(); M.reglas.forEach((r, i) => { const k = `${r.q}\u0000${r.lee}`; if (!m.has(k)) m.set(k, i); }); return m; };

  function reiniciar() {
    parar();
    const w = [...entrada.value].filter((c) => c !== BLANCO && c !== ' ').join('');
    const problemas = validar(M);
    ej = { w, k: 0, hist: null, res: null, problemas, ...reconstruir(w, [], 0, M.inicial), idx: indiceRegla() };
    pintar({ animar: false });
  }
  const preparar = () => {
    if (!ej.hist && !ej.problemas.length) { const r = correr(M, ej.w, { historial: true }); ej.hist = r.historial; ej.res = r; }
    return !ej.problemas.length;
  };
  const ms = () => 1000 / Number(velocidad.value);

  function adelante({ animar = true } = {}) {
    if (!preparar() || ej.k >= ej.hist.length) return false;
    const p = ej.hist[ej.k];
    if (p.escribe === BLANCO) ej.cinta.delete(p.pos); else ej.cinta.set(p.pos, p.escribe);
    ej.pos = p.pos + p.mueve; ej.q = p.a; ej.k++;
    pintar({ animar, desliza: p.mueve, escrita: p.pos, regla: ej.idx.get(`${p.q}\u0000${p.lee}`) });
    return true;
  }
  function atras() {
    if (!ej.hist || ej.k === 0) return;
    const p = ej.hist[ej.k - 1];
    if (p.lee === BLANCO) ej.cinta.delete(p.pos); else ej.cinta.set(p.pos, p.lee);
    ej.pos = p.pos; ej.q = p.q; ej.k--;
    pintar({ desliza: -p.mueve });
  }
  function irA(k) {
    if (!preparar()) return;
    const c = reconstruir(ej.w, ej.hist, Math.max(0, Math.min(k, ej.hist.length)), M.inicial);
    Object.assign(ej, c, { k: Math.max(0, Math.min(k, ej.hist.length)) });
    pintar({ animar: false });
  }
  function parar() { clearTimeout(temporizador); temporizador = null; bPlay.textContent = '▶'; bPlay.classList.remove('corriendo'); }
  function play() {
    if (temporizador) { parar(); return; }
    if (!preparar()) { pintar({}); return; }
    if (ej.k >= ej.hist.length) irA(0);
    bPlay.textContent = '❚❚'; bPlay.classList.add('corriendo');
    const tic = () => { if (adelante({ animar: ms() > 70 })) temporizador = setTimeout(tic, ms()); else parar(); };
    temporizador = setTimeout(tic, 120);
  }

  function pintar({ animar = true, desliza = 0, escrita = null, regla = null } = {}) {
    cinta.mostrar(ej.cinta, ej.pos, ej.q, { desliza, escrita, animar });
    const usada = ej.k > 0 && ej.hist ? ej.hist[ej.k - 1] : null;
    const ri = usada ? ej.idx.get(`${usada.q}\u0000${usada.lee}`) : null;
    grafo.pintar(M, pos, { activo: ej.q, regla: ri });
    if (animar && ri != null) grafo.pulso(ri, Math.min(520, ms() * 0.85));
    contador.innerHTML = `paso <b>${ej.k}</b> · estado <b>${ej.q ?? '—'}</b> · lee <b>${sim(ej.cinta.get(ej.pos) ?? BLANCO)}</b>`;
    if (ej.problemas.length) frase.innerHTML = `<span class="rj">No se puede ejecutar:</span> ${ej.problemas[0]}`;
    else if (!usada) frase.innerHTML = ej.q ? `El cabezal está al principio de la entrada, en el estado <b class="c">${ej.q}</b>. Pulsa ▶ para ejecutar.` : 'La máquina aún no tiene estados.';
    else frase.innerHTML = `<b class="c">${usada.q}</b> lee <b class="o">${sim(usada.lee)}</b>: escribe <b class="rs">${sim(usada.escribe)}</b>, ${MOV[usada.mueve]}, ${usada.a === usada.q ? `sigue en <b class="c">${usada.q}</b>` : `pasa a <b class="c">${usada.a}</b>`}.`;
    const terminado = ej.hist && ej.k >= ej.hist.length;
    veredicto.hidden = !terminado;
    if (terminado) {
      const r = ej.res, cintaTxt = textoCinta(ej.cinta);
      veredicto.className = `veredicto-ejec v-${r.fin}`;
      veredicto.innerHTML = r.fin === 'acepta'
        ? (reto.tipo === 'calcular' ? `Se detuvo en <b>${r.q}</b> (final). En la cinta queda <code>${cintaTxt || '(vacía)'}</code>.` : `<b>Acepta</b>: se detuvo en el estado final <b>${r.q}</b>.`)
        : r.fin === 'limite' ? `<b>No se detiene</b>: lleva ${r.pasos.toLocaleString('es')} pasos sin parar. Probablemente hay un bucle.`
          : `<b>Rechaza</b>: se detuvo en <b>${r.traba.q}</b> leyendo <code>${sim(r.traba.lee)}</code>, que no tiene regla, y ${r.traba.q} no es final.`;
    }
    bAtras.disabled = bInicio.disabled = ej.k === 0;
    bAdelante.disabled = bFin.disabled = !!ej.problemas.length || (ej.hist && ej.k >= ej.hist.length);
    bPlay.disabled = !!ej.problemas.length;
    listaReglas.replaceChildren(...M.reglas.map((r, i) => h('li', { className: i === ri ? 'activo' : '' },
      h('span', { textContent: r.q }), h('span', { textContent: sim(r.lee) }), h('span', { className: 'flechita', textContent: '→' }),
      h('span', { textContent: r.a }), h('span', { textContent: sim(r.escribe) }), h('span', { textContent: { [-1]: 'I', 1: 'D', 0: 'P' }[r.mueve] }))));
  }

  bInicio.addEventListener('click', () => { parar(); irA(0); });
  bAtras.addEventListener('click', () => { parar(); atras(); });
  bPlay.addEventListener('click', play);
  bAdelante.addEventListener('click', () => { parar(); adelante(); });
  bFin.addEventListener('click', () => { parar(); if (preparar()) irA(ej.hist.length); });
  entrada.addEventListener('input', () => {
    const limpio = entrada.value.replace(/[\s□]/g, '');
    if (limpio !== entrada.value) entrada.value = limpio;
    reiniciar();
  });
  document.addEventListener('keydown', (ev) => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    if (ev.key === 'ArrowRight') { parar(); adelante(); } else if (ev.key === 'ArrowLeft') { parar(); atras(); } else if (ev.key === ' ') { ev.preventDefault(); play(); }
  });

  // ---------------------------------------------------------------- arranque
  cargarTexto(referencia && reto.referencia ? reto.referencia : '');
  return {
    reto, maquina: () => M, texto: () => escribirTexto(M), cargarTexto,
    entrada: (w) => { entrada.value = w; reiniciar(); },
    estado: () => ({ k: ej.k, q: ej.q, pos: ej.pos, cinta: textoCinta(ej.cinta), fin: ej.hist && ej.k >= ej.hist.length ? ej.res.fin : null }),
    irA, adelante, atras, play, parar,
    _interno: { grafo, pos: () => pos, setPos: (p) => { pos = p; }, reiniciar, repintar: () => pintar({ animar: false }), M: () => M, setM: (m) => { M = m; } },
  };
}
