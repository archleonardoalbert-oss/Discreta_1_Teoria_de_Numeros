// Discreta II · Examen extraordinario 2023-2024 (foto «PF MD (6).jpg»): preguntas 1 y 3, las mismas que las 5 y 1
// del 2.º Intrasemestral (con su propia redacción).
import { NOTA_MD2, preguntaCuadrado, preguntaGrafica } from './md2-comun.js';

export default {
  id: 'md2-extra-2023-24', titulo: 'Extraordinario 2023-24', cabecera: 'Matemática discreta · Examen extraordinario · Curso 2023‑2024',
  nota: `${NOTA_MD2} Estas dos preguntas salieron también en el 2.º Intrasemestral.`, numeracionOriginal: true,
  preguntas: [
    preguntaCuadrado(1, 'Sea $L$ el lenguaje de todas las máquinas de Turing que para toda entrada $x$ en binario, computan exactamente la función $x^2$, demuestre que $L$ es no decidible.'),
    preguntaGrafica(3, 'Demuestre que si existe una máquina de Turing que computa una función $f$ total de $\\mathbb{N} \\to \\mathbb{N}$ (dado una entrada, cuando para, deja en la cinta la salida), tambien existe una maquina de turing que para siempre y dado un par $(x, y)$, termina en un estado final si y solo si $y = f(x)$.'),
  ],
};
