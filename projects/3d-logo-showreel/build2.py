import base64,glob,os
three=open('../../node_modules/three/build/three.module.js').read()
i=three.rfind('export {'); three=three[:i]
app=open('app2.js').read().replace('__SHAPES__',open('shapes.json').read())
b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
imgs=''.join(f'<img id="{os.path.basename(f)[:-4]}" src="data:image/jpeg;base64,{b64(f)}">' for f in sorted(glob.glob('photos/*.jpg')))
imgs+=''.join(f'<img id="lg{int(os.path.basename(f)[1:3])}" src="data:image/jpeg;base64,{b64(f)}">' for f in sorted(glob.glob('logos/c*.jpg')))
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>S3NSITIVE GROUP — 3D Projects & Clients</title>
<style>
@font-face{{font-family:'Jakarta';src:url(data:font/woff2;base64,{b64('jakarta.woff2')}) format('woff2');font-weight:300 800;font-display:block}}
@font-face{{font-family:'Bebas';src:url(data:font/woff2;base64,{b64('bebas.woff2')}) format('woff2');font-display:block}}
*{{margin:0;padding:0;box-sizing:border-box}} html,body{{background:#000;overflow:hidden;width:100%;height:100%}}
#imgs{{position:absolute;width:1px;height:1px;overflow:hidden;opacity:0}}
#stage{{position:absolute;left:0;top:0;overflow:hidden;transform-origin:0 0;font-family:'Jakarta',sans-serif;color:#fff}}
#stage canvas{{display:block}}
.red{{color:#E0412A}}
.ov{{position:absolute;white-space:nowrap;transform:translate(-50%,-50%);opacity:0}}
#tag{{font-size:40px;font-weight:800;letter-spacing:.32em;color:#fff}}
#url{{font-size:30px;font-weight:600;letter-spacing:.1em;color:rgba(255,255,255,.7)}}
#spTitle{{position:absolute;left:50%;top:50%;font-family:Bebas;font-size:150px;line-height:.9;text-align:center;letter-spacing:.02em;display:none;white-space:nowrap;text-shadow:0 10px 40px rgba(0,0,0,.6)}}
#spTitle small{{display:block;font-family:Jakarta;font-size:26px;font-weight:700;letter-spacing:.5em;color:#E0412A;margin-bottom:18px}}
#proj{{position:absolute;left:110px;top:50%;transform:translateY(-50%);display:none;width:820px}}
#proj>div{{opacity:0}}
#pLab{{font-size:22px;font-weight:700;letter-spacing:.3em;color:#E0412A;margin-bottom:16px}}
#pTitle{{font-family:Bebas;font-size:112px;line-height:.92;letter-spacing:.01em;text-shadow:0 8px 30px rgba(0,0,0,.7)}}
#pBar{{height:6px;background:#E0412A;margin:26px 0 22px;opacity:1!important}}
#pSub{{font-size:28px;font-weight:500;color:rgba(255,255,255,.82);white-space:normal;max-width:620px;text-shadow:0 4px 20px rgba(0,0,0,.8)}}
#pNum{{font-size:20px;font-weight:700;letter-spacing:.3em;color:rgba(255,255,255,.5);margin-top:34px}}
#tbTitle{{position:absolute;left:50%;top:70px;font-family:Bebas;font-size:96px;letter-spacing:.04em;display:none;white-space:nowrap;text-shadow:0 8px 30px rgba(0,0,0,.7)}}
#tbCount{{position:absolute;left:50%;bottom:64px;font-size:24px;font-weight:700;letter-spacing:.35em;color:rgba(255,255,255,.75);display:none;white-space:nowrap}}
.portrait #proj{{left:80px;top:auto;bottom:170px;transform:none;width:920px}}
.portrait #pTitle{{font-size:118px}}
.portrait #spTitle{{font-size:140px;white-space:normal;width:900px}}
.portrait #tbTitle{{top:150px;font-size:110px;white-space:normal;text-align:center;width:900px;line-height:.95}}
.portrait #tbCount{{bottom:150px}}
#flash,#fade{{position:absolute;inset:0;pointer-events:none}} #flash{{background:#ffd9cc;opacity:0;mix-blend-mode:screen}} #fade{{background:#000}}
#ui{{position:fixed;left:0;right:0;bottom:0;height:52px;background:#16161a;display:none;align-items:center;gap:12px;padding:0 16px;font:13px system-ui;color:#ccc;z-index:10}}
#ui button{{background:#C62E1F;color:#fff;border:0;border-radius:6px;padding:7px 16px;font-weight:600}} #ui input{{flex:1}}
#ui a{{color:#ccc}}
</style></head><body>
<div id="imgs">{imgs}</div>
<div id="stage">
<div id="spTitle"><small>A TRACK RECORD OF</small>SUCCESSFUL <span class="red">PROJECTS</span></div>
<div id="proj"><div id="pLab"></div><div id="pTitle"></div><div id="pBar"></div><div id="pSub"></div><div id="pNum"></div></div>
<div id="tbTitle">TRUSTED BY <span class="red">LEADING BRANDS</span></div>
<div id="tbCount">40+ CLIENTS &nbsp;·&nbsp; LOCAL &amp; GLOBAL</div>
<div id="tag" class="ov">IMPACTFUL <span class="red">SOLUTIONS.</span></div><div id="url" class="ov">www.sensitive.co.rw</div><div id="flash"></div><div id="fade"></div></div>
<div id="ui"><button id="pp">Play</button><input id="scrub" type="range" min="0" max="1000" value="0"><a href="?v=portrait">9:16</a><a href="?">16:9</a></div>
<script type="module">
if(location.search.includes('v=portrait'))document.body.classList.add('portrait');
await Promise.all([...document.images].map(i=>i.decode().catch(()=>{{}})));
{three}
{{
{app}
}}
</script></body></html>'''
open('s3nsitive-3d-showreel.html','w').write(html)
print(len(html))
