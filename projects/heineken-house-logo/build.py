# Builds heineken-house.html: splits the client's logo PDF (via pdftocairo SVG) into animatable parts, inlines three.js.
import os, re, json, subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__)))
if not os.path.exists('logo_src.svg'): subprocess.run(['pdftocairo', '-svg', 'src_logo.pdf', 'logo_src.svg'], check=True)
s = open('logo_src.svg').read()
P = [re.search(r' d="([^"]*)"', m.group(0)).group(1) for m in re.finditer(r'<path[^>]*>', s)]
# P[0] clip, P[1] green background (dropped -> transparent)
H, under, o, e, u, s_, oin, starW, starR, word = P[2:12]
subs = ['M' + x for x in word.split('M')[1:]]
g = lambda *ix: ' '.join(subs[i] for i in ix)
D = {'H': H, 'house': [o, oin, u, s_, e], 'under': under, 'starW': starW, 'starR': starR,
     'est': g(0, 1, 2, 3), 'y1873': g(4, 5, 6, 7, 8, 9), 'reg': g(10, 11, 12, 13),
     'word': [g(19), g(25, 24), g(17, 18), g(16), g(23, 22), g(14), g(21, 20), g(15)]}
three = open('../../node_modules/three/build/three.module.js').read(); three = three[:three.rfind('export {')]
import sys, base64
V = (sys.argv[1:] or [''])[0]; STRIP = V.startswith('strip')
out = open({'strip': 'src_strip.html', 'strip2': 'src_strip2.html', 'strip3': 'src_strip3.html', 'strip4': 'src_strip4.html'}.get(V, 'src.html')).read().replace('__DATA__', json.dumps(D)).replace('__THREE__', three)
if STRIP: out = out.replace('__ICONS__', base64.b64encode(open('icons_2x.png', 'rb').read()).decode())
open({'strip': 'heineken-strip.html', 'strip2': 'heineken-strip2.html', 'strip3': 'heineken-strip3.html', 'strip4': 'heineken-strip4.html'}.get(V, 'heineken-house.html'), 'w').write(out); print(len(out) // 1024, 'KB')
