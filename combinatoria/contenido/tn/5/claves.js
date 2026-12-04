// Ideas que se llevan de cada elemento del Libro V: técnicas y atajos reutilizables en demostraciones propias.
const R = String.raw;

export default {
  'def-src': [
    { idea: 'Un SRC es «un representante por columna»', texto: R`Para comprobar que $n$ números forman un SRC($n$) basta ver que sus restos son distintos: $n$ restos distintos entre $0$ y $n - 1$ son todos. Es el principio del palomar al revés: $n$ objetos en $n$ cajas sin repetir llenan todas.` },
    { idea: 'Cambiar un número por su resto', texto: R`Dentro de un SRC cualquier elemento se puede sustituir por otro de su columna. Elegir bien los representantes (los más pequeños, o los simétricos $-\frac{n}{2} \lt r \le \frac{n}{2}$) simplifica las cuentas.` },
  ],
  'teo-src-k': [
    { idea: 'Probar «no choca» en vez de «llena todo»', texto: R`Para ver que $n$ objetos llenan $n$ casillas basta ver que no hay dos en la misma (inyectiva ⇒ biyectiva en conjuntos finitos del mismo tamaño). Es más fácil probar que no hay choques que construir la correspondencia.` },
    { idea: 'Contrarrecíproco', texto: R`Si «$P \Rightarrow Q$» es difícil, prueba «no $Q$ ⇒ no $P$». Aquí: suponer un choque abajo produce un choque arriba, y arriba no lo hay.` },
    { idea: 'Multiplicar por un coprimo es reordenar', texto: R`Si $(k,n) = 1$, $x \mapsto kx$ permuta las columnas. Por eso $\prod (k a_i) \equiv \prod a_i$ y $\sum k a_i \equiv \sum a_i$: es la puerta a Fermat y a Euler.` },
  ],
  'def-ecuacion-lineal': [
    { idea: 'Una solución es una columna', texto: R`Las soluciones de una congruencia se cuentan módulo $n$. Si encuentras $x_0$, todos los $x_0 + tn$ son la misma respuesta.` },
    { idea: 'Para $n$ pequeño, probar todas las columnas', texto: R`Con $n$ pequeño se resuelve probando $x = 0, \dots, n - 1$: es una demostración completa porque cualquier entero es congruente con uno de ellos.` },
  ],
  'teo-soluble': [
    { idea: 'Congruencia ⇔ ecuación con una incógnita más', texto: R`$ax \equiv b\ (n)$ es lo mismo que $ax - ny = b$. Pasar de una a otra te deja usar Bézout, Euclides extendido y la solución general de las diofánticas.` },
    { idea: R`La imagen de $x \mapsto ax$ son los múltiplos de $d$`, texto: R`Todo $ax + ny$ es múltiplo de $d = (a,n)$, y todo múltiplo de $d$ se alcanza. Por eso «soluble ⇔ $d | b$» y por eso a cada imagen llegan $d$ flechas.` },
    { idea: 'Comprobar que una familia de soluciones funciona', texto: R`Para ver que $x_0 + \frac{n}{d}t$ es solución basta sustituir: $a \cdot \frac{n}{d} t = \frac{a}{d} \cdot n \cdot t$ es múltiplo de $n$. Sustituir y agrupar el factor $n$ es el truco estándar.` },
  ],
  'ej-3x-9': [
    { idea: 'Reducir antes de resolver', texto: R`Cambia cada número por su resto (o por un representante cómodo) antes de operar: $9 \to 2$. Las cuentas se hacen pequeñas y no cambia nada.` },
    { idea: 'Comprobar siempre', texto: R`Al final sustituye la solución: $3 \cdot 3 = 9 \equiv 2$. Es una línea y caza los errores de signo.` },
  ],
  'teo-d-soluciones': [
    { idea: 'Contar soluciones = contar columnas distintas', texto: R`Para probar que hay exactamente $d$ hay que probar dos cosas: que las $d$ candidatas son distintas módulo $n$ y que cualquier otra coincide con una de ellas. Siempre son esas dos mitades.` },
    { idea: 'Algoritmo de la división como «reducir el índice»', texto: R`Si una familia depende de $t$ y es periódica, escribe $t = qd + r$: la parte $qd$ da vueltas completas y solo importa $r$. Sirve para cualquier sucesión periódica (potencias módulo $n$, por ejemplo).` },
    { idea: 'Cancelar un factor que no es coprimo', texto: R`De $ct_1 \equiv ct_2\ (n)$ no se deduce $t_1 \equiv t_2\ (n)$, sino módulo $\frac{n}{(c,n)}$. Es un error muy común cancelar sin dividir el módulo.` },
  ],
  'ej-18x-30': [
    { idea: R`Receta para $ax \equiv b\ (n)$`, texto: R`1) $d = (a,n)$; si $d \nmid b$ no hay solución. 2) Encuentra una $x_0$ (Euclides extendido o tanteo en $\frac{ax}{d} \equiv \frac{b}{d}\ (\frac{n}{d})$). 3) Las soluciones son $x_0 + \frac{n}{d}t$, $t = 0, \dots, d - 1$.` },
    { idea: 'Atajo: dividir todo por $d$', texto: R`$18x \equiv 30\ (42)$ equivale a $3x \equiv 5\ (7)$. Ahí la solución es única ($x \equiv 4$) y las $6$ del módulo $42$ son $4 + 7t$.` },
  ],
  'cor-unica': [
    { idea: 'Unicidad por cancelación', texto: R`Para probar que algo es único, supón dos ($x_0$, $x_1$), iguala lo que cumplen ($ax_1 \equiv ax_0$) y cancela. Es el patrón de casi todas las pruebas de unicidad.` },
    { idea: 'Inverso módulo $n$', texto: R`Si $(a,n) = 1$, la solución de $ax \equiv 1$ es el inverso $a^{-1}$, y la de $ax \equiv b$ es $x \equiv a^{-1}b$. «Dividir por $a$» módulo $n$ significa multiplicar por $a^{-1}$.` },
  ],
  'teo-chino': [
    { idea: 'Construir con una «base»', texto: R`Si sabes resolver los casos «$1$ aquí y $0$ en los demás», cualquier caso es una combinación con pesos $a_i$. Es la misma idea que los vectores base del álgebra lineal (y que la interpolación de Lagrange).` },
    { idea: 'Para el $0$: que contenga el factor; para el $1$: el inverso', texto: R`$p_j = \frac{p}{n_j}$ contiene a todos los $n_i$ con $i \neq j$ (vale $0$ módulo ellos); multiplicarlo por su inverso módulo $n_j$ lo convierte en $1$.` },
    { idea: 'Unicidad: la diferencia de dos soluciones', texto: R`Resta dos soluciones: la diferencia cumple el sistema con todos los restos $0$, es decir, es múltiplo de todos los módulos y por tanto de su mcm. Restar dos soluciones sirve igual en diofánticas, congruencias y ecuaciones lineales.` },
    { idea: 'Primos relativos dos a dos ⇒ mcm = producto', texto: R`Es lo que hace que la solución sea única módulo el producto. Si no son coprimos, el sistema puede no tener solución o tenerla módulo el mcm.` },
  ],
  'ej-chino': [
    { idea: 'Atajo por tanteo dirigido', texto: R`Con módulos pequeños: los $x \equiv 2\ (7)$ son $2, 9, 16, 23, \dots$; prueba solo esos con las demás condiciones. Es más rápido que la construcción cuando los números son pequeños.` },
    { idea: 'Reducir al final', texto: R`La fórmula da un $A$ grande ($233$); réstale múltiplos de $p$ para quedarte con el representante entre $0$ y $p - 1$.` },
  ],
  'def-inverso': [
    { idea: 'Dividir módulo $n$ es multiplicar por el inverso', texto: R`Cuando quieras «pasar dividiendo» un $a$ en una congruencia, multiplica los dos lados por $\bar{a}$. Solo se puede si $(a,n) = 1$: comprueba eso antes.` },
    { idea: 'Definir por una ecuación ya resuelta', texto: R`El inverso no se construye desde cero: es la solución de una ecuación cuya existencia y unicidad ya probaste. Definir un objeto así hace que herede todas esas garantías.` },
  ],
  'ej-inverso': [
    { idea: 'Inverso por tanteo con módulo pequeño', texto: R`Busca el múltiplo de $n$ más uno que sea divisible por $a$: $1, 32, 63$: $63 = 7 \cdot 9$. Suele ser más rápido que Euclides cuando $n$ es pequeño.` },
    { idea: 'Inverso con Euclides extendido', texto: R`Para módulos grandes, despeja el $1$ de Euclides: $as + nt = 1$ da $\bar{a} \equiv s$. Si $s$ sale negativo, súmale $n$.` },
  ],
  'prop-fraccion': [
    { idea: 'Dar sentido a la notación antes de usarla', texto: R`Módulo $n$, $\frac{a}{b}$ no es una división de enteros. Antes de operar con un símbolo prestado, di qué significa: aquí, la solución de $bx \equiv a$.` },
    { idea: 'Probar igualdad por unicidad', texto: R`Si un objeto es la única solución de una ecuación, para probar que $X$ es ese objeto basta sustituir $X$ en la ecuación. No hace falta calcularlo.` },
  ],
  'prop-inverso-unico': [
    { idea: 'Reducir a un teorema más general', texto: R`El inverso es el caso $b = 1$ de $ax \equiv b$. Si tu problema es un caso particular de algo ya demostrado, no repitas la prueba.` },
    { idea: 'Otra prueba de una línea', texto: R`Si $ay \equiv 1$ y $az \equiv 1$: $y \equiv y(az) = (ay)z \equiv z$. Insertar un $1$ escrito de forma útil es el truco estándar de unicidad de inversos.` },
  ],
  'cor-inverso-fermat': [
    { idea: 'Separar un factor de una potencia', texto: R`Si $a^m \equiv 1$, entonces $a \cdot a^{m-1} \equiv 1$: toda potencia que vale $1$ te regala un inverso, $\bar{a} = a^{m-1}$.` },
    { idea: 'Reducir exponentes', texto: R`Con Fermat, el exponente se puede reducir módulo $p - 1$: $a^{100} \equiv a^{100 \bmod (p-1)}$. Es útil para restos de potencias enormes.` },
  ],
  'prop-inversible': [
    { idea: 'Bézout ⇔ inverso', texto: R`Pasa de «$as + nt = 1$» a «$as \equiv 1\ (n)$» borrando el sumando con $n$. Cada vez que veas $\mcd = 1$ en una prueba de congruencias, piensa en el inverso.` },
    { idea: 'Divisor común de una combinación', texto: R`Para probar $\mcd(a, n) = 1$, encuentra una combinación $ax + ny = 1$. Todo divisor común divide a la combinación, y por tanto a $1$. Es el recíproco de Bézout.` },
    { idea: 'Un «si y solo si» son dos pruebas', texto: R`Cada sentido usa herramientas distintas: aquí, existencia con Bézout y recíproco con divisibilidad. Escríbelas por separado.` },
  ],
  'teo-wilson': [
    { idea: 'Emparejar para simplificar un producto', texto: R`En un producto de restos, agrupa cada elemento con su inverso: las parejas valen $1$ y solo quedan los que son su propio inverso. Sirve para muchos productos módulo $p$.` },
    { idea: R`Los que son su propio inverso: $a^2 \equiv 1$`, texto: R`Módulo un primo, $a^2 \equiv 1$ solo tiene dos soluciones, $\pm 1$: factoriza $(a-1)(a+1)$ y usa Euclides. Módulo un compuesto puede tener más ($3^2 \equiv 1\ (8)$).` },
    { idea: 'Reducción al absurdo con un divisor', texto: R`Para probar que algo es primo, supón un divisor $1 \lt d \lt p$ y haz que divida a $1$. Dos múltiplos de $d$ a distancia $1$ son imposibles si $d \gt 1$.` },
    { idea: 'Casos pequeños aparte', texto: R`El argumento de parejas necesita $S$ no vacío, así que $p = 2, 3$ se comprueban a mano. Mira siempre si tus casos extremos cumplen las hipótesis de la idea general.` },
  ],
  'def-euler': [
    { idea: R`Calcular $\varphi$ pequeño por tachado`, texto: R`Con $n$ pequeño, factoriza $n$ y tacha los múltiplos de cada primo. Más adelante, la fórmula de $\varphi$ te ahorra este trabajo.` },
    { idea: 'Contar el complemento', texto: R`A veces es más fácil contar los que no cumplen la condición y restar. Es el truco de $\varphi(p^k)$.` },
  ],
  'def-srr': [
    { idea: 'De SRC a SRR', texto: R`Toma un SRC y quita los que no son primos relativos con $n$: lo que queda es un SRR. El más cómodo: los $d$ de $1$ a $n$ con $(d, n) = 1$.` },
    { idea: 'La propiedad depende solo de la columna', texto: R`$(x, n) = (r, n)$ si $x \equiv r\ (n)$. Por eso puedes hablar de «columnas primas relativas» y sustituir un número por su resto sin perder la propiedad.` },
  ],
  'teo-srr-k': [
    { idea: 'Revisar todas las condiciones de una definición', texto: R`Negar «es un SRR» es negar alguna de tres condiciones. Descarta las que se cumplen y queda una sola por atacar: la conferencia se lo salta, y en una prueba tuya conviene escribirlo.` },
    { idea: 'Reutilizar la prueba de un caso parecido', texto: R`Es la misma prueba que la de los SRC cambiando $n$ por $\varphi(n)$. Cuando dos definiciones se parecen, prueba primero a copiar el argumento.` },
  ],
  'teo-phi-primo': [
    { idea: 'Contar lo que se apaga', texto: R`$\varphi(n) \le n - t$ si encuentras $t$ números de $1$ a $n$ que comparten factor con $n$. Basta encontrar esos números: no hace falta calcular $\varphi(n)$.` },
    { idea: 'Revisa $n = 1$ en cada caracterización de los primos', texto: R`Las equivalencias con «primo» suelen fallar en $n = 1$. Comprueba ese caso aparte.` },
  ],
  'teo-phi-potencia': [
    { idea: 'Contar múltiplos', texto: R`Entre $1$ y $N$ hay $\lfloor \frac{N}{p} \rfloor$ múltiplos de $p$: escribe $tp \le N$ y despeja $t$. Es la cuenta básica de muchos problemas.` },
    { idea: 'Coprimo con una potencia = coprimo con la base', texto: R`$(x, p^k) = 1 \iff (x, p) = 1$. Más en general, $(x, a^k) = 1 \iff (x, a) = 1$: los exponentes no añaden factores nuevos.` },
  ],
  'teo-euler': [
    { idea: 'Comparar un producto consigo mismo reordenado', texto: R`Si una operación permuta un conjunto, el producto de todos no cambia. Escribe los dos productos y cancela: salen Fermat, Euler y Wilson.` },
    { idea: R`Reducir exponentes módulo $\varphi(n)$`, texto: R`Si $(a, n) = 1$, $a^{e} \equiv a^{e \bmod \varphi(n)}\ (n)$. Es la herramienta para las últimas cifras de potencias enormes.` },
    { idea: 'Fermat es el caso $n = p$', texto: R`Con $\varphi(p) = p - 1$, Euler se convierte en Fermat. Comprueba siempre si tu teorema general contiene a uno que ya conoces: es una buena prueba de que lo has entendido.` },
  ],
  'def-aritmetica': [
    { idea: 'Mira el dominio', texto: R`Antes de operar con una función aritmética, comprueba que el argumento es un entero positivo. Los casos $f(0)$ o $f(-1)$ no existen.` },
    { idea: 'Tabla de valores', texto: R`Calcula $f(1), \dots, f(12)$ a mano antes de conjeturar nada: los patrones de una función aritmética se ven en la tabla.` },
  ],
  'def-multiplicativa': [
    { idea: 'Un contraejemplo pequeño muestra por qué hace falta la hipótesis', texto: R`$\varphi(2 \cdot 2) \neq \varphi(2)\varphi(2)$. Quita una hipótesis y busca el caso mínimo que falla: así la recordarás siempre.` },
    { idea: '$f(1) = 1$', texto: R`Si $f$ es multiplicativa y no es idénticamente $0$, entonces $f(1) = 1$: $f(n) = f(n \cdot 1) = f(n)f(1)$. Es el primer dato que puedes usar.` },
  ],
  'teo-multiplicativa-primos': [
    { idea: 'Inducción sobre el número de factores', texto: R`Separa el último bloque y aplica la hipótesis al resto. Es la plantilla para pasar de «dos» a «$k$» objetos: propiedades de mcd, de congruencias, de funciones.` },
    { idea: 'Basta conocer $f$ en potencias de primos', texto: R`Para probar que dos funciones multiplicativas son iguales, compáralas solo en $p^e$: con eso son iguales en todo.` },
  ],
  'teo-phi-multiplicativa': [
    { idea: 'Ordenar lo que se cuenta en una matriz', texto: R`Para contar pares de condiciones, coloca los objetos en filas y columnas y resuelve una condición por dimensión. El total sale como un producto. Es la misma idea que en el Teorema Chino del Resto.` },
    { idea: '$(cm + r, m) = (r, m)$', texto: R`Sumar múltiplos del segundo argumento no cambia el mcd. Es el paso de Euclides y se usa siempre que algo se escribe como cociente y resto.` },
    { idea: 'Coprimo con un producto = coprimo con cada factor', texto: R`$(x, nm) = 1 \iff (x, n) = 1$ y $(x, m) = 1$. Convierte una condición sobre $nm$ en dos más fáciles.` },
  ],
  'teo-phi-formula': [
    { idea: 'Atajo de cálculo', texto: R`$\varphi(360) = 360 \cdot \frac{1}{2} \cdot \frac{2}{3} \cdot \frac{4}{5} = 96$. Solo hacen falta los primos, y conviene dividir primero para no manejar números grandes.` },
    { idea: 'Componer teoremas en cadena', texto: R`La demostración son cuatro igualdades, cada una con un teorema detrás. Antes de escribir, enumera qué teorema da cada paso.` },
  ],
  'teo-phi-par': [
    { idea: 'Separar por casos según un primo', texto: R`«Tiene un primo impar o es una potencia de $2$» cubre todo $n \gt 1$: es la división por casos típica en problemas de paridad.` },
    { idea: 'Un factor par basta', texto: R`Para probar que un producto es par no hace falta calcularlo: encuentra un factor par. Vale igual para cualquier divisibilidad.` },
    { idea: 'Otra prueba: emparejar $d$ con $n - d$', texto: R`Si $(d, n) = 1$ entonces $(n - d, n) = 1$, y con $n \gt 2$ nunca es $d = n - d$ (eso daría $d = \frac{n}{2}$, con $(d, n) = d \gt 1$). Los coprimos van en parejas: su cantidad es par.` },
  ],
};
