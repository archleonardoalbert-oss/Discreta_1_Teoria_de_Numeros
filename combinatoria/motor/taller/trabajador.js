// Comprueba una máquina contra su reto fuera del hilo principal, para no congelar la página.
import { leerTexto, comprobar } from '../../nucleo/taller.js';
import { buscarReto } from '../../contenido/taller/retos.js';

self.onmessage = ({ data }) => {
  const reto = buscarReto(data.id);
  const total = reto.casos().length;
  self.postMessage({ tipo: 'inicio', total });
  let ultimo = 0;
  const res = comprobar(reto, leerTexto(data.texto).maquina, {
    alAvanzar: (hechas) => { if (hechas - ultimo >= Math.max(1, total / 60)) { ultimo = hechas; self.postMessage({ tipo: 'avance', hechas, total }); } },
  });
  self.postMessage({ tipo: 'fin', res });
};
