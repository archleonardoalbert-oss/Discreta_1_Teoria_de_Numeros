#!/usr/bin/env bash
# Compila los ejecutables (Windows, Linux y macOS) del curso de Discreta I y Computabilidad: la web va dentro y se sirve en local.
#
# Uso: empaquetar/construir.sh <versión> [carpeta de salida]
#      empaquetar/construir.sh 3.2.0
# Necesita Go ≥ 1.22, rsvg-convert, Python 3, llvm-lipo (o lipo), rcodesign y pycdlib
# (PYTHON_DMG puede apuntar a un Python que lo tenga).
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
# 5. macOS: binario universal (Intel + Apple Silicon) en una .app firmada ad-hoc, dentro de un .dmg.
GOOS=darwin GOARCH=amd64 go build -trimpath -ldflags "-s -w -X main.Version=$VERSION" -o "$TMP/mac-amd64"
GOOS=darwin GOARCH=arm64 go build -trimpath -ldflags "-s -w -X main.Version=$VERSION" -o "$TMP/mac-arm64"
APP="$TMP/dmg/Discreta I y Computabilidad.app"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
LIPO=$(command -v lipo || command -v llvm-lipo)
"$LIPO" -create "$TMP/mac-amd64" "$TMP/mac-arm64" -output "$APP/Contents/MacOS/discreta"
chmod +x "$APP/Contents/MacOS/discreta"
cp "$TMP/icono.icns" "$APP/Contents/Resources/icono.icns"
cat > "$APP/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>Discreta I y Computabilidad</string>
  <key>CFBundleDisplayName</key><string>Discreta I y Computabilidad</string>
  <key>CFBundleIdentifier</key><string>cu.uh.matcom.discreta</string>
  <key>CFBundleVersion</key><string>$VERSION</string>
  <key>CFBundleShortVersionString</key><string>$VERSION</string>
  <key>CFBundleExecutable</key><string>discreta</string>
  <key>CFBundleIconFile</key><string>icono</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>LSMinimumSystemVersion</key><string>11.0</string>
  <key>LSUIElement</key><true/>
</dict>
</plist>
PLIST
rcodesign sign "$APP" >/dev/null 2>&1
"${PYTHON_DMG:-python3}" "$AQUI/dmg.py" "$APP" "$SALIDA/${NOMBRE}_mac.dmg" "Discreta"

echo "Listo en $SALIDA:"; ls -lh "$SALIDA"
