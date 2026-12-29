// La casilla de un número. En un teléfono abre el teclado de cifras, y como el del iPhone no trae el signo menos, donde la
// respuesta puede ser negativa lleva al lado un «±». El ratón y el teclado de un ordenador no lo ven.

/** ¿Alguna de las respuestas de un reto de casos puede ser negativa? Se mira en muchos casos, para no delatar uno. */
export function admiteNegativos(caso, muestras = 80) {
  for (let i = 0; i < muestras; i++) if (caso(Math.random).respuesta < 0) return true;
  return false;
}
export const cambiarSigno = (t) => (/^\s*[-−]/.test(t) ? t.replace(/^\s*[-−]/, '') : `-${t.trim()}`);

export function campoNumero({ negativos = false, ...atributos }) {
  const entrada = Object.assign(document.createElement('input'), { type: 'text', inputMode: 'numeric', autocomplete: 'off', enterKeyHint: 'next', ...atributos });
  if (!negativos) return { entrada, el: entrada };
  const signo = Object.assign(document.createElement('button'), { type: 'button', className: 'mas-menos', textContent: '±', ariaLabel: 'cambiar el signo' });
  signo.addEventListener('pointerdown', (e) => e.preventDefault()); signo.addEventListener('mousedown', (e) => e.preventDefault()); // la casilla no pierde el teclado
  signo.addEventListener('click', () => { entrada.value = cambiarSigno(entrada.value); entrada.focus(); });
  const el = Object.assign(document.createElement('span'), { className: 'campo-numero' }); el.append(signo, entrada);
  return { entrada, el };
}
