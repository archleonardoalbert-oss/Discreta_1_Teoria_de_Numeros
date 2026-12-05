// Recorrer una escena entera con todas sus entradas: cada paso dibuja, sin textos fuera del lienzo ni caracteres de control.
import assert from 'node:assert/strict';
import { recorrerEstados } from '../combinatoria/motor/escena.js';
import { cajaAprox } from '../combinatoria/motor/primitivas.js';

export function combinacionesDeEntradas(def) {
  const ent = def.entradas ?? [];
  let out = [{}];
  for (const d of ent) {
    const vals = []; for (let v = d.min; v <= d.max; v += d.paso ?? 1) vals.push(v);
    out = out.flatMap((o) => vals.map((v) => ({ ...o, [d.id]: v })));
  }
  return out.filter((o) => ent.every((d) => !d.maxDe || o[d.id] <= d.maxDe(o)));
}
export function recorrerEscena(nombre, esc) {
  for (const vals of combinacionesDeEntradas(esc)) {
    const e = { raton: null, estado: esc.estadoInicial ? esc.estadoInicial() : {}, ...vals };
    for (const { paso, prims } of recorrerEstados(esc, e)) {
      for (const q of prims) {
        for (const k of ['x', 'y']) if (q[k] !== undefined) assert.ok(Number.isFinite(q[k]), `${nombre} paso ${paso}: ${q.tipo}.${k} no es finito`);
        const b = cajaAprox(q);
        if (b && (q.alfa ?? 1) > 0.05 && q.t) assert.ok(b.x0 > -4 && b.x1 < esc.W + 4 && b.y0 > -4 && b.y1 < esc.H + 4, `${nombre} ${JSON.stringify(vals)} paso ${paso}: «${q.t}» se sale del lienzo`);
        // un «\f» o «\b» escrito con una sola barra en una cadena de JS rompe la fórmula sin avisar
        if (q.t) assert.ok(!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(q.t), `${nombre} paso ${paso}: carácter de control en «${q.t}»`);
      }
    }
  }
}
