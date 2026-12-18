# Splits the supplied poster (poster_src.pdf) into animatable layers -> assets/
#   artist.png   : artist + halftone disc, green keyed out (RGBA, at output scale)
#   nastyc.json  : traced vector outlines of the Nasty C oval logo (poster px)
import os, json, subprocess, numpy as np, potrace
from PIL import Image, ImageFilter
os.makedirs('assets', exist_ok=True)
if not os.path.exists('assets/poster.png'):
    subprocess.run(['pdftoppm', '-png', '-scale-to-x', '3543', '-scale-to-y', '-1', '-singlefile', 'poster_src.pdf', 'assets/poster'], check=True)
im = Image.open('assets/poster.png').convert('RGB'); A = np.asarray(im).astype(float)
GREEN = np.array([42, 140, 62.])
# --- artist layer: everything that is not the poster green (right part) ---
X0 = 2080; crop = A[:, X0:]
dist = np.sqrt(((crop - GREEN) ** 2).sum(-1))
a = np.clip((dist - 28) / 45, 0, 1)
am = Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))
a = np.asarray(am).astype(float) / 255
# un-mix the green from semi-transparent edge pixels
rgb = np.where(a[..., None] > 0.01, (crop - GREEN * (1 - a[..., None])) / np.maximum(a[..., None], 0.01), 0)
out = np.dstack([np.clip(rgb, 0, 255), a * 255]).astype(np.uint8)
k = 1600 / A.shape[0]
art = Image.fromarray(out, 'RGBA'); art = art.resize((round(art.width * k), 1600), Image.LANCZOS); art.save('assets/artist.png', optimize=True)
json.dump({'x0': X0, 'k': k, 'w': art.width, 'disc': [2918 - X0, 620, 769]}, open('assets/artist.json', 'w'))
# --- Nasty C logo: white on green -> vector outlines ---
K, PAD, BX = 3, 30, (590, 330, 1470, 780)
w = A[BX[1]:BX[3], BX[0]:BX[2]]
m = np.clip((w[..., 0] - 42) / (255 - 42), 0, 1)
g = Image.fromarray((m * 255).astype(np.uint8)); b = Image.new('L', (g.width + 2 * PAD, g.height + 2 * PAD), 0); b.paste(g, (PAD, PAD))
b = b.resize((b.width * K, b.height * K), Image.LANCZOS).filter(ImageFilter.GaussianBlur(K * .5))
pl = potrace.Bitmap(np.array(b) > 128).trace(turdsize=200, alphamax=1.0, opticurve=True, opttolerance=0.2)
f = lambda p: f'{p.x / K - PAD + BX[0]:.2f} {p.y / K - PAD + BX[1]:.2f}'
paths = []
for cu in pl:
    d = 'M ' + f(cu.start_point)
    for s in cu.segments: d += (f' L {f(s.c)} L {f(s.end_point)}' if s.is_corner else f' C {f(s.c1)} {f(s.c2)} {f(s.end_point)}')
    paths.append(d + ' Z')
json.dump(paths, open('assets/nastyc.json', 'w'))
print('artist', art.size, 'nastyc paths', len(paths))
