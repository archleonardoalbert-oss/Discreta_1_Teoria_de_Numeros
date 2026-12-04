import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO } from '../../motor/colores.js';
import { linea, tex, texto, trazo, arco } from '../../motor/primitivas.js';
import { ev } from '../../motor/tiempo.js';
import { cinta, cintaEditable, editarEntrada, grafo, maquinaEnMarcha, tabla } from '../../motor/cinta.js';
import { cadenas, ejecutar } from '../../nucleo/turing.js';
import { CEROS_UNOS_TABLA as T, CEROS_UNOS_REVISA as V } from './maquinas.js';

const R = String.raw;
const DUR = 520;
const dur = (M, w) => (ejecutar(M, w).reglas.length + 2) * DUR;
const en0n1n = (w) => /^0*1*$/.test(w) && w.split('0').length === w.split('1').length;
const TABLA_T = { x: 760, y: 230, ancho: 310, alto: 280 };
const TABLA_V = { x: 760, y: 200, ancho: 310, alto: 360, tam: 13 };

export default {
  id: '10-5-ceros-unos',
  titulo: '0ⁿ1ⁿ: tachar parejas',
  origen: 'La máquina de la Conferencia 9 (versión 2) para L = {0ⁿ1ⁿ | n ≥ 0}, con su tabla y su grafo, y la comprobación de que esa tabla acepta más cadenas de las que debe.',
  pregunta: '¿Cómo comprueba una máquina que hay tantos 0 como 1 si no puede contar más allá de sus estados? La conferencia responde: tachando, como harías tú con un lápiz.',
  puente: 'La conferencia propone otra máquina para el mismo lenguaje, que tacha de otra forma. La próxima parada la pone en marcha.',
  escena: {
    id: 'ceros-unos', W: 1100, H: 620,
    estadoInicial: () => ({ entrada: '000111' }),
    alClic(e, pos, { paso }) { return paso === 6 ? (editarEntrada(e, pos, { alfabeto: '01' }) ? true : false) : false; },
    pasos: [
      { dur: 4200, texto: 'La idea: emparejar cada 0 con un 1. Se <span class="r">tacha</span> el primer 0 con una X, se busca el primer 1 a su derecha, se tacha también, se vuelve al principio y se repite. Si al final todo está tachado, había tantos 0 como 1.' },
      { dur: () => dur(T, '0011'), texto: 'En marcha con <span class="v">0011</span>. $q_0$ tacha un 0; $q_1$ corre a la derecha saltando 0 y X hasta un 1 y lo tacha; $q_2$ vuelve a la izquierda hasta el blanco. Cuando $q_0$ no encuentra más 0 y llega al blanco, pasa a $q_3$: <span class="o">acepta</span>.' },
      { dur: () => dur(T, '001'), texto: 'Con <span class="v">001</span> sobra un 0: $q_1$ lo cruza buscando un 1 y llega al blanco. No hay regla para ($q_1$, \\$): <span class="rj">rechaza</span>.' },
      { dur: () => dur(T, '0101'), texto: 'Ahora <span class="v">0101</span>, que <b>no</b> es de la forma $0^n1^n$. Mira bien… La máquina tacha el primer 0 con el primer 1, luego el segundo 0 con el segundo 1… y <span class="rj">acepta</span>. La tabla nunca comprueba que los 0 vayan antes que los 1.' },
      { dur: 5200, texto: '¿Qué reconoce entonces? Lee cada 0 como «(» y cada 1 como «)»: acepta exactamente las cadenas de <b>paréntesis balanceados</b>. Todas las $0^n1^n$ lo son, pero también 0101 = ()(), 001011 = (()()…' },
      { dur: () => dur(V, '0101'), texto: 'La Conferencia 10 lo arregla en su descripción de alto nivel: «primero, si aparece un 0 a la derecha de un 1, rechazar». Son tres estados nuevos delante: $q_4$ recorre los 0, $q_6$ los 1 y, si después de un 1 aparece un 0, <span class="rj">se traba</span>; $q_5$ vuelve al principio y empieza la tabla de siempre.' },
      { dur: 1800, texto: 'Escribe tu cadena: clic en una casilla para cambiar 0 ↔ 1, en <span class="o">+</span> para añadir, en ⌫ para borrar. Debajo ves qué respondería cada máquina.' },
      { dur: (e) => dur(V, e.estado.entrada), texto: 'Tu cadena en la máquina corregida.' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      if (paso === 0) {
        const w = '000111', celdas = {}, a = ev(q(0), 0, 0.3);
        [...w].forEach((s, i) => { celdas[i] = s; });
        // las parejas se tachan una a una
        for (let k = 0; k < 3; k++) {
          const t = ev(q(0), 0.25 + k * 0.22, 0.45 + k * 0.22);
          if (t > 0.5) { celdas[k] = 'X'; celdas[3 + k] = 'X'; }
          const x1 = 550 + (k - 2.5) * 70, x2 = 550 + (3 + k - 2.5) * 70;
          P.push(trazo(arco([x1, 270], [x2, 270], -0.32), { color: ROSA, ancho: 2, alfa: a, hasta: t, brillo: 8 }));
        }
        cinta(P, celdas, { y: 300, celda: 70, centro: 2.5, blanco: '$', alfa: a });
        P.push(texto(550, 430, 'cada arco: un 0 y un 1 que se tachan juntos', { tam: 16, color: ROSA, alfa: ev(q(0), 0.2, 0.4) }));
        P.push(texto(550, 470, 'si al final no queda nada sin tachar, había tantos 0 como 1', { tam: 16, color: ORO, alfa: ev(q(0), 0.9, 1) }));
        return P;
      }
      if (paso >= 1 && paso <= 3) {
        const w = ['0011', '001', '0101'][paso - 1];
        maquinaEnMarcha(P, T, w, q(paso) * ejecutar(T, w).reglas.length, { tablaOp: TABLA_T });
        if (paso === 3 && q(3) > 0.97) P.push(texto(550, 560, '¡pero 0101 no es de la forma 0ⁿ1ⁿ!', { tam: 18, color: ROJO, brillo: 10 }));
        return P;
      }
      if (paso === 4) {
        const acepta = cadenas('01', 6).filter((w) => ejecutar(T, w).fin === 'acepta');
        P.push(texto(550, 60, 'TODO LO QUE ACEPTA LA TABLA, HASTA LARGO 6', { tam: 13, color: GRIS, espaciado: 1.5 }));
        acepta.forEach((w, i) => {
          const a = ev(q(4), (i / acepta.length) * 0.6, (i / acepta.length) * 0.6 + 0.2), y = 110 + i * 50, ok = en0n1n(w);
          P.push(texto(380, y, w || 'ε', { tam: 22, mono: true, color: ok ? VIOLETA : ROJO, alfa: a, ancla: 'r' }));
          P.push(texto(470, y, '→', { tam: 18, color: GRIS, alfa: a }));
          P.push(texto(560, y, w ? w.replace(/0/g, '(').replace(/1/g, ')') : 'ε', { tam: 24, mono: true, color: ORO, alfa: a * ev(q(4), 0.5, 0.8), ancla: 'l', brillo: 6 }));
          P.push(texto(780, y, ok ? '0ⁿ1ⁿ ✓' : 'no es 0ⁿ1ⁿ', { tam: 15, color: ok ? CIAN : ROJO, alfa: a, ancla: 'l' }));
        });
        return P;
      }
      if (paso === 5) {
        maquinaEnMarcha(P, V, '0101', q(5) * ejecutar(V, '0101').reglas.length, { tablaOp: TABLA_V });
        return P;
      }
      if (paso === 6) {
        const w = e.estado.entrada;
        cintaEditable(P, V, w);
        grafo(P, V, { alfa: 0.45 }); tabla(P, V, { alfa: 0.45, ...TABLA_V });
        const rt = ejecutar(T, w).fin, rv = ejecutar(V, w).fin;
        P.push(texto(550, 572, `la tabla de la conferencia: ${rt === 'acepta' ? 'acepta' : 'rechaza'}   ·   la corregida: ${rv === 'acepta' ? 'acepta' : 'rechaza'}`, { tam: 16, color: rt === rv ? GRIS : ROJO }));
        P.push(texto(550, 600, en0n1n(w) ? `«${w || 'ε'}» es de la forma 0ⁿ1ⁿ` : `«${w}» no es de la forma 0ⁿ1ⁿ`, { tam: 15, color: en0n1n(w) ? ORO : TEXTO }));
        return P;
      }
      const w = e.estado.entrada;
      maquinaEnMarcha(P, V, w, q(7) * ejecutar(V, w).reglas.length, { tablaOp: TABLA_V });
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 7 escribe 0110, 0101, 001011 y 0011, y mira debajo qué responde cada máquina: la tabla original y la corregida solo discrepan en las cadenas balanceadas que no son $0^n1^n$.</li><li>Mientras corre, sigue la fila iluminada de la tabla: es la regla que se está aplicando.</li><li>Fíjate en que $q_2$ vuelve <em>hasta el blanco</em> cada vez: por eso la máquina da del orden de $n^2$ pasos.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Una máquina no puede contar hasta un número arbitrario con sus estados, que son finitos. Pero puede usar la cinta como memoria: tachar un 0 y un 1 cada vez es emparejarlos, y si no sobra ninguno, había los mismos.' },
    { tipo: 'ejemplo', texto: 'Con 0011, la cinta después de cada vuelta:', tabla: [['Inicio', '0 0 1 1'], ['Tras la 1.ª pareja', 'X 0 X 1'], ['Tras la 2.ª pareja', 'X X X X'], ['q0 llega al blanco', 'acepta']], cierre: 'Con 0101: X 1 0 1 → X X 0 1 → X X X X. También todo tachado: la tabla acepta.' },
    { tipo: 'formal', fuente: 'Conferencia 9 (versión 2)', titulo: 'Ejemplo: 0ⁿ1ⁿ', tex: 'Diseñemos una MT que decida el lenguaje $L = \\{0^n1^n \\mid n \\ge 0\\}$. La idea es la siguiente: usemos el símbolo X para consumir o tachar caracteres. Buscamos el primer 0 (ignorando todos los X), lo tachamos y nos desplazamos hacia la derecha (ignorando los X) hasta encontrar el primer 1, lo tachamos y nos desplazamos hacia la izquierda hasta encontrar un blank; entonces nos movemos a la derecha para reiniciar el proceso y contar la siguiente pareja.', lee: 'La tabla: $q_0$: 0 → X, R, $q_1$; X → X, R, $q_0$; \\$ → \\$, −, $q_3$. $q_1$: 0 → 0, R; X → X, R; 1 → X, L, $q_2$. $q_2$: X → X, L; 0 → 0, L; \\$ → \\$, R, $q_0$. Final: $q_3$.' },
    { tipo: 'demo', titulo: 'La tabla acepta 0101', plan: 'Se comprueba siguiendo la ejecución, y después se identifica todo lo que acepta.<span class="anadido">Esta observación no está en la Conferencia 9. La Conferencia 10, al resumir la máquina, añade justo el paso que falta: «si aparece un 0 a la derecha de un 1, rechazar».</span>', pasos: [
      { texto: 'Con 0101: $q_0$ tacha el primer 0 y $q_1$ encuentra el 1 de la posición 2: X X 0 1. $q_2$ vuelve al blanco.', porque: 'Es exactamente lo que dice la tabla.' },
      { texto: '$q_0$ salta las X, tacha el 0 de la posición 3, y $q_1$ tacha el 1 de la posición 4: X X X X.', porque: '$q_1$ salta las X sin quejarse.' },
      { texto: '$q_2$ vuelve, $q_0$ salta las cuatro X y lee el blanco: pasa a $q_3$, que es final. Acepta 0101, que no está en $L$.', porque: 'Ninguna regla mira si queda un 0 a la derecha de un 1 ya tachado.' },
      { texto: 'En general, cada vuelta tacha el primer 0 que queda y el primer 1 que hay a su derecha. Eso es emparejar paréntesis: 0 = «(» y 1 = «)». La tabla acepta exactamente las cadenas balanceadas.', porque: 'Comprobado con todas las cadenas de hasta 10 símbolos: acepta las balanceadas y solo esas.' },
    ] },
    { tipo: 'nota', titulo: 'La versión 1 de la conferencia', texto: 'La primera versión de la Conferencia 9 trae otra máquina para $\\{0^n1^n \\mid n \\ge 1\\}$, con seis estados y dos marcas, X y y. Esa sí comprueba al final que solo queden y, así que rechaza 0101. Su figura tiene dos erratas: un lazo de $q_1$ dice «a:a,D» en lugar de «0:0,D», y escribe «X» pero luego lee «x». Además acepta la cadena vacía, que con $n \\ge 1$ no debería.<span class="anadido">Las erratas están comprobadas ejecutando la figura literal y la corregida.</span>' },
  ],
  tecnicas: [
    { titulo: 'Tachar para contar', texto: 'Para comparar cantidades, tacha un símbolo de cada lado por vuelta. La cinta hace de contador.' },
    { titulo: 'Prueba la máquina con cadenas que no deberían pasar', texto: 'Comprobar que acepta las buenas no basta: hay que buscar cadenas malas que la engañen. Las cadenas «casi buenas», como 0101, son las mejores.' },
  ],
  retos: [
    { id: 'vueltas', tipo: 'calcular', enunciado: 'Con la entrada $0^5 1^5$, ¿cuántas X hay en la cinta cuando la máquina acepta?', respuesta: 10, pistas: ['Se tacha todo.'], explicacion: 'Las 10 casillas acaban en X.' },
    { id: 'pasos-01', tipo: 'calcular', enunciado: '¿Cuántos pasos da la tabla con la entrada 01 hasta trabarse?', respuesta: 7, pistas: ['Tacha el 0, tacha el 1, vuelve al blanco, recorre las X.'], explicacion: '$q_0$ tacha el 0 (1); $q_1$ tacha el 1 y retrocede (2); $q_2$ cruza la X (3) y, en el blanco, vuelve a la derecha (4); $q_0$ cruza las dos X (5, 6) y lee el blanco: pasa a $q_3$ (7), donde se traba.' },
    { id: 'engana', tipo: 'manipular', enunciado: 'En el paso 7, escribe una cadena distinta de 0101 que la tabla original acepte y la corregida rechace.', cumple: (e) => { const w = e.estado.entrada; return w !== '0101' && ejecutar(T, w).fin === 'acepta' && ejecutar(V, w).fin !== 'acepta'; }, pendiente: (e) => `Con «${e.estado.entrada || 'ε'}» las dos máquinas coinciden.`, pistas: ['Busca otra cadena de paréntesis balanceados que no sea 0ⁿ1ⁿ.'], explicacion: 'Por ejemplo 001011, 010011 o 010101.' },
    { id: 'falla', tipo: 'elegir', enunciado: '¿Qué comprobación le falta a la tabla de la conferencia?', opciones: ['Que no haya un 0 a la derecha de un 1', 'Que la cadena no sea vacía', 'Que haya al menos un 1', 'Que el número de 0 sea par'], correcta: 0, explicacion: 'Empareja bien las cantidades, pero no mira el orden.' },
    { id: 'parentesis', tipo: 'demostrar', enunciado: 'Demuestra que la tabla rechaza toda cadena con más 0 que 1.', pistas: ['¿Qué hace $q_1$ cuando no encuentra un 1?'], solucion: [
      { texto: 'Cada vuelta completa tacha exactamente un 0 y un 1.', porque: 'Una vuelta va de $q_0$ a $q_1$ (tacha un 0) y de $q_1$ a $q_2$ (tacha un 1).' },
      { texto: 'Si hay más 0, en alguna vuelta $q_0$ tacha un 0 y $q_1$ ya no encuentra ningún 1: llega al blanco.', porque: 'Se acabaron los 1.' },
      { texto: '$q_1$ no tiene regla para el blanco y no es final: se traba y rechaza.', porque: 'Criterio de estado final.' },
    ] },
  ],
};
