# Builds strictly-soul.html: traced logo outlines (trace.py -> logo_paths.json) + inlined three.js.
import os, json, subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__)))
if not os.path.exists('logo_paths.json'): subprocess.run(['python3', 'trace.py'], check=True)
three = open('../../node_modules/three/build/three.module.js').read(); three = three[:three.rfind('export {')]
out = open('src.html').read().replace('__PATHS__', open('logo_paths.json').read()).replace('__THREE__', three)
open('strictly-soul.html', 'w').write(out); print(len(out) // 1024, 'KB')
