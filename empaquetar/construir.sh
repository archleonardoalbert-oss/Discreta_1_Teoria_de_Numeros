#!/usr/bin/env bash
# Compila los ejecutables (Windows y Linux) del curso de Discreta I y Computabilidad: la web va dentro y se sirve en local.
#
# Uso: empaquetar/construir.sh <versión> [carpeta de salida]
#      empaquetar/construir.sh 3.2.0
# Necesita Go ≥ 1.22, rsvg-convert y Python 3.
set -euo pipefail

VERSION=${1:?indica la versión, p. ej. 3.2.0}
AQUI=$(cd "$(dirname "$0")" && pwd)
RAIZ=$(dirname "$AQUI")
SALIDA=$(realpath -m "${2:-$RAIZ/../ejecutables/Discreta}")
NOMBRE="curso_DiscretaI_y_computabilidad_v${VERSION}"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP" "$AQUI/sitio" "$AQUI"/*.syso' EXIT

# 1. La web que va dentro: solo lo que el navegador necesita.
rm -rf "$AQUI/sitio" && mkdir "$AQUI/sitio"
cp -r "$RAIZ"/{index,libro,elemento,ejercicio}.html "$RAIZ"/favicon.svg \
      "$RAIZ"/{css,motor,combinatoria,vendor,fuentes} "$AQUI/sitio/"

# 2. Icono a partir de favicon.svg.
for t in 16 32 48 64 128 256 512 1024; do
  rsvg-convert -w $t -h $t "$RAIZ/favicon.svg" -o "$TMP/icono-$t.png"
done
python3 "$AQUI/iconos.py" "$TMP" "$AQUI"

# 3. Windows, sin consola y estático.
cd "$AQUI"
export CGO_ENABLED=0
mkdir -p "$SALIDA"
GOOS=windows GOARCH=amd64 go build -trimpath -ldflags "-s -w -X main.Version=$VERSION -H windowsgui" -o "$SALIDA/${NOMBRE}.exe"
# 4. Linux x86-64, estático: funciona en cualquier distribución.
GOOS=linux GOARCH=amd64 go build -trimpath -ldflags "-s -w -X main.Version=$VERSION" -o "$SALIDA/${NOMBRE}_linux"
chmod +x "$SALIDA/${NOMBRE}_linux"
echo "Listo en $SALIDA:"; ls -lh "$SALIDA"
