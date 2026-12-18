# Traces the "ZARIA COURT" letters from the supplied black-on-white lockup -> text_paths.json
import json, numpy as np, potrace
from PIL import Image, ImageFilter
K, PAD, X0 = 3, 30, 650            # only the wordmark (right of the emblem)
g = Image.open('text_src.png').convert('L'); g = g.crop((X0, 0, g.width, g.height))
m = Image.fromarray(((np.asarray(g) < 128) * 255).astype(np.uint8))
a = Image.new('L', (m.width + 2 * PAD, m.height + 2 * PAD), 0); a.paste(m, (PAD, PAD))
a = a.resize((a.width * K, a.height * K), Image.LANCZOS).filter(ImageFilter.GaussianBlur(K * .6))
pl = potrace.Bitmap(np.array(a) > 128).trace(turdsize=200, alphamax=1.0, opticurve=True, opttolerance=0.2)
f = lambda p: f'{p.x / K - PAD + X0:.2f} {p.y / K - PAD:.2f}'
out = []
for cu in pl:
    d = 'M ' + f(cu.start_point)
    for s in cu.segments: d += (f' L {f(s.c)} L {f(s.end_point)}' if s.is_corner else f' C {f(s.c1)} {f(s.c2)} {f(s.end_point)}')
    out.append(d + ' Z')
json.dump(out, open('text_paths.json', 'w')); print(len(out), 'paths')
