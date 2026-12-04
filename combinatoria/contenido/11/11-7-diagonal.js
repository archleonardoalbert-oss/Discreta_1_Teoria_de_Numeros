import { CIAN, GRIS, ORO, VIOLETA, ROSA, ROJO, BLANCO, TEXTO, mezcla } from '../../motor/colores.js';
import { caja, linea, tex, texto } from '../../motor/primitivas.js';
import { ev, mix } from '../../motor/tiempo.js';
import { ovalo } from './dibujos.js';

const R = String.raw;
/** La tabla de la conferencia (filas M1..M4) y dos filas más. true = «para». */
export const TABLA0 = [
  [true, false, true, true, false, true],
  [false, false, false, true, true, false],
  [true, true, true, false, false, true],
  [false, true, false, false, true, true],
  [true, false, false, true, true, false],
  [false, true, true, false, true, false],
];
const N = 6, X0 = 250, Y0 = 120, CW = 100, CH = 52;
const celda = (i, j) => [X0 + j * CW, Y0 + i * CH];
export const tablaDe = (e) => (Array.isArray(e.estado?.tabla) && e.estado.tabla.length === N ? e.estado.tabla : TABLA0);
export const filaD = (T) => T.map((fila, i) => !fila[i]);

export default {
  id: '11-7-diagonal',
  titulo: 'Diagonalización',
  origen: 'La tabla infinita de la Conferencia 10 que explica por qué la prueba de la parada se llama diagonalización, el Corolario 6 y la clasificación de los lenguajes en tres niveles.',
  pregunta: 'Pon todas las máquinas en fila y anota, para cada una, con qué códigos se detiene. ¿Puede haber una máquina cuya fila sea distinta de todas las filas de la tabla?',
  puente: 'Ya hay un problema indecidible. Para los demás no hace falta repetir la diagonal: basta <em>reducir</em> la parada a ellos.',
  escena: {
    id: 'diagonal', W: 1100, H: 620,
    estadoInicial: () => ({ tabla: TABLA0.map((f) => f.slice()) }),
    alClic(e, [x, y], { paso }) {
      if (paso !== 5) return false;
      const j = Math.round((x - X0) / CW), i = Math.round((y - Y0) / CH);
      if (i < 0 || i >= N || j < 0 || j >= N || Math.abs(x - (X0 + j * CW)) > CW / 2 || Math.abs(y - (Y0 + i * CH)) > CH / 2) return false;
      const T = tablaDe(e).map((f) => f.slice()); T[i][j] = !T[i][j]; e.estado.tabla = T;
      return true;
    },
    pasos: [
      { dur: 4400, texto: 'Las máquinas están en fila: $M_1, M_2, \\ldots$ (parada 2). En la fila $i$ y la columna $j$ se anota si $M_i$ <span class="o">para</span> o <span class="r">no</span> con la entrada $\\langle M_j \\rangle$. La tabla es infinita; aquí, un trozo.' },
      { dur: 3200, texto: 'Mira la <b>diagonal</b>: qué hace cada máquina con su propio código.' },
      { dur: 4600, texto: '$D$ se construye mirando la diagonal y <span class="o">haciendo lo contrario</span>: donde $M_i$ para con $\\langle M_i\\rangle$, $D$ no para, y al revés. Su fila es la diagonal volteada.' },
      { dur: 5200, texto: 'Compara la fila de $D$ con la de cada $M_i$: <span class="r">difieren al menos en la columna $i$</span>. Así que $D$ no es $M_1$, ni $M_2$, ni ninguna. Pero $D$ es una máquina, así que su fila tendría que estar en la tabla.' },
      { dur: 4400, texto: 'En la casilla donde la fila de $D$ cruza la columna $\\langle D\\rangle$, $D$ tendría que hacer lo contrario de sí misma: <span class="rj">¿?</span>. Es la contradicción de la parada anterior, y el mismo argumento con el que Cantor probó que hay más reales que naturales.' },
      { dur: 2400, texto: 'Pruébalo: haz clic en cualquier casilla para cambiar lo que hace esa máquina. La fila de $D$ se recalcula y sigue difiriendo de todas.' },
      { dur: 5600, texto: 'El panorama: <span class="o">decidibles</span> dentro de <span class="c">reconocibles</span> dentro de todos los lenguajes. PARADA y $A_{MT}$ son reconocibles pero no decidibles; el complemento de PARADA ni siquiera es reconocible (Corolario 6).' },
    ],
    primitivas({ q, paso, e }) {
      const P = [];
      if (paso <= 5) {
        const T = paso === 5 ? tablaDe(e) : TABLA0, Dr = filaD(T), a0 = ev(q(0), 0, 0.4);
        for (let j = 0; j < N; j++) P.push(texto(X0 + j * CW, Y0 - 44, `⟨M${j + 1}⟩`, { tam: 15, color: VIOLETA, alfa: a0 }));
        P.push(texto(X0 + N * CW, Y0 - 44, '…', { tam: 18, color: GRIS, alfa: a0 }));
        P.push(texto(X0 + (N + 0.9) * CW, Y0 - 44, '⟨D⟩', { tam: 15, color: ROSA, alfa: paso >= 4 ? 1 : 0.25 }));
        for (let i = 0; i < N; i++) {
          P.push(texto(X0 - 80, Y0 + i * CH, `M${i + 1}`, { tam: 16, color: CIAN, alfa: a0 }));
          for (let j = 0; j < N; j++) {
            const [x, y] = celda(i, j), diag = i === j, ap = paso === 0 ? ev(q(0), ((i * N + j) / (N * N)) * 0.7, ((i * N + j) / (N * N)) * 0.7 + 0.2) : 1;
            const realce = diag && paso >= 1 ? ev(q(1), 0, 0.5) : 0, dif = paso === 3 && diag ? ev(q(3), i / N * 0.8, i / N * 0.8 + 0.15) : 0;
            P.push(caja(x - CW / 2 + 4, y - CH / 2 + 4, CW - 8, CH - 8, { color: dif > 0 ? ROSA : realce > 0 ? ORO : GRIS, radio: 7, alfa: ap * (0.35 + 0.65 * Math.max(realce, dif)), alfaRelleno: 0.03 + 0.1 * Math.max(realce, dif), brillo: 10 * Math.max(realce, dif), ancho: 1 + Math.max(realce, dif) }));
            P.push(texto(x, y, T[i][j] ? 'para' : 'no', { tam: 15, color: T[i][j] ? ORO : ROJO, alfa: ap * (diag && paso >= 1 ? 1 : 0.8) }));
          }
          P.push(texto(X0 + N * CW, Y0 + i * CH, '…', { tam: 16, color: GRIS, alfa: a0 }));
        }
        P.push(texto(X0 + (N - 1) * CW / 2, Y0 + N * CH - 14, '⋮', { tam: 18, color: GRIS, alfa: a0 }));
        // la fila de D
        if (paso >= 2) {
          const yD = Y0 + (N + 0.6) * CH;
          P.push(texto(X0 - 80, yD, 'D', { tam: 18, color: ROSA, peso: 700 }));
          for (let j = 0; j < N; j++) {
            const u = paso === 2 ? ev(q(2), j / N * 0.8, j / N * 0.8 + 0.2) : 1, [xd, yd] = celda(j, j);
            const x = mix(xd, X0 + j * CW, u), y = mix(yd, yD, u);
            P.push(caja(x - CW / 2 + 4, y - CH / 2 + 4, CW - 8, CH - 8, { color: ROSA, radio: 7, alfa: u, alfaRelleno: 0.08, brillo: 8 }));
            const valor = u > 0.5 ? Dr[j] : !Dr[j];
            P.push(texto(x, y, valor ? 'para' : 'no', { tam: 15, color: valor ? ORO : ROJO, alfa: Math.max(0.3, u) }));
          }
          if (paso >= 4) {
            const parp = paso === 4 ? Math.sin(q(4) * Math.PI * 8) : 0;
            P.push(caja(X0 + (N + 0.9) * CW - CW / 2 + 4, yD - CH / 2 + 4, CW - 8, CH - 8, { color: ROJO, radio: 7, alfa: 1, alfaRelleno: 0.12, brillo: 18 }));
            P.push(texto(X0 + (N + 0.9) * CW, yD, paso === 4 ? (parp > 0 ? 'para?' : 'no?') : '¿?', { tam: 16, color: ROJO, brillo: 10 }));
          }
          if (paso === 3) P.push(texto(550, 560, 'D difiere de cada Mᵢ en la casilla (i, i): no puede ser ninguna de ellas', { tam: 16, color: ROSA, alfa: ev(q(3), 0.85, 1) }));
          if (paso === 5) P.push(texto(550, 590, 'clic en una casilla para cambiar lo que hace esa máquina', { tam: 15, color: GRIS }));
        }
        return P;
      }
      // panorama
      const a = (i) => ev(q(6), i * 0.15, i * 0.15 + 0.25);
      P.push(caja(70, 70, 960, 480, { color: GRIS, radio: 20, alfa: a(0), alfaRelleno: 0.02, brillo: 0 }));
      P.push(texto(110, 100, 'todos los lenguajes', { tam: 16, color: GRIS, alfa: a(0), ancla: 'l' }));
      ovalo(P, 420, 330, 330, 200, { color: CIAN, alfa: a(1), etiqueta: 'reconocibles (semidecidibles, r.e.)', posEtiqueta: [420, 150] });
      ovalo(P, 360, 350, 200, 120, { color: ORO, alfa: a(2), etiqueta: 'decidibles (recursivos)', posEtiqueta: [360, 250] });
      P.push(texto(360, 350, '0ⁿ1ⁿ, palíndromos,', { tam: 15, color: TEXTO, alfa: a(2) }));
      P.push(texto(360, 375, 'CONEXO, ACEPTA-EN-k…', { tam: 15, color: TEXTO, alfa: a(2) }));
      P.push(texto(640, 330, 'PARADA', { tam: 17, color: CIAN, alfa: a(3), brillo: 6 }));
      P.push(tex(640, 360, R`A_{MT}`, { clave: 'atm', tam: 18, color: CIAN, alfa: Math.max(0.001, a(3)) }));
      P.push(tex(880, 140, R`\overline{\text{PARADA}}`, { clave: 'nop', tam: 20, color: ROSA, alfa: Math.max(0.001, a(4)) }));
      P.push(texto(880, 175, 'ni siquiera reconocible', { tam: 13, color: ROSA, alfa: a(4) }));
      P.push(texto(550, 590, 'hay tantas máquinas como naturales, pero tantos lenguajes como reales: casi todos quedan fuera', { tam: 15, color: GRIS, alfa: a(5) }));
      return P;
    },
  },
  manipulacion: '<ul><li>En el paso 6 haz clic en las casillas de la diagonal: cada cambio voltea la casilla correspondiente de $D$.</li><li>Cambiar casillas fuera de la diagonal no afecta a $D$: $D$ solo mira la diagonal.</li><li>En el paso 5, la casilla roja parpadea entre «para» y «no»: ninguna de las dos es posible.</li></ul>',
  entender: [
    { tipo: 'idea', texto: 'Si todas las máquinas caben en una lista, se puede construir una «máquina» que difiere de cada una en un punto: en su propia casilla de la diagonal. Esa máquina no puede estar en la lista. Como $D$ se construye con $H$, si $H$ existiera $D$ sería una máquina más: contradicción.' },
    { tipo: 'ejemplo', texto: 'Con el trozo de tabla de la conferencia:', tabla: [['Diagonal', 'para, no, para, no'], ['Fila de D', 'no, para, no, para'], ['D vs M₃', 'difieren en la columna 3']], cierre: 'Es la tabla de la conferencia, con dos filas más en la escena.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: '¿Por qué se llama diagonalización?', tex: 'Pongamos todas las máquinas en fila ($M_1, M_2, \\ldots$) y hagamos una tabla infinita: en la fila $i$ y la columna $j$ anotamos si $M_i$ se detiene con la entrada $\\langle M_j \\rangle$. La máquina $D$ se construye mirando la diagonal y haciendo lo contrario. La fila de $D$ difiere de la fila de cada $M_i$ al menos en la columna $i$. Pero $D$ es una MT, así que su fila tendría que ser una de las de la tabla: en la casilla donde la fila de $D$ se cruza con la columna $\\langle D \\rangle$ tendría que diferir de sí misma. Es el mismo argumento con el que Cantor demostró que hay más números reales que naturales.' },
    { tipo: 'formal', fuente: 'Conferencia 10', titulo: 'Corolario 6', tex: '$\\overline{\\text{PARADA}}$ (las parejas $\\langle M, w \\rangle$ tales que $M$ no se detiene con $w$) no es reconocible.' },
    { tipo: 'demo', fuente: 'Conferencia 10', titulo: 'Corolario 6', pasos: [
      { texto: 'PARADA es reconocible.', porque: 'Teorema 4.' },
      { texto: 'Si $\\overline{\\text{PARADA}}$ también lo fuera, por el Teorema 3 PARADA sería decidible.', porque: 'Decidible ⟺ ella y su complemento reconocibles.' },
      { texto: 'Contradicción con el Teorema 5: $\\overline{\\text{PARADA}}$ no es reconocible.', porque: 'PARADA no es decidible.' },
    ] },
    { tipo: 'nota', titulo: 'Casi todos los lenguajes son no reconocibles', texto: 'Hay tantas máquinas de Turing como números naturales (parada 2), pero tantos lenguajes como números reales: un lenguaje es un subconjunto de $\\Sigma^*$, y el argumento diagonal de Cantor muestra que no se pueden poner en lista. Así que «casi todos» los lenguajes no los reconoce ninguna máquina. La conferencia lo deja para la clase práctica.' },
  ],
  tecnicas: [
    { titulo: 'Diagonalizar', texto: 'Para probar que una lista no contiene algo, construye ese algo eligiendo, en la posición $i$, lo contrario de lo que hace el elemento $i$ de la lista.' },
    { titulo: 'Tres niveles', texto: 'Ante un lenguaje nuevo, pregúntate en qué nivel está: ¿decidible?, ¿reconocible pero no decidible?, ¿ni siquiera reconocible? El Teorema 3 conecta los tres.' },
  ],
  retos: [
    { id: 'fila-d', tipo: 'calcular', enunciado: 'En la tabla de la conferencia, ¿en cuántas de las 4 primeras columnas dice «para» la fila de $D$?', respuesta: 2, pistas: ['Voltea la diagonal: para, no, para, no.'], explicacion: 'La fila de $D$ es no, para, no, para: 2.' },
    { id: 'diagonal-tocar', tipo: 'manipular', enunciado: 'En el paso 6, haz que la fila de $D$ diga «para» en las 6 columnas.', cumple: (e) => filaD(tablaDe(e)).every(Boolean), pendiente: (e) => `La fila de D dice «para» en ${filaD(tablaDe(e)).filter(Boolean).length} de 6.`, pistas: ['$D$ para en la columna $i$ cuando $M_i$ no para con su propio código.'], explicacion: 'Pon «no» en toda la diagonal.' },
    { id: 'cantor', tipo: 'elegir', enunciado: '¿Qué resultado de Cantor usa la misma idea?', opciones: ['Que hay más números reales que naturales', 'Que hay infinitos primos', 'Que √2 es irracional', 'Que todo conjunto finito es numerable'], correcta: 0, explicacion: 'El argumento diagonal: un real que difiere del real $i$-ésimo en la cifra $i$-ésima.' },
    { id: 'tres-niveles', tipo: 'elegir', enunciado: '¿En qué nivel está $A_{MT}$?', opciones: ['Reconocible pero no decidible', 'Decidible', 'Ni siquiera reconocible', 'No es un lenguaje'], correcta: 0, explicacion: 'U lo reconoce; que no es decidible se demuestra en la próxima parada, reduciendo PARADA.' },
    { id: 'no-cabe', tipo: 'demostrar', enunciado: 'Demuestra que el conjunto de todos los lenguajes sobre {0, 1} no se puede poner en una lista $L_1, L_2, \\ldots$', pistas: ['Ordena las cadenas $w_1, w_2, \\ldots$ y diagonaliza.'], solucion: [
      { texto: 'Ordena las cadenas binarias $w_1, w_2, \\ldots$ y supón que los lenguajes están en una lista $L_1, L_2, \\ldots$', porque: 'Reducción al absurdo.' },
      { texto: 'Define $L = \\{w_i \\mid w_i \\notin L_i\\}$.', porque: 'Diagonal: en la casilla $i$, lo contrario de $L_i$.' },
      { texto: '$L$ difiere de cada $L_i$ en la cadena $w_i$, así que no está en la lista. Contradicción: no hay tal lista.', porque: 'Como las máquinas sí caben en una lista, hay lenguajes que ninguna máquina reconoce.' },
    ] },
  ],
};
