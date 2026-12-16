// Discreta II · 2.º Examen Intrasemestral 2023-2024 (foto «PF MD (4).jpg»): preguntas 1 y 5.
import { NOTA_MD2, corregido, preguntaCuadrado, preguntaGrafica } from './md2-comun.js';

export default {
  id: 'md2-intra2-2023-24', titulo: '2.º Intrasemestral 2023-24', cabecera: 'Matemática discreta · 2do Examen Intrasemestral · Curso 2023‑2024',
  nota: NOTA_MD2, numeracionOriginal: true,
  preguntas: [
    preguntaGrafica(1, `Demuestre que si tengo una máquina de turing que computa una funcion $f$ total de $\\mathbb{N} \\to \\mathbb{N}$ (dado una entrada, cuando para, deja en la cinta la salida), tambien tengo una maquina de turing que para siempre y dado un par $(x, y)$, termina en un estado final si y solo ${corregido('si', 'falta el «si»')} $y = f(x)$.`),
    preguntaCuadrado(5, 'Sea $L$ el lenguaje de todas las máquinas de Turing que para toda entrada $x$ en binario, computan exactamente la funcion $x^2$, demuestre que $L$ es no decidible.'),
  ],
};
