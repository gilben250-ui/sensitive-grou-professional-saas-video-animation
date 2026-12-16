import base64,re,json
three=open('../../node_modules/three/build/three.module.js').read()
i=three.rfind('export {'); three=three[:i]
app=open('app.js').read().replace('__SHAPES__',open('shapes.json').read())
b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>S3NSITIVE GROUP — 3D Logo</title>
<style>
@font-face{{font-family:'Jakarta';src:url(data:font/woff2;base64,{b64('jakarta.woff2')}) format('woff2');font-weight:300 800;font-display:block}}
*{{margin:0;padding:0;box-sizing:border-box}} html,body{{background:#000;overflow:hidden;width:100%;height:100%}}
#stage{{position:absolute;left:0;top:0;overflow:hidden;transform-origin:0 0;font-family:'Jakarta',sans-serif;color:#fff}}
#stage canvas{{display:block}}
.ov{{position:absolute;white-space:nowrap;transform:translate(-50%,-50%);opacity:0}}
#tag{{font-size:40px;font-weight:800;letter-spacing:.32em;color:#fff}}
#url{{font-size:30px;font-weight:600;letter-spacing:.1em;color:rgba(255,255,255,.7)}}
#flash,#fade{{position:absolute;inset:0;pointer-events:none}} #flash{{background:#ffd9cc;opacity:0;mix-blend-mode:screen}} #fade{{background:#000}}
#ui{{position:fixed;left:0;right:0;bottom:0;height:52px;background:#16161a;display:none;align-items:center;gap:12px;padding:0 16px;font:13px system-ui;color:#ccc;z-index:10}}
#ui button{{background:#C62E1F;color:#fff;border:0;border-radius:6px;padding:7px 16px;font-weight:600}} #ui input{{flex:1}}
#ui a{{color:#ccc}}
</style></head><body>
<div id="stage"><div id="tag" class="ov">IMPACTFUL <span style="color:#E0412A">SOLUTIONS.</span></div><div id="url" class="ov">www.sensitive.co.rw</div><div id="flash"></div><div id="fade"></div></div>
<div id="ui"><button id="pp">Play</button><input id="scrub" type="range" min="0" max="1000" value="0"><a href="?v=portrait">9:16</a><a href="?">16:9</a></div>
<script type="module">
{three}
{{
{app}
}}
</script></body></html>'''
open('s3nsitive-3d-logo.html','w').write(html)
print(len(html))
