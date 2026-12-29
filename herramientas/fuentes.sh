#!/bin/sh
# Recorta Noto Serif (la letra «Lectura») a los alfabetos y símbolos del curso y la comprime en WOFF2: de 2,2 MB a 240 KB.
# Uso, desde la raíz: sh herramientas/fuentes.sh [carpeta de los .ttf]     (necesita fonttools y brotli)
set -e
ORIGEN=${1:-/usr/share/fonts/noto}
U="U+0020-007E,U+00A0-017F,U+0218-021B,U+02B0-02FF,U+0300-036F,U+0370-03FF,U+1D43,U+1D47-1D49,U+1D4D,U+1D4F-1D50,U+1D52,U+1D56-1D58,U+1D5B,U+1D62-1D65,U+1E00-1EFF,U+2000-206F,U+2070-209F,U+20A0-20BF,U+2100-218F,U+2190-23FF,U+2500-27BF,U+2C7C,U+FB00-FB06,U+FEFF,U+FFFD"
for v in Regular Italic Bold; do
  pyftsubset "$ORIGEN/NotoSerif-$v.ttf" --unicodes="$U" --layout-features='kern,liga,mark,mkmk,ccmp,locl,lnum,tnum,pnum,onum,sups,subs,frac' \
    --flavor=woff2 --output-file="vendor/fuentes/noto-serif-$(echo $v | tr 'RIB' 'rib').woff2"
done
