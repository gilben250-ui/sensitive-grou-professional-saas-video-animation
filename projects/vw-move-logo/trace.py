# Traces the supplied logo (white on transparent PNG) into vector outlines -> logo_paths.json
import json, numpy as np, potrace
from PIL import Image, ImageFilter
K = 4
src = Image.open('logo_src.png').convert('RGBA').split()[3]
PAD = 40; a = Image.new('L', (src.width + 2 * PAD, src.height + 2 * PAD), 0); a.paste(src, (PAD, PAD))
a = a.resize((a.width * K, a.height * K), Image.LANCZOS).filter(ImageFilter.GaussianBlur(K * .7))
plist = potrace.Bitmap(np.array(a) > 128).trace(turdsize=60, alphamax=1.0, opticurve=True, opttolerance=0.2)
f = lambda p: f'{p.x / K - PAD:.2f} {p.y / K - PAD:.2f}'
out = []
for c in plist:
    d = 'M ' + f(c.start_point)
    for s in c.segments: d += (f' L {f(s.c)} L {f(s.end_point)}' if s.is_corner else f' C {f(s.c1)} {f(s.c2)} {f(s.end_point)}')
    out.append(d + ' Z')
json.dump(out, open('logo_paths.json', 'w')); print(len(out), 'paths')
