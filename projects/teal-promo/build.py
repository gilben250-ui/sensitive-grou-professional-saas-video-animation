import base64,re
s=open('src.html').read()
b=lambda f:base64.b64encode(open(f,'rb').read()).decode()
s=s.replace('__BEBAS__',b('bebas.woff2')).replace('__JAK__',b('jakarta.woff2')).replace('__MARK__',open('mark.path').read().strip())
s=s.replace('__LOGOIMGS__',''.join(f'<img id="lgsrc{k}" src="assets/c{k:02d}.jpg">' for k in range(40)))
s=re.sub(r'assets/([A-Za-z0-9_]+)\.jpg',lambda m:'data:image/jpeg;base64,'+b('assets/%s.jpg'%m.group(1)),s)
open('sensitive-teal-promo.html','w').write(s); print(len(s))
