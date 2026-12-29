// La solución de un ejercicio o de una pregunta de examen. Si trae animación, cada paso del razonamiento tiene su paso
// en la escena (animacion.pasos[i] ↔ solucion[i]): tocar un paso lleva la animación a él, y avanzar la animación
// resalta el paso que se está viendo. Empieza oculta; mostrar() la enseña y monta la animación la primera vez.
// `texto` y `animacion` son sus dos partes, por si el llamador quiere colocarlas en sitios distintos.
import { montarEscena } from './escena.js';
import { escenaEnGrande } from './grande.js';
import { h, pintarTex } from './concepto.js';

const html = (tag, t, clase) => h(tag, { innerHTML: t ?? '', className: clase });
const pasoSol = (p) => h('li', {}, html('div', p.texto, 'texto'), p.porque ? html('div', p.porque, 'porque') : null);

export function montarSolucion({ solucion, animacion = null, respuesta = null, tecnica = null, id = '', alCambiar = null }) {
  if (animacion && animacion.pasos.length !== solucion.length) throw new Error(`${id}: la animación tiene ${animacion.pasos.length} pasos y la solución ${solucion.length}`);
  const lista = h('ol', { className: 'razonamiento' }, solucion.map(pasoSol));
  const cola = [respuesta ? h('p', { className: 'respuesta-final', innerHTML: `Respuesta: ${respuesta}` }) : '', tecnica ? html('p', `<b>Lo que te llevas:</b> ${tecnica}`, 'tecnica-ej') : ''];
  let el, texto, animacionEl = null, montarAnimacion = null;
  if (animacion) {
    const zona = h('div', { className: 'escena-lienzo' }), leyenda = h('div', { className: 'pasos-lista' }), controles = h('div', { className: 'escena-controles' });
    const encaje = h('div', { className: 'encaje encaje-practica' }, zona);
    encaje.style.setProperty('--ratio', String(animacion.W / animacion.H));
    const pista = h('p', { className: 'pista-sincronia', textContent: 'Toca un paso de la solución para verlo; ◀ ▶ recorren la animación.' });
    texto = h('div', { className: 'sol-texto' }, lista, ...cola);
    animacionEl = h('div', { className: 'sol-animacion' }, encaje, leyenda, controles, pista);
    escenaEnGrande(animacionEl);
    el = h('div', { className: 'solucion-ej solucion-sincronizada', hidden: true }, texto, animacionEl);
    const items = [...lista.children];
    montarAnimacion = () => {
      const marcar = (api) => {
        const i = api.estado().paso;
        items.forEach((li, j) => { li.classList.toggle('actual', j === i); li.classList.toggle('visto', j < i); });
        alCambiar?.(api);
      };
      const api = montarEscena(zona, animacion, { textos: leyenda, controles, teclado: false, alCambiar: marcar });
      items.forEach((li, j) => { li.tabIndex = 0; li.addEventListener('click', () => api.irA(j)); li.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); api.irA(j); } }); });
      marcar(api);
    };
  } else {
    texto = h('div', { className: 'sol-texto' }, lista, ...cola);
    el = h('div', { className: 'solucion-ej', hidden: true }, texto);
  }
  let mostrada = false;
  return {
    el, texto, animacion: animacionEl,
    // las partes pueden haberse movido a otros contenedores: se pintan las dos, estén donde estén
    mostrar() {
      if (mostrada) return;
      mostrada = true; el.hidden = false; pintarTex(texto); if (animacionEl) pintarTex(animacionEl);
      if (montarAnimacion) { montarAnimacion(); montarAnimacion = null; }
    },
  };
}
