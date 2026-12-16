# Builds profile-portrait.html (all assets inlined) from src.html: profile-film photos/fonts/client logos + three.js + 3D logo paths.
import base64, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
F = '../../film/'
b64 = lambda f: base64.b64encode(open(f, 'rb').read()).decode()
s = open('src.html').read()
s = re.sub(r'@@([\w.]+)', lambda m: f"data:{'image/png' if m.group(1).endswith('png') else 'image/jpeg'};base64,{b64(F + 'assets/' + m.group(1))}", s)
s = s.replace('__ANTON__', b64(F + 'anton.woff2')).replace('__JAK__', b64(F + 'jakarta.woff2'))
three = open('../../node_modules/three/build/three.module.js').read(); three = three[:three.rfind('export {')]
s = s.replace('__PATHS__', open('../logo-reveal-led/logo_paths.json').read()).replace('__THREE__', three)
open('profile-portrait.html', 'w').write(s); print(len(s) // 1024, 'KB')
