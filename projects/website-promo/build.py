import base64,glob,os,re
b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
three=open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../node_modules/three/build/three.module.js')).read(); three=three[:three.rfind('export {')]
src=open('src.html').read()
imgs=''
for f in sorted(glob.glob('assets/*')):
    n=os.path.basename(f); i=n.rsplit('.',1)[0]; mt='image/png' if n.endswith('png') else 'image/jpeg'
    uri=f'data:{mt};base64,{b64(f)}'
    imgs+=f'<img id="{i}" src="{uri}">'
    src=src.replace(f'"assets/{n}"',f'"{uri}"')
src=src.replace('__ANTON__',b64('anton.woff2')).replace('__JAK__',b64('jakarta.woff2')).replace('__MUSIC__',b64('music/track.mp3'))
src=src.replace('__SHAPES__',open('shapes.json').read()).replace('__IMGS__',imgs)
src=src.replace('__THREE__',three)
open('sensitive-website-promo.html','w').write(src); print(len(src)//1024,'KB')
