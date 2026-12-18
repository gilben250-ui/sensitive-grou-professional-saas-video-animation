# Traces each colour of the supplied logo (on black) into its own vector piece -> logo_paths.json
import json, numpy as np, potrace
from PIL import Image, ImageFilter
K, PAD = 3, 30
COLS = {'white': (255, 255, 255), 'yellow': (236, 170, 30), 'red': (195, 32, 51), 'green': (1, 121, 85)}
im = np.asarray(Image.open('logo_src.jpg').convert('RGB')).astype(float)
out = {}
for name, c in COLS.items():
    m = (np.sqrt(((im - np.array(c)) ** 2).sum(-1)) < 70).astype(np.uint8) * 255
    a = Image.new('L', (m.shape[1] + 2 * PAD, m.shape[0] + 2 * PAD), 0); a.paste(Image.fromarray(m), (PAD, PAD))
    a = a.resize((a.width * K, a.height * K), Image.LANCZOS).filter(ImageFilter.GaussianBlur(K * .8))
    pl = potrace.Bitmap(np.array(a) > 128).trace(turdsize=400, alphamax=1.0, opticurve=True, opttolerance=0.2)
    f = lambda p: f'{p.x / K - PAD:.2f} {p.y / K - PAD:.2f}'
    ds = []
    for cu in pl:
        d = 'M ' + f(cu.start_point)
        for s in cu.segments: d += (f' L {f(s.c)} L {f(s.end_point)}' if s.is_corner else f' C {f(s.c1)} {f(s.c2)} {f(s.end_point)}')
        ds.append(d + ' Z')
    out[name] = ds
json.dump(out, open('logo_paths.json', 'w')); print({k: len(v) for k, v in out.items()})
