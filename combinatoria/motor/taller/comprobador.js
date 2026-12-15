// El panel de «Comprobar»: lanza el Worker, enciende la cuadrícula de pruebas y explica el primer fallo.
import { h } from '../concepto.js';

const MAX_CASILLAS = 200;
const RESUELTOS = 'taller-resueltos';
export const resueltos = () => { try { return new Set(JSON.parse(localStorage.getItem(RESUELTOS) ?? '[]')); } catch { return new Set(); } };
const marcarResuelto = (id) => { try { const s = resueltos(); s.add(id); localStorage.setItem(RESUELTOS, JSON.stringify([...s])); } catch { /* sin almacén */ } };

/** opciones: { reto, texto(), verEntrada(w) }. Devuelve { el, comprobar() }. */
export function crearComprobador({ reto, texto, verEntrada }) {
  const el = h('div', { className: 'panel-comprobar', hidden: true, role: 'dialog', ariaLabel: 'Comprobar' });
  let trabajador = null;
  const cerrar = () => { el.hidden = true; trabajador?.terminate(); trabajador = null; };
  const casillas = (total) => {
    const n = Math.min(total, MAX_CASILLAS);
    return Array.from({ length: n }, (_, k) => ({ desde: Math.floor((k * total) / n), hasta: Math.floor(((k + 1) * total) / n) }));
  };
  function pintarCuadricula(grupos, hechas, fallo = null) {
    return h('div', { className: 'pruebas' }, ...grupos.map((g, k) => {
      const i = h('i');
      if (fallo != null && fallo >= g.desde && fallo < g.hasta) i.className = 'no';
      else if (g.hasta <= hechas) { i.className = 'ok'; i.style.transitionDelay = `${k * 5}ms`; }
      return i;
    }));
  }

  function comprobar() {
    cerrar();
    el.className = 'panel-comprobar en-curso'; el.hidden = false;
    el.replaceChildren(h('h3', { textContent: 'Comprobando…' }));
    let grupos = [];
    trabajador = new Worker(new URL('./trabajador.js', import.meta.url), { type: 'module' });
    trabajador.onmessage = ({ data }) => {
      if (data.tipo === 'inicio') { grupos = casillas(data.total); el.replaceChildren(h('h3', { textContent: `Comprobando ${data.total} entradas…` }), pintarCuadricula(grupos, 0)); }
      else if (data.tipo === 'avance') el.replaceChildren(h('h3', { textContent: `Comprobando… ${data.hechas} de ${data.total}` }), pintarCuadricula(grupos, data.hechas));
      else if (data.tipo === 'fin') { trabajador.terminate(); trabajador = null; mostrar(data.res, grupos); }
    };
    trabajador.postMessage({ id: reto.id, texto: texto() });
    trabajador.onerror = (e) => { el.className = 'panel-comprobar fallo'; el.replaceChildren(h('h3', { textContent: 'No se pudo comprobar' }), h('p', { textContent: e.message })); };
  }

  function mostrar(res, grupos) {
    const seguir = h('button', { type: 'button', className: 'b b-fantasma', textContent: 'Seguir editando' });
    seguir.addEventListener('click', cerrar);
    if (res.error) {
      el.className = 'panel-comprobar fallo';
      el.replaceChildren(h('h3', { textContent: 'La máquina aún no se puede ejecutar' }), h('p', { className: 'porque', textContent: res.error }), h('div', { className: 'acciones-panel' }, seguir));
      return;
    }
    if (!res.fallo) {
      marcarResuelto(reto.id);
      el.className = 'panel-comprobar aprobado';
      el.replaceChildren(h('h3', { textContent: `Todas las pruebas pasan: ${res.total} de ${res.total}` }), pintarCuadricula(grupos, res.total),
        h('p', { className: 'porque', textContent: 'Reto resuelto. Queda marcado en la lista de retos.' }),
        h('div', { className: 'acciones-panel' }, h('a', { className: 'b b-oro', href: 'taller.html', textContent: 'Ir a la lista de retos' }), seguir));
      return;
    }
    const f = res.fallo, ver = h('button', { type: 'button', className: 'b b-oro', textContent: '▶ Ver esta ejecución paso a paso' });
    ver.dataset.accion = 'ver';
    ver.addEventListener('click', () => { cerrar(); verEntrada(f.entrada); });
    const vacia = (s) => (s === '' ? '(vacía)' : s);
    el.className = 'panel-comprobar fallo';
    el.replaceChildren(h('h3', { textContent: `Falla en la prueba ${f.indice + 1} de ${res.total}` }), pintarCuadricula(grupos, f.indice, f.indice),
      h('dl', { className: 'comparacion' },
        h('dt', { textContent: 'Entrada' }), h('dd', { className: 'mono', textContent: vacia(f.entrada) }),
        h('dt', { textContent: 'Esperaba' }), h('dd', { className: 'mono bien', textContent: vacia(f.esperado) }),
        h('dt', { textContent: reto.tipo === 'calcular' ? 'Tu máquina dejó' : 'Tu máquina' }), h('dd', { className: 'mono mal', textContent: vacia(f.obtenido) }),
        h('dt', { textContent: 'Por qué' }), h('dd', { textContent: f.motivo })),
      h('div', { className: 'acciones-panel' }, ver, seguir));
  }
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
  return { el, comprobar, cerrar };
}
