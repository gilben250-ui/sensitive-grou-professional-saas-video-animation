import base64,re,sys
s=open('promo.src.html').read()
s=s.replace('__BEBAS__',base64.b64encode(open('bebas.woff2','rb').read()).decode()).replace('__JAK__',base64.b64encode(open('jakarta.woff2','rb').read()).decode())
def rep(m):
    p=m.group(1); mime='image/png' if p.endswith('.png') else 'image/jpeg'
    return 'data:%s;base64,%s'%(mime,base64.b64encode(open(p,'rb').read()).decode())
s=re.sub(r'(assets/[A-Za-z0-9_]+\.(?:jpg|png))',rep,s)
open('s3nsitive-promo-9x16.html','w').write(s)
