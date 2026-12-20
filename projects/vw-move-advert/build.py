# Builds vw-move-advert.html: VW move logo outlines (../vw-move-logo/logo_paths.json) + Jakarta font + inlined three.js.
import os, json, base64, subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__)))
lp = '../vw-move-logo/logo_paths.json'
if not os.path.exists(lp): subprocess.run(['python3', '../vw-move-logo/trace.py'], check=True)
three = open('../../node_modules/three/build/three.module.js').read(); three = three[:three.rfind('export {')]
font = base64.b64encode(open('../../film/jakarta.woff2', 'rb').read()).decode()
out = open('src.html').read().replace('__PATHS__', open(lp).read()).replace('__FONT__', font).replace('__THREE__', three)
open('vw-move-advert.html', 'w').write(out); print(len(out) // 1024, 'KB')
