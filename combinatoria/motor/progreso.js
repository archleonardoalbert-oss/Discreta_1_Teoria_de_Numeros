// Lo que llevas hecho: la mejor nota de cada reto, en [0, 1]. Vive en el navegador; leer o mirar no cuenta.
const CLAVE = 'ars-combinatoria-progreso';

export function almacenSeguro() {
  for (const k of ['localStorage', 'sessionStorage']) {
    try { const a = window[k]; a.setItem('ars-prueba', '1'); a.removeItem('ars-prueba'); return a; } catch { /* bloqueado: se prueba el siguiente */ }
  }
  const datos = {};
  return { getItem: (c) => datos[c] ?? null, setItem: (c, v) => { datos[c] = String(v); }, removeItem: (c) => { delete datos[c]; } };
}

export function crearProgreso(almacen = almacenSeguro()) {
  const leer = () => { try { return JSON.parse(almacen.getItem(CLAVE)) || {}; } catch { return {}; } };
  let d = leer();
  return {
    nota: (parada, reto) => d[parada]?.[reto] ?? 0,
    registrar(parada, reto, nota) {
      d = leer();
      d[parada] ??= {};
      d[parada][reto] = Math.max(d[parada][reto] ?? 0, nota);
      try { almacen.setItem(CLAVE, JSON.stringify(d)); } catch { /* sin almacén: se queda en esta visita */ }
    },
    /** Media de las notas de sus retos: 0 si no hay retos hechos. */
    grado(parada, retos) {
      if (!retos?.length) return 0;
      return retos.reduce((s, r) => s + (d[parada]?.[r.id] ?? 0), 0) / retos.length;
    },
  };
}

/** Nota de un reto: acertar vale 1; cada pista usada o intento fallido resta un poco, sin bajar de 0,4. */
export const notaReto = (acierto, pistas = 0, fallos = 0) => (acierto ? Math.max(0.4, 1 - 0.15 * pistas - 0.1 * fallos) : 0);
