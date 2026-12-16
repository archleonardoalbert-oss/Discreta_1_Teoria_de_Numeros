// Discreta II · Examen Mundial 2023-2024 (foto «PF MD (7).jpg»): preguntas 1 y 3.
import { enlace, NOTA_MD2 } from './md2-comun.js';

export default {
  id: 'md2-mundial-2023-24', titulo: 'Mundial 2023-24', cabecera: 'Matemática discreta · Examen Mundial · Curso 2023‑2024',
  nota: NOTA_MD2, numeracionOriginal: true,
  preguntas: [
    {
      id: 'p1', numero: 1,
      enunciado: 'Sea <i>Chill</i> el lenguaje que reconoce las Máquinas de Turing tales que, para cualquier entrada, se pasa por todos los índices de la pista una cantidad finita de veces. Demuestre que <i>Chill</i> no es decidible.',
      conceptos: ['11-8-reducir', '11-6-parada', '11-3-universal'],
      pistas: [
        `Se ${enlace('11-8-reducir', 'reduce')} el ${enlace('11-6-parada', 'problema de la parada')}: dada $\\langle M, w \\rangle$, fabrica $M\'$ que esté en <i>Chill</i> justo cuando $M$ no para sobre $w$.`,
        'Si $M$ para, $M\'$ puede quedarse yendo y viniendo entre dos casillas para siempre: eso no es <i>Chill</i>.',
        'El problema es la otra mitad: una simulación que no para puede pasar infinitas veces por las mismas casillas. ¿Cómo hacer que avance siempre hacia la derecha?',
      ],
      solucion: [
        { texto: 'Dada $\\langle M, w \\rangle$, construye $M\'$: ignora su entrada y simula $M$ sobre $w$, pero después de cada paso copia la configuración entera (cinta usada, estado y posición) a casillas nuevas, a la derecha de todo lo usado, y sigue desde la copia.', porque: 'Una configuración es una cadena finita que se puede copiar.' },
        { texto: 'Si $M$ no para, cada casilla solo se usa mientras la copia vigente la cubre o se está copiando sobre ella. Como cada copia empieza a la derecha de la anterior, eso pasa finitas veces: $M\'$ está en <i>Chill</i>.', porque: 'El inicio de la copia avanza al menos una casilla en cada paso.' },
        { texto: 'Si $M$ para sobre $w$, $M\'$ pasa a ir y venir entre dos casillas para siempre: visita esas dos infinitas veces y no está en <i>Chill</i>. Así, $M$ para sobre $w$ si y solo si $M\' \\notin$ <i>Chill</i>.', porque: 'Dos casillas visitadas sin fin.' },
        { texto: 'Un decisor de <i>Chill</i> decidiría la parada (respondiendo lo contrario). Imposible: <i>Chill</i> no es decidible.', porque: 'Los decidibles son cerrados por complemento.' },
      ],
      respuesta: '<i>Chill</i> no es decidible',
      tecnica: 'Si la reducción necesita que una simulación infinita sea «inocente», haz que avance siempre hacia casillas nuevas copiando su configuración.',
    },
    {
      id: 'p2', numero: 3,
      enunciado: 'Sea $f : \\mathbb{N} \\to \\mathbb{N}$ una función total, demuestre que si el lenguaje $L = \\{\\langle x, f(x) \\rangle \\mid x \\in \\mathbb{N}\\}$ es decidible, entonces $f(x)$ es computable.',
      conceptos: ['11-4-decidir', '10-6-otra-maquina', '11-1-church-turing'],
      pistas: [
        `Usa que el decisor ${enlace('11-4-decidir', 'siempre para')} y que una máquina puede ${enlace('10-6-otra-maquina', 'usar otra')} como pieza.`,
        'Para calcular $f(x)$ no sabes qué es $f$, pero puedes preguntar al decisor por cualquier pareja $\\langle x, y \\rangle$.',
        'Prueba $y = 0, 1, 2, \\ldots$ en orden. ¿Por qué esa búsqueda termina siempre?',
      ],
      solucion: [
        { texto: 'Sea $D$ un decisor de $L$. Construye $M$: ante $x$, para $y = 0, 1, 2, \\ldots$ ejecuta $D$ sobre $\\langle x, y \\rangle$; en cuanto $D$ acepta, deja $y$ en la cinta y para.', porque: 'Una máquina puede llevar dentro a otra.' },
        { texto: 'Cada consulta termina, porque $D$ siempre para. Y la búsqueda termina, porque $f$ es total: al llegar a $y = f(x)$, $D$ acepta.', porque: '$\\langle x, f(x) \\rangle \\in L$.' },
        { texto: '$D$ solo acepta $\\langle x, y \\rangle$ si $y = f(x)$, así que $M$ devuelve exactamente $f(x)$: $f$ es computable.', porque: 'Para cada $x$ hay una única pareja en $L$.' },
      ],
      tecnica: 'Una gráfica decidible de una función total se convierte en un programa buscando la salida: prueba $0, 1, 2, \\ldots$ hasta que el decisor diga sí. Que $f$ sea total garantiza que la búsqueda acaba.',
    },
  ],
};
