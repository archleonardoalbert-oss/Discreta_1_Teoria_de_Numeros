<div align="center">

# Discreta I y Computabilidad

**Una biblioteca visual e interactiva para estudiar Matemática Discreta**
Teoría de Números · Combinatoria · Máquinas de Turing y decidibilidad

![Versión](https://img.shields.io/badge/versión-5.0.1-f4d345?style=flat-square)
![Licencia](https://img.shields.io/badge/licencia-MIT-5fd4e8?style=flat-square)
![Sin conexión](https://img.shields.io/badge/funciona-sin%20internet-b48cff?style=flat-square)
![Pruebas](https://img.shields.io/badge/pruebas-448%20unitarias%20%2B%20navegador-ff7eb6?style=flat-square)

<img src="docs/capturas/portada.webp" alt="Portada: el reloj de restos rodea el título, y el curso se presenta en cuatro capítulos" width="860">

</div>

Construida sobre las **conferencias y clases prácticas reales** de Matemática Discreta de la Facultad de
Matemática y Computación de la Universidad de La Habana (curso 2025–2026). Cada idea del curso se presenta
como una película corta que se puede detener, arrastrar por su línea de tiempo y manipular, acompañada de su
enunciado, su demostración y ejercicios corregidos.

Al abrirla, la portada presenta el curso en cuatro capítulos y te ofrece **continuar exactamente donde lo
dejaste**: la misma parada y la misma etapa, el mismo ejercicio o la misma pregunta de examen.

| | |
|---|---|
| **81 paradas** en 10 libros | una idea por parada, con su película, su demostración y sus retos |
| **84 ejercicios** de 8 clases prácticas | pistas graduadas y solución paso a paso; en Combinatoria, animada paso a paso |
| **24 exámenes reales** de 2006-07 a 2026-27 | pistas que guían, solución paso a paso y, donde ayuda, visualización y animación |
| **Taller de máquinas de Turing** | 43 retos de dificultad 1 a 5: dibujas la máquina, la ves ejecutarse paso a paso y se comprueba sola |
| **Rigor verificable** | cada cuenta de los ejemplos y soluciones está comprobada por código |
| **También en el teléfono** | de pie o apaisado, con el dedo: películas a pantalla completa, retos, exámenes y taller |
| **Sin instalación** | un ejecutable para Windows, Linux o macOS; no necesita internet |

> [!NOTE]
> Es material de apoyo, no material oficial de la asignatura. Ante cualquier discrepancia, mandan las
> conferencias, las clases prácticas y lo que indique el profesorado.

---

## Contenido

- [Empezar en un minuto](#empezar-en-un-minuto)
- [Qué hay dentro](#qué-hay-dentro)
- [Cómo se aprende una idea](#cómo-se-aprende-una-idea)
- [Un lenguaje visual con significado](#un-lenguaje-visual-con-significado)
- [Clases prácticas con solución animada](#clases-prácticas-con-solución-animada)
- [Fidelidad y rigor](#fidelidad-y-rigor)
- [Cómo estudiar con la biblioteca](#cómo-estudiar-con-la-biblioteca)
- [Para desarrolladores](#para-desarrolladores)
- [Créditos y licencias](#créditos-y-licencias)
- [Reportar errores](#reportar-errores)

---

## Empezar en un minuto

### En la web, también desde el teléfono

**[Abrir el curso](https://raven.raven-0.workers.dev/discreta/)**: no hay que instalar nada. El progreso se guarda en el navegador
de cada dispositivo.

### Con el ejecutable, para estudiar sin internet

En la carpeta [`Ejecutables/`](Ejecutables) está la versión 5.0.1, con toda la web dentro:

| Sistema | Archivo |
|---|---|
| Windows 10 u 11 (64 bits) | `curso_DiscretaI_y_computabilidad_v5.0.1.exe` |
| Linux x86-64, cualquier distribución | `curso_DiscretaI_y_computabilidad_v5.0.1_linux` |
| macOS 11 o posterior (Intel y Apple Silicon) | `curso_DiscretaI_y_computabilidad_v5.0.1_mac.dmg` |

Un doble clic abre el navegador con la biblioteca, en los tres sistemas. El programa sirve las páginas solo a tu propio equipo
(puerto 8840 o siguientes) y se cierra solo unos minutos después de cerrar la última pestaña. El progreso
de los retos se guarda en el navegador.

- **Windows:** la primera vez aparece «Windows protegió su PC», porque el programa no está firmado. Pulsa
  «Más información» y luego «Ejecutar de todas formas».
- **Linux:** si el doble clic no hace nada, dale permiso de ejecución con
  `chmod +x curso_DiscretaI_y_computabilidad_v5.0.1_linux`.
- **macOS:** abre el `.dmg` y haz doble clic en la app (o arrástrala a Aplicaciones). La primera vez macOS
  avisa de que no puede comprobar el desarrollador: pulsa «Aceptar», ve a *Ajustes del Sistema → Privacidad
  y seguridad* y elige «Abrir igualmente». En macOS 14 o anterior basta con clic derecho → Abrir.

### Con Python, sin ejecutable

Sirve en cualquier sistema que tenga **Python 3.5 o posterior**. No instala nada y funciona sin internet.

1. Descarga el curso con el botón verde **Code → Download ZIP** y descomprime la carpeta entera (o usa `git clone`).
2. Abre `abrir_curso.py`, que está dentro:

| Sistema | Cómo abrirlo |
|---|---|
| Windows | doble clic en `abrir_curso.py`, o `py abrir_curso.py` en una terminal |
| Linux y macOS | `python3 abrir_curso.py` en una terminal, dentro de la carpeta |

El curso aparece en tu navegador predeterminado. Deja abierta la ventana del programa mientras estudias; para terminar,
ciérrala o pulsa Ctrl+C. Si Windows no reconoce `py`, instala Python desde [python.org](https://www.python.org/downloads/).

Los `.html` no funcionan con doble clic: el navegador bloquea sus módulos si no hay un servidor detrás, y eso es lo que pone
`abrir_curso.py`. El progreso se guarda en el navegador por separado: el del ejecutable y el de `abrir_curso.py` no se mezclan.

---

## Qué hay dentro

### Teoría de Números · Conferencias 1 a 6

| Libro | Tema | Paradas |
|:-:|---|---|
| **I** | Principios · Divisibilidad | buen orden, inducción, contraejemplo mínimo, dividir es saltar, algoritmo de la división, primos, infinitos primos |
| **II** | mcd · Diofánticas · mcm | mcd, identidad de Bézout, divisores del mcd, Euclides, Euclides al revés, diofánticas, mcm |
| **III** | Primos · Teorema Fundamental | lema de Euclides, Teorema Fundamental, forma canónica y $6q \pm 1$, Wilson, Fermat con collares, desiertos sin primos |
| **IV** | Congruencia | enrollar la recta, clases de restos, operar en el reloj, cancelar, polinomios, Pequeño Teorema de Fermat |
| **V** | Residuos · Teorema Chino · Euler | sistemas residuales, $ax \equiv b$, Teorema Chino del Resto, inverso, Wilson con inversos, $\varphi$, Euler, $\varphi$ multiplicativa |

Con las **clases prácticas 1 a 5**: 54 ejercicios y apartados.

<table>
<tr>
<td width="50%"><img src="docs/capturas/chino.webp" alt="Teorema Chino del Resto: un hilo de luz enrollado en una rosquilla pasa por las 15 casillas"></td>
<td width="50%"><img src="docs/capturas/fermat.webp" alt="Pequeño Teorema de Fermat: las dos filas de números en los platos de una balanza"></td>
</tr>
<tr>
<td><b>Teorema Chino del Resto.</b> Un reloj de 3 y otro de 5 se funden en una rosquilla. El número $x$ deja un hilo de luz que se enrolla en ella y pasa por las 15 casillas una sola vez antes de cerrarse. Con 4 y 6, que no son coprimos, el hilo se cierra antes y quedan casillas vacías.</td>
<td><b>Pequeño Teorema de Fermat.</b> Multiplicar por $a$ en un reloj primo solo <i>baraja</i> las horas. Las dos filas caen en los platos de una balanza: son el mismo montón, así que tienen el mismo producto, y de ahí sale $a^{p-1} \equiv 1 \pmod p$.</td>
</tr>
</table>

### Combinatoria · Conferencias 7 a 9

| Libro | Tema | Paradas |
|:-:|---|:-:|
| **VII** | Contar · Permutar · Elegir | 9 |
| **VIII** | Palabras · Binomio · Repartos | 10 |
| **IX** | Inclusión-exclusión · Palomar | 8 |

Las propiedades de los coeficientes binomiales se demuestran como en la conferencia: **por doble conteo**,
contando el mismo conjunto de dos maneras. Con las **clases prácticas 7 a 9** (25 ejercicios) y los cinco
ejemplos que la Conferencia 7 deja propuestos.

<table>
<tr>
<td width="50%"><img src="docs/capturas/combinacion.webp" alt="Combinación: 720 estrellas se funden de seis en seis en 120"></td>
<td width="50%"><img src="docs/capturas/pascal.webp" alt="Fórmula de Pascal: las diez parejas se separan en dos corrientes, con e y sin e"></td>
</tr>
<tr>
<td><b>Combinación.</b> Cada estrella es un comité con cargos: hay 720. Las 6 que tienen a las mismas tres personas se atraen y se funden en una: $\binom{10}{3} = \frac{720}{3!} = 120$.</td>
<td><b>Fórmula de Pascal.</b> Cada subconjunto contiene o no un elemento fijo. Las dos corrientes se cuentan por separado: $\binom{n}{k} = \binom{n-1}{k} + \binom{n-1}{k-1}$.</td>
</tr>
</table>

### Computabilidad · Matemática Discreta II, Conferencias 9 y 10

| Libro | Tema | Paradas |
|:-:|---|:-:|
| **X** | Máquinas de Turing: anatomía, configuraciones, criterios de aceptación, cálculo, variantes | 10 |
| **XI** | Church-Turing, máquina universal, decidibilidad, parada, diagonalización, reducciones, Rice | 10 |

Las máquinas de la conferencia se ejecutan de verdad, tal como aparecen en ella: lo que se mueve en la **cinta** y en
el **grafo de estados** es la salida del simulador, no un dibujo preparado.

<table>
<tr>
<td width="50%"><img src="docs/capturas/turing.webp" alt="Máquina de Turing para 0^n 1^n: cada pareja tachada queda unida por un hilo"></td>
<td width="50%"><img src="docs/capturas/diagonal.webp" alt="Diagonalización: la fila de D choca con cada fila de la tabla"></td>
</tr>
<tr>
<td><b>Tachar parejas.</b> La máquina para $0^n1^n$ en marcha: cada 0 queda unido por un hilo al 1 que se tachó con él, y el estado activo se ilumina en el grafo.</td>
<td><b>Diagonalización.</b> Una luz encendida significa «para». La fila de $D$ es la diagonal volteada, así que choca con la de cada máquina $M_i$ en la columna $i$. Es la prueba de que el problema de la parada no es decidible.</td>
</tr>
</table>

### Exámenes

El cuarto capítulo de la portada reúne las pruebas reales de la asignatura, ordenadas por curso y por tipo: Ordinaria,
Extraordinario, Mundial y Trabajos de control. Un filtro deja ver solo un tipo. Hay 24, más una hoja de ejercicios:

- **Discreta I, 17 exámenes:**
  - la Ordinaria y el Extraordinario de 2026-27;
  - de 2025, dos modelos de la Ordinaria, dos del Extraordinario y el Mundial;
  - el Extraordinario y el Mundial de 2024;
  - el Final de 2006-07;
  - siete trabajos de control, de 2024, 2025 y 2025-26.
- **Discreta II, 7 exámenes:** de ellos solo entran las preguntas de máquinas de Turing y computabilidad, con su número
  original. Son 5 exámenes de 2023-24 y dos finales sin fecha, y tienen su propio filtro.
- **Ejercicios extra:** una hoja de práctica de Teoría de Números.

Las preguntas que piden diseñar una máquina de Turing llevan su máquina al taller: un botón la abre cargada, para
ejecutarla paso a paso y comprobarla con cientos de entradas.

Cada examen se abre tal como se entregó, sobre una hoja de papel, con tu avance anotado al margen. Al tocar
una pregunta se abre una mesa de trabajo a pantalla completa: el enunciado y las ayudas a la izquierda, la
animación grande a la derecha. Las ayudas van de menos a más:

- **Entender.** Un caso pequeño del problema, para ver qué se pide. No adelanta la idea clave. Solo
  aparece en las preguntas donde un dibujo ayuda.
- **Pistas.** La primera dice qué contenidos del curso hacen falta, con enlaces a sus paradas. La segunda
  apunta al teorema. Las siguientes guían, poco a poco, hacia un camino que lleva a la respuesta.
- **Solución.** Usa solo contenidos del curso y explica el porqué de cada paso. Una animación sincronizada
  enseña cada paso.

Si una pregunta necesita algo que no se dio en el curso, como las relaciones de recurrencia, se dice
claramente. Siempre que se puede, se resuelve por otra vía: contando, o con una suma telescópica. Las
erratas de los enunciados originales se corrigen y quedan marcadas: al pasar el cursor se ve el texto del
PDF.

<div align="center">
<img src="docs/capturas/examen.webp" alt="Modo foco de un examen: la solución paso a paso junto a su animación" width="860">
<br>
<sub>Prueba Final 2025, pregunta 5: los cubrimientos de una tira de $2 \times n$ se cuentan como filas de
bloques. Con $n = 4$ son once, y aquí están los once.</sub>
</div>

### Taller de máquinas

El tomo XIII, en el capítulo de Computabilidad, es un taller para diseñar máquinas de Turing de una cinta
y un cabezal. Tiene 43 retos con dificultad de 1 a 5: 14 de nivel 1 y solo 4 de nivel 5, que piden
máquinas de cientos de reglas. Hay dos clases:

- **Reconocer.** La máquina acepta o rechaza una cadena: termina en $a$, $a^n b^n c^n$, $ww$, primo en unario…
- **Calcular.** La máquina deja un resultado en la cinta: sumar 1 en binario, sumar en base 3, multiplicar
  y dividir en decimal, pasar de decimal a binario, la raíz entera…

La máquina se construye en el grafo: doble clic crea un estado, arrastrar desde su borde hasta otro crea
una flecha, y cada flecha lleva sus reglas («lee 1, escribe 0, va a la izquierda»). También se puede
escribir como texto, una regla por línea; las dos vistas se reflejan al instante, y las reglas en
conflicto se marcan en rojo. Se puede deshacer, y la máquina de cada reto se guarda sola.

Al ejecutarla, la cinta, el cabezal y la flecha activa se mueven a la vez, y una frase cuenta cada paso:
«q1 lee 1: escribe 0, mueve a la izquierda, sigue en q1». Se puede ir hacia atrás y cambiar la velocidad.
**Comprobar** la ejecuta con cientos de entradas. Si una falla, dice cuál, qué se esperaba, qué dejó la
máquina y por qué, y con un clic esa ejecución se ve paso a paso. Cada reto trae pistas de una en una y una
máquina de referencia, comprobada con las mismas entradas.

<div align="center">
<img src="docs/capturas/taller.webp" alt="Taller de máquinas: la cinta, el cabezal y el grafo con la regla activa iluminada" width="860">
<br>
<sub>Sumar 1 en binario: q1 recorre los unos del final hacia la izquierda y los cambia por ceros.</sub>
</div>

---

## Cómo se aprende una idea

Cada libro reúne las ideas de una conferencia en **paradas**. Cada parada se recorre en seis etapas:

| Etapa | Para qué sirve |
|---|---|
| **La pregunta** | Un problema concreto que la idea resuelve. Antes de la teoría, la necesidad. |
| **Míralo** | Una película de menos de un minuto, dividida en capítulos y con un texto en cada uno. La línea de tiempo se arrastra hacia delante y hacia atrás. |
| **Tócalo** | La misma escena en tus manos: arrastras los objetos, cambias los números y resuelves un reto que se comprueba solo. |
| **Entiéndelo** | Idea → ejemplo con números → símbolos pieza a pieza → enunciado literal de la conferencia → demostración. |
| **Demuéstralo** | Cinco retos por parada para comprobar que la idea se entendió: varios casos, elige, verdadero o falso, ¿dónde falla? y demuestra. |
| **Lo siguiente** | El puente hacia la próxima parada. |

<div align="center">
<img src="docs/videos/miralo.avif" alt="Vídeo de «Míralo»: la película del Teorema Chino avanza, se rebobina con la barra y salta a otro capítulo" width="860">
<br>
<sub><b>Míralo.</b> La película se rebobina con la barra y salta de capítulo con un clic.</sub>
</div>

<table>
<tr>
<td width="50%"><img src="docs/videos/tocalo-permutar.avif" alt="Vídeo de «Tócalo»: se arrastran las letras de abcd hasta dcba y el camino se ilumina en un sólido de 24 vértices"></td>
<td width="50%"><img src="docs/videos/tocalo-islas.avif" alt="Vídeo de «Tócalo»: se tienden puentes entre islas; el primero se cae y los otros tres resuelven el reto"></td>
</tr>
<tr>
<td><b>Tócalo: permutaciones.</b> El reto es ir de <i>abcd</i> a <i>dcba</i> con los menos intercambios posibles. Cada intercambio recorre una arista del sólido.</td>
<td><b>Tócalo: reducciones.</b> Un puente de PARADA a un problema decidible se derrumba. Los que llegan a las islas grises demuestran que también son indecidibles.</td>
</tr>
</table>

### Los retos de cada parada

Los retos están pensados para repasar y confirmar, no para adivinar:

| Tipo | Qué pide |
|---|---|
| **Varios casos** | Cuatro datos generados al azar que se resuelven con la misma regla. Solo se aprueba acertándolos todos, así que acertar por suerte no sirve; «Otros casos» genera datos nuevos. |
| **Elige** | Las opciones cambian de orden en cada visita y cada opción incorrecta es un error típico, con su explicación. Algunos piden marcar todas las correctas. |
| **Verdadero o falso** | Un bloque de afirmaciones parecidas entre sí; cada una muestra su porqué al corregir. |
| **¿Dónde falla?** | Un razonamiento con un paso equivocado que hay que señalar. |
| **Demuestra** | Una demostración con su solución modelo, paso a paso y con el porqué de cada paso. |

<div align="center">
<img src="docs/videos/retos.avif" alt="Vídeo de los retos: un caso mal contestado impide aprobar, se corrige, y después se busca el paso erróneo de una demostración" width="860">
<br>
<sub>Con un caso mal no se aprueba. Después, «¿Dónde falla?»: hay que encontrar el paso equivocado.</sub>
</div>

Cada respuesta de «varios casos» se contrasta en las pruebas con una fuerza bruta independiente.

Las demostraciones citan la conferencia paso a paso. Junto a cada paso aparece el **porqué**: el resultado
que se usa en esa implicación. Al final de cada parada, una sección recoge las **técnicas reutilizables**
para tus propias demostraciones.

---

## Un lenguaje visual con significado

Las ideas que se repiten se dibujan siempre con los mismos objetos, de modo que lo aprendido en un libro
sirve para leer el siguiente:

| Objeto | Representa |
|---|---|
| Recta con saltos y reglas | divisibilidad y algoritmo de la división |
| Dos faros que coinciden | mínimo común múltiplo |
| Varillas y cuadrados | mcd y algoritmo de Euclides |
| La rana de dos saltos | combinaciones lineales e identidad de Bézout |
| Árboles de factores | Teorema Fundamental de la Aritmética |
| Relojes | toda la aritmética modular |
| Rejillas | Teorema Chino del Resto y función $\varphi$ |
| Filas, fichas y fusiones | permutaciones, variaciones, combinaciones y doble conteo |
| Cinta, cabezal y grafo | máquinas de Turing |

Los colores también son fijos: **violeta** para los objetos, **cian** para las posiciones o la estructura,
**oro** para lo que se cuenta o el resultado, **rosa** para lo que se tacha o se resta y **rojo** para lo
prohibido o el contraejemplo.

---

## Clases prácticas con solución animada

Cada ejercicio se intenta primero sin ayuda. Las **pistas** llegan de una en una: la primera solo señala qué
parada de la conferencia hace falta, y las siguientes ayudan a arrancar. Muchos ejercicios permiten
**comprobar un caso concreto** antes de ver la solución.

En las clases prácticas de **Combinatoria**, la solución es una animación sincronizada con el razonamiento:
los pasos a la izquierda y la escena a la derecha. Al tocar un paso, la animación muestra exactamente ese
paso.

<div align="center">
<img src="docs/capturas/practica.webp" alt="Solución animada: el triángulo de los repartos de caramelos" width="860">
<br>
<sub>Clase práctica 8, ejercicio 1: los repartos de $2n + 1$ caramelos forman un triángulo; los malos son
las tres esquinas, y lo que queda en medio son los $\frac{n(n+1)}{2}$ buenos.</sub>
</div>

Las identidades que piden demostración se prueban con **razonamiento combinatorio**:

- la suma alternada $\sum (-1)^k \binom{n}{k}$ empareja los subconjuntos pares con los impares;
- $\sum \binom{n}{k}^2 = \binom{2n}{n}$ elige $n$ personas entre $n$ chicas y $n$ chicos;
- $\sum k \binom{n}{k} = n\,2^{n-1}$ cuenta comités con líder de dos formas.

---

## Fidelidad y rigor

- **Enunciados y demostraciones de las conferencias**, transcritos literalmente, con su notación.
- **Todo lo que no está en el material original va marcado** en la propia página:
  - *corregido*: una errata del material, con el texto original en la aclaración;
  - *añadido*: un paso intermedio que justifica una implicación, o una demostración que la conferencia
    deja sin hacer.
- **Erratas y observaciones del material**, explicadas donde aparecen. Por ejemplo:
  - en la CP 2·5(c), la identidad tal como está escrita es falsa, y se demuestra la versión correcta con el mcm;
  - en Computabilidad, la tabla para $0^n1^n$ también acepta $0101$: reconoce los paréntesis balanceados,
    y se añade la comprobación que falta.
- **Cuentas comprobadas por código**: las respuestas de los ejemplos, retos y clases prácticas se verifican
  por fuerza bruta en las pruebas, y las máquinas de Turing se ejecutan con todas las cadenas de hasta 8 o
  10 símbolos.
- **Las demostraciones añadidas usan las herramientas de la propia conferencia** (buen orden, algoritmo
  de la división, doble conteo…), no maquinaria nueva.

Las animaciones, las explicaciones, los retos, las pistas y las soluciones de las clases prácticas son
elaboración propia de esta biblioteca, no del profesorado.

---

## Cómo estudiar con la biblioteca

1. **Primero la conferencia**, en clase o en el material del curso. Después, la parada para *ver* la idea.
2. En **Tócalo**, cambia los números hasta poder predecir lo que va a pasar antes de que pase.
3. Antes de cada paso de una demostración, intenta adivinar cuál será el siguiente.
4. En la clase práctica, **intenta el ejercicio con papel y lápiz** antes de pedir ninguna pista.
5. Pide **una pista cada vez** y vuelve a intentarlo después de cada una.
6. Abre la solución al terminar, o cuando de verdad estés bloqueado, y quédate con «Lo que te llevas».

---

## Para desarrolladores

### Estructura

```
index.html                 portada: el reloj de restos y los cuatro capítulos
abrir_curso.py             abre el curso en el navegador sin el ejecutable (Python 3, sin dependencias)
combinatoria/              el motor de todos los libros
  concepto.html            una parada (seis etapas)
  libro.html               índice de un libro
  practica.html            clase práctica
  examenes.html            lista de exámenes, con filtro por tipo
  examen.html              un examen: la hoja y el modo foco de cada pregunta
  taller.html              lista de retos del taller de máquinas
  maquina.html             el taller: editor, ejecución paso a paso y comprobación
  motor/pelicula.js        el motor de las películas: capítulos, línea de tiempo y «Tócalo»
  motor/                   pinceles, escenas en Canvas 2D + KaTeX, etapas, retos, prácticas, progreso
  motor/letra-movil.js     hasta dónde puede crecer cada rótulo de una película en un teléfono (lo genera letra-movil.cjs)
  css/movil.css            todo lo que cambia en teléfonos y tabletas; en un ordenador no actúa
  nucleo/                  aritmética (mcd, Bézout, Teorema Chino, φ) y simulador de Turing
  contenido/catalogo.js    los libros, su capítulo y sus paradas
  contenido/<n>/           una parada por archivo y su película (.pelicula.js); practica.js y, en 7–9, animaciones.js
  contenido/tn/            textos de las conferencias 1 a 6 y sus clases prácticas
  contenido/examenes/      un archivo por examen y, en animaciones/, sus escenas
  contenido/taller/        los 43 retos por nivel y las piezas de sus máquinas de referencia
motor/                     portada y redirección de los enlaces antiguos
vendor/                    GSAP, KaTeX y fuentes, para funcionar sin conexión
fuentes/                   PDF de las conferencias y clases prácticas de Teoría de Números
empaquetar/                lanzador en Go y script de los ejecutables
herramientas/              revisión de las películas, capturas y vídeos de este documento
tests/                     pruebas unitarias (node:test) y de navegador (Chromium)
Ejecutables/               versiones compiladas para Windows, Linux y macOS
docs/                      imágenes y vídeos de este documento
```

Una **película** es una línea de tiempo de GSAP que anima un objeto de estado, y una función `pintar` que dibuja
ese estado en un lienzo de 1000 × 620. Las etiquetas de la línea de tiempo son los capítulos. «Tócalo» usa la
misma función `pintar`, con el ratón y el panel cambiando el estado en lugar de la línea de tiempo.

En los exámenes y las clases prácticas, una escena es una **función pura**: recibe el paso, el progreso dentro del paso y las entradas, y devuelve
una lista de primitivas (orbes, líneas, cajas, textos, fórmulas). Por eso avanzar, retroceder o cambiar un
número produce siempre el mismo dibujo, y las pruebas pueden recorrer cada escena entera sin navegador.

### Pruebas

```sh
node --test tests/*.test.mjs      # 448 pruebas, solo necesita Node.js 18 o posterior
sh tests/navegador.sh             # portada, paradas, películas, prácticas, exámenes y taller en Chromium
node herramientas/revisar-pelicula.cjs 1-1-buen-orden   # textos que se pisan o se salen, y fotos de cada capítulo
node herramientas/letra-movil.cjs --comprobar   # rótulos que se pisan en las 81 películas a tamaño de teléfono
node herramientas/barrido-formato.cjs   # cada parada y página en Chromium, en busca de fórmulas sin renderizar
```

Comprueban, entre otras cosas:
- la aritmética del núcleo;
- que los retos de cada parada cumplen las reglas (tipos, distractores explicados, casos variados) y que
  cada caso generado coincide con la fuerza bruta;
- que todas las fórmulas del contenido, y las de los casos generados, se renderizan sin errores;
- las respuestas de todas las clases prácticas y de todos los exámenes, por fuerza bruta;
- que cada máquina de Turing reconoce lo que dice, o falla como se afirma;
- que cada película se dibuja entera, hacia delante y hacia atrás, sin textos fuera del lienzo ni valores inválidos;
- que cada escena dibuja todos sus pasos con todas sus entradas, sin textos fuera del lienzo;
- que cada solución animada tiene un paso de animación por cada paso de la solución;
- que la máquina de referencia de cada reto del taller pasa todas sus entradas.

### Ejecutables

```sh
PYTHON_DMG=python-con-pycdlib empaquetar/construir.sh 5.0.1   # Go 1.22+, rsvg-convert, llvm-lipo, rcodesign
```

Genera el `.exe` de Windows, el binario de Linux y el `.dmg` de macOS (app universal, firmada ad-hoc), con la web dentro. Sirven solo en `127.0.0.1` y usan los
puertos 8840–8889.

### Añadir contenido

- **Una parada nueva:** un archivo en `combinatoria/contenido/<n>/`, registrado en `contenido/catalogo.js`, y su
  película al lado, en `<id>.pelicula.js`.
- **Una solución animada:** una entrada en `contenido/<n>/animaciones.js`, con tantos pasos como la
  solución, y `animacion: A['id']` en el ejercicio.
- **Transcripciones:** se hacen mirando el PDF renderizado. Lo corregido o añadido se marca, cada
  implicación se justifica y cada número se verifica con una prueba.

---

## Créditos y licencias

- **Material de la asignatura.** Las conferencias y clases prácticas de Matemática Discreta de la
  Universidad de La Habana pertenecen a sus autores, el profesorado de la asignatura. Aquí se reproducen con
  fines de estudio.
- **Bibliotecas y fuentes incluidas:**
  - [KaTeX](https://katex.org/), licencia MIT;
  - [GSAP](https://gsap.com/), [licencia estándar de GreenSock](https://gsap.com/standard-license);
  - [Noto Serif](https://fonts.google.com/noto/specimen/Noto+Serif) y [JetBrains Mono](https://www.jetbrains.com/lp/mono/),
    SIL Open Font License 1.1 (textos en `vendor/fuentes/`).
- **Código y textos propios de la biblioteca:** licencia [MIT](LICENSE). No cubre el material de la
  asignatura ni las bibliotecas de terceros, que mantienen sus licencias.

---

## Reportar errores

Un error en una herramienta de estudio puede costar horas de confusión. Si encuentras una errata, un paso
mal justificado, una cuenta incorrecta o una animación que no corresponde al texto, abre un *issue* con:

- el libro y la parada o el ejercicio (basta la dirección de la página);
- el paso concreto, si es una demostración;
- qué esperabas y qué aparece.
