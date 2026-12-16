import base64,glob,os,re
b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
import sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
three=open('../node_modules/three/build/three.module.js').read(); three=three[:three.rfind('export {')]
WALL=len(sys.argv)>1 and sys.argv[1]=='wall'
src=open('wall.src.html' if WALL else 'src.html').read()
imgs=''
for f in sorted(glob.glob('assets/*')):
    n=os.path.basename(f); i=n.rsplit('.',1)[0]; mt='image/png' if n.endswith('png') else 'image/jpeg'
    uri=f'data:{mt};base64,{b64(f)}'
    imgs+=f'<img id="{i}" src="{uri}">'
    src=src.replace(f'"assets/{n}"',f'"{uri}"')
src=src.replace('__ANTON__',b64('anton.woff2')).replace('__JAK__',b64('jakarta.woff2')).replace('__MUSIC__',(b64('music/track78.mp3') if os.path.exists('music/track78.mp3') else (print('note: music/track78.mp3 missing, building without music'), '')[1]))
src=src.replace('__WORDC__','data:image/svg+xml;base64,'+b64('word_color.svg')).replace('__WORDR__','data:image/svg+xml;base64,'+b64('word_rev.svg'))
src=src.replace('__SHAPES__',open('shapes.json').read()).replace('__IMGS__',imgs)
src=src.replace('__THREE__',three)
open('sensitive-profile-film-wall.html' if WALL else 'sensitive-profile-film.html','w').write(src); print(len(src)//1024,'KB')
