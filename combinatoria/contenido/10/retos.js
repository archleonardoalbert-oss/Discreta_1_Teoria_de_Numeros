// Retos del Libro X (Máquinas de Turing).
import { entero, uno } from '../retos-comun.js';
import { ejecutar, contenido } from '../../nucleo/turing.js';
import { TERMINA_A, CEROS_UNOS_TABLA, CEROS_UNOS_REVISA, EJERCICIO_CORREGIDO, SUMA_UNO, SUMA_XY, ROTAR, PALINDROMO } from './maquinas.js';

const palabra = (rng, alf, a, b) => Array.from({ length: entero(rng, a, b) }, () => uno(rng, [...alf])).join('');
const pasos = (M, w) => ejecutar(M, w, { max: 5000 }).reglas.length;
const acepta = (M, w) => (ejecutar(M, w, { max: 5000 }).fin === 'acepta' ? 1 : 0);
const esCerosUnos = (w) => /^0*1*$/.test(w) && w.split('0').length - 1 === w.split('1').length - 1;

export default {
  '10-1-calcular': [
    {
      id: 'tc-casos', tipo: 'casos', enunciado: '¿Cuántas cadenas sobre un alfabeto de $k$ símbolos hay de longitud exactamente $n$, o de longitud <b>como mucho</b> $n$ (contando la vacía)?',
      caso: (rng) => { const k = entero(rng, 2, 4), n = entero(rng, 0, 6), cm = rng() < 0.5; let r = 0; if (cm) for (let i = 0; i <= n; i++) r += k ** i; else r = k ** n; return { dato: `$k = ${k}$, $n = ${n}$, ${cm ? 'como mucho' : 'exactamente'}`, respuesta: r, p: { k, n, cm } }; },
      fuerzaBruta: ({ k, n, cm }) => { let nivel = [''], tot = cm ? 1 : 0; for (let i = 1; i <= n; i++) { nivel = nivel.flatMap((s) => Array.from({ length: k }, (_, j) => s + j)); if (cm || i === n) tot += nivel.length; } return cm || n > 0 ? tot : 1; },
      pistas: ['Exactamente $n$: $k^n$ (incluido $k^0 = 1$, la vacía).', 'Como mucho $n$: $1 + k + k^2 + \\cdots + k^n$.'],
      explicacion: 'Cada posición elige símbolo; para «como mucho» se suman las longitudes.',
    },
    {
      id: 'tc-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Un lenguaje es un conjunto de cadenas sobre un alfabeto.', verdad: true, porque: 'Es la definición.' },
        { texto: 'La cadena vacía $\\varepsilon$ tiene longitud 1.', verdad: false, porque: 'Tiene longitud 0.' },
        { texto: 'Una función parcialmente calculable puede no dar respuesta para algunas entradas.', verdad: true, porque: 'El procedimiento puede no terminar.' },
        { texto: 'Con un generador de $L$ se puede responder «sí» cuando $w \\in L$, aunque quizá nunca «no».', verdad: true, porque: 'Se espera a que el generador produzca $w$.' },
        { texto: 'Todo lenguaje sobre $\\{a, b\\}$ es finito.', verdad: false, porque: '$\\{a^n : n \\ge 0\\}$ es infinito.' },
      ],
    },
    {
      id: 'tc-error', tipo: 'error', enunciado: 'Con un generador de $L$, «decidimos» si $w \\in L$. ¿Qué paso falla?',
      pasos: ['Se arranca el generador.', 'Cada vez que produce una cadena, se compara con $w$.', 'Si coincide, se responde «sí».', 'Si el generador ya produjo 1000 cadenas sin dar $w$, se responde «no».'],
      falla: 3,
      explicacion: '$w$ puede salir en la posición 1001 o más adelante. Sin saber nada más del orden, solo se puede responder «sí»: es un reconocedor, no un decisor.',
    },
    {
      id: 'tc-elegir', tipo: 'elegir', enunciado: '¿Cuál de estas funciones de $\\mathbb{N}$ en $\\mathbb{N}$ es claramente calculable?',
      opciones: ['$f(n) = n^2 + 1$', '$f(n) = 1$ si la máquina número $n$ se detiene con entrada vacía, y 0 si no', '$f(n) = $ el mayor primo', '$f(n) = $ la última cifra de $\\pi$'],
      correcta: 0,
      porQueNo: [null, 'Es el problema de la parada: no es calculable.', 'No existe el mayor primo: no está bien definida.', '$\\pi$ no tiene última cifra.'],
      explicacion: 'Un procedimiento finito la calcula para cada $n$.',
    },
    {
      id: 'tc-dem', tipo: 'demostrar', enunciado: 'Si tienes un generador de $L$ y otro de su complemento, construye un procedimiento que <b>decida</b> si $w \\in L$.',
      solucion: [
        { texto: 'Ejecuta los dos generadores alternando: una cadena de uno, una del otro.', porque: 'Ninguno puede bloquear al otro.' },
        { texto: '$w$ está en $L$ o en su complemento, así que alguno de los dos la produce en un número finito de pasos.', porque: 'Cada uno produce todas las suyas.' },
        { texto: 'Si la produce el de $L$, responde «sí»; si la produce el otro, «no». Siempre termina.', porque: 'Decide.' },
      ],
    },
  ],

  '10-2-anatomia': [
    {
      id: 'an-casos', tipo: 'casos', enunciado: 'Una máquina determinista con $q$ estados (uno de ellos final, sin reglas) y $g$ símbolos de cinta. ¿Cuántas reglas puede tener como mucho? O: el cabezal sale de la casilla $p$ y hace los movimientos dados, ¿dónde acaba?',
      caso: (rng) => {
        if (rng() < 0.5) { const q = entero(rng, 2, 9), g = entero(rng, 2, 6); return { dato: `$q = ${q}$, $g = ${g}$`, respuesta: (q - 1) * g, p: { t: 'r', q, g } }; }
        const p = entero(rng, 0, 9), m = Array.from({ length: entero(rng, 4, 9) }, () => uno(rng, ['D', 'I', 'P'])); return { dato: `casilla $${p}$, movimientos ${m.join(', ')}`, respuesta: p + m.filter((x) => x === 'D').length - m.filter((x) => x === 'I').length, p: { t: 'm', p, m } };
      },
      fuerzaBruta: (x) => { if (x.t === 'r') { let k = 0; for (let i = 0; i < x.q - 1; i++) for (let j = 0; j < x.g; j++) k++; return k; } let c = x.p; for (const d of x.m) c += d === 'D' ? 1 : d === 'I' ? -1 : 0; return c; },
      pistas: ['Determinista: como mucho una regla por par (estado no final, símbolo leído).', 'D suma 1, I resta 1, P deja igual.'],
      explicacion: '$\\delta$ es una función parcial de $(Q \\setminus F) \\times \\Gamma$: a lo sumo $(q - 1)g$ reglas.',
    },
    {
      id: 'an-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: '$\\Sigma \\subseteq \\Gamma$: la cinta puede tener símbolos que no son de la entrada.', verdad: true, porque: 'Por ejemplo, el blanco y las marcas X.' },
        { texto: 'El blanco pertenece al alfabeto de entrada.', verdad: false, porque: 'Si estuviera, no se sabría dónde acaba la entrada.' },
        { texto: '$\\delta(q_3, a) = (q_7, b, D)$ significa: en $q_3$ leyendo $a$, escribe $b$, pasa a $q_7$ y mueve a la derecha.', verdad: true, porque: 'Así se lee la regla.' },
        { texto: 'Una máquina determinista puede tener dos reglas para el mismo $(q, a)$.', verdad: false, porque: '$\\delta$ es una función: como mucho una.' },
      ],
    },
    {
      id: 'an-error', tipo: 'error', enunciado: 'Se lee la regla $\\delta(q_1, 0) = (q_2, X, I)$. ¿Qué paso es incorrecto?',
      pasos: ['La máquina está en $q_1$ y el cabezal lee 0.', 'Primero se mueve a la izquierda.', 'Después escribe X en la casilla nueva.', 'Y pasa al estado $q_2$.'],
      falla: 1,
      explicacion: 'Se escribe X en la casilla <b>actual</b> (donde estaba el 0) y luego se mueve. Al revés se machacaría otra casilla.',
    },
    {
      id: 'an-elegir', tipo: 'elegir', enunciado: '¿Por qué $\\Sigma \\subset \\Gamma$ y no al revés?',
      opciones: ['Porque la máquina necesita escribir símbolos auxiliares (como el blanco) que no son de la entrada', 'Porque la entrada puede tener símbolos que la cinta no admite', 'Porque $\\Gamma$ es finito y $\\Sigma$ no', 'Por convenio, sin motivo'],
      correcta: 0,
      porQueNo: [null, 'La entrada se escribe en la cinta: sus símbolos tienen que estar en $\\Gamma$.', 'Los dos son finitos.', 'Hay un motivo: el blanco y las marcas.'],
      explicacion: 'Todo símbolo de entrada se puede escribir en la cinta, pero la cinta usa además el blanco y marcas.',
    },
    {
      id: 'an-dem', tipo: 'demostrar', enunciado: 'Explica por qué una máquina de Turing determinista, con una entrada fija, hace siempre lo mismo.',
      solucion: [
        { texto: 'La configuración inicial solo depende de la entrada.', porque: 'Estado inicial, cinta con la entrada, cabezal al inicio.' },
        { texto: 'De cada configuración sale como mucho una siguiente, porque $\\delta$ da como mucho una regla.', porque: 'Determinismo.' },
        { texto: 'Por inducción en el número de pasos, la sucesión de configuraciones es siempre la misma.', porque: 'Mismo inicio, mismo paso.' },
      ],
    },
  ],

  '10-3-configuracion': [
    {
      id: 'cf-casos', tipo: 'casos', enunciado: 'Con la máquina «termina en a», ¿cuántas configuraciones (contando la inicial) tiene la ejecución con cada entrada?',
      caso: (rng) => { const w = palabra(rng, 'ab', 0, 9); return { dato: `entrada <b>${w || 'ε (vacía)'}</b>`, respuesta: ejecutar(TERMINA_A, w).confs.length, p: w }; },
      fuerzaBruta: (w) => w.length + 2 + (w.endsWith('a') ? 1 : 0),
      pistas: ['Recorre la entrada ($|w|$ pasos), ve el blanco y retrocede (1 paso), y si lee a, un paso más.', 'Configuraciones = pasos + 1.'],
      explicacion: '$|w| + 1$ pasos (o $|w| + 2$ si termina en a), más la configuración inicial.',
    },
    {
      id: 'cf-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Una configuración guarda el estado, el contenido de la cinta y la posición del cabezal.', verdad: true, porque: 'Es todo lo que cambia durante la ejecución.' },
        { texto: 'Una configuración guarda también la tabla de reglas.', verdad: false, porque: 'Las reglas son de la máquina y no cambian.' },
        { texto: '$C \\vdash^* C\'$ incluye el caso de cero pasos, $C = C\'$.', verdad: true, porque: 'Es «en un número finito de pasos», que puede ser 0.' },
        { texto: 'Con entrada finita, en cada paso la cinta tiene un número finito de casillas no blancas.', verdad: true, porque: 'Cada paso escribe en una sola casilla.' },
      ],
    },
    {
      id: 'cf-error', tipo: 'error', enunciado: '$(q, c, 4) \\vdash (q\', c\', j)$ con una regla que escribe y mueve a la izquierda. ¿Qué paso falla?',
      pasos: ['El cabezal está en la casilla 4.', 'La regla escribe en la casilla 4.', 'Mover a la izquierda suma 1 a la posición.', 'Así $j = 5$.'],
      falla: 2,
      explicacion: 'Izquierda resta: $j = 3$.',
    },
    {
      id: 'cf-elegir', tipo: 'elegir', enunciado: '¿Cuándo acepta la máquina, según la definición de la parada?',
      opciones: ['Si desde la configuración inicial se llega en finitos pasos a una con estado final', 'Si en algún momento lee el blanco', 'Si la cinta termina vacía', 'Si nunca se detiene'],
      correcta: 0,
      porQueNo: [null, 'Leer el blanco es normal: así sabe dónde acaba la entrada.', 'El contenido final de la cinta no decide nada.', 'No detenerse no es aceptar.'],
      explicacion: '$C_0 \\vdash^* (q, c, i)$ con $q \\in F$.',
    },
    {
      id: 'cf-dem', tipo: 'demostrar', enunciado: 'Demuestra que en cada configuración de una ejecución con entrada finita hay un número finito de casillas no blancas.',
      solucion: [
        { texto: 'Al inicio, las no blancas son las de la entrada: finitas.', porque: 'Caso base.' },
        { texto: 'Un paso cambia como mucho una casilla.', porque: 'Solo escribe donde está el cabezal.' },
        { texto: 'Así, tras $n$ pasos hay como mucho $|w| + n$ no blancas.', porque: 'Inducción.' },
      ],
    },
  ],

  '10-4-termina-en-a': [
    {
      id: 'ta-casos', tipo: 'casos', enunciado: '¿Cuántos pasos da la máquina «termina en a» con cada entrada antes de detenerse? (Puedes deducir la regla sin simular.)',
      caso: (rng) => { const w = palabra(rng, 'ab', 0, 25); return { dato: `entrada de largo $${w.length}$ que ${w ? `termina en <b>${w.at(-1)}</b>` : 'es vacía'}`, respuesta: pasos(TERMINA_A, w), p: w }; },
      fuerzaBruta: (w) => w.length + 1 + (w.endsWith('a') ? 1 : 0),
      pistas: ['Avanza hasta el blanco: $|w| + 1$ pasos (el último retrocede).', 'Si lee a, un paso más y acepta; si lee b o el blanco, se traba.'],
      explicacion: '$|w| + 2$ si termina en a, $|w| + 1$ si no.',
    },
    {
      id: 'ta-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'La máquina rechaza trabándose: en $q_1$ leyendo b no hay regla.', verdad: true, porque: 'Se detiene en un estado no final.' },
        { texto: 'Con la cadena vacía, la máquina acepta.', verdad: false, porque: 'Retrocede al blanco y en $q_1$ con blanco no hay regla: rechaza.' },
        { texto: 'Para saber si termina en a, la máquina necesita ir hasta el final.', verdad: true, porque: 'No sabe dónde acaba la entrada sin leer el blanco.' },
        { texto: 'Con entrada «a», da 3 pasos.', verdad: true, porque: 'Avanza, ve el blanco y retrocede, lee a y avanza: 3.' },
      ],
    },
    {
      id: 'ta-error', tipo: 'error', enunciado: 'Diseño para «termina en ab». ¿Qué paso falla?',
      pasos: ['$q_0$ avanza sobre a y b hasta el blanco y retrocede a $q_1$.', '$q_1$ con b retrocede a $q_2$.', '$q_2$ con b retrocede a $q_3$, final.', 'Así acepta exactamente las que terminan en ab.'],
      falla: 2,
      explicacion: 'Lo penúltimo tiene que ser una <b>a</b>: $q_2$ con a va al final. Con b aceptaría las que terminan en bb.',
    },
    {
      id: 'ta-elegir', tipo: 'elegir', enunciado: '¿Cómo rechaza esta máquina una cadena que termina en b?',
      opciones: ['Se traba en $q_1$, que no es final, al leer b', 'Escribe un 0 en la cinta', 'Entra en un bucle infinito', 'Pasa a un estado de rechazo explícito'],
      correcta: 0,
      porQueNo: [null, 'La salida no se escribe en la cinta.', 'No: se detiene.', 'Esta máquina no tiene estado de rechazo: rechazar es detenerse fuera de $F$.'],
      explicacion: 'Detenerse en un estado no final es rechazar.',
    },
    {
      id: 'ta-dem', tipo: 'demostrar', enunciado: 'Diseña una máquina que reconozca las cadenas sobre $\\{a, b\\}$ que <b>empiezan</b> por a, y di cuántos pasos da.',
      solucion: [
        { texto: '$\\delta(q_0, a) = (q_1, a, P)$ con $q_1$ final; con b o blanco no hay regla.', porque: 'Basta mirar el primer símbolo.' },
        { texto: 'Acepta en 1 paso si empieza por a; si no, se traba en 0 pasos.', porque: 'No necesita recorrer la cadena.' },
        { texto: 'Contrasta con «termina en a», que necesita $|w| + 2$ pasos.', porque: 'El final hay que buscarlo.' },
      ],
    },
  ],

  '10-5-ceros-unos': [
    {
      id: 'cu-casos', tipo: 'casos', enunciado: '¿Acepta la tabla <b>de la conferencia</b> (sin la revisión previa) cada entrada? Escribe 1 si acepta y 0 si no.',
      caso: (rng) => { const n = entero(rng, 0, 4); const w = rng() < 0.4 ? '0'.repeat(n) + '1'.repeat(n) : palabra(rng, '01', 1, 7); return { dato: `<b>${w || 'ε'}</b>`, respuesta: acepta(CEROS_UNOS_TABLA, w), p: w }; },
      fuerzaBruta: (w) => { let h = 0; for (const x of w) { h += x === '0' ? 1 : -1; if (h < 0) return 0; } return h === 0 ? 1 : 0; },
      pistas: ['Cada 1 se tacha con un 0 que esté a su izquierda y sin pareja todavía.', 'Piensa en 0 como «abre paréntesis» y 1 como «cierra».'],
      explicacion: 'La tabla acepta exactamente las cadenas con tantos 0 como 1 en las que ningún prefijo tiene más 1 que 0 (paréntesis bien cerrados): 0101 y 0011 sí, 0110 no. Es más que $0^n1^n$; por eso hace falta la revisión previa.',
    },
    {
      id: 'cu-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'La tabla de la conferencia acepta 0101.', verdad: true, porque: 'Tacha parejas sin mirar si hay un 0 después de un 1.' },
        { texto: 'La tabla rechaza toda cadena con más 0 que 1.', verdad: true, porque: 'Algún 0 tachado no encuentra un 1 y $q_1$ se traba en el blanco.' },
        { texto: 'Con $0^5 1^5$, al aceptar hay 10 X en la cinta.', verdad: true, porque: 'Se tacha cada símbolo.' },
        { texto: 'Basta comprobar que hay tantos 0 como 1 para reconocer $0^n 1^n$.', verdad: false, porque: '10 tiene uno de cada y no está.' },
      ],
    },
    {
      id: 'cu-error', tipo: 'error', enunciado: 'Alguien afirma que la tabla reconoce exactamente $\\{0^n 1^n\\}$. ¿Qué paso de su prueba falla?',
      pasos: ['Cada vuelta tacha un 0 y un 1.', 'Acepta solo si al final todo está tachado.', 'Así, acepta solo si hay tantos 0 como 1.', 'Luego acepta exactamente $0^n 1^n$.'],
      falla: 3,
      explicacion: 'Tantos 0 como 1 no basta: falta que todos los 0 vayan antes que los 1. La tabla acepta 0101.',
    },
    {
      id: 'cu-elegir', tipo: 'elegir', enunciado: '¿Qué comprobación le falta a la tabla de la conferencia?',
      opciones: ['Que no aparezca un 0 a la derecha de un 1', 'Que la cadena no sea vacía', 'Que haya al menos un 0', 'Que la longitud sea par'],
      correcta: 0,
      porQueNo: [null, 'La vacía es $0^0 1^0$: debe aceptarse.', '$\\varepsilon$ no tiene ceros y está en el lenguaje.', 'Ya la garantiza al emparejar; 0101 es par.'],
      explicacion: 'Es lo que añade el estado $q_4$ de la versión corregida.',
    },
    {
      id: 'cu-dem', tipo: 'demostrar', enunciado: 'Demuestra que la tabla rechaza toda cadena con más 1 que 0.',
      solucion: [
        { texto: 'Cada vuelta tacha exactamente un 0 y un 1.', porque: 'Así funciona $q_0 \\to q_1 \\to q_2$.' },
        { texto: 'Cuando ya no quedan 0, $q_0$ salta las X; si encuentra un 1, no tiene regla para él.', porque: 'En $q_0$ solo hay reglas para 0, X y el blanco.' },
        { texto: 'Con más 1 que 0 queda algún 1 sin tachar: se traba en $q_0$, que no es final.', porque: 'Rechaza.' },
      ],
    },
  ],

  '10-6-otra-maquina': [
    {
      id: 'om-casos', tipo: 'casos', enunciado: 'Con la máquina corregida de la parada, ¿acepta cada entrada? Escribe 1 si acepta y 0 si no.',
      caso: (rng) => { const n = entero(rng, 0, 4); const w = rng() < 0.4 ? '0'.repeat(n) + '1'.repeat(n) : palabra(rng, '01', 1, 7); return { dato: `<b>${w || 'ε'}</b>`, respuesta: acepta(EJERCICIO_CORREGIDO, w), p: w }; },
      fuerzaBruta: (w) => (esCerosUnos(w) ? 1 : 0),
      pistas: ['La máquina corregida reconoce exactamente $\\{0^n1^n\\}$.'],
      explicacion: 'Acepta justo las cadenas $0^n 1^n$, también la vacía.',
    },
    {
      id: 'om-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Dos máquinas distintas pueden reconocer el mismo lenguaje.', verdad: true, porque: 'Esta y la de la parada anterior (corregida).' },
        { texto: 'La máquina corregida tacha desde el centro: el primer 1 y el último 0, alternando.', verdad: true, porque: 'Es la idea del ejercicio.' },
        { texto: 'La máquina corregida acepta 0101.', verdad: false, porque: 'Rechaza: tras tachar el centro, un 0 queda donde debería haber X.' },
        { texto: 'La figura de la conferencia, tal cual, reconoce $0^n 1^n$.', verdad: false, porque: 'Tiene flechas que no hacen lo que el texto describe; por eso se corrige.' },
      ],
    },
    {
      id: 'om-error', tipo: 'error', enunciado: 'Se razona sobre la máquina corregida con 000111. ¿Qué paso falla?',
      pasos: ['$q_0$ salta los 0 y tacha el primer 1.', '$q_2$ va a la izquierda y tacha el último 0.', 'Se repite hasta tachar todo: 3 X en la cinta.', '$q_3$ comprueba que solo quedan X y acepta.'],
      falla: 2,
      explicacion: 'Se tachan los 6 símbolos: hay 6 X.',
    },
    {
      id: 'om-elegir', tipo: 'elegir', enunciado: 'En la máquina corregida, ¿qué estado va a la izquierda en busca de un 0?',
      opciones: ['$q_2$', '$q_1$', '$q_0$', '$q_3$'],
      correcta: 0,
      porQueNo: [null, '$q_1$ va a la derecha buscando un 1.', '$q_0$ salta los 0 iniciales hacia la derecha.', '$q_3$ es la comprobación final.'],
      explicacion: '$q_2$ salta X hacia la izquierda y tacha el 0 que encuentra.',
    },
    {
      id: 'om-dem', tipo: 'demostrar', enunciado: 'Explica por qué la máquina corregida rechaza 0101.',
      solucion: [
        { texto: '$q_0$ salta el primer 0 y tacha el primer 1 (posición 2): 0X01.', porque: 'Primer 1.' },
        { texto: '$q_2$ va a la izquierda y tacha el 0 de la posición 1: XX01.', porque: 'Último 0 antes del centro.' },
        { texto: '$q_1$ va a la derecha saltando X y encuentra el 0 de la posición 3: no tiene regla para 0 y se traba.', porque: 'Un 0 a la derecha de un 1.' },
      ],
    },
  ],

  '10-7-aceptar': [
    {
      id: 'ac-casos', tipo: 'casos', enunciado: 'Una máquina que avanza hasta el blanco y retrocede: con a se detiene en el final $q_2$; con b entra en un bucle; con la vacía se traba en $q_1$ (no final). ¿Qué pasa con cada entrada? Escribe 1 si <b>acepta por estado final</b>, 2 si se detiene en un estado no final y 3 si no se detiene.',
      caso: (rng) => { const w = palabra(rng, 'ab', 0, 6); return { dato: `<b>${w || 'ε'}</b>`, respuesta: w === '' ? 2 : w.endsWith('a') ? 1 : 3, p: w }; },
      fuerzaBruta: (w) => { const M = { id: 'tres-r', cintas: 1, blanco: '*', inicial: 'q0', finales: ['q2'], delta: { 'q0|a': ['q0', 'a', 1], 'q0|b': ['q0', 'b', 1], 'q0|*': ['q1', '*', -1], 'q1|a': ['q2', 'a', 0], 'q1|b': ['q3', 'b', 1], 'q3|a': ['q3', 'a', 1], 'q3|b': ['q3', 'b', 1], 'q3|*': ['q3', '*', 1] } }; const r = ejecutar(M, w, { max: 300 }); return r.fin === 'acepta' ? 1 : r.fin === 'rechaza' ? 2 : 3; },
      pistas: ['Mira solo el último símbolo (o si es vacía).'],
      explicacion: 'Los tres destinos: aceptar, detenerse sin aceptar y no detenerse.',
    },
    {
      id: 'ac-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Por estado final, una cadena con la que la máquina no se detiene no se acepta.', verdad: true, porque: 'Nunca llega a detenerse en $F$.' },
        { texto: 'Por parada, se acepta toda cadena con la que la máquina se detiene, en el estado que sea.', verdad: true, porque: 'Es el criterio.' },
        { texto: 'Los dos criterios reconocen familias de lenguajes distintas.', verdad: false, porque: 'Cada máquina de un criterio se transforma en otra del otro.' },
        { texto: 'Para pasar de estado final a parada, los atascos en estados no finales se convierten en un bucle ($q_\\infty$).', verdad: true, porque: 'Así ya no paran.' },
      ],
    },
    {
      id: 'ac-error', tipo: 'error', enunciado: 'Transformación de parada a estado final. ¿Qué paso falla?',
      pasos: ['Se añade un estado final nuevo $q_F$, y solo él es final.', 'Cada atasco (estado sin regla para el símbolo leído) se cambia por una regla hacia $q_F$.', 'Además, las ejecuciones que antes no se detenían también se mandan a $q_F$.', 'La nueva máquina acepta por estado final las mismas cadenas.'],
      falla: 2,
      explicacion: 'Por parada, no detenerse es <b>no</b> aceptar: esos casos deben seguir sin llegar a $q_F$. (Y tampoco se podría: no hay forma de detectar que una ejecución no va a parar.)',
    },
    {
      id: 'ac-elegir', tipo: 'elegir', enunciado: 'En la transformación de estado final a parada, ¿para qué sirve $q_\\infty$?',
      opciones: ['Para que la máquina no se detenga donde antes rechazaba', 'Para aceptar más rápido', 'Para que la máquina se detenga siempre', 'Para marcar el final de la entrada'],
      correcta: 0,
      porQueNo: [null, 'No acelera nada.', 'Es al revés: evita que se detenga.', 'El final de la entrada lo marca el blanco.'],
      explicacion: 'Por parada, detenerse es aceptar: los rechazos tienen que convertirse en no detenerse.',
    },
    {
      id: 'ac-dem', tipo: 'demostrar', enunciado: 'Demuestra que si $L$ lo reconoce una máquina por estado final, también lo reconoce una por parada.',
      solucion: [
        { texto: 'Añade un estado $q_\\infty$ con reglas que lo dejan en sí mismo con cualquier símbolo.', porque: 'Un bucle.' },
        { texto: 'Para cada atasco en un estado no final, añade una regla hacia $q_\\infty$.', porque: 'Los rechazos ya no paran.' },
        { texto: 'La nueva máquina se detiene solo donde la vieja se detenía en un estado final: para exactamente con las cadenas de $L$.', porque: 'Los demás casos o no paraban o ahora no paran.' },
      ],
    },
  ],

  '10-8-sumar': [
    {
      id: 'su-casos', tipo: 'casos', enunciado: '¿Cuántos pasos da cada máquina de la parada?',
      caso: (rng) => { if (rng() < 0.4) { const x = entero(rng, 0, 15); return { dato: `$x + 1$ con $x = ${x}$`, respuesta: pasos(SUMA_UNO, '1'.repeat(x)), p: { t: 1, x } }; } const x = entero(rng, 0, 10), y = entero(rng, 0, 10); return { dato: `$x + y$ con $x = ${x}$, $y = ${y}$`, respuesta: pasos(SUMA_XY, '1'.repeat(x) + '0' + '1'.repeat(y)), p: { t: 2, x, y } }; },
      fuerzaBruta: ({ t, x, y }) => (t === 1 ? x + 1 : x + y + 3),
      pistas: ['$x + 1$: recorre los $x$ palotes y escribe uno en el blanco.', '$x + y$: recorre todo (cambiando el 0 por 1), retrocede y borra un 1.'],
      explicacion: '$x + 1$ pasos para la primera; $x + y + 3$ para la suma.',
    },
    {
      id: 'su-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'En unario, el número 3 se escribe 111.', verdad: true, porque: 'Un palote por unidad.' },
        { texto: 'La máquina de $x + y$ cambia el separador 0 por un 1 y borra un 1 al final.', verdad: true, porque: 'Así quedan $x + y$ palotes.' },
        { texto: 'Con $y = 0$, la máquina de $x + y$ borra el 1 que puso en lugar del separador.', verdad: true, porque: 'Es el último 1 de la cinta.' },
        { texto: 'La máquina de $x + 1$ necesita volver al principio de la cinta.', verdad: false, porque: 'Basta escribir un 1 en el primer blanco.' },
      ],
    },
    {
      id: 'su-error', tipo: 'error', enunciado: 'Diseño de una máquina para $f(x) = 2x$. ¿Qué paso falla?',
      pasos: ['Tacha el primer 1 sin tachar (lo cambia por X).', 'Va al final y escribe dos 1 detrás de un separador.', 'Vuelve y repite hasta tachar todos.', 'Al final, el resultado es lo que hay detrás del separador, $2x$ palotes; y los X se dejan en la cinta.'],
      falla: 3,
      explicacion: 'El resultado debe quedar limpio en la cinta: hay que borrar las X (y el separador) o la salida no es $2x$ en unario.',
    },
    {
      id: 'su-elegir', tipo: 'elegir', enunciado: 'Con $x = 2$ y $y = 0$ (entrada 110), ¿qué 1 borra la máquina al final?',
      opciones: ['El que escribió en lugar del separador', 'El primero de la cinta', 'Ninguno', 'Uno de los de $y$'],
      correcta: 0,
      porQueNo: [null, 'Borra el último, no el primero.', 'Siempre borra uno: escribió uno de más.', 'No hay palotes de $y$.'],
      explicacion: 'Tras 111 retrocede al último 1, que es el antiguo separador.',
    },
    {
      id: 'su-dem', tipo: 'demostrar', enunciado: 'Demuestra que la máquina de $x + y$ deja exactamente $x + y$ palotes.',
      solucion: [
        { texto: 'Al inicio hay $x + y$ palotes y un 0.', porque: 'Entrada $1^x 0 1^y$.' },
        { texto: 'Cambia el 0 por 1: $x + y + 1$ palotes seguidos.', porque: 'Regla $q_0$ con 0.' },
        { texto: 'Llega al blanco, retrocede y borra un 1: $x + y$.', porque: 'Reglas $q_1$ y $q_2$.' },
      ],
    },
  ],

  '10-9-rotar': [
    {
      id: 'ro-casos', tipo: 'casos', enunciado: '¿Cuántos pasos da la máquina de rotar a la derecha con cada entrada? (Busca la fórmula en función de la longitud.)',
      caso: (rng) => { const w = palabra(rng, 'abc', 0, 12); return { dato: `entrada de largo $${w.length}$`, respuesta: pasos(ROTAR, w), p: w }; },
      fuerzaBruta: (w) => (w.length ? 2 * w.length + 2 : 2),
      pistas: ['Ida: $n$ pasos hasta el blanco y uno para retroceder.', 'Vuelta: borra el último y retrocede $n$ casillas hasta el blanco de la izquierda, y escribe.'],
      explicacion: '$2n + 2$ pasos para $n \\ge 1$; con la vacía, 2.',
    },
    {
      id: 'ro-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'La máquina guarda el último símbolo en el estado ($r_a$, $r_b$, $r_c$).', verdad: true, porque: 'Es la «memoria en el estado».' },
        { texto: 'Con un alfabeto de 5 letras harían falta 5 estados de transporte.', verdad: true, porque: 'Uno por símbolo que recordar.' },
        { texto: 'Un solo estado de transporte bastaría si se escribe el símbolo en otra casilla.', verdad: false, porque: 'Al llegar a la izquierda tiene que saber cuál escribir, y la cinta ya no lo tiene.' },
        { texto: 'Rotar abc a la derecha da cab.', verdad: true, porque: 'El último pasa delante.' },
      ],
    },
    {
      id: 'ro-error', tipo: 'error', enunciado: 'Rotar a la <b>izquierda</b> (abc → bca). ¿Qué paso falla?',
      pasos: ['Lee el primer símbolo y lo recuerda en el estado.', 'Lo borra y avanza.', 'Va hasta la última letra y escribe encima el símbolo recordado.', 'Así abc queda bca.'],
      falla: 2,
      explicacion: 'Hay que escribirlo en el primer <b>blanco</b> detrás de la cadena. Encima de la última letra la machaca: abc quedaría «ba» más un hueco.',
    },
    {
      id: 'ro-elegir', tipo: 'elegir', enunciado: '¿Por qué no se puede usar un solo estado de transporte para las tres letras?',
      opciones: ['Porque al llegar al principio la máquina tiene que saber qué letra escribir', 'Porque hay tres reglas por estado', 'Porque las máquinas no pueden tener bucles', 'Porque la cinta solo admite tres símbolos'],
      correcta: 0,
      porQueNo: [null, 'El número de reglas no lo impide.', 'Sí pueden.', 'La cinta admite también el blanco.'],
      explicacion: 'La única memoria finita de la máquina es su estado.',
    },
    {
      id: 'ro-dem', tipo: 'demostrar', enunciado: 'Explica por qué la máquina de rotar necesita como mucho $2 + |\\Sigma| + 1$ estados para cualquier longitud de entrada.',
      solucion: [
        { texto: '$q_0$ (ir al final) y $q_1$ (leer el último).', porque: 'Dos estados de control.' },
        { texto: 'Un $r_x$ por cada símbolo $x$ que haya que recordar: $|\\Sigma|$.', porque: 'Memoria en el estado.' },
        { texto: 'Más el final $q_f$. Ninguno depende de la longitud: el recorrido se hace con bucles.', porque: 'Los bucles reutilizan estados.' },
      ],
    },
  ],

  '10-10-varias-cintas': [
    {
      id: 'vc-casos', tipo: 'casos', enunciado: '¿Cuántos palíndromos de longitud $n$ hay sobre un alfabeto de $k$ símbolos?',
      caso: (rng) => { const k = entero(rng, 2, 4), n = entero(rng, 0, 9); return { dato: `$n = ${n}$, $k = ${k}$`, respuesta: k ** Math.ceil(n / 2), p: { k, n } }; },
      fuerzaBruta: ({ k, n }) => { let c = 0; for (let m = 0; m < k ** n; m++) { const s = Array.from({ length: n }, (_, i) => Math.floor(m / k ** i) % k); if (s.join() === [...s].reverse().join()) c++; } return n === 0 ? 1 : c; },
      pistas: ['La primera mitad (con el centro si $n$ es impar) decide el resto.'],
      explicacion: '$k^{\\lceil n/2 \\rceil}$.',
    },
    {
      id: 'vc-vf', tipo: 'vf', enunciado: '¿Verdadero o falso?',
      afirmaciones: [
        { texto: 'Una máquina de dos cintas reconoce lenguajes que ninguna de una cinta reconoce.', verdad: false, porque: 'Se pueden simular con una cinta: cambia la velocidad, no lo que se reconoce.' },
        { texto: 'Una máquina no determinista acepta si <b>alguna</b> de sus ejecuciones acepta.', verdad: true, porque: 'Es la definición.' },
        { texto: 'La tabla de palíndromos de la conferencia, tal cual, acepta todas las cadenas de largo 3 sobre $\\{a, b\\}$.', verdad: true, porque: 'Compara mal las cintas; por eso se corrige.' },
        { texto: 'Con dos cintas, los palíndromos se reconocen en un número de pasos proporcional a $n$.', verdad: true, porque: 'Copiar, rebobinar y comparar: unos $3n$ pasos.' },
      ],
    },
    {
      id: 'vc-error', tipo: 'error', enunciado: 'Palíndromos con dos cintas. ¿Qué paso falla?',
      pasos: ['Copia la entrada en la cinta 2 mientras avanza.', 'Rebobina la cinta 1 al principio.', 'Compara avanzando la cinta 1 hacia la derecha y la cinta 2 también hacia la derecha, desde su principio.', 'Si todo coincide, acepta.'],
      falla: 2,
      explicacion: 'Así compara la cadena consigo misma (siempre acepta). Hay que recorrer la cinta 2 desde el <b>final</b> hacia la izquierda, o haberla copiado al revés.',
    },
    {
      id: 'vc-elegir', tipo: 'elegir', enunciado: '¿Cuándo acepta una máquina no determinista?',
      opciones: ['Cuando alguna de sus ejecuciones posibles acepta', 'Cuando todas sus ejecuciones aceptan', 'Cuando la mayoría acepta', 'Cuando la primera ejecución acepta'],
      correcta: 0,
      porQueNo: [null, 'Es demasiado exigente: basta una.', 'No hay votación.', 'No hay una «primera» ejecución.'],
      explicacion: 'Basta un camino que acepte.',
    },
    {
      id: 'vc-dem', tipo: 'demostrar', enunciado: 'Describe cómo reconocer palíndromos con una sola cinta.',
      solucion: [
        { texto: 'Lee el primer símbolo, lo recuerda en el estado y lo borra.', porque: 'Memoria en el estado.' },
        { texto: 'Va al último símbolo; si no coincide, se traba; si coincide, lo borra.', porque: 'Compara los extremos.' },
        { texto: 'Vuelve al principio y repite. Si se vacía (o queda uno), acepta.', porque: 'Unos $n^2$ pasos, frente a los $3n$ con dos cintas.' },
      ],
    },
  ],
};
