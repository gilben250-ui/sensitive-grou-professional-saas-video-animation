# Builds vw-move-advert-blender.html: the 3D advert page, with the world shots (B, D, E) and the end-card car (F)
# replaced by the Cycles-rendered plates in renders/plates and renders/endcar. Logo, phone, text and wipes stay live.
import os, base64
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ADV = '../vw-move-advert/'
src = open(ADV + 'src.html').read()
a = src.index('/* ======================= timeline ======================= */'); b = src.index('document.fonts.ready.then(() => seek(0));')
tl = open('timeline.js').read()   # brand-restyled copy of ../vw-move-advert/timeline3d.js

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

# ---- VW Move brand restyle (see ../vw-move-brand/BRAND.md) ----
def brand(old, new):
    global page
    assert page.count(old) == 1, old
    page = page.replace(old, new)
brand("font-weight:200 800}", "font-weight:200 1000}")
brand("const NAVY = '#001e50', CYAN = '#00b0f0', DEEP = '#06122e', WHITE = '#ffffff';", "const NAVY = '#001e50', CYAN = '#19a6e0', DEEP = '#00143c', WHITE = '#ffffff';")
brand("['800 40px J','700 40px J','600 40px J','500 40px J']", "['900 40px J','800 40px J','700 40px J','600 40px J','500 40px J','400 40px J','300 40px J']")
brand("const SKY = '#2aa6e0';", '''const SKY = '#29aae1';
function drawNightBG(c) {   // VW Night: plain navy glow, no moving lines
  const g = c.createRadialGradient(W / 2, 820, 40, W / 2, 820, 1250);
  g.addColorStop(0, '#0a3a86'); g.addColorStop(.45, '#001e50'); g.addColorStop(1, '#00143c');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function drawMoveSky(c) {   // Move Sky: flat brand blue fading to mist behind the car
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#29aae1'); g.addColorStop(.55, '#29aae1'); g.addColorStop(.72, '#58bde9'); g.addColorStop(.86, '#8ad1f1'); g.addColorStop(1, '#f1f8fe');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}''')
brand("[[pre, o.color || WHITE], [mid, o.hlc || CYAN], [post, o.color || WHITE]].forEach(([s, col]) => { c.fillStyle = col;",
      "[[pre, o.color || WHITE, o.w || 800], [mid, o.hlc || CYAN, o.hlw || o.w || 800], [post, o.color || WHITE, o.w || 800]].forEach(([s, col, wt]) => { c.font = font(wt, size); c.fillStyle = col;")
brand("const tw = c.measureText(str).width, lx", "const tw = o.hl ? [[0, o.hl[0], o.w || 800], [o.hl[0], o.hl[1], o.hlw || o.w || 800], [o.hl[1], str.length, o.w || 800]].reduce((s, [i, j, wt]) => (c.font = font(wt, size), s + c.measureText(str.slice(i, j)).width), 0) : c.measureText(str).width, lx")
brand("band(trail, lead, '#0b2a55');", "band(trail, lead, NAVY);")
brand("g.addColorStop(0, '#11408a'); g.addColorStop(.45, '#082457'); g.addColorStop(1, '#030b20');", "g.addColorStop(0, '#0a3a86'); g.addColorStop(.45, '#001e50'); g.addColorStop(1, '#00143c');")
brand("background:#06122e}", "background:#00143c}")
three = open('../../node_modules/three/build/three.module.js').read(); three = three[:three.rfind('export {')]
font = base64.b64encode(open('../../film/nunito-sans.woff2', 'rb').read()).decode()
out = page.replace('__PATHS__', open('../vw-move-logo/logo_paths.json').read()).replace('__FONT__', font).replace('__THREE__', three)
open('vw-move-advert-blender.html', 'w').write(out); print(len(out) // 1024, 'KB')
