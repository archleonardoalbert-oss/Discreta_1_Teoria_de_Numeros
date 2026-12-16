// Dónde te quedaste: el último sitio visitado (parada y etapa, ejercicio o pregunta de examen) y las paradas que
// terminaste. Lo lee la portada para ofrecer «Continuar». Vive en el navegador, como el progreso de los retos.
import { almacenSeguro } from './progreso.js';

const SITIO = 'ars-ultimo-sitio', TERMINADAS = 'ars-paradas-terminadas';
// solo páginas del curso, relativas a combinatoria/ (sin esquema, sin «//», sin subir de carpeta, sin «/» inicial)
const RELATIVA = /^[a-z][a-z0-9-]*\.html(?:[?#][^\s]*)?$/i;

export function crearUltimo(almacen = almacenSeguro()) {
  const leerJSON = (k) => { try { return JSON.parse(almacen.getItem(k)); } catch { return null; } };
  const escribir = (k, v) => { try { almacen.setItem(k, JSON.stringify(v)); } catch { /* sin almacén: no se recuerda */ } };
  return {
    registrar({ url, titulo, detalle = '' }) {
      if (typeof url !== 'string' || !RELATIVA.test(url) || !titulo) return;
      escribir(SITIO, { url, titulo: String(titulo), detalle: String(detalle), t: Date.now() });
    },
    leer() {
      const r = leerJSON(SITIO);
      return r && typeof r.url === 'string' && RELATIVA.test(r.url) && r.titulo ? r : null;
    },
    terminar(paradaId) {
      const s = this.terminadas();
      if (s.has(paradaId)) return;
      s.add(paradaId);
      escribir(TERMINADAS, [...s]);
    },
    terminadas() {
      const l = leerJSON(TERMINADAS);
      return new Set(Array.isArray(l) ? l.filter((x) => typeof x === 'string') : []);
    },
  };
}
