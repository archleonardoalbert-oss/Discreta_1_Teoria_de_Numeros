"""Une los fotogramas de revisar-pelicula.cjs en una hoja: .superpowers/fotos/hoja-<id>.png"""
import glob
import sys

from PIL import Image, ImageChops, ImageStat

pid, cols, ancho = sys.argv[1], 3, 560
ims = [Image.open(f).convert('RGB') for f in sorted(glob.glob(f'.superpowers/fotos/r-{pid}-*.png'))]
ims = [i.resize((ancho, round(i.height * ancho / i.width)), Image.LANCZOS) for i in ims]
# los fotogramas iguales al anterior no aportan nada
ims = [im for k, im in enumerate(ims) if k == 0 or max(ImageStat.Stat(ImageChops.difference(im.convert('L'), ims[k - 1].convert('L')).point(lambda v: 255 if v > 40 else 0)).mean) > 0.35]
alto = max(i.height for i in ims)
hoja = Image.new('RGB', (cols * ancho + (cols - 1) * 4, (alto + 4) * -(-len(ims) // cols)), (60, 60, 70))
for k, im in enumerate(ims):
    hoja.paste(im, ((k % cols) * (ancho + 4), (k // cols) * (alto + 4)))
hoja.save(f'.superpowers/fotos/hoja-{pid}.png')
