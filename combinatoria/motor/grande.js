// «En grande»: una película o una escena llena la pantalla del teléfono. Con el teléfono de pie se gira un cuarto de
// vuelta; al ponerlo apaisado entra sola. Donde el navegador lo permite, además se quitan sus barras.
const boton = (clase, dentro, nombre) => { const b = document.createElement('button'); b.type = 'button'; b.className = clase; b.innerHTML = dentro; b.setAttribute('aria-label', nombre); return b; };
let abierto = null; // solo puede haber una a la vez

export function crearGrande(nodo, { alCambiar = null } = {}) {
  const apaisado = matchMedia('(orientation: landscape) and (max-height: 500px)'), dePie = matchMedia('(orientation: portrait)');
  const abrirBoton = boton('peli-grande', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 20h5v-5M4 4l6 6M20 20l-6-6"/></svg><span>En grande</span>', 'Ver en grande');
  const cerrarBoton = boton('peli-cerrar', '✕', 'Salir de la vista en grande');
  let por = null; // quién la abrió: 'boton' o 'giro'
  const girar = () => nodo.classList.toggle('girada', por !== null && dePie.matches);
  const seVe = () => { if (!nodo.isConnected) return false; const r = nodo.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight; };

  function poner(quien) {
    if (por === quien || (quien === 'giro' && (por || abierto))) return;
    if (quien && abierto) abierto.salir();
    const habia = por; por = quien; abierto = quien ? api : null;
    nodo.classList.toggle('grande', quien !== null); document.documentElement.classList.toggle('en-grande', quien !== null);
    girar(); alCambiar?.(quien !== null);
    if (quien === 'boton') {
      document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
      history.pushState({ ...history.state, grande: true }, ''); // así el gesto de «atrás» del teléfono la cierra
    } else if (habia === 'boton' && document.fullscreenElement) { screen.orientation?.unlock?.(); document.exitFullscreen().catch(() => {}); }
  }
  function salir() { if (por === 'boton' && history.state?.grande) history.back(); poner(null); }
  /** Mira cómo está el teléfono: apaisado y con esto a la vista, entra; al volver a ponerlo de pie, sale. */
  function ajustar() { girar(); if (apaisado.matches) { if (seVe()) poner('giro'); } else if (por === 'giro') poner(null); }

  const alSalirDePantalla = () => { if (!document.fullscreenElement && por === 'boton') salir(); };
  const alVolverAtras = () => { if (por === 'boton') poner(null); };
  apaisado.addEventListener('change', ajustar); dePie.addEventListener('change', ajustar);
  document.addEventListener('fullscreenchange', alSalirDePantalla); addEventListener('popstate', alVolverAtras);
  abrirBoton.addEventListener('click', (ev) => { ev.stopPropagation(); poner('boton'); });
  cerrarBoton.addEventListener('click', (ev) => { ev.stopPropagation(); salir(); });

  const api = {
    abrirBoton, cerrarBoton, salir, ajustar, abierta: () => por !== null,
    destruir() { poner(null); apaisado.removeEventListener('change', ajustar); dePie.removeEventListener('change', ajustar); document.removeEventListener('fullscreenchange', alSalirDePantalla); removeEventListener('popstate', alVolverAtras); },
  };
  return api;
}

/** Le pone los dos botones a una escena de examen o de práctica: `caja` es todo lo que se agranda; el de abrir va con los mandos, no encima del dibujo. */
export function escenaEnGrande(caja) {
  const g = crearGrande(caja);
  caja.classList.add('con-grande'); caja.append(g.cerrarBoton); caja.querySelector('.escena-controles').append(g.abrirBoton);
  return g;
}
