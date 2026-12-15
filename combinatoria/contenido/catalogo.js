// La fila «Combinatoria» de la biblioteca: un libro por conferencia, cada uno una constelación de paradas.
// `ilustracion`: SVG pequeño para la portada (viewBox 0 0 120 50), con las clases de la biblioteca.
const p = (id, titulo, resumen) => ({ id, titulo, resumen, carga: () => import(`./${id.split('-')[0]}/${id}.js`) });

export const LIBROS = [
  // ---------------------------------------------------------------- fila «Teoría de Números» (Conferencias 1 a 6 de MD I)
  { numero: 1, romano: 'I', fila: 'teoria', titulo: 'Principios · Divisibilidad', conferencia: 'Conferencia 1 · 9 de septiembre de 2025', disponible: true, practica: true, color: 'cian',
    ilustracion: '<line x1="2" y1="40" x2="118" y2="40" class="i-eje"/><path d="M5 40Q20 12 35 40M35 40Q50 12 65 40M65 40Q80 12 95 40" class="i-cian"/><circle cx="95" cy="40" r="4" class="i-oro-r"/>', paradas: [
      p('1-1-buen-orden', 'Buen orden', 'Siempre hay un primero'),
      p('1-2-induccion', 'Inducción', 'La primera cae y cada una tumba a la siguiente'),
      p('1-3-equivalencia', 'El contraejemplo mínimo', 'Buen orden ⇔ inducción'),
      p('1-4-divisibilidad', 'Dividir es saltar', 'Saltos que caen justo'),
      p('1-5-division', 'Algoritmo de la división', 'Siempre sobra menos que un salto'),
      p('1-6-primos', 'Primos', 'Los que no forman rectángulo'),
      p('1-7-infinitos', 'Infinitos primos', 'Nunca hay un último'),
    ] },
  { numero: 2, romano: 'II', fila: 'teoria', titulo: 'mcd · Diofánticas · mcm', conferencia: 'Conferencia 2', disponible: true, practica: true, color: 'rosa',
    ilustracion: '<rect x="10" y="8" width="60" height="34" class="i-cian"/><rect x="10" y="8" width="34" height="34" class="i-violeta"/><rect x="44" y="8" width="26" height="26" class="i-oro-r"/>', paradas: [
      p('2-1-mcd', 'Máximo común divisor', 'El trozo más grande que mide las dos'),
      p('2-2-combinaciones', 'Fabricar el mcd', 'La rana de dos saltos'),
      p('2-3-divisores-comunes', 'Los divisores del mcd', 'El mcd los contiene a todos'),
      p('2-4-euclides', 'Algoritmo de Euclides', 'Cuadrados cada vez más pequeños'),
      p('2-5-al-reves', 'Euclides al revés', 'Subir para encontrar los coeficientes'),
      p('2-6-diofanticas', 'Ecuaciones diofánticas', 'Puntos enteros sobre una recta'),
      p('2-7-mcm', 'Mínimo común múltiplo', 'Donde los saltos coinciden'),
    ] },
  { numero: 3, romano: 'III', fila: 'teoria', titulo: 'Primos · Teorema Fundamental', conferencia: 'Conferencia 3', disponible: true, practica: true, color: 'oro',
    ilustracion: '<path d="M60 8L35 25M60 8L85 25M35 25L22 42M35 25L48 42" class="i-violeta"/><g class="i-oro-r"><circle cx="85" cy="25" r="4"/><circle cx="22" cy="42" r="4"/><circle cx="48" cy="42" r="4"/></g>', paradas: [
      p('3-1-lema-euclides', 'Lema de Euclides', 'Un primo no se puede repartir'),
      p('3-2-fundamental', 'Teorema Fundamental', 'Dos árboles, las mismas hojas'),
      p('3-3-canonica', 'Forma canónica · 6q ± 1', 'Torres de primos y seis columnas'),
      p('3-4-wilson', 'Teorema de Wilson', 'Cada hora con su pareja'),
      p('3-5-fermat', 'Fermat con collares', 'Filas de p giros'),
      p('3-6-compuestos', 'Desiertos sin primos', 'Tan largos como quieras'),
    ] },
  { numero: 4, romano: 'IV', fila: 'teoria', titulo: 'Congruencia', conferencia: 'Conferencia 4', disponible: true, practica: true, color: 'cian',
    ilustracion: '<circle cx="60" cy="25" r="20" class="i-cian"/><path d="M60 25L72 13" class="i-oro"/><g class="i-violeta-r"><circle cx="60" cy="5" r="3"/><circle cx="79" cy="31" r="3"/><circle cx="41" cy="31" r="3"/></g>',
    paradas: [
      p('4-1-congruencia', 'Congruencia', 'Enrollar la recta en un reloj'),
      p('4-2-clases', 'Clases de restos', 'Cada entero, en una sola columna'),
      p('4-3-operar', 'Operar en el reloj', 'Cambiar cada número por el más cómodo'),
      p('4-5-cancelar', 'Cancelar', 'Baraja o choque'),
      p('4-6-polinomios', 'Polinomios', 'El dibujo se repite cada n'),
      p('4-4-fermat', 'Pequeño Teorema de Fermat', 'Multiplicar baraja las horas'),
    ] },
  { numero: 5, romano: 'V', fila: 'teoria', titulo: 'Residuos · Teorema Chino · Euler', conferencia: 'Conferencias 5 y 6', disponible: true, practica: true, color: 'rosa',
    ilustracion: '<circle cx="35" cy="25" r="14" class="i-cian"/><circle cx="85" cy="25" r="14" class="i-violeta"/><rect x="50" y="15" width="20" height="20" class="i-oro-r"/>',
    paradas: [
      p('5-1-residuos', 'Sistemas completos', 'Una hora para cada uno'),
      p('5-2-ecuacion', 'La ecuación ax ≡ b', 'Las flechas que llegan a b'),
      p('5-4-chino', 'Teorema Chino del Resto', 'Cada casilla, una sola vez'),
      p('5-3-inverso', 'El inverso', 'Saltar hasta pisar el 1'),
      p('5-5-wilson', 'Wilson con inversos', 'Las parejas se anulan'),
      p('5-6-reducido', 'Función de Euler', 'Tachar los que comparten factor'),
      p('5-7-euler', 'Teorema de Euler', 'Fermat para cualquier reloj'),
      p('5-8-multiplicativas', 'φ es multiplicativa', 'Filas buenas por columnas buenas'),
    ] },
  {
    numero: 7, romano: 'VII', titulo: 'Contar · Permutar · Elegir', conferencia: 'Conferencia 7 · 4 de noviembre de 2025', disponible: true, practica: true,
    color: 'oro',
    ilustracion: '<g class="i-violeta-r"><circle cx="14" cy="34" r="5"/><circle cx="30" cy="20" r="5"/><circle cx="46" cy="34" r="5"/></g><path d="M58 27h16" class="i-eje"/><circle cx="96" cy="27" r="9" class="i-oro-r"/>',
    paradas: [
      p('7-1-emparejar', 'Contar es emparejar', 'Coordinables, y el torneo de n jugadores'),
      p('7-2-suma', 'Principio de la suma', 'Los 21 pares con x² + y² ≤ 5'),
      p('7-3-producto', 'Principio del producto', 'Por qué un conjunto de n elementos tiene 2ⁿ subconjuntos'),
      p('7-4-permutacion', 'Permutación', 'Poner a todos en fila: n!'),
      p('7-5-variacion', 'Variación', 'Elegir k y darles un puesto'),
      p('7-6-combinacion', 'Combinación', 'Elegir k sin orden: la fusión'),
      p('7-7-rectangulos', 'Rectángulos de un tablero', 'Elegir dos líneas de cada dirección'),
      p('7-8-cual-uso', '¿Cuál uso?', 'Dos preguntas que lo deciden'),
      p('7-9-invariantes', 'Invariantes: el 8-puzzle', 'Lo que ningún movimiento cambia'),
    ],
  },
  {
    numero: 8, romano: 'VIII', titulo: 'Palabras · Binomio · Repartos', conferencia: 'Conferencia 8 · 10 de noviembre de 2025', disponible: true, practica: true, color: 'cian',
    ilustracion: '<g class="i-oro-r"><circle cx="12" cy="27" r="4"/><circle cx="24" cy="27" r="4"/></g><path d="M34 14v26" class="i-violeta"/><g class="i-oro-r"><circle cx="44" cy="27" r="4"/></g><path d="M54 14v26" class="i-violeta"/><g class="i-oro-r"><circle cx="64" cy="27" r="4"/><circle cx="76" cy="27" r="4"/><circle cx="88" cy="27" r="4"/></g>',
    paradas: [
      p('8-1-palabras', 'Palabras y repartos', 'nᵏ palabras; kⁿ repartos'),
      p('8-2-binomio', 'Binomio de Newton', 'Cada sumando es una palabra de a y b'),
      p('8-3-simetria', 'Elegir es dejar fuera', 'C(n, k) = C(n, n − k)'),
      p('8-4-pascal', 'Con él o sin él', 'La fórmula de Pascal'),
      p('8-5-lider', 'Comité con líder', 'Tres formas de contar lo mismo'),
      p('8-6-hockey', 'El palo de hockey', 'Clasificar por el mayor'),
      p('8-7-repeticion', 'Letras repetidas', 'n! / (n₁! ⋯ nₖ!)'),
      p('8-8-estrellas', 'Estrellas y barras', 'Objetos iguales en cajas distintas'),
      p('8-9-composiciones', 'Composiciones', '2ⁿ⁻¹ formas de partir n'),
      p('8-10-particiones', 'Stirling y Bell', 'Cajas idénticas'),
    ],
  },
  {
    numero: 9, romano: 'IX', titulo: 'Inclusión-exclusión · Palomar', conferencia: 'Conferencia 9 · 18 de noviembre de 2025', disponible: true, practica: true, color: 'rosa',
    ilustracion: '<circle cx="48" cy="25" r="17" class="i-violeta"/><circle cx="72" cy="25" r="17" class="i-cian"/>',
    paradas: [
      p('9-1-fiesta', 'Inclusión-exclusión', 'Los 200 estudiantes y la fiesta'),
      p('9-2-una-vez', 'Cada uno cuenta una vez', 'La demostración, siguiendo a un elemento'),
      p('9-3-exactamente', 'Exactamente R', 'Sₖ y la generalización'),
      p('9-4-caminos', 'Caminos sombreados', 'Exactamente dos segmentos: 411'),
      p('9-5-palomar', 'Principio del palomar', 'Al menos ⌈m/n⌉ en una casilla'),
      p('9-6-suma-divisible', 'Una suma divisible por n', 'Prefijos y restos'),
      p('9-7-conocidos', 'Mismos conocidos', 'Dos con el mismo número'),
      p('9-8-seis', 'Seis personas', 'Tres que se conocen o tres que no'),
    ],
  },
  {
    numero: 10, romano: 'X', fila: 'computabilidad', titulo: 'Máquinas de Turing', conferencia: 'Matemática Discreta II · Conferencia 9 (sus dos versiones)', disponible: true, practica: false,
    color: 'cian',
    ilustracion: '<g class="i-cian"><rect x="8" y="16" width="16" height="16"/><rect x="24" y="16" width="16" height="16"/><rect x="40" y="16" width="16" height="16"/><rect x="56" y="16" width="16" height="16"/><rect x="72" y="16" width="16" height="16"/></g><path d="M48 44l-6 -8h12z" class="i-oro-r"/>',
    paradas: [
      p('10-1-calcular', '¿Qué es calcular?', 'Funciones, cadenas y lenguajes'),
      p('10-2-anatomia', 'Anatomía de la máquina', 'Cinta, cabezal y reglas'),
      p('10-3-configuracion', 'Configuraciones', 'Fotos de la máquina y ⊢'),
      p('10-4-termina-en-a', 'Termina en a', 'Buscar el final y mirar atrás'),
      p('10-5-ceros-unos', '0ⁿ1ⁿ: tachar parejas', 'Y lo que la tabla acepta de más'),
      p('10-6-otra-maquina', 'Otra máquina', 'El mismo lenguaje, desde el centro'),
      p('10-7-aceptar', 'Aceptar: dos criterios', 'Estado final o parada'),
      p('10-8-sumar', 'Sumar en unario', 'La respuesta queda en la cinta'),
      p('10-9-rotar', 'Rotar', 'Memoria en el estado'),
      p('10-10-varias-cintas', 'Varias cintas', 'Palíndromos y no determinismo'),
    ],
  },
  {
    numero: 11, romano: 'XI', fila: 'computabilidad', titulo: 'Universal · Decidible · Reducible', conferencia: 'Matemática Discreta II · Conferencia 10', disponible: true, practica: false,
    color: 'rosa',
    ilustracion: '<rect x="12" y="13" width="34" height="24" rx="5" class="i-cian"/><path d="M46 25h20" class="i-eje"/><rect x="66" y="13" width="34" height="24" rx="5" class="i-violeta"/><circle cx="110" cy="25" r="5" class="i-oro-r"/>',
    paradas: [
      p('11-1-church-turing', 'Church-Turing', 'Algoritmo = máquina de Turing'),
      p('11-2-codificacion', 'Las máquinas son cadenas', '⟨M⟩ en ceros y unos'),
      p('11-3-universal', 'La máquina universal', 'Una máquina que ejecuta a todas'),
      p('11-4-decidir', 'Reconocer o decidir', 'Garantizar el sí, o el sí y el no'),
      p('11-5-complemento', 'El complemento', 'Dos máquinas en paralelo'),
      p('11-6-parada', 'El problema de la parada', 'Turing, 1936'),
      p('11-7-diagonal', 'Diagonalización', 'La tabla infinita'),
      p('11-8-reducir', 'Reducir', 'Aprovechar lo imposible'),
      p('11-9-mapeo', 'Vacío y mapeo', 'Lo de dentro, dentro'),
      p('11-10-rice', 'Rice', 'Casi nada es decidible'),
    ],
  },
  {
    numero: 13, romano: 'XIII', fila: 'computabilidad', titulo: 'Taller de máquinas', conferencia: '43 retos para diseñar máquinas de Turing', disponible: true, practica: false,
    color: 'cian', enlace: 'combinatoria/taller.html',
    ilustracion: '<circle cx="26" cy="26" r="11" class="i-violeta"/><circle cx="92" cy="26" r="11" class="i-cian"/><path d="M38 26h40" class="i-eje"/><path d="M74 21l6 5-6 5" class="i-eje"/><circle cx="58" cy="26" r="4" class="i-oro-r"/>',
    paradas: [],
  },
  {
    numero: 12, romano: 'XII', fila: 'examenes', titulo: 'Exámenes', conferencia: 'Ordinarias, extraordinarios, mundiales y trabajos de control', disponible: true, practica: false,
    color: 'oro', enlace: 'combinatoria/examenes.html',
    ilustracion: '<rect x="30" y="6" width="44" height="40" rx="3" class="i-violeta"/><path d="M38 16h28M38 24h28M38 32h18" class="i-eje"/><circle cx="84" cy="34" r="8" class="i-oro-r"/>',
    paradas: [],
  },
];

/** El nombre del tema de un libro, según su estantería. */
export const tema = (libro) => ({ teoria: 'Teoría de Números', computabilidad: 'Computabilidad', examenes: 'Exámenes' })[libro?.fila] ?? 'Combinatoria';

export function buscarParada(id) {
  for (const libro of LIBROS) {
    const i = libro.paradas.findIndex((x) => x.id === id);
    if (i >= 0) return { libro, parada: libro.paradas[i], siguiente: libro.paradas[i + 1] ?? null };
  }
  return null;
}
