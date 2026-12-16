# Builds logo-advert.html: 15 s portrait (1200x1920) logo advert, three.js inlined, logo paths from the brand PDF.
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
three = open('../../node_modules/three/build/three.module.js').read(); three = three[:three.rfind('export {')]
import sys
WIDE = sys.argv[1:] == ['wide']
s = open('src_wide.html' if WIDE else 'src.html').read().replace('__PATHS__', open('../logo-reveal-led/logo_paths.json').read()).replace('__THREE__', three)
open('logo-advert-wide.html' if WIDE else 'logo-advert.html', 'w').write(s); print(len(s) // 1024, 'KB')
