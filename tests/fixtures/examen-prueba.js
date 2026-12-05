// Un examen de mentira para probar la página: una pregunta con visualización y animación, una sin nada opcional y
// una fuera del curso.
import { luz, texto } from '../../combinatoria/motor/primitivas.js';

const escena = (id, n) => ({
  id, W: 600, H: 300,
  pasos: Array.from({ length: n }, (_, i) => ({ dur: 600, texto: `Paso ${i + 1} de la escena ${id}.` })),
  primitivas: ({ paso }) => [luz(100 + paso * 80, 150, { r: 12 }), texto(300, 60, `paso ${paso + 1}`, { tam: 18 })],
});

export default {
  id: 'prueba', titulo: 'Examen de prueba', cabecera: '<b>Examen de prueba</b> · Curso 2025',
  preguntas: [
    { id: 'p1', numero: 1, enunciado: '¿Cuánto vale $2 + 2$?', visualizar: escena('vis1', 2), conceptos: ['7-2-suma'],
      pistas: ['Piensa en el principio de la suma.', 'Junta dos montones de dos.'],
      solucion: [{ texto: 'Dos y dos.', porque: 'Contar.' }, { texto: 'Son cuatro.' }], animacion: escena('anim1', 2), respuesta: '$4$' },
    { id: 'p2', numero: 2, enunciado: 'Una pregunta sin visualización.', conceptos: ['7-3-producto'],
      pistas: ['Primera pista.', 'Segunda pista.'], solucion: [{ texto: 'La solución.' }] },
    { id: 'p3', numero: 3, enunciado: 'Una pregunta fuera del curso.', conceptos: ['8-9-composiciones'], fueraDelCurso: true,
      pistas: ['Primera pista.', 'Segunda pista.', 'Tercera pista.'], solucion: [{ texto: 'La solución.' }] },
  ],
};
