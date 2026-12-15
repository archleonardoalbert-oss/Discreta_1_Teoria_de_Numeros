// La cinta del escenario, en DOM: casillas grandes, el cabezal fijo en el centro con el estado encima, y la cinta
// que se desliza bajo él. La casilla recién escrita destella en rosa.
import { BLANCO } from '../../nucleo/taller.js';

const VISIBLES = 21, MEDIO = (VISIBLES - 1) / 2;

export function crearCinta(contenedor) {
  const tira = document.createElement('div');
  tira.className = 'tira-cinta';
  const celdas = Array.from({ length: VISIBLES }, () => { const c = document.createElement('span'); c.className = 'celda-cinta'; tira.append(c); return c; });
  const cabezal = document.createElement('div');
  cabezal.className = 'cabezal-cinta';
  const chip = document.createElement('span');
  chip.className = 'estado-cabezal';
  const tri = document.createElement('span');
  tri.className = 'punta-cabezal';
  cabezal.append(chip, tri);
  const marco = document.createElement('div');
  marco.className = 'marco-cinta';
  marco.append(tira);
  contenedor.append(cabezal, marco);

  /** Dibuja la cinta con el cabezal en `pos`. `desliza` (−1, 0, +1) anima de dónde viene; `escrita` = posición recién escrita. */
  function mostrar(cinta, pos, q, { desliza = 0, escrita = null, animar = true } = {}) {
    celdas.forEach((c, i) => {
      const p = pos + i - MEDIO, s = cinta.get(p) ?? BLANCO;
      c.textContent = s;
      c.classList.toggle('blanco', s === BLANCO);
      c.classList.toggle('bajo-cabezal', i === MEDIO);
      c.classList.toggle('escrita', p === escrita);
      c.dataset.pos = String(p);
    });
    chip.textContent = q ?? '—';
    if (animar && desliza) {
      tira.style.transition = 'none';
      tira.style.transform = `translateX(calc(${desliza} * var(--paso-celda)))`;
      void tira.offsetWidth;
      tira.style.transition = '';
      tira.style.transform = 'translateX(0)';
    }
    if (animar && escrita != null) {
      const c = celdas[escrita - pos + MEDIO];
      if (c) { c.classList.remove('destello'); void c.offsetWidth; c.classList.add('destello'); }
    }
  }
  return { mostrar, elemento: marco };
}
