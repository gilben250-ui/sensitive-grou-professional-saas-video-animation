import os, json
os.chdir(os.path.dirname(os.path.abspath(__file__)))
three = open('../../node_modules/three/build/three.module.js').read(); three = three[:three.rfind('export {')]
import sys
TOP = len(sys.argv) > 1 and sys.argv[1] == 'top'
s = open('src_top.html' if TOP else 'src.html').read().replace('__PATHS__', open('logo_paths.json').read()).replace('__THREE__', three)
open('logo-reveal-top.html' if TOP else 'logo-reveal-led.html', 'w').write(s); print(len(s) // 1024, 'KB')
