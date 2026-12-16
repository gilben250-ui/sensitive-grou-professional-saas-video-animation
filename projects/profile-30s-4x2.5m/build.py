# Builds profile-30s.html (all assets inlined) from src.html, reusing the profile film's assets, fonts and logos.
import base64, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
F = '../../film/'
b64 = lambda f: base64.b64encode(open(f, 'rb').read()).decode()
s = open('src.html').read()
def img(m):
    n = m.group(1); mt = 'image/png' if n.endswith('png') else 'image/svg+xml' if n.endswith('svg') else 'image/jpeg'
    p = F + ('assets/' + n if not n.endswith('svg') else n)
    return f'data:{mt};base64,{b64(p)}'
s = re.sub(r'@@([\w.]+)', img, s)
s = s.replace('__ANTON__', b64(F + 'anton.woff2')).replace('__JAK__', b64(F + 'jakarta.woff2'))
open('profile-30s.html', 'w').write(s); print(len(s) // 1024, 'KB')
