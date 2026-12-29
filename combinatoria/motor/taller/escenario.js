// La página de un reto del taller, vista «Escenario»: la cinta grande arriba con la frase del paso, el grafo a todo
// el ancho, los mandos abajo y el reto y las reglas en cajones. Aquí vive la ejecución paso a paso.
import { BLANCO, leerTexto, escribirTexto, validar, correr, reconstruir, textoCinta } from '../../nucleo/taller.js';
import { buscarReto } from '../../contenido/taller/retos.js';
import { crearGrafo, colocar } from './grafo.js';
import { crearCinta } from './cinta.js';
import { montarEditor } from './editor.js';
import { crearComprobador } from './comprobador.js';
import { h } from '../concepto.js';
import { conDedo, vigilarTeclado } from '../dedo.js';

const MOV = { [-1]: 'mueve a la izquierda', 1: 'mueve a la derecha', 0: 'se queda quieto' };
const ATRAS = conDedo() ? '↶' : 'Ctrl+Z';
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
  const movil = matchMedia('(max-width: 700px), (max-height: 500px) and (pointer: coarse)'), dePie = () => movil.matches && innerHeight > innerWidth;
  const CLAVE = `taller-maquina-${reto.id}`;
  const foto = () => JSON.stringify({ texto: escribirTexto(M), pos });
  const deshacer = [], rehacer = [];
  const guardar = () => { if (!referencia) try { localStorage.setItem(CLAVE, foto()); } catch { /* sin almacén */ } };
  const restaurar = (f) => { const d = JSON.parse(f); M = leerTexto(d.texto).maquina; pos = colocar(M, d.pos ?? {}, { dePie: dePie() }); };
  /** El único sitio donde cambia la máquina: guarda, apila para deshacer y reinicia la ejecución. */
  function cambiar(fn, { soloPosiciones = false, deshacible = true } = {}) {
    const antes = soloPosiciones ? null : foto();
    const m = { M: structuredClone(M), pos: { ...pos } };
    fn(m);
    M = m.M; pos = m.pos;
    for (const s of Object.keys(pos)) if (!pos[s]) delete pos[s];
    pos = colocar(M, pos, { dePie: dePie() });
    if (deshacible && antes) { deshacer.push(antes); if (deshacer.length > 200) deshacer.shift(); rehacer.length = 0; }
    guardar();
    if (soloPosiciones) pintar({ animar: false }); else reiniciar();
    refrescarTexto();
  }
  const cargarTexto = (txt) => cambiar((m) => { m.M = leerTexto(txt).maquina; m.pos = {}; });
  const deshacerUno = () => { if (!deshacer.length) return; rehacer.push(foto()); restaurar(deshacer.pop()); guardar(); reiniciar(); refrescarTexto(); };
  const rehacerUno = () => { if (!rehacer.length) return; deshacer.push(foto()); restaurar(rehacer.pop()); guardar(); reiniciar(); refrescarTexto(); };

  // ---------------------------------------------------------------- piezas de la página
  const bReto = h('button', { type: 'button', className: 'b b-fantasma', innerHTML: '<span class="no-movil">☰ </span>Reto' });
  const bReglas = h('button', { type: 'button', className: 'b b-fantasma', innerHTML: '<span class="no-movil">≡ </span>Reglas' });
  bReto.dataset.cajon = 'reto'; bReglas.dataset.cajon = 'reglas';
  const bComprobar = h('button', { type: 'button', className: 'b b-oro b-comprobar', textContent: '✓ Comprobar' });
  const hueco = h('span', { className: 'hueco' });
  const barra = h('header', { className: 'barra-taller' },
    h('a', { className: 'volver-taller', href: 'taller.html', textContent: '← Retos' }),
    h('h1', { className: 'titulo-taller', textContent: reto.titulo }),
    reto.nivel ? pips(reto.nivel) : null,
    reto.tipo !== 'libre' ? h('span', { className: `chip-tipo t-${reto.tipo}`, textContent: reto.tipo }) : null,
    hueco, bReto, bReglas, reto.tipo !== 'libre' ? bComprobar : null);

  const entrada = h('input', { className: 'entrada-taller', type: 'text', spellcheck: false, autocomplete: 'off', autocapitalize: 'off', enterKeyHint: 'done', placeholder: reto.ejemplos[0]?.[0] || 'escribe la entrada', value: reto.ejemplos[0]?.[0] ?? '' });
  const zonaCinta = h('div', { className: 'zona-cinta' });
  const cinta = crearCinta(zonaCinta);
  const frase = h('p', { className: 'frase-paso', ariaLive: 'polite' });
  const filaEntrada = h('label', { className: 'fila-entrada' }, h('span', { textContent: 'Entrada' }), entrada);
  const escenaCinta = h('section', { className: 'escena-cinta' }, zonaCinta, frase);
  // en pantallas anchas la entrada sube a la barra y deja la altura para el grafo
  const anchas = matchMedia('(min-width: 900px)');
  // en el teléfono la entrada, el reto y las reglas comparten una fila encima de la cinta, y arriba queda el título entero
  const filaMovil = h('div', { className: 'fila-movil' });
  const colocarEntrada = () => {
    if (movil.matches) { filaMovil.replaceChildren(filaEntrada, bReto, bReglas); escenaCinta.prepend(filaMovil); return; }
    filaMovil.remove(); hueco.after(bReto, bReglas);
    if (anchas.matches) barra.insertBefore(filaEntrada, hueco); else escenaCinta.prepend(filaEntrada);
  };
  colocarEntrada(); for (const m of [anchas, movil]) m.addEventListener('change', colocarEntrada);

  let editor = null;
  const zonaGrafo = h('section', { className: 'zona-grafo' });
  const grafo = crearGrafo(zonaGrafo);
  const bOrdenar = h('button', { type: 'button', className: 'herr-grafo', textContent: '✥ Ordenar', title: 'Colocar los estados automáticamente' });
  bOrdenar.dataset.accion = 'ordenar';
  const bEncuadrar = h('button', { type: 'button', className: 'herr-grafo', textContent: '⤢ Encuadrar', title: 'Ver toda la máquina' });
  const bSoloGrafo = h('button', { type: 'button', className: 'herr-grafo' });
  bSoloGrafo.dataset.accion = 'solo-grafo';
  const plegar = (si) => {
    escenaCinta.classList.toggle('plegada', si);
    bSoloGrafo.textContent = si ? '▤ Mostrar la cinta' : '▭ Solo el grafo';
    bSoloGrafo.title = si ? 'Volver a ver la cinta' : 'Ocultar la cinta para tener más espacio al diseñar';
    bSoloGrafo.classList.toggle('activo', si);
  };
  let plegada = false;
  try { plegada = localStorage.getItem('taller-solo-grafo') === '1'; } catch { /* sin almacén */ }
  plegar(plegada);
  bSoloGrafo.addEventListener('click', () => {
    plegada = !plegada; plegar(plegada);
    try { localStorage.setItem('taller-solo-grafo', plegada ? '1' : '0'); } catch { /* sin almacén */ }
    requestAnimationFrame(() => { grafo.vista.fija = false; pintar({ animar: false }); });
  });
  bEncuadrar.dataset.accion = 'encuadrar';
  const deDedo = (accion, texto, nombre) => { const b = h('button', { type: 'button', className: 'herr-grafo solo-dedo', textContent: texto, ariaLabel: nombre }); b.dataset.accion = accion; return b; };
  const bDeshacer = deDedo('deshacer', '↶', 'Deshacer'), bRehacer = deDedo('rehacer', '↷ Rehacer', 'Rehacer'), bMas = deDedo('mas', '⋯', 'Más opciones');
  bDeshacer.addEventListener('click', () => deshacerUno()); bRehacer.addEventListener('click', () => rehacerUno());
  const herramientas = h('div', { className: 'herramientas-grafo' }, h('p', { className: 'titulo-flotante solo-hoja', textContent: 'El grafo' }), bRehacer, bSoloGrafo, bOrdenar, bEncuadrar);
  zonaGrafo.append(herramientas);

  const boton = (a, t, tit) => { const b = h('button', { type: 'button', className: `r-taller${a === 'play' ? ' play' : ''}`, textContent: t, title: tit }); b.dataset.a = a; return b; };
  const bInicio = boton('inicio', '⏮', 'Volver al principio'), bAtras = boton('atras', '◀', 'Un paso atrás (←)'), bPlay = boton('play', '▶', 'Ejecutar / pausa (espacio)'), bAdelante = boton('adelante', '▶❘', 'Un paso adelante (→)'), bFin = boton('fin', '⏭', 'Hasta el final');
  const velocidad = h('input', { type: 'range', min: '1', max: '40', value: '4', className: 'velocidad', ariaLabel: 'velocidad' });
  const contador = h('span', { className: 'contador-taller' });
  const veredicto = h('div', { className: 'veredicto-ejec', hidden: true });
  zonaGrafo.append(veredicto);
  const mandos = h('footer', { className: 'mandos-taller' },
    contador,
    h('span', { className: 'botones-taller' }, bInicio, bAtras, bPlay, bAdelante, bFin),
    h('label', { className: 'vel-taller' }, h('span', { textContent: 'lento' }), velocidad, h('span', { textContent: 'rápido' })));
  const vel = mandos.querySelector('.vel-taller');

  const cajonReto = h('aside', { className: 'cajon-taller cajon-reto', hidden: true },
    h('h2', { textContent: 'El reto' }),
    h('div', { className: 'enunciado-taller', innerHTML: reto.enunciado }),
    reto.ejemplos.length ? h('ul', { className: 'ejemplos-taller' }, ...reto.ejemplos.map(([w, s]) => h('li', {},
      h('code', { textContent: w === '' ? '(vacía)' : w }), ' → ',
      h('b', { textContent: typeof s === 'boolean' ? (s ? 'acepta' : 'rechaza') : s === '' ? '(vacía)' : s })))) : null,
    h('div', { className: 'zona-pistas-taller' }));
  const listaReglas = h('ol', { className: 'reglas-taller' });
  const areaTexto = h('textarea', { className: 'texto-reglas', spellcheck: false, autocapitalize: 'off', autocomplete: 'off', placeholder: 'inicial: q0\nfinales: qf\nq0, 1 -> q1, X, D' });
  const erroresTexto = h('ul', { className: 'errores-texto' });
  const bCopiar = h('button', { type: 'button', className: 'b b-fantasma', textContent: 'Copiar el texto' });
  const pestana = (p, t) => { const b = h('button', { type: 'button', textContent: t }); b.dataset.p = p; return b; };
  const pLista = pestana('lista', 'Lista'), pTexto = pestana('texto', 'Texto');
  const vistaLista = h('div', {}, listaReglas), vistaTexto = h('div', { className: 'vista-texto', hidden: true }, areaTexto, erroresTexto, bCopiar,
    h('p', { className: 'ayuda-texto', textContent: 'Una regla por línea: «q0, 1 -> q1, X, D» (I izquierda, D derecha, P quedarse). El blanco es _ o □. Las líneas que empiezan por # son comentarios.' }));
  const elegirPestana = (p) => { pLista.classList.toggle('actual', p === 'lista'); pTexto.classList.toggle('actual', p === 'texto'); vistaLista.hidden = p !== 'lista'; vistaTexto.hidden = p !== 'texto'; if (p === 'texto') refrescarTexto(true); };
  pLista.addEventListener('click', () => elegirPestana('lista')); pTexto.addEventListener('click', () => elegirPestana('texto'));
  const cajonReglas = h('aside', { className: 'cajon-taller cajon-reglas', hidden: true }, h('h2', { textContent: 'Reglas' }),
    h('div', { className: 'pestanas-reglas' }, pLista, pTexto), vistaLista, vistaTexto);
  let editandoTexto = false;
  function refrescarTexto(forzar = false) { if (forzar || !editandoTexto) { areaTexto.value = escribirTexto(M); erroresTexto.replaceChildren(); } }
  areaTexto.addEventListener('input', () => {
    const { maquina, errores } = leerTexto(areaTexto.value);
    erroresTexto.replaceChildren(...errores.map((e) => h('li', { textContent: `línea ${e.linea}: ${e.mensaje}` })));
    editandoTexto = true;
    cambiar((m) => { m.M = maquina; m.pos = Object.fromEntries(Object.entries(pos).filter(([k]) => k)); });
    editandoTexto = false;
  });
  areaTexto.addEventListener('blur', () => { if (!erroresTexto.children.length) refrescarTexto(true); });
  bCopiar.addEventListener('click', () => { navigator.clipboard?.writeText(areaTexto.value); bCopiar.textContent = 'Copiado'; setTimeout(() => { bCopiar.textContent = 'Copiar el texto'; }, 1500); });
  elegirPestana('lista');
  // los cajones; en el teléfono son hojas que suben desde abajo, de una en una, con un velo detrás que las cierra
  const velo = h('div', { className: 'velo-taller' });
  const HOJAS = [[cajonReto, bReto], [cajonReglas, bReglas]];
  const abiertas = () => HOJAS.some(([c]) => !c.hidden) || herramientas.classList.contains('abierta');
  const poner = (cajon, b, si) => { cajon.hidden = !si; b.classList.toggle('actual', si); velo.classList.toggle('puesto', abiertas()); };
  const cerrarHojas = () => { herramientas.classList.remove('abierta'); for (const [c, b] of HOJAS) poner(c, b, false); };
  for (const [c, b] of HOJAS) b.addEventListener('click', () => { const si = c.hidden; if (movil.matches) { cerrarHojas(); editor?.cerrar(); } poner(c, b, si); });
  bMas.addEventListener('click', () => { const si = !herramientas.classList.contains('abierta'); cerrarHojas(); editor?.cerrar(); herramientas.classList.toggle('abierta', si); velo.classList.toggle('puesto', abiertas()); });
  velo.addEventListener('click', cerrarHojas);
  herramientas.addEventListener('click', (ev) => { if (movil.matches && ev.target.closest('.herr-grafo') && !ev.target.closest('[data-accion=rehacer]')) cerrarHojas(); });
  for (const hoja of [cajonReto, cajonReglas, herramientas]) { const x = h('button', { type: 'button', className: 'cerrar-hoja', textContent: '✕', ariaLabel: 'Cerrar' }); x.addEventListener('click', cerrarHojas); hoja.prepend(x); }
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && movil.matches) cerrarHojas(); });

  // pistas de una en una, la idea y la máquina de referencia (con aviso: sustituye la tuya, que vuelve con Ctrl+Z)
  const zonaPistas = cajonReto.querySelector('.zona-pistas-taller');
  if (reto.pistas.length) {
    let usadas = 0;
    const lista = h('ol', { className: 'pistas-taller' });
    const bPista = h('button', { type: 'button', className: 'b b-violeta b-pista-taller' });
    const pintarBoton = () => { bPista.hidden = usadas >= reto.pistas.length; bPista.textContent = `✦ Pedir una pista (${usadas + 1} de ${reto.pistas.length})`; };
    bPista.addEventListener('click', () => { lista.append(h('li', { className: 'pista-taller', innerHTML: reto.pistas[usadas] })); usadas++; pintarBoton(); });
    pintarBoton();
    const bRef = h('button', { type: 'button', className: 'b b-fantasma', textContent: 'Ver la solución' });
    bRef.dataset.accion = 'referencia';
    const solucion = h('div', { className: 'solucion-taller' });
    bRef.addEventListener('click', () => {
      const ok = h('button', { type: 'button', className: 'b b-oro', textContent: 'Sí, cargarla' });
      ok.dataset.accion = 'confirmar-referencia';
      const no = h('button', { type: 'button', className: 'b b-fantasma', textContent: 'Mejor no' });
      no.addEventListener('click', () => solucion.replaceChildren());
      ok.addEventListener('click', () => {
        cambiar((m) => { m.M = leerTexto(reto.referencia).maquina; m.pos = {}; });
        grafo.vista.fija = false; pintar({ animar: false }); if (movil.matches) cajonReto.scrollTop = cajonReto.scrollHeight;
        solucion.replaceChildren(h('h3', { textContent: 'La idea' }), h('p', { textContent: reto.idea }), h('p', { className: 'ayuda-texto', textContent: `La máquina de referencia está cargada en el grafo. ${ATRAS} vuelve a la tuya.` }));
      });
      solucion.replaceChildren(h('p', { className: 'aviso-solucion', textContent: `Se cargará una máquina que resuelve el reto en lugar de la tuya. ¿Seguro? Puedes volver a la tuya con ${ATRAS}.` }), h('div', { className: 'acciones-panel' }, ok, no));
    });
    zonaPistas.append(h('h2', { textContent: 'Pistas' }), lista, bPista, h('div', { className: 'pie-solucion' }, bRef), solucion);
  }
  const comprobador = crearComprobador({ reto, texto: () => escribirTexto(M), verEntrada: (w) => { entrada.value = w; reiniciar(); } });

  raiz.replaceChildren(h('main', { className: 'pagina-taller' }, barra, escenaCinta, zonaGrafo, mandos, velo, cajonReto, cajonReglas, comprobador.el));

  // ---------------------------------------------------------------- la ejecución
  let ej = null, temporizador = null;
  /** Los índices de las reglas que chocan (mismo estado y mismo símbolo leído). */
  const choques = () => { const v = new Map(), out = new Set(); M.reglas.forEach((r, i) => { const k = `${r.q}\u0000${r.lee}`; if (v.has(k)) { out.add(i); out.add(v.get(k)); } else v.set(k, i); }); return out; };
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
    grafo.pintar(M, pos, { activo: ej.q, regla: ri, errores: choques() });
    editor?.actualizar();
    if (animar && ri != null) grafo.pulso(ri, Math.min(520, ms() * 0.85));
    contador.innerHTML = `paso <b>${ej.k}</b> · estado <b>${ej.q ?? '—'}</b> · lee <b>${sim(ej.cinta.get(ej.pos) ?? BLANCO)}</b>`;
    if (!Object.keys(pos).length) frase.innerHTML = 'La máquina aún no tiene estados. Empieza con <b class="c">＋ Estado</b>.';
    else if (ej.problemas.length) frase.innerHTML = `<span class="rj">No se puede ejecutar:</span> ${ej.problemas[0]}`;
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
    bDeshacer.disabled = !deshacer.length; bRehacer.disabled = !rehacer.length;
    bAdelante.disabled = bFin.disabled = !!ej.problemas.length || (ej.hist && ej.k >= ej.hist.length);
    bPlay.disabled = !!ej.problemas.length;
    listaReglas.replaceChildren(...M.reglas.map((r, i) => h('li', { className: i === ri ? 'activo' : '' },
      h('span', { textContent: r.q }), h('span', { textContent: sim(r.lee) }), h('span', { className: 'flechita', textContent: '→' }),
      h('span', { textContent: r.a }), h('span', { textContent: sim(r.escribe) }), h('span', { textContent: { [-1]: 'I', 1: 'D', 0: 'P' }[r.mueve] }))));
  }

  bComprobar.addEventListener('click', () => { parar(); comprobador.comprobar(); });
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
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z' && !ev.shiftKey) { ev.preventDefault(); deshacerUno(); return; }
    if ((ev.ctrlKey || ev.metaKey) && (ev.key.toLowerCase() === 'y' || (ev.key.toLowerCase() === 'z' && ev.shiftKey))) { ev.preventDefault(); rehacerUno(); return; }
    if (ev.key === 'ArrowRight') { parar(); adelante(); } else if (ev.key === 'ArrowLeft') { parar(); atras(); } else if (ev.key === ' ') { ev.preventDefault(); play(); }
  });

  // ---------------------------------------------------------------- el editor y el arranque
  /** Los símbolos que se ofrecen como fichas: los del reto, los de la entrada y los que ya usa la máquina. */
  const simbolos = () => [...new Set([...(reto.alfabeto || '01'), ...entrada.value, ...M.reglas.flatMap((r) => [r.lee, r.escribe])])].filter((c) => c !== BLANCO && c !== ' ' && c !== '□');
  editor = montarEditor({ grafo, zona: zonaGrafo, M: () => M, pos: () => pos, simbolos, dePie, cambiar, repintar: () => pintar({ animar: false }),
    mover: (id, p) => { pos = { ...pos, [id]: p }; grafo.pintar(M, pos, { activo: ej?.q, errores: choques() }); } });
  bOrdenar.addEventListener('click', () => { grafo.vista.fija = false; cambiar((m) => { m.pos = {}; }); });
  bEncuadrar.addEventListener('click', () => { grafo.vista.fija = false; pintar({ animar: false }); });
  zonaGrafo.querySelector('.construir-grafo').append(bDeshacer, bMas);
  // la velocidad y la guía van en la hoja «⋯» del teléfono y en su sitio de siempre en lo demás
  const bGuia = zonaGrafo.querySelector('[data-accion=guia]');
  const repartir = () => { grafo.vista.movil = movil.matches; if (movil.matches) herramientas.append(bGuia, vel); else { cerrarHojas(); bDeshacer.before(bGuia); mandos.append(vel); } };
  repartir(); movil.addEventListener('change', () => { repartir(); grafo.vista.fija = false; if (ej) pintar({ animar: false }); });
  new ResizeObserver(() => { if (movil.matches && ej) grafo.encuadrar(pos, ej.q); }).observe(zonaGrafo);
  vigilarTeclado();
  let guardada = null;
  if (!referencia) try { guardada = localStorage.getItem(CLAVE); } catch { /* sin almacén */ }
  if (referencia && reto.referencia) cambiar((m) => { m.M = leerTexto(reto.referencia).maquina; m.pos = {}; }, { deshacible: false });
  else if (guardada) { restaurar(guardada); reiniciar(); refrescarTexto(); }
  else reiniciar();
  return {
    reto, maquina: () => M, texto: () => escribirTexto(M), cargarTexto,
    entrada: (w) => { entrada.value = w; reiniciar(); },
    estado: () => ({ k: ej.k, q: ej.q, pos: ej.pos, cinta: textoCinta(ej.cinta), fin: ej.hist && ej.k >= ej.hist.length ? ej.res.fin : null }),
    irA, adelante, atras, play, parar,
    _interno: { grafo, pos: () => pos, setPos: (p) => { pos = p; }, reiniciar, repintar: () => pintar({ animar: false }), M: () => M, setM: (m) => { M = m; } },
  };
}
