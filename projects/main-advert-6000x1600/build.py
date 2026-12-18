# Builds main-advert.html (6000x1600): poster layers (prep.py -> assets/), Heineken + Strictly Soul vectors, three.js inlined.
import os, re, json, base64, subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__)))
if not os.path.exists('assets/artist.png'): subprocess.run(['python3', 'prep.py'], check=True)
hh = '../heineken-house-logo/'
if not os.path.exists(hh + 'logo_src.svg'): subprocess.run(['pdftocairo', '-svg', hh + 'src_logo.pdf', hh + 'logo_src.svg'], check=True)
s = open(hh + 'logo_src.svg').read()
P = [re.search(r' d="([^"]*)"', m.group(0)).group(1) for m in re.finditer(r'<path[^>]*>', s)]
subs = ['M' + x for x in P[11].split('M')[1:]]; g = lambda *ix: ' '.join(subs[i] for i in ix)
HEI = {'starW': P[9], 'starR': P[10], 'est': g(0, 1, 2, 3), 'y1873': g(4, 5, 6, 7, 8, 9), 'reg': g(10, 11, 12, 13),
       'word': [g(19), g(25, 24), g(17, 18), g(16), g(23, 22), g(14), g(21, 20), g(15)]}
ss = '../strictly-soul-logo/'
if not os.path.exists(ss + 'logo_paths.json'): subprocess.run(['python3', 'trace.py'], cwd=ss, check=True)
three = open('../../node_modules/three/build/three.module.js').read(); three = three[:three.rfind('export {')]
out = (open('src.html').read().replace('__HEI__', json.dumps(HEI)).replace('__SS__', open(ss + 'logo_paths.json').read())
       .replace('__NC__', open('assets/nastyc.json').read()).replace('__ART__', open('assets/artist.json').read())
       .replace('__ARTPNG__', base64.b64encode(open('assets/artist.png', 'rb').read()).decode()).replace('__THREE__', three))
open('main-advert.html', 'w').write(out); print(len(out) // 1024, 'KB')
