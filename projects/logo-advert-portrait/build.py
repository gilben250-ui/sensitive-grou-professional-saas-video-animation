# Builds logo-advert.html: 15 s portrait (1200x1920) logo advert, three.js inlined, logo paths from the brand PDF.
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
three = open('../../node_modules/three/build/three.module.js').read(); three = three[:three.rfind('export {')]
import sys
V = (sys.argv[1:] or [''])[0]
s = open({'wide': 'src_wide.html', 'wall': 'src_wall.html'}.get(V, 'src.html')).read().replace('__PATHS__', open('../logo-reveal-led/logo_paths.json').read()).replace('__THREE__', three)
open({'wide': 'logo-advert-wide.html', 'wall': 'logo-advert-wall.html'}.get(V, 'logo-advert.html'), 'w').write(s); print(len(s) // 1024, 'KB')
