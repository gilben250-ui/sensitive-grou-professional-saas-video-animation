#!/usr/bin/env python3
"""Turn bake.json (DOM animation tracks) into an After Effects package:
   Footage/ (images, graphics, video, plate, audio), Fonts/, data file + builder JSX."""
import json, os, re, sys, math, base64, glob, shutil, hashlib, subprocess
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SG = os.path.join(HERE, '..', 'film')
# usage: mkae.py [bakeDir] [packageDir] [title] [referenceName]
BAKE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'build', 'bake')
PKG = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, 'package')
TITLE = sys.argv[3] if len(sys.argv) > 3 else 'SENSITIVE Profile Film'
REFN = sys.argv[4] if len(sys.argv) > 4 else 'SENSITIVE_Profile_Film_v6_REFERENCE.mp4'
FPS = 30

d = json.load(open(f'{BAKE}/bake.json'))
meta, names, tracks, tops = d['meta'], d['names'], d['tracks'], d['tops']
NF = d['frames']

os.makedirs(f'{PKG}/Footage/Images', exist_ok=True)
os.makedirs(f'{PKG}/Footage/Graphics', exist_ok=True)

# ---------------------------------------------------------------- asset lookup by data-URI tail
tails = {}
mids = {}
for f in sorted(glob.glob(f'{SG}/assets/*')) + [f'{SG}/word_color.svg', f'{SG}/word_rev.svg']:
    n = os.path.basename(f)
    if re.match(r'v\d_\d+\.jpg', n): continue
    b = base64.b64encode(open(f, 'rb').read()).decode()
    tails[b[-120:]] = f
    h = len(b) >> 1; mids[f'{len(b)}:{b[h:h+60]}'] = f

def svg_to_png(svg, out, w, h):
    svg, out = os.path.abspath(svg), os.path.abspath(out)
    js = f"""
const {{ chromium }} = require('playwright');
(async () => {{ const b = await chromium.launch(); const p = await b.newPage({{ viewport: {{ width: {w}, height: {h} }}, deviceScaleFactor: 1 }});
await p.setContent('<html><body style="margin:0;background:transparent"><img src="file://{svg}" style="width:{w}px;height:{h}px;display:block"></body></html>');
await p.waitForTimeout(300); await p.screenshot({{ path: '{out}', omitBackground: true }}); await b.close(); }})();"""
    import tempfile
    tmp = os.path.join(tempfile.gettempdir(), 'sg_svg2png.cjs'); open(tmp, 'w').write(js)
    subprocess.run(['node', tmp], check=True, cwd=SG)

def duo_bake(src, out):
    im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255
    g = im @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    g = np.clip((g - .5) * 1.15 + .5, 0, 1) * 1.05
    Image.fromarray((np.clip(g, 0, 1) * 255).astype(np.uint8)).convert('RGB').save(out, quality=94)

def css_grad_png(out, w, h, ang, stops):
    a = math.radians(ang); dx, dy = math.sin(a), -math.cos(a)
    L = abs(w * dx) + abs(h * dy)
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    t = ((xs + .5 - w / 2) * dx + (ys + .5 - h / 2) * dy) / L + .5
    img = np.zeros((h, w, 3), np.float32)
    for i in range(len(stops) - 1):
        (p0, c0), (p1, c1) = stops[i], stops[i + 1]
        m = (t >= p0) & (t <= p1) if i < len(stops) - 2 else (t >= p0)
        k = np.clip((t - p0) / max(p1 - p0, 1e-6), 0, 1)[..., None]
        img = np.where(m[..., None], np.array(c0) * (1 - k) + np.array(c1) * k, img)
    img = np.where((t < stops[0][0])[..., None], np.array(stops[0][1]), img)
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(out)

hexc = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]

# ---------------------------------------------------------------- helpers
def parse_color(c):
    m = re.match(r'rgba?\(([^)]+)\)', c)
    p = [float(x) for x in re.split(r'[ ,/]+', m.group(1).strip()) if x]
    return [round(p[0] / 255, 4), round(p[1] / 255, 4), round(p[2] / 255, 4)], (p[3] if len(p) > 3 else 1.0)

JAK = {'200': 'Regular', '300': 'Regular', '400': 'Regular', '500': 'Medium', '600': 'SemiBold', '700': 'Bold', '800': 'ExtraBold', '900': 'ExtraBold'}
def font_ps(fam, w):
    return 'Anton-Regular' if fam == 'Anton' else 'PlusJakartaSans-' + JAK.get(str(w), 'Bold')

def rdp(vals, tol):
    """indices of keys to keep for a 1-D series sampled every frame (linear interpolation)"""
    n = len(vals)
    if n <= 2: return list(range(n))
    keep = [0, n - 1]; stack = [(0, n - 1)]
    while stack:
        a, b = stack.pop()
        if b - a < 2: continue
        va, vb = vals[a], vals[b]; best, bi = -1, -1
        for i in range(a + 1, b):
            v = va + (vb - va) * (i - a) / (b - a); e = abs(vals[i] - v)
            if e > best: best, bi = e, i
        if best > tol: keep.append(bi); stack += [(a, bi), (bi, b)]
    return sorted(set(keep))

def channel(frames_rel, vals, tol, nd=3):
    """static value or [[t, v], ...] keys (t in seconds, comp-relative)"""
    if max(vals) - min(vals) <= tol: return round(sum(vals) / len(vals), nd)
    idx = rdp(vals, tol)
    # add a hold-preserving neighbour when a value jumps (frame discontinuity)
    return [[round(frames_rel[i] / FPS, 5), round(vals[i], nd)] for i in idx]

def rot2(x, y, deg):
    a = math.radians(deg); return x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)

SW, SH = d.get('w', 1920), d.get('h', 1080)
FULL = [-1000, -1000, SW + 2000, SH + 2000, 0]
def clip_of(fr):
    c = fr[8]
    if not c: return None
    if c[0] <= 0.5 and c[1] <= 0.5 and c[0] + c[2] >= SW - .5 and c[1] + c[3] >= SH - .5 and c[4] == 0: return None
    return c

# ---------------------------------------------------------------- group (top-level) naming
GROUP_NAMES = {'A': 'Intro Logo', 'B': '01 Who We Are', 'C': '02 Vision Mission Values', 'E': '03 Our Services', 'F': '04 Conferences',
               'G': '05 Sports Events', 'D': '06 Sponsorship & Partnership', 'H': '07 Creative & Campaigns', 'I': '08 Activations', 'J': '09 Clients',
               'K': 'Awards (unused)', 'L': 'End Card', 'chap': 'Chapter Tag', 'w1': 'Transition Wipes', 'w2': 'Transition Wipes', 'flash': 'Flash', 'fade': 'Fade In-Out'}

assets_used = {}
def asset_for_img(m):
    src = mids.get(m['b64']) if m.get('b64') else tails.get(m['src'][-120:])
    if not src: raise SystemExit('unmapped image ' + m['src'][-40:])
    n = os.path.basename(src); k = 1.0
    if n.endswith('.svg'):
        k = 4.0; png = n.replace('.svg', '_4x.png'); out = f'{PKG}/Footage/Images/{png}'
        if not os.path.exists(out): svg_to_png(src, out, int(m['nw'] * k), int(m['nh'] * k))
        n = png
    elif m.get('duo'):
        dn = n.rsplit('.', 1)[0] + '_duotone.jpg'; out = f'{PKG}/Footage/Images/{dn}'
        if not os.path.exists(out): duo_bake(src, out)
        n = dn
    else:
        out = f'{PKG}/Footage/Images/{n}'
        if not os.path.exists(out): shutil.copy(src, out)
    assets_used[n] = 1
    return 'Images/' + n, k

def layer_name(kind, key, nm):
    if kind == 'text': return meta[key]['text'].replace('\r', ' ')[:48]
    i = nm or {}
    s = i.get('id') or (i.get('cls') or '').split(' ')[0] or i.get('pid', '') or i.get('tag', '')
    return {'box': 'Shape', 'img': 'Image', 'duo': 'Duotone Overlay', 'vid': 'Video'}[kind] + (' · ' + s if s else '')

layers_by_group = {}
for key, tr in tracks.items():
    if tr.get('skip'): continue
    kind = tr['kind']; fr = tr['frames']
    eid = key[1:].split('|')[0]
    nm = names.get(eid, {})
    top = tops[tr['top']]['id'] or str(tr['top'])
    # contiguous runs
    runs, cur = [], [fr[0]]
    for a, b in zip(fr, fr[1:]):
        if b[0] - a[0] > 1: runs.append(cur); cur = [b]
        else: cur.append(b)
    runs.append(cur)
    for ri, run in enumerate(runs):
        F = [r[0] for r in run]
        cx = [r[1] for r in run]; cy = [r[2] for r in run]; sx = [r[3] for r in run]; sy = [r[4] for r in run]
        rt = [r[5] for r in run]; op = [r[6] * 100 for r in run]; bl = [r[7] for r in run]
        L = {'kind': kind, 'name': layer_name(kind, key, nm), 'f0': F[0], 'f1': F[-1] + 1,
             'order': (nm.get('di', 0) if nm else 0) + {'box': -.5, 'text': .1, 'duo': .25}.get(kind, 0)}
        px, py, scx, scy, rot = [], [], [], [], []
        rects = []  # stage-space content rect per frame (for matte decision)
        if kind == 'text':
            m = meta[key]; ax, ay = m['anchor']; b = m['bounds']
            for i in range(len(run)):
                ox, oy = rot2(ax * sx[i], ay * sy[i], rt[i]); px.append(cx[i] + ox); py.append(cy[i] + oy)
                scx.append(sx[i] * 100); scy.append(sy[i] * 100); rot.append(rt[i])
                rects.append([cx[i] + b[0] * sx[i], cy[i] + b[1] * sy[i], (b[2] - b[0]) * sx[i], (b[3] - b[1]) * sy[i]])
            col0, a0 = parse_color(m['runs'][0]['color'])
            alphas = [parse_color(r['color'])[1] for r in m['runs']]
            L.update({'text': m['text'], 'just': {'center': 'C', 'right': 'R', 'end': 'R'}.get(m['align'], 'L'),
                      'font': font_ps(m['fam'], m['w']), 'size': m['fs'], 'track': round(m['ls'] / m['fs'] * 1000, 1), 'lead': round(m['lh'], 2),
                      'color': col0, 'runs': [[r['s'], r['e'], parse_color(r['color'])[0], font_ps(m['fam'], r['w']), r['fs']] for r in m['runs']]})
            stk = m.get('stroke')
            if stk and max(alphas) == 0:
                sc, sa = parse_color(stk[1]); L['stroke'] = [sc, stk[0]]; op = [o * sa for o in op]
            elif min(alphas) < 1 and all(a < 1 for a in alphas): op = [o * min(alphas) for o in op]
            sh = m.get('shadow', 'none')
            if sh and sh != 'none':
                mm = re.match(r'(rgba?\([^)]+\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px', sh)
                if mm:
                    c, a = parse_color(mm.group(1)); L['shadow'] = [c, round(a * 100), round(math.hypot(float(mm.group(2)), float(mm.group(3))), 1), float(mm.group(4))]
        elif kind in ('img', 'vid', 'duo'):
            if kind == 'vid':
                nw, nh, fit, pos, k = 465, 360, 'cover', '50% 50%', 1.0
                L['src'] = 'Video/PMC_clip_0%d.mp4' % (int(tr['v'][1]) + 1)
                fi0 = run[0][11] or 1
                L['start'] = round((F[0] - (fi0 - 1)) / FPS, 5)  # comp-relative later
            elif kind == 'img':
                m = meta[eid]; nw, nh, fit, pos = m['nw'], m['nh'], m['fit'], m['pos']
                L['src'], k = asset_for_img(m)
            else:  # duo gradient overlay: fixed to the tile box at first frame, scale 1
                w0, h0 = int(round(run[0][9])), int(round(run[0][10]))
                gname = f'duotone_gradient_{w0}x{h0}.png'; out = f'{PKG}/Footage/Graphics/{gname}'
                if not os.path.exists(out): css_grad_png(out, w0, h0, 135, [(0, hexc('#00c4b4')), (.4, hexc('#00a89a')), (1, hexc('#001a4f'))])
                L['src'] = 'Graphics/' + gname; L['blend'] = 'MULTIPLY'
                nw, nh, fit, pos, k = w0, h0, 'fill', '50% 50%', 1.0
            pp = [float(v.rstrip('%')) / 100 if v.endswith('%') else .5 for v in pos.split()] + [.5]
            for i, r in enumerate(run):
                w0, h0 = r[9], r[10]
                if kind == 'duo': s1x = s1y = 1.0; lcx = lcy = 0; sxx, syy = 1.0, 1.0; c0x, c0y = run[0][1], run[0][2]
                else:
                    if fit == 'cover': s1x = s1y = max(w0 / nw, h0 / nh)
                    elif fit == 'contain': s1x = s1y = min(w0 / nw, h0 / nh)
                    else: s1x, s1y = w0 / nw, h0 / nh
                    lcx = -w0 / 2 + (w0 - nw * s1x) * pp[0] + nw * s1x / 2; lcy = -h0 / 2 + (h0 - nh * s1y) * pp[1] + nh * s1y / 2
                    sxx, syy = sx[i], sy[i]; c0x, c0y = cx[i], cy[i]
                ox, oy = rot2(lcx * sxx, lcy * syy, rt[i]); px.append(c0x + ox); py.append(c0y + oy)
                scx.append(s1x * sxx * 100 / k); scy.append(s1y * syy * 100 / k); rot.append(rt[i] if kind != 'duo' else 0)
                rects.append([px[-1] - nw * s1x * sxx / 2, py[-1] - nh * s1y * syy / 2, nw * s1x * sxx, nh * s1y * syy])
        else:  # box png
            R = tr['ref']; gname = f"{GROUP_NAMES.get(top, top).split(' ')[0] if top else 'x'}_{tr['png']}"
            L['src'] = 'Graphics/' + tr['png']
            if not os.path.exists(f'{PKG}/Footage/Graphics/{tr["png"]}'): shutil.copy(f'{BAKE}/boxes/{tr["png"]}', f'{PKG}/Footage/Graphics/{tr["png"]}')
            lox, loy = rot2((R['px'] - R['cx']) / R['sx'], (R['py'] - R['cy']) / R['sy'], -R['rot'])
            for i in range(len(run)):
                ox, oy = rot2(lox * sx[i], loy * sy[i], rt[i]); px.append(cx[i] + ox); py.append(cy[i] + oy)
                scx.append(sx[i] / R['sx'] * 100); scy.append(sy[i] / R['sy'] * 100); rot.append(rt[i] - R['rot'])
                rects.append([px[-1] - R['pw'] * sx[i] / R['sx'] / 2, py[-1] - R['ph'] * sy[i] / R['sy'] / 2, R['pw'] * sx[i] / R['sx'], R['ph'] * sy[i] / R['sy']])
        # matte decision
        clips = [clip_of(r) for r in run]
        need = False
        for c, q in zip(clips, rects):
            if c is None or q[2] <= 0 or q[3] <= 0: continue
            sh = c[4] * .3
            if q[0] < c[0] + sh - .5 or q[1] < c[1] + sh - .5 or q[0] + q[2] > c[0] + c[2] - sh + .5 or q[1] + q[3] > c[1] + c[3] - sh + .5: need = True; break
        rel = [f - F[0] for f in F]
        L['ch'] = {'x': channel(rel, px, .25, 2), 'y': channel(rel, py, .25, 2), 'sx': channel(rel, scx, .08, 3), 'sy': channel(rel, scy, .08, 3),
                   'r': channel(rel, rot, .05, 2), 'o': channel(rel, op, .25, 2), 'b': channel(rel, [v * 2 for v in bl], .15, 2)}
        if need:
            cc = [c or FULL for c in clips]
            L['matte'] = {'x': channel(rel, [c[0] + c[2] / 2 for c in cc], .25, 2), 'y': channel(rel, [c[1] + c[3] / 2 for c in cc], .25, 2),
                          'w': channel(rel, [c[2] for c in cc], .25, 2), 'h': channel(rel, [c[3] for c in cc], .25, 2), 'r': channel(rel, [c[4] for c in cc], .1, 2)}
        g = 'Transitions' if top in ('w1', 'w2') else top
        layers_by_group.setdefault(g, []).append(L)

# ---------------------------------------------------------------- groups -> comps
order_tops = {t['id'] or str(t['i']): (t['z'], t['i']) for t in tops}
order_tops['Transitions'] = order_tops['w1']
groups = []
for g, Ls in layers_by_group.items():
    f0 = min(l['f0'] for l in Ls); f1 = max(l['f1'] for l in Ls)
    for l in Ls:
        l['in'] = round((l['f0'] - f0) / FPS, 5); l['out'] = round((l['f1'] - f0) / FPS, 5)
        if 'start' in l: l['start'] = round(l['start'] - f0 / FPS, 5)
        # channel keys are relative to layer f0 -> make comp-relative
        off = (l['f0'] - f0) / FPS
        for dct in [l['ch']] + ([l['matte']] if 'matte' in l else []):
            for kk, v in dct.items():
                if isinstance(v, list): dct[kk] = [[round(t + off, 5), val] for t, val in v]
        del l['f0'], l['f1']
    Ls.sort(key=lambda l: l['order'])
    groups.append({'id': g, 'name': GROUP_NAMES.get(g, g), 'start': round(f0 / FPS, 5), 'dur': round((f1 - f0) / FPS, 5), 'z': order_tops.get(g, (0, 0)), 'layers': Ls})
groups.sort(key=lambda g: g['z'])
for g in groups: del g['z']

nkeys = sum(sum(len(v) if isinstance(v, list) else 0 for v in l['ch'].values()) for g in groups for l in g['layers'])
print('groups', [(g['name'], len(g['layers'])) for g in groups], 'keys', nkeys)
DATA = {'fps': FPS, 'w': SW, 'h': SH, 'title': TITLE, 'dur': d['duration'], 'groups': groups,
        'plate': 'Plates/3D_Plate_logo_carousel_wall.mp4', 'music': 'Audio/Music_Bongololo_78s.wav', 'ref': 'Reference/' + REFN}
os.makedirs(f'{PKG}/Scripts', exist_ok=True)
open(f'{PKG}/Scripts/film_data.jsxinc', 'w').write('var FILM = ' + json.dumps(DATA, separators=(',', ':')) + ';\n')
print('data', os.path.getsize(f'{PKG}/Scripts/film_data.jsxinc') // 1024, 'KB')
