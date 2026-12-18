# Builds heineken-advert.html: reuses the Heineken wordmark/star vectors from ../heineken-house-logo (client PDF, not in git) and inlines three.js.
import os, re, json, subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__)))
src = '../heineken-house-logo/'
if not os.path.exists(src + 'logo_src.svg'): subprocess.run(['pdftocairo', '-svg', src + 'src_logo.pdf', src + 'logo_src.svg'], check=True)
s = open(src + 'logo_src.svg').read()
P = [re.search(r' d="([^"]*)"', m.group(0)).group(1) for m in re.finditer(r'<path[^>]*>', s)]
starW, starR, word = P[9], P[10], P[11]
subs = ['M' + x for x in word.split('M')[1:]]
g = lambda *ix: ' '.join(subs[i] for i in ix)
D = {'starW': starW, 'starR': starR, 'est': g(0, 1, 2, 3), 'y1873': g(4, 5, 6, 7, 8, 9), 'reg': g(10, 11, 12, 13),
     'word': [g(19), g(25, 24), g(17, 18), g(16), g(23, 22), g(14), g(21, 20), g(15)]}
three = open('../../node_modules/three/build/three.module.js').read(); three = three[:three.rfind('export {')]
out = open('src.html').read().replace('__DATA__', json.dumps(D)).replace('__THREE__', three)
open('heineken-advert.html', 'w').write(out); print(len(out) // 1024, 'KB')
