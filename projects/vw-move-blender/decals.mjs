// Renders the logo decals (door branding, front badge, wheel caps) to transparent PNGs for Blender.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const paths = JSON.parse(readFileSync('../vw-move-logo/logo_paths.json', 'utf8'));
const font = readFileSync('../../film/jakarta.woff2').toString('base64');
const html = `<html><head><style>@font-face{font-family:J;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:200 800}body{margin:0;background:transparent}</style></head><body><canvas id=c></canvas><script>
const P=${JSON.stringify(paths)}.filter(d=>{const n=d.match(/-?[\\d.]+/g).map(Number),xs=n.filter((_,i)=>i%2==0);return Math.max(...xs)-Math.min(...xs)<880});
const bb=d=>{const n=d.match(/-?[\\d.]+/g).map(Number);const ys=n.filter((_,i)=>i%2);return [Math.min(...ys),Math.max(...ys)]};
const E=new Path2D(),Wd=new Path2D();P.forEach(d=>(bb(d)[1]<500?E:Wd).addPath(new Path2D(d)));
const EC=[422,235.5],ER=232;
function emb(c,x,y,r,col){c.save();c.translate(x,y);c.scale(r/ER,r/ER);c.translate(-EC[0],-EC[1]);c.fillStyle=col;c.fill(E,'evenodd');c.restore();}
window.draw=(kind)=>{const c=document.getElementById('c'),x=c.getContext('2d');
 if(kind==='door'){c.width=1280;c.height=560;x.clearRect(0,0,1280,560);emb(x,180,210,132,'#001e50');x.fillStyle='#001e50';x.font='800 108px J';x.textAlign='center';x.fillText('move',180,476);
   x.textAlign='left';x.font='700 68px J';x.fillStyle='#14223a';['Call 3318 or','Download the','Move app'].forEach((l,i)=>x.fillText(l,400,184+i*88));}
 if(kind==='badge'){c.width=c.height=512;x.clearRect(0,0,512,512);x.fillStyle='#e9edf2';x.beginPath();x.arc(256,256,250,0,7);x.fill();emb(x,256,256,236,'#001e50');}
 if(kind==='cap'){c.width=c.height=256;x.fillStyle='#d7dce3';x.beginPath();x.arc(128,128,126,0,7);x.fill();emb(x,128,128,112,'#001e50');}
 if(kind==='plate'){c.width=1040;c.height=220;x.fillStyle='#f4f6f8';x.fillRect(0,0,1040,220);x.strokeStyle='#001e50';x.lineWidth=10;x.strokeRect(8,8,1024,204);
   emb(x,120,110,78,'#001e50');x.fillStyle='#001e50';x.font='800 120px J';x.textAlign='left';x.fillText('move',225,152);x.fillStyle='#00b0f0';x.fillRect(560,40,8,140);x.fillStyle='#001e50';x.font='700 96px J';x.fillText('3318',600,148);}
 if(kind==='hatch'){c.width=1024;c.height=256;x.clearRect(0,0,1024,256);x.save();x.translate(1024,256);x.rotate(Math.PI);x.fillStyle='#001e50';x.font='800 170px J';x.textAlign='center';x.fillText('move',512,190);x.restore();}
 return c.toDataURL('image/png');};
</script></body></html>`;
const b = await chromium.launch(); const p = await b.newPage(); await p.setContent(html);
await p.evaluate(() => document.fonts.load('800 40px J')); await p.evaluate(() => document.fonts.load('700 40px J'));
for (const k of ['door', 'badge', 'cap', 'plate', 'hatch']) { const d = await p.evaluate(k => draw(k), k); (await import('node:fs')).writeFileSync(`tex/${k}.png`, Buffer.from(d.split(',')[1], 'base64')); }
await b.close(); console.log('ok');
