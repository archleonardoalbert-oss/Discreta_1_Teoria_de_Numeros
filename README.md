# Biblioteca de Teoría de Números

Herramienta de estudio, visual e interactiva, para **Matemática Discreta** de la **Universidad de La Habana**
(curso 2025–2026). Para construirla se usaron las **conferencias y clases prácticas reales** de la asignatura.

La portada tiene tres estanterías, y todos los libros usan el mismo motor (`combinatoria/`):

| Estantería | Libros | Paradas | Clases prácticas |
|---|---|---|---|
| **Teoría de Números** (MD I, conferencias 1 a 6) | I a V | 34 | CP 1 a 5 (54 ejercicios y apartados) |
| **Combinatoria** (MD I, conferencias 7 a 9) | VII a IX | 27 | CP 7 a 9 |
| **Computabilidad** (MD II, conferencias 9 y 10) | X y XI | 20 | — |

Cada libro agrupa las ideas de una conferencia en **paradas**: una idea por parada, aunque la conferencia la
reparta en varias definiciones, lemas y corolarios. Cada parada se recorre en seis etapas:

1. **La pregunta**: un problema concreto que la idea resuelve.
2. **Míralo**: la animación paso a paso, con un texto en cada paso.
3. **Tócalo**: deslizadores y clics sobre la escena para probar otros casos.
4. **Entiéndelo**: idea → ejemplo con números → símbolos → enunciado literal de la conferencia → demostración.
5. **Demuéstralo**: retos corregidos (calcular, elegir, manipular la escena y demostrar).
6. **Lo siguiente**: el puente a la próxima parada.

## Teoría de Números

| Libro | Conferencia | Paradas |
|---|---|---|
| **I** | Principios · Divisibilidad | buen orden, inducción, contraejemplo mínimo, dividir es saltar, algoritmo de la división, primos, infinitos primos |
| **II** | mcd · Diofánticas · mcm | mcd, fabricar el mcd (Bézout), divisores del mcd, Euclides, Euclides al revés, diofánticas, mcm |
| **III** | Primos · Teorema Fundamental | lema de Euclides, Teorema Fundamental, forma canónica y 6q ± 1, Wilson, Fermat con collares, desiertos sin primos |
| **IV** | Congruencia | enrollar la recta, clases, operar en el reloj, cancelar, polinomios, Pequeño Teorema de Fermat |
| **V** | Residuos · Teorema Chino · Euler (conferencias 5 y 6) | sistemas completos, ax ≡ b, Teorema Chino del Resto, inverso, Wilson con inversos, φ, Euler, φ multiplicativa |

Cada escena usa un objeto familiar: la **recta con saltos** (divisibilidad, división, mcm), **varillas y
cuadrados** (mcd y Euclides), la **rana** de dos saltos (Bézout), **árboles de factores**, **relojes** (todas las
congruencias) y **rejillas** (Teorema Chino, φ). Los colores tienen significado fijo: violeta para los números,
cian para el módulo o la estructura, oro para el resultado, rosa para el resto o lo que se tacha y rojo para el
contraejemplo.

Dos escenas están pensadas para que el resultado se vea inevitable:
- **Pequeño Teorema de Fermat** (IV): multiplicar por $a$ en un reloj primo solo **baraja** las horas, sin
  choques. Los dos montones tienen el mismo producto, y de ahí sale $a^{p-1} \equiv 1$. Con $p$ compuesto aparecen
  los choques en rojo.
- **Teorema Chino del Resto** (V): contar a la vez en dos relojes recorre en diagonal una rejilla $m \times n$ y,
  si $(m, n) = 1$, pisa **cada casilla una sola vez**. Con 4 × 6 quedan casillas vacías.

Las páginas antiguas (`libro.html`, `elemento.html`, `ejercicio.html`) siguen funcionando: redirigen a la parada
que contiene cada elemento (`motor/redirigir.js`).

## Combinatoria

- **Libro VII · Contar, permutar, elegir** (Conferencia 7, 9 paradas) y **Clase práctica 7**.
- **Libro VIII · Palabras, binomio, repartos** (Conferencia 8, 10 paradas) y **Clase práctica 8**. Las
  propiedades de los coeficientes se demuestran como en la conferencia, por doble conteo.
- **Libro IX · Inclusión-exclusión, palomar** (Conferencia 9, 8 paradas) y **Clase práctica 9**.

## Computabilidad

- **Libro X · Máquinas de Turing** (10 paradas). Cada máquina se ve en tres vistas sincronizadas: la cinta, el
  grafo de estados y la tabla. Las máquinas de la conferencia se ejecutan tal cual, con sus correcciones marcadas.
- **Libro XI · Universal, decidible, reducible** (10 paradas): codificación, máquina universal, decidibilidad,
  parada, diagonalización, reducciones y Rice.

> **Aviso importante.** No es material oficial de la asignatura ni sustituye a las conferencias, las clases
> prácticas ni la orientación del profesorado. Es un complemento para estudiar.
>
> Ante cualquier discrepancia, manda el material del curso y lo que indiquen los profesores. Si encuentras
> un error, repórtalo (ver [Reportar errores](#reportar-errores)).

---

## Índice

- [Uso](#uso)
- [Cómo estudiar con la biblioteca](#cómo-estudiar-con-la-biblioteca)
- [Fidelidad al material del curso](#fidelidad-al-material-del-curso)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Desarrollo](#desarrollo)
- [Créditos y licencias](#créditos-y-licencias)
- [Reportar errores](#reportar-errores)

---

## Uso

### Requisitos

- **Python 3** (cualquier versión actual), solo para servir los archivos en local.
- Un **navegador moderno**: Firefox, Chrome, Chromium o Edge.
- **No necesita internet.** KaTeX y las fuentes vienen incluidos en `vendor/`.

### Abrir la biblioteca

Desde la carpeta del proyecto:

```sh
# Linux / macOS
./abrir-biblioteca

# Windows (o si el archivo no es ejecutable)
python abrir-biblioteca
```

El script levanta un servidor local en `http://localhost:8780/` (o el siguiente puerto libre) y abre el
navegador. Si el navegador no se abre solo, copia en él la dirección que aparece en la terminal. Para cerrar,
pulsa `Ctrl+C`.

Las páginas no funcionan abriendo los `.html` directamente (`file://`): los módulos de JavaScript necesitan
el servidor local.

---

## Cómo estudiar con la biblioteca

Una recomendación, basada en cómo está construida:

1. **Primero la conferencia**, en clase o en el material del curso. Después, la parada para *ver* la idea:
   Míralo paso a paso y, en Tócalo, cambia los números para comprobar que la entiendes en otros casos.
2. Al terminar Entiéndelo, **lee «Lo que te llevas»**: ahí está lo que se puede reutilizar en otros
   ejercicios. Después, supera los retos de Demuéstralo.
3. En la clase práctica, **intenta el ejercicio con papel y lápiz antes de pedir ninguna pista**.
4. Pide **una pista cada vez**. La primera solo te dice qué parte de la conferencia aplicar, y a menudo con
   eso basta. Vuelve a intentarlo antes de pedir la siguiente.
5. Abre la solución cuando la hayas terminado o cuando de verdad estés bloqueado. Antes de pulsar
   «siguiente paso», intenta adivinar cuál será.
6. Contrasta siempre tus soluciones con las de la clase práctica y consulta las dudas con los profesores.

---

## Fidelidad al material del curso

- Los **enunciados** y las **demostraciones de las conferencias** se transcriben literalmente del material
  del curso, con su notación. En las clases prácticas, el enunciado se transcribe literal pero con notación
  matemática correcta (por ejemplo, $\cdot$ en lugar de `*`).
- Todo lo que **no** está en el material original va marcado. Los rótulos de las páginas lo indican:
  - **«corregido»**: una errata corregida (con el texto original explicado en la aclaración, cuando procede);
  - **«añadido · no está en la conferencia»**: pasos intermedios que justifican una implicación, o
    demostraciones que la conferencia deja sin hacer (por ejemplo, Fermat con collares o Wilson con parejas);
  - las animaciones, las explicaciones, los retos, las pistas, las soluciones de las clases prácticas y las
    secciones de ideas son elaboración propia de esta herramienta, **no del profesorado**.
- Las demostraciones añadidas usan las herramientas de la propia conferencia (Principio del Buen Orden,
  algoritmo de la división, combinaciones lineales…), no maquinaria nueva. Si una solución usa un resultado
  de otra conferencia, lo dice y lo enlaza.
- **Todas las cuentas numéricas** de los ejemplos y de las soluciones están **verificadas por código**, por
  fuerza bruta cuando es posible (ver `tests/practica-cuentas.test.mjs`).

Algunas observaciones sobre enunciados de las clases prácticas, explicadas en la página de cada ejercicio:

| Ejercicio | Observación |
|---|---|
| CP 2 · 5(c) | Tal como está escrita, $(a,b,c) = \frac{abc}{(ab,bc,ca)}$ es falsa: con $a=2$, $b=3$, $c=1$ queda $1 \ne 6$. Se demuestra la versión correcta, $[a,b,c] = \frac{abc}{(ab,bc,ca)}$. |
| CP 4 · 4 | El número de ternas depende de si $0 \in \mathbb{N}$: hay 5 con $a, b \ge 0$ y 4 con $a, b \ge 1$. Se dan ambas. |
| CP 4 · 9 | Hace falta $a > 1$: con $a = 1$ los dos números son $0$ y su mcd no está definido. |
| CP 4 · 5 | Se aclara la redacción del enunciado. |
| CP 1 · 3 | «Diferencia modular» se interpreta como diferencia en valor absoluto. |

---

## Estructura del proyecto

```
index.html                portada (tres estanterías)
libro.html, elemento.html, ejercicio.html   páginas antiguas: solo redirigen al motor nuevo
abrir-biblioteca          servidor local + abre el navegador (Python 3, sin dependencias)
css/biblioteca.css        estilos de la portada
motor/portada.js          la portada; motor/redirigir.js, los enlaces antiguos
combinatoria/             el motor de todos los libros:
  libro.html, concepto.html, practica.html     índice de libro, parada (seis etapas), clase práctica
  motor/                  escena en Canvas 2D + KaTeX, etapas, retos, progreso; reloj.js y recta.js para TN
  nucleo/                 aritmética (mcd, Bézout, Teorema Chino, φ…) y simulador de Turing
  contenido/catalogo.js   todos los libros, con su estantería (fila) y sus paradas
  contenido/<n>/          una parada por archivo, más practica.js
  contenido/tn/           textos de las conferencias 1 a 6 (enunciados, demostraciones, claves, prácticas),
                          agrupados en paradas por grupos.js y adaptados por adaptar.js
vendor/                   KaTeX 0.18.9 y fuentes, para funcionar sin conexión
fuentes/                  PDF originales de las conferencias y de las clases prácticas
tests/                    pruebas unitarias (node:test) y de navegador (Chromium)
herramientas/             render de páginas a PNG
LICENSE                   licencia MIT del código
```

Una escena es una función pura de (paso, progreso, entradas) → lista de primitivas. Por eso avanzar,
retroceder o cambiar los números da siempre el mismo dibujo.

---

## Desarrollo

### Pruebas

Las pruebas unitarias solo necesitan **Node.js** (18 o posterior):

```sh
node --test tests/*.test.mjs
```

Comprueban, entre otras cosas:
- la aritmética del núcleo (mcd, Bézout, Teorema Chino, baraja de Fermat…);
- en cada parada, con entradas por defecto y aleatorias, que todos los pasos dibujan y que el texto cabe;
- las respuestas numéricas de las clases prácticas, por fuerza bruta (`tests/practica-cuentas.test.mjs`);
- que los enlaces antiguos llevan a la parada correcta.

Las pruebas de navegador abren la portada, los enlaces antiguos, cada parada de Teoría de Números en sus cuatro
pestañas y cada ejercicio de sus clases prácticas, en Chromium sin ventana.
Necesitan `playwright-core` y un Chromium:

```sh
npm install --prefix .superpowers/dev playwright-core
npx --prefix .superpowers/dev playwright install chromium     # o usa un Chromium ya instalado
CHROMIUM=/ruta/a/chrome tests/navegador.sh                     # filtro opcional: tests/navegador.sh "clase práctica"
```

`tests/navegador.sh` usa por defecto `NODE_PATH=.superpowers/dev/node_modules`. Puedes cambiarlo exportando
`NODE_PATH` y `CHROMIUM`.

### Herramientas de revisión

```sh
herramientas/ver.sh 'combinatoria/concepto.html?c=4-4-fermat' salida.png   # página completa a PNG
```

### Añadir o corregir contenido

- Los textos de las conferencias de Teoría de Números están en `combinatoria/contenido/tn/<n>/`; la parada que
  los usa se elige en `tn/grupos.js`.
- Una parada nueva es un archivo en `combinatoria/contenido/<n>/` registrado en `contenido/catalogo.js`.
- Transcribe los enunciados **mirando el PDF renderizado**, marca lo corregido o añadido, justifica cada
  implicación y verifica cada número con un test.

---

## Créditos y licencias

- **Contenido matemático original**: las conferencias y clases prácticas de Matemática Discreta I de la
  Universidad de La Habana pertenecen a sus autores, el profesorado de la asignatura. Esta herramienta las
  reproduce con fines exclusivamente de estudio.
- **Bibliotecas y fuentes incluidas**:
  - [KaTeX](https://katex.org/) 0.18.9, licencia MIT;
  - [Noto Serif](https://fonts.google.com/noto/specimen/Noto+Serif) y
    [JetBrains Mono](https://www.jetbrains.com/lp/mono/), SIL Open Font License 1.1 (textos en `vendor/fuentes/`).
- **Código de esta herramienta** (motor, escenas, estilos, textos propios y pruebas): licencia
  [MIT](LICENSE). Puedes usarlo, copiarlo, modificarlo y redistribuirlo libremente, conservando el aviso de
  copyright. La licencia MIT cubre solo el código y los textos propios de la herramienta, no el material
  original de la asignatura (primer punto) ni las bibliotecas y fuentes de terceros (segundo punto), que
  mantienen sus propias licencias.

---

## Reportar errores

Un error matemático en una herramienta de estudio puede costar horas de confusión a quien la usa. Si
encuentras uno (una errata, un paso mal justificado, una cuenta incorrecta, una pista engañosa o una
animación que no se corresponde con el texto), por favor repórtalo indicando:

- el libro y la parada o el ejercicio (la dirección de la página basta);
- el paso concreto, si es una demostración;
- qué esperabas y qué aparece.

Cada corrección debería venir con su prueba: un test que falle con el error y pase con la corrección.
