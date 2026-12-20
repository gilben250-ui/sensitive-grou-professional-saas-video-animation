# Builds vw-move-advert-3d.html: the 2D advert's helpers (src.html up to its timeline) + world3d.js + timeline3d.js.
import os, base64, subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__)))
src = open('src.html').read()
a = src.index('/* ======================= timeline ======================= */'); b = src.index('document.fonts.ready.then(() => seek(0));')
page = src[:a] + open('world3d.js').read() + open('timeline3d.js').read() + src[b:]
lp = '../vw-move-logo/logo_paths.json'
three = open('../../node_modules/three/build/three.module.js').read(); three = three[:three.rfind('export {')]
font = base64.b64encode(open('../../film/jakarta.woff2', 'rb').read()).decode()
out = page.replace('__PATHS__', open(lp).read()).replace('__FONT__', font).replace('__THREE__', three)
open('vw-move-advert-3d.html', 'w').write(out); print(len(out) // 1024, 'KB')
