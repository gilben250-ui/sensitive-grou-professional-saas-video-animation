# Traces the supplied raster logo (white on black) into vector outlines -> logo_paths.json
import json, numpy as np, potrace
from PIL import Image, ImageFilter
K = 3
im = Image.open('logo_src.webp').convert('L')
im = im.resize((im.width * K, im.height * K), Image.LANCZOS).filter(ImageFilter.GaussianBlur(K * .6))
bm = potrace.Bitmap(np.array(im) > 128)
plist = bm.trace(turdsize=40, alphamax=1.0, opticurve=True, opttolerance=0.2)
f = lambda p: f'{p.x / K:.2f} {p.y / K:.2f}'
out = []
for c in plist:
    d = 'M ' + f(c.start_point)
    for s in c.segments:
        d += (f' L {f(s.c)} L {f(s.end_point)}' if s.is_corner else f' C {f(s.c1)} {f(s.c2)} {f(s.end_point)}')
    out.append(d + ' Z')
json.dump(out, open('logo_paths.json', 'w')); print(len(out), 'paths')
