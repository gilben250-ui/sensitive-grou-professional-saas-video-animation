# Builds vw-move-advert-blender.html: the 3D advert page, with the world shots (B, D, E) and the end-card car (F)
# replaced by the Cycles-rendered plates in renders/plates and renders/endcar. Logo, phone, text and wipes stay live.
import os, base64
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ADV = '../vw-move-advert/'
src = open(ADV + 'src.html').read()
a = src.index('/* ======================= timeline ======================= */'); b = src.index('document.fonts.ready.then(() => seek(0));')
tl = open(ADV + 'timeline3d.js').read()

def sub(old, new, count=1):
    global tl
    assert tl.count(old) == count, (old, tl.count(old))
    tl = tl.replace(old, new)

helpers = '''
const PLC = {};
function PLATE(dir, t) {   // Cycles frame for time t (30 fps), decoded and cached
  const f = Math.round(t * 30), key = dir + f;
  if (!PLC[key]) PLC[key] = new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('missing plate ' + key));
    im.src = `renders/${dir}/f${String(f).padStart(4, '0')}.png`; });
  for (const k in PLC) if (k !== key && !k.startsWith('blur')) delete PLC[k];
  return PLC[key];
}
function drawPlate(c, im) { c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, W, H); c.restore(); }
async function blurPlate() {
  const im = await PLATE('plates', 160 / 30);
  const out = document.createElement('canvas'); out.width = W * PR; out.height = H * PR; const o = out.getContext('2d'); o.filter = `blur(${16 * PR}px)`; o.drawImage(im, 0, 0, W * PR, H * PR); return out;
}
'''
sub('window.seek = function (t) {', helpers + 'window.seek = async function (t) {')
sub('    renderWorld(new Vector3(0, 0, -3));', '    renderer.clear(); drawPlate(bg, await PLATE(\'plates\', t));')
sub('    renderWorld(new Vector3(x, 0, -2.5));', '    renderer.clear(); drawPlate(bg, await PLATE(\'plates\', t));', 2)
sub('if (!BLUR3D) BLUR3D = blurCity();', 'if (!BLUR3D) BLUR3D = await blurPlate();')
sub('renderer.autoClear = false; renderer.clearDepth(); renderer.render(FS, fcam); renderer.autoClear = true;',
    "drawPlate(fx, await PLATE('endcar', t));")

page = src[:a] + open(ADV + 'world3d.js').read() + tl + src[b:]
three = open('../../node_modules/three/build/three.module.js').read(); three = three[:three.rfind('export {')]
font = base64.b64encode(open('../../film/jakarta.woff2', 'rb').read()).decode()
out = page.replace('__PATHS__', open('../vw-move-logo/logo_paths.json').read()).replace('__FONT__', font).replace('__THREE__', three)
open('vw-move-advert-blender.html', 'w').write(out); print(len(out) // 1024, 'KB')
