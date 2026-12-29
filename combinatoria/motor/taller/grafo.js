// El grafo de estados del taller, en SVG: nodos (estados), flechas con sus reglas «lee:escribe,M» apiladas, lazos
// para las reglas que no cambian de estado, y un punto de luz que recorre la flecha de la regla que se está usando.

const NS = 'http://www.w3.org/2000/svg';
export const R = 30;
const LETRA = { [-1]: 'I', 1: 'D', 0: 'P' };
export const etiquetaRegla = (r) => `${r.lee}:${r.escribe},${LETRA[r.mueve]}`;
const el = (tag, attrs = {}, ...hijos) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v); e.append(...hijos); return e; };

/** Todos los estados que aparecen en la máquina, en orden de aparición (el inicial primero). */
export function estadosDe(M, extra = []) {
  const s = new Set([...(M.inicial ? [M.inicial] : []), ...extra]);
  for (const r of M.reglas) { s.add(r.q); s.add(r.a); }
  for (const f of M.finales) s.add(f);
  return [...s];
}

/**
 * Coloca por capas desde el inicial (recorrido en anchura); lo que no se alcanza va a la última capa.
 * Las capas avanzan hacia la derecha o, en un teléfono de pie, hacia abajo.
 */
export function colocar(M, previas = {}, { dePie = false } = {}) {
  const pos = {}, estados = estadosDe(M, Object.keys(previas));
  const nivel = new Map(), orden = [];
  if (M.inicial) { nivel.set(M.inicial, 0); orden.push(M.inicial); }
  for (let i = 0; i < orden.length; i++) for (const r of M.reglas) if (r.q === orden[i] && !nivel.has(r.a)) { nivel.set(r.a, nivel.get(r.q) + 1); orden.push(r.a); }
  const ultimo = Math.max(0, ...nivel.values());
  for (const s of estados) if (!nivel.has(s)) { nivel.set(s, ultimo + 1); orden.push(s); }
  const capas = new Map();
  for (const s of orden) { const n = nivel.get(s); if (!capas.has(n)) capas.set(n, []); capas.get(n).push(s); }
  for (const [n, lista] of capas) lista.forEach((s, i) => { const l = (i - (lista.length - 1) / 2) * 150; pos[s] = previas[s] ?? (dePie ? [300 + l, 160 + n * 170] : [160 + n * 210, 300 + l]); });
  return relajar(M, pos, new Set(Object.keys(previas)), dePie ? 1 : 0);
}

/**
 * Reajuste por fuerzas a partir de las capas: los estados se repelen y cada flecha tira como un muelle de 200;
 * un tirón suave hacia su capa mantiene el sentido de avance (`eje`: 0 a la derecha, 1 hacia abajo). Los fijados no se mueven.
 */
function relajar(M, pos, fijos, eje) {
  const ids = Object.keys(pos).filter((s) => !fijos.has(s));
  if (ids.length < 5) return pos;
  const base = Object.fromEntries(ids.map((s) => [s, pos[s][eje]]));
  const aristas = [...new Set(M.reglas.filter((r) => r.q !== r.a).map((r) => [r.q, r.a].sort().join('\u0000')))].map((k) => k.split('\u0000'));
  const todos = Object.keys(pos);
  for (let it = 0; it < 260; it++) {
    const f = Object.fromEntries(todos.map((s) => [s, [0, 0]]));
    for (let i = 0; i < todos.length; i++) for (let j = i + 1; j < todos.length; j++) {
      const a = pos[todos[i]], b = pos[todos[j]], dx = a[0] - b[0], dy = a[1] - b[1], d2 = Math.max(dx * dx + dy * dy, 100), d = Math.sqrt(d2), k = 22000 / d2;
      f[todos[i]][0] += (dx / d) * k; f[todos[i]][1] += (dy / d) * k; f[todos[j]][0] -= (dx / d) * k; f[todos[j]][1] -= (dy / d) * k;
    }
    for (const [u, v] of aristas) {
      const a = pos[u], b = pos[v], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, k = (d - 190) * 0.08;
      f[u][0] += (dx / d) * k; f[u][1] += (dy / d) * k; f[v][0] -= (dx / d) * k; f[v][1] -= (dy / d) * k;
    }
    const t = 1 - it / 260;
    for (const s of ids) {
      f[s][eje] += (base[s] - pos[s][eje]) * 0.05;
      const lim = 24 * t + 2;
      pos[s] = [pos[s][0] + Math.max(-lim, Math.min(lim, f[s][0])), pos[s][1] + Math.max(-lim, Math.min(lim, f[s][1]))];
    }
  }
  return pos;
}

/** Las flechas: una por pareja (origen, destino), con todas sus reglas. */
export function flechasDe(M) {
  const m = new Map();
  M.reglas.forEach((r, i) => { const k = `${r.q}\u0000${r.a}`; if (!m.has(k)) m.set(k, { de: r.q, a: r.a, reglas: [] }); m.get(k).reglas.push({ ...r, i }); });
  return [...m.values()];
}

const RUMBO = { derecha: 0, abajo: Math.PI / 2, izquierda: Math.PI, arriba: -Math.PI / 2 };
/** El primer lado de `lados` sin flechas cerca o, si no hay ninguno, el más despejado. */
export function ladoLibre(id, pos, flechas, lados) {
  const [x, y] = pos[id], rumbos = flechas.filter((f) => f.de !== f.a && (f.de === id || f.a === id) && pos[f.de] && pos[f.a]).map((f) => { const [u, v] = pos[f.de === id ? f.a : f.de]; return Math.atan2(v - y, u - x); });
  const hueco = (l) => Math.min(Math.PI, ...rumbos.map((r) => { const d = Math.abs(r - RUMBO[l]) % (2 * Math.PI); return Math.min(d, 2 * Math.PI - d); }));
  return lados.find((l) => hueco(l) > 0.95) ?? lados.reduce((m, l) => (hueco(l) > hueco(m) ? l : m));
}

/**
 * Geometría de una flecha: el camino SVG, dónde va la etiqueta y hacia dónde se apilan las líneas.
 * En el teléfono (`movil`) el lazo sale por `lado` y las etiquetas de las flechas verticales van a un costado.
 */
export function geometria(f, pos, hayVuelta, { movil = false, lado: ladoLazo = 'arriba' } = {}) {
  const [x1, y1] = pos[f.de], [x2, y2] = pos[f.a];
  if (f.de === f.a && ladoLazo === 'abajo') return { d: `M ${x1 - 13} ${y1 + R - 3} C ${x1 - 52} ${y1 + 112}, ${x1 + 52} ${y1 + 112}, ${x1 + 13} ${y1 + R - 3}`, lx: x1, ly: y1 + 108, arriba: false };
  if (f.de === f.a && ladoLazo !== 'arriba') {
    const s = ladoLazo === 'derecha' ? 1 : -1;
    return { d: `M ${x1 + s * (R - 3)} ${y1 - 13} C ${x1 + s * 104} ${y1 - 48}, ${x1 + s * 104} ${y1 + 48}, ${x1 + s * (R - 3)} ${y1 + 13}`, lx: x1 + s * 90, ly: y1, arriba: false, ancla: s > 0 ? 'start' : 'end' };
  }
  if (f.de === f.a) {
    return { d: `M ${x1 - 13} ${y1 - R + 3} C ${x1 - 52} ${y1 - 112}, ${x1 + 52} ${y1 - 112}, ${x1 + 13} ${y1 - R + 3}`, lx: x1, ly: y1 - 96, arriba: true };
  }
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const curva = hayVuelta ? 34 : 0;
  const cx = (x1 + x2) / 2 + nx * curva * 2, cy = (y1 + y2) / 2 + ny * curva * 2;
  const recorte = (x, y, hx, hy, r) => { const l = Math.hypot(hx - x, hy - y) || 1; return [x + ((hx - x) / l) * r, y + ((hy - y) / l) * r]; };
  const [sx, sy] = recorte(x1, y1, cx, cy, R + 2), [ex, ey] = recorte(x2, y2, cx, cy, R + 6);
  const mx = 0.25 * sx + 0.5 * cx + 0.25 * ex, my = 0.25 * sy + 0.5 * cy + 0.25 * ey;
  const lado = curva ? 1 : (ny < 0 ? -1 : 1);
  const arriba = (ny * lado) < 0;
  const d = `M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`;
  if (movil && Math.abs(nx) > 0.6) return { d, lx: mx + nx * 12 * lado, ly: my, arriba: false, ancla: nx * lado < 0 ? 'end' : 'start' };
  return { ancla: 'middle', d, lx: mx + nx * 12 * lado, ly: my + ny * 12 * lado + (arriba ? -6 : 16), arriba };
}

/**
 * Monta el grafo en `contenedor`. Devuelve { svg, capa, pintar(M, pos, { activo, regla }), pulso(i, ms), vista }.
 * `regla` es el índice de la regla activa (para iluminar su flecha y su línea de etiqueta).
 */
export function crearGrafo(contenedor) {
  const defs = el('defs', {},
    el('marker', { id: 'punta', viewBox: '0 0 10 10', refX: '8.5', refY: '5', markerWidth: '12', markerHeight: '12', markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' }, el('path', { d: 'M0 0L10 5L0 10z', class: 'punta' })),
    el('marker', { id: 'punta-activa', viewBox: '0 0 10 10', refX: '8.5', refY: '5', markerWidth: '14', markerHeight: '14', markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' }, el('path', { d: 'M0 0L10 5L0 10z', class: 'punta activa' })),
    // región fija y grande: con la región relativa, una flecha recta (alto 0) desaparecería
    el('filter', { id: 'brillo', filterUnits: 'userSpaceOnUse', x: '-20000', y: '-20000', width: '40000', height: '40000' }, el('feGaussianBlur', { stdDeviation: '5', result: 'b' }), el('feMerge', {}, el('feMergeNode', { in: 'b' }), el('feMergeNode', { in: 'SourceGraphic' }))));
  const capa = el('g', { class: 'capa-grafo' });
  const svg = el('svg', { class: 'grafo-taller', viewBox: '0 0 1000 600', preserveAspectRatio: 'xMidYMid meet' }, defs, capa);
  contenedor.append(svg);
  const vista = { x: 0, y: 0, w: 1000, h: 600, fija: false, movil: false };
  let caminos = new Map(), viaje = 0;
  const poner = () => svg.setAttribute('viewBox', `${vista.x} ${vista.y} ${vista.w} ${vista.h}`);

  /** En el teléfono: lo dibujado, ceñido a la pantalla; si no cabe con letra legible, se sigue al estado activo. */
  function encuadrarMovil(pos, activo) {
    const z = svg.getBoundingClientRect(), b = capa.getBBox(), margen = 20;
    if (!z.width || !z.height) return;
    const esc = Math.max(0.78, Math.min(1.2, z.width / (b.width + 2 * margen), z.height / (b.height + 2 * margen)));
    const w = z.width / esc, h = z.height / esc, [ax, ay] = pos[activo] ?? [b.x + b.width / 2, b.y + b.height / 2];
    const eje = (a, largo, total, c) => (total >= largo ? a + largo / 2 - total / 2 : Math.max(a, Math.min(a + largo - total, c - total / 2)));
    const x = eje(b.x - margen, b.width + 2 * margen, w, ax), y = eje(b.y - margen, b.height + 2 * margen, h, ay);
    cancelAnimationFrame(viaje);
    const x0 = vista.x, y0 = vista.y, t0 = performance.now(), igual = Math.abs(vista.w - w) < 1 && Math.abs(vista.h - h) < 1;
    Object.assign(vista, { w, h });
    if (!igual || Math.hypot(x - x0, y - y0) < 1) { Object.assign(vista, { x, y }); poner(); return; }
    const paso = (t) => { const f = Math.max(0, Math.min(1, (t - t0) / 260)), s = 1 - (1 - f) ** 3; if (vista.fija) return; vista.x = x0 + (x - x0) * s; vista.y = y0 + (y - y0) * s; poner(); if (f < 1) viaje = requestAnimationFrame(paso); };
    viaje = requestAnimationFrame(paso);
  }

  function encuadrar(pos, activo = null) {
    if (vista.fija) return;
    if (vista.movil && Object.keys(pos).length) { encuadrarMovil(pos, activo); return; }
    const ps = Object.values(pos);
    if (!ps.length) { Object.assign(vista, { x: 0, y: 0, w: 1000, h: 600 }); }
    else {
      const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]);
      const x0 = Math.min(...xs) - 130, x1 = Math.max(...xs) + 130, y0 = Math.min(...ys) - 150, y1 = Math.max(...ys) + 110;
      const w = Math.max(700, x1 - x0), h = Math.max(380, y1 - y0);
      Object.assign(vista, { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h });
    }
    poner();
  }

  function pintar(M, pos, { activo = null, regla = null, seleccion = null, errores = new Set() } = {}) {
    capa.replaceChildren();
    caminos = new Map();
    const flechas = flechasDe(M), pares = new Set(flechas.map((f) => `${f.de}\u0000${f.a}`));
    const gFlechas = el('g', { class: 'flechas' }), gEtiquetas = el('g', { class: 'etiquetas' }), gNodos = el('g', { class: 'nodos' });
    // flecha de inicio
    if (M.inicial && pos[M.inicial]) {
      const [x, y] = pos[M.inicial], sobre = vista.movil && ladoLibre(M.inicial, pos, flechas, ['arriba', 'izquierda']) === 'arriba';
      gFlechas.append(el('path', { d: sobre ? `M ${x} ${y - R - 46} L ${x} ${y - R - 6}` : `M ${x - R - 62} ${y} L ${x - R - 6} ${y}`, class: 'flecha inicio', 'marker-end': 'url(#punta)' }));
    }
    for (const f of flechas) {
      if (!pos[f.de] || !pos[f.a]) continue;
      const lado = vista.movil && f.de === f.a ? ladoLibre(f.de, pos, flechas, f.de === M.inicial ? ['derecha', 'izquierda', 'abajo'] : ['derecha', 'arriba', 'izquierda', 'abajo']) : 'arriba';
      const g = geometria(f, pos, f.de !== f.a && pares.has(`${f.a}\u0000${f.de}`), { movil: vista.movil, lado });
      const act = f.reglas.some((r) => r.i === regla), sel = seleccion?.tipo === 'flecha' && seleccion.de === f.de && seleccion.a === f.a;
      const camino = el('path', { d: g.d, class: `flecha${act ? ' activo' : ''}${sel ? ' sel' : ''}`, 'marker-end': `url(#${act ? 'punta-activa' : 'punta'})`, 'data-de': f.de, 'data-a': f.a });
      gFlechas.append(el('path', { d: g.d, class: 'flecha-toque', 'data-de': f.de, 'data-a': f.a }), camino);
      for (const r of f.reglas) caminos.set(r.i, camino);
      const n = f.reglas.length, alto = vista.movil ? 19 : 17, medio = g.ancla && g.ancla !== 'middle' ? 5 - ((n - 1) * alto) / 2 : 0;
      const t = el('text', { x: g.lx, y: g.ly, class: 'etiqueta', 'text-anchor': g.ancla ?? 'middle', 'data-de': f.de, 'data-a': f.a });
      f.reglas.forEach((r, j) => {
        const dy = g.arriba ? -(n - 1 - j) * alto : medio + j * alto;
        t.append(el('tspan', { x: g.lx, y: g.ly + dy, class: `${r.i === regla ? 'activo' : ''}${errores.has(r.i) ? ' choque' : ''}`, 'data-i': r.i }, etiquetaRegla(r)));
      });
      gEtiquetas.append(t);
    }
    for (const s of estadosDe(M, Object.keys(pos))) {
      if (!pos[s]) continue;
      const [x, y] = pos[s], fin = M.finales.includes(s), act = s === activo, sel = seleccion?.tipo === 'estado' && seleccion.id === s;
      const g = el('g', { class: `nodo${fin ? ' final' : ''}${act ? ' activo' : ''}${sel ? ' sel' : ''}${s === M.inicial ? ' inicial' : ''}`, 'data-estado': s, transform: `translate(${x} ${y})` });
      if (act) g.append(el('circle', { r: R + 14, class: 'halo' }));
      g.append(el('circle', { r: R, class: 'disco' }));
      if (fin) g.append(el('circle', { r: R - 6, class: 'aro' }));
      g.append(el('text', { class: 'nombre', 'text-anchor': 'middle', dy: '0.35em' }, s.length > 6 ? `${s.slice(0, 5)}…` : s));
      gNodos.append(g);
    }
    capa.append(gFlechas, gEtiquetas, gNodos);
    encuadrar(pos, activo);
  }

  /** Un punto de luz recorre la flecha de la regla i durante `ms` milisegundos. */
  function pulso(i, ms = 500) {
    const camino = caminos.get(i);
    if (!camino || ms < 60) return;
    const punto = el('circle', { r: 6, class: 'pulso' });
    capa.append(punto);
    const L = camino.getTotalLength(), t0 = performance.now();
    const paso = (t) => {
      const f = Math.min(1, (t - t0) / ms), p = camino.getPointAtLength(L * (1 - (1 - f) ** 2));
      punto.setAttribute('cx', p.x); punto.setAttribute('cy', p.y); punto.setAttribute('opacity', String(f < 0.85 ? 1 : (1 - f) / 0.15));
      if (f < 1 && punto.isConnected) requestAnimationFrame(paso); else punto.remove();
    };
    requestAnimationFrame(paso);
  }

  return { svg, capa, vista, pintar, pulso, encuadrar };
}
