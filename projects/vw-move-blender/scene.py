"""Realistic Blender (Cycles) version of the VW Move advert's 3D shots.

Builds Kigali at sunset, the white Move SUV and the passenger, animates the same camera moves as
../vw-move-advert/timeline3d.js (shots B, D, E; F = end-card car on a transparent background) and renders frames.

  python scene.py still 17.5 out.png [scale]      # one test frame
  python scene.py frames A B outdir [scale]        # frames A..B-1 (30 fps) as PNG
  python scene.py fcar A B outdir [scale]          # end-card car (transparent) frames
Axes: X along the road, Y into the city (away from camera), Z up. Metres.
"""
import bpy, bmesh, math, random, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import polo
import human
import avatar
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(HERE, 'tex')
FPS = 30
CUT = dict(B=4.95, C=9.65, D=15.35, E=20.75, F=24.45)
R = random.Random(7)
PI = math.pi
clamp = lambda x, a=0., b=1.: min(b, max(a, x))
seg = lambda t, a, b: clamp((t - a) / (b - a))
lerp = lambda a, b, k: a + (b - a) * k
eo4 = lambda x: 1 - (1 - clamp(x)) ** 4
ei = lambda x: clamp(x) ** 3
def eio(x):
    x = clamp(x); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def wob(x, f=2.2, z=5):
    return 0 if x <= 0 else math.exp(-z * x) * math.sin(f * 2 * PI * x)

# ----------------------------------------------------------------- scene / render setup
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    cy = sc.cycles
    cy.device = 'CPU'; cy.samples = int(os.environ.get('SAMPLES', 24)); cy.adaptive_threshold = .03; cy.use_denoising = True
    try: cy.denoiser = 'OPENIMAGEDENOISE'
    except Exception: pass
    cy.max_bounces = 6; cy.diffuse_bounces = 2; cy.glossy_bounces = 3; cy.transmission_bounces = 4; cy.caustics_reflective = False; cy.caustics_refractive = False
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
    sc.render.fps = FPS; sc.render.use_persistent_data = True
    sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = .5
    sc.render.image_settings.file_format = 'PNG'
    try: sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
    except Exception: pass
    sc.view_settings.exposure = 0
    return sc

def mat(name, color=(.8, .8, .8), rough=.5, metal=0., coat=0., coat_rough=.03, emit=None, emit_str=0., alpha=None, tex=None, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = coat_rough
    if 'spec' in kw: b.inputs['Specular IOR Level'].default_value = kw['spec']
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = emit_str
    if tex:
        im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(tex); im.extension = 'CLIP'
        nt.links.new(im.outputs['Color'], b.inputs['Base Color'])
        geo = nt.nodes.new('ShaderNodeNewGeometry'); inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1
        mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'
        nt.links.new(geo.outputs['Backfacing'], inv.inputs[1]); nt.links.new(inv.outputs[0], mul.inputs[0]); nt.links.new(im.outputs['Alpha'], mul.inputs[1])
        nt.links.new(mul.outputs[0], b.inputs['Alpha'])
        m.blend_method = 'BLEND' if hasattr(m, 'blend_method') else None
    return m

def haze(m, col=(.95, .58, .4), near=80., far=650., amount=.6):
    """fake aerial perspective: blend the surface toward a sunset haze colour with distance from camera"""
    nt = m.node_tree; out = nt.nodes['Material Output']; bsdf = out.inputs['Surface'].links[0].from_node
    cam = nt.nodes.new('ShaderNodeCameraData'); mr = nt.nodes.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = near; mr.inputs['From Max'].default_value = far; mr.inputs['To Max'].default_value = amount
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (*col, 1); em.inputs['Strength'].default_value = .55
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(cam.outputs['View Distance'], mr.inputs['Value']); nt.links.new(mr.outputs['Result'], mix.inputs['Fac'])
    nt.links.new(bsdf.outputs[0], mix.inputs[1]); nt.links.new(em.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs['Surface'])
    return m

def obj_from_bm(name, bm, m=None, smooth=False):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if m: o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o

def prim(kind, name, m=None, **kw):
    getattr(bpy.ops.mesh, 'primitive_' + kind + '_add')(**kw); o = bpy.context.active_object; o.name = name
    if m: o.data.materials.append(m)
    return o

def box(name, m, loc, size):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    o = obj_from_bm(name, bm, m); o.location = loc; return o

def smooth_angle(o, ang=35):
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    try: bpy.ops.object.shade_smooth_by_angle(angle=math.radians(ang))
    except Exception:
        for p in o.data.polygons: p.use_smooth = True
    o.select_set(False)

# ----------------------------------------------------------------- world: physical sunset sky
def world(blue=False):
    w = bpy.data.worlds.new('sky'); bpy.context.scene.world = w; w.use_nodes = True
    nt = w.node_tree; bg = nt.nodes['Background']
    if blue:
        bg.inputs['Color'].default_value = (.35, .62, .85, 1); bg.inputs['Strength'].default_value = 1.0; return
    sky = nt.nodes.new('ShaderNodeTexSky'); sky.sky_type = 'MULTIPLE_SCATTERING'
    sky.sun_elevation = math.radians(3.5); sky.sun_rotation = math.radians(-162)
    for k, v in dict(altitude=1500., air_density=1.6, aerosol_density=3.2, ozone_density=1.).items():
        if hasattr(sky, k): setattr(sky, k, v)
    sky.sun_disc = True
    nt.links.new(sky.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = .42

# ----------------------------------------------------------------- city
def window_mat(name, wall, seed):
    m = mat(name, wall, .85); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); br = nt.nodes.new('ShaderNodeTexBrick')
    br.inputs['Scale'].default_value = 1.0; br.inputs['Mortar Size'].default_value = .7; br.inputs['Brick Width'].default_value = 2.6; br.inputs['Row Height'].default_value = 3.0
    br.offset = 0.; br.inputs['Color1'].default_value = (1, 1, 1, 1); br.inputs['Color2'].default_value = (1, 1, 1, 1); br.inputs['Mortar'].default_value = (0, 0, 0, 1)
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (PI / 2, 0, 0.0); mp.inputs['Location'].default_value = (seed * 1.3, 1.5, 0)
    sep = nt.nodes.new('ShaderNodeSeparateXYZ'); cmb = nt.nodes.new('ShaderNodeCombineXYZ'); ad = nt.nodes.new('ShaderNodeMath'); ad.operation = 'ADD'
    nt.links.new(tc.outputs['Object'], sep.inputs[0]); nt.links.new(sep.outputs[0], ad.inputs[0]); nt.links.new(sep.outputs[1], ad.inputs[1])
    nt.links.new(ad.outputs[0], cmb.inputs[0]); nt.links.new(sep.outputs[2], cmb.inputs[1])
    mp.inputs['Rotation'].default_value = (0, 0, 0)
    nt.links.new(cmb.outputs[0], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], br.inputs['Vector'])
    # window mask = brick (1) ; wall = mortar (0)
    win_col = nt.nodes.new('ShaderNodeMix'); win_col.data_type = 'RGBA'
    win_col.inputs[6].default_value = (.035, .045, .06, 1); win_col.inputs[7].default_value = (*wall, 1)
    nt.links.new(br.outputs['Fac'], win_col.inputs[0]); nt.links.new(win_col.outputs[2], b.inputs['Base Color'])
    rough = nt.nodes.new('ShaderNodeMapRange'); rough.inputs['To Min'].default_value = .1; rough.inputs['To Max'].default_value = .85
    nt.links.new(br.outputs['Fac'], rough.inputs['Value']); nt.links.new(rough.outputs['Result'], b.inputs['Roughness'])
    # some windows lit (warm)
    vn = nt.nodes.new('ShaderNodeTexVoronoi'); vn.inputs['Scale'].default_value = .37; vn.feature = 'F1'
    nt.links.new(mp.outputs['Vector'], vn.inputs['Vector'])
    gt = nt.nodes.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = .9
    nt.links.new(vn.outputs['Color'], gt.inputs[0]) if False else nt.links.new(vn.outputs['Distance'], gt.inputs[0])
    inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; nt.links.new(br.outputs['Fac'], inv.inputs[1])
    lit = nt.nodes.new('ShaderNodeMath'); lit.operation = 'MULTIPLY'
    nt.links.new(gt.outputs[0], lit.inputs[0]); nt.links.new(inv.outputs[0], lit.inputs[1])
    b.inputs['Emission Color'].default_value = (1., .72, .38, 1)
    st = nt.nodes.new('ShaderNodeMath'); st.operation = 'MULTIPLY'; st.inputs[1].default_value = 2.0
    nt.links.new(lit.outputs[0], st.inputs[0]); nt.links.new(st.outputs[0], b.inputs['Emission Strength'])
    return m

def build_city():
    gnd = mat('ground', (.09, .075, .07), .95); haze(gnd, near=60, far=500, amount=.7)
    g = prim('plane', 'ground', gnd, size=3000, location=(0, 0, 0))
    # asphalt with bump + roughness breakup
    asp = mat('asphalt', (.045, .043, .047), .62); nt = asp.node_tree; b = nt.nodes['Principled BSDF']
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 180; nz.inputs['Detail'].default_value = 8
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .18
    nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    nz2 = nt.nodes.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 3
    rr = nt.nodes.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = .45; rr.inputs['To Max'].default_value = .8
    nt.links.new(nz2.outputs['Fac'], rr.inputs['Value']); nt.links.new(rr.outputs['Result'], b.inputs['Roughness'])
    road = prim('plane', 'road', asp, size=1, location=(60, 0, .005)); road.scale = (900, 8, 1)
    paint = mat('paint_line', (.8, .8, .76), .55)
    for x in range(-390, 510, 6):
        d = prim('plane', 'dash', paint, size=1, location=(x, 0, .012)); d.scale = (3, .14, 1)
    for y in (-3.75, 3.75):
        e = prim('plane', 'edge', paint, size=1, location=(60, y, .012)); e.scale = (900, .12, 1)
    conc = mat('concrete', (.36, .31, .29), .8); nt = conc.node_tree; b = nt.nodes['Principled BSDF']
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 40; bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .1
    nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    curbm = mat('curb', (.55, .52, .5), .7)
    for y in (-5.75, 5.75):
        s = prim('cube', 'sidewalk', conc, size=1, location=(60, y, .09)); s.scale = (900, 3.5, .18)
        c = prim('cube', 'curb', curbm, size=1, location=(60, y + (-1.75 if y > 0 else 1.75), .1)); c.scale = (900, .22, .2)
    # buildings
    walls = [(.82, .74, .64), (.72, .62, .52), (.88, .84, .78), (.6, .66, .7), (.75, .66, .55), (.55, .6, .64)]
    wmats = [haze(window_mat('win%d' % i, w, i)) for i, w in enumerate(walls)]
    roofm = [haze(mat('roof1', (.42, .14, .08), .8)), haze(mat('roof2', (.33, .12, .08), .85))]
    for i in range(190):
        x = lerp(-200, 330, R.random()); row = R.random()
        if row < .5: y = lerp(13, 50, R.random()); w = lerp(6, 10, R.random()); d = lerp(6, 9, R.random()); h = lerp(3, 6, R.random())
        elif row < .88: y = lerp(50, 120, R.random()); w = lerp(10, 20, R.random()); d = lerp(10, 16, R.random()); h = lerp(8, 20, R.random())
        else: y = lerp(120, 200, R.random()); w = lerp(14, 24, R.random()); d = lerp(14, 20, R.random()); h = lerp(18, 42, R.random())
        if abs(x - 30) < 24 and 100 < y < 150: continue
        b = box('bld', wmats[R.randrange(len(wmats))], (x, y, h / 2), (w, d, h))
        if row < .5 and R.random() < .8:
            r = prim('cone', 'roof', roofm[R.randrange(2)], vertices=4, radius1=1, depth=1, location=(x, y, h + 1.1))
            r.rotation_euler[2] = PI / 4; r.scale = (w * .72, d * .72, 2.2)
    # Kigali City Tower
    glass = mat('tower_glass', (.55, .66, .74), .06, metal=.9); nt = glass.node_tree; b = nt.nodes['Principled BSDF']
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'Z'; wv.inputs['Scale'].default_value = 6.5; wv.inputs['Distortion'].default_value = 0
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .82; cr.color_ramp.elements[0].color = (.55, .66, .74, 1); cr.color_ramp.elements[1].position = .9; cr.color_ramp.elements[1].color = (.12, .13, .16, 1)
    nt.links.new(wv.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    haze(glass, amount=.55)
    t = prim('cylinder', 'tower', glass, vertices=64, radius=9, depth=96, location=(30, 124, 48)); smooth_angle(t)
    prim('cylinder', 'crown', haze(mat('crown', (.12, .11, .13), .5)), vertices=64, radius=8.2, depth=7, location=(30, 124, 99.5))
    prim('cylinder', 'antenna', mat('ant', (.1, .1, .1), .5), vertices=8, radius=.45, depth=20, location=(30, 124, 113))
    prim('uv_sphere', 'beacon', mat('beacon', (1, .1, .05), .5, emit=(1, .1, .05), emit_str=40), radius=.8, location=(30, 124, 123.5))
    for (x, y, w, h, d, col) in [(52, 116, 16, 44, 16, (.45, .62, .66)), (8, 134, 18, 36, 14, (.5, .58, .66)), (66, 136, 20, 30, 18, (.78, .72, .64))]:
        b = prim('cube', 'nb', haze(mat('nbm', col, .12, metal=.7)), size=1, location=(x, y, h / 2)); b.scale = (w, d, h)
    # hills
    hm = haze(mat('hill', (.07, .055, .05), .95), near=100, far=480, amount=.82)
    for (x, y, r, h) in [(-260, 380, 260, 70), (-20, 420, 300, 95), (260, 390, 240, 80), (480, 360, 220, 60), (-480, 340, 200, 55)]:
        s = prim('uv_sphere', 'hill', hm, segments=48, ring_count=24, radius=1, location=(x, y, 0)); s.scale = (r, r * .55, h); smooth_angle(s, 80)
    # trees + lamps
    leaf = mat('leaf', (.05, .1, .035), .75); nt = leaf.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Subsurface Weight'].default_value = .15
    bark = mat('bark', (.08, .05, .035), .9)
    lampm = mat('lamp', (1, .85, .6), .3, emit=(1, .78, .5), emit_str=30); polem = mat('pole', (.04, .04, .045), .4, metal=.6)
    base_leaf = prim('ico_sphere', 'leafproto', leaf, subdivisions=4, radius=1, location=(0, 0, -50))
    dm = base_leaf.modifiers.new('d', 'DISPLACE'); tx = bpy.data.textures.new('lt', 'CLOUDS'); tx.noise_scale = .35; dm.texture = tx; dm.strength = .55
    smooth_angle(base_leaf, 80)
    trunk = prim('cylinder', 'trunkproto', bark, vertices=10, radius=.16, depth=2.6, location=(0, 0, -50))
    x = -150
    while x < 320:
        if R.random() < .75:
            px, py = x + R.random() * 4, 7 - R.random() * .8
            tr = trunk.copy(); tr.data = trunk.data; tr.location = (px, py, 1.4); bpy.context.collection.objects.link(tr)
            for (a, b2, c, s) in [(0, 0, 3.6, .95), (-.9, .3, 3.0, .8), (.9, -.2, 3.1, .85), (.2, .7, 3.3, .75), (-.3, -.7, 3.4, .8), (.1, 0, 4.3, .7)]:
                l = base_leaf.copy(); l.data = base_leaf.data; l.location = (px + a, py + b2, c); l.scale = [s * lerp(.85, 1.2, R.random())] * 3
                l.rotation_euler = (R.random() * 6, R.random() * 6, R.random() * 6); bpy.context.collection.objects.link(l)
        if (int(x + 150) // 11) % 2 == 0:
            pole = prim('cylinder', 'pole', polem, vertices=10, radius=.08, depth=7, location=(x + 3, 4.3, 3.6))
            arm = prim('cube', 'arm', polem, size=1, location=(x + 3, 3.5, 7.1)); arm.scale = (.1, 1.6, .1)
            hd = prim('cube', 'lamph', lampm, size=1, location=(x + 3, 2.8, 7.0)); hd.scale = (.5, .3, .12)
            pl = bpy.data.lights.new('l', 'POINT'); pl.energy = 350; pl.color = (1, .75, .45); pl.shadow_soft_size = .3
            lo = bpy.data.objects.new('lamp', pl); lo.location = (x + 3, 2.8, 6.7); bpy.context.collection.objects.link(lo)
        x += 11

# ----------------------------------------------------------------- the Move car (white VW SUV)
PX = .0064
def qbez(p0, p1, p2, n=10):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in [i / n for i in range(1, n + 1)]]
def arc(cx, cy, r, a0, a1, n=18):
    return [(cx + r * math.cos(lerp(a0, a1, i / n)), cy + r * math.sin(lerp(a0, a1, i / n))) for i in range(n + 1)]
def body_profile():
    WX = (-210, 216); p = [(-318, 46), (-328, 116)]
    p += qbez((-328, 116), (-330, 176), (-310, 206)); p += qbez((-310, 206), (-292, 258), (-246, 266)); p += [(44, 272)]
    p += qbez((44, 272), (84, 270), (112, 242)); p += [(170, 186)]; p += qbez((170, 186), (292, 178), (318, 154)); p += qbez((318, 154), (334, 132), (332, 72))
    p += [(326, 46), (WX[1] + 78 * math.cos(.25), 40)]
    p += arc(WX[1], 60, 78, .25, PI - .25)[1:]; p += [(WX[0] + 78 * math.cos(.25), 40)]; p += arc(WX[0], 60, 78, .25, PI - .25)[1:]
    return [(x * PX, z * PX) for x, z in p]
def taper(z):  # tumblehome: the greenhouse narrows above the belt line
    return 1 - .13 * clamp((z - 1.0) / .8)
def prism(name, prof, hw, m, out=0., taper_on=True):
    bm = bmesh.new(); n = len(prof)
    L = [bm.verts.new((x, -(hw * (taper(z) if taper_on else 1) + out), z)) for x, z in prof]
    Rr = [bm.verts.new((x, (hw * (taper(z) if taper_on else 1) + out), z)) for x, z in prof]
    bm.faces.new(L[::-1]); bm.faces.new(Rr)
    for i in range(n):
        j = (i + 1) % n; bm.faces.new((L[i], L[j], Rr[j], Rr[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    caps = [f for f in bm.faces if len(f.verts) > 4]
    bmesh.ops.triangulate(bm, faces=caps, quad_method='BEAUTY', ngon_method='EAR_CLIP')
    return obj_from_bm(name, bm, m)
def build_car(prefix='car', paint=(.86, .87, .89), branded=True):
    root = bpy.data.objects.new(prefix, None); bpy.context.collection.objects.link(root)
    HW = .89
    paintm = mat(prefix + '_paint', paint, .32, coat=1., coat_rough=.02)
    glassm = mat(prefix + '_glass', (.004, .005, .007), .02, coat=1, coat_rough=.0)
    blackm = mat(prefix + '_black', (.012, .013, .015), .42, spec=.2)
    gloss_black = mat(prefix + '_gblack', (.01, .01, .012), .18, coat=.6)
    body = prism(prefix + '_body', body_profile(), HW, paintm)
    bv = body.modifiers.new('bevel', 'BEVEL'); bv.width = .07; bv.segments = 6; bv.limit_method = 'ANGLE'; bv.angle_limit = math.radians(40); bv.harden_normals = False
    smooth_angle(body, 32)
    parts = [body]
    win = [(-286, 186)] + qbez((-286, 186), (-270, 240), (-232, 248)) + [(40, 254)] + qbez((40, 254), (70, 252), (94, 230)) + [(146, 184)]
    g = prism(prefix + '_sideglass', [(x * PX, z * PX) for x, z in win], HW, glassm, out=.012); parts.append(g)
    def slab(x1, z1, x2, z2, w, m, out, name):
        L = math.hypot(x2 - x1, z2 - z1) * PX; a = math.atan2(z2 - z1, x2 - x1)
        o = prim('cube', name, m, size=1, location=(((x1 + x2) / 2) * PX - math.sin(a) * out, 0, ((z1 + z2) / 2) * PX + math.cos(a) * out))
        o.scale = (L, w, .02); o.rotation_euler = (0, -a, 0); return o
    parts.append(slab(112, 244, 172, 186, 1.52, glassm, .055, prefix + '_windshield'))
    parts.append(slab(-300, 236, -318, 192, 1.4, glassm, -.055, prefix + '_rearglass'))
    pil = prim('cube', prefix + '_bpillar', gloss_black, size=1, location=(-75 * PX, 0, 218 * PX)); pil.scale = (.09, HW * 2 * taper(1.4) + .03, .46); parts.append(pil)
    WX = (-210, 216)
    for (x0, x1, z1) in [(-132, 138, 58), (294, 334, 70), (-330, -288, 70)]:
        parts.append(box(prefix + '_clad', blackm, (((x0 + x1) / 2) * PX, 0, ((40 + z1) / 2) * PX), ((x1 - x0) * PX, (HW + .015) * 2, (z1 - 40) * PX)))
    for wx in WX:
        for sd in (-1, 1):
            tr = prim('torus', prefix + '_arch', blackm, major_radius=84 * PX, minor_radius=.06, major_segments=40, minor_segments=8, location=(wx * PX, sd * (HW + .01), 60 * PX), rotation=(PI / 2, 0, 0))
            bpy.context.view_layer.objects.active = tr
            bm = bmesh.new(); bm.from_mesh(tr.data)
            bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > -.1 * 0 and (tr.matrix_world @ v.co).z < 60 * PX + .06], context='VERTS')
            bm.to_mesh(tr.data); bm.free(); parts.append(tr)
    for sd in (-1, 1):
        rail = prim('cube', prefix + '_rail', mat(prefix + '_railm', (.05, .05, .055), .35, metal=.6), size=1, location=(-100 * PX, sd * (HW * .86 - .05), 282 * PX)); rail.scale = (1.92, .05, .06); parts.append(rail)
        mi = prim('cube', prefix + '_mirror', paintm, size=1, location=(166 * PX, sd * (HW * .9 + .12), 192 * PX)); mi.scale = (.2, .2, .15)
        bvm = mi.modifiers.new('b', 'BEVEL'); bvm.width = .04; bvm.segments = 4; smooth_angle(mi); parts.append(mi)
        hl = prim('cube', prefix + '_headlight', mat(prefix + '_hl', (1, 1, 1), .1, emit=(.92, .97, 1), emit_str=25), size=1, location=(330 * PX, sd * (HW - .2), 158 * PX)); hl.scale = (.06, .42, .07); parts.append(hl)
        tl = prim('cube', prefix + '_taillight', mat(prefix + '_tl', (.4, 0, 0), .15, emit=(1, .03, .02), emit_str=12, coat=1), size=1, location=(-334 * PX, sd * (HW - .16), 168 * PX)); tl.scale = (.06, .36, .2); parts.append(tl)
        fog = prim('cube', prefix + '_fogtrim', gloss_black, size=1, location=(334 * PX, sd * (HW - .25), 95 * PX)); fog.scale = (.05, .32, .12); parts.append(fog)
    gr = prim('cube', prefix + '_grille', gloss_black, size=1, location=(334 * PX, 0, 120 * PX)); gr.scale = (.06, 1.2, .3); parts.append(gr)
    lip = prim('cube', prefix + '_lip', mat(prefix + '_chrome', (.9, .9, .92), .12, metal=1), size=1, location=(336 * PX, 0, 148 * PX)); lip.scale = (.03, 1.25, .02); parts.append(lip)
    bd = prim('plane', prefix + '_badge', mat(prefix + '_badgem', tex=os.path.join(TEX, 'badge.png'), rough=.2, coat=1), size=.3, location=(340 * PX, 0, 140 * PX), rotation=(PI / 2, 0, PI / 2)); parts.append(bd)
    if branded:
        dm = mat(prefix + '_door', tex=os.path.join(TEX, 'door.png'), rough=.3, coat=1)
        for sd in (-1, 1):
            d = prim('plane', prefix + '_decal', dm, size=1, location=(10 * PX, sd * (HW + .004), 142 * PX), rotation=(PI / 2, 0, 0 if sd < 0 else PI))
            d.scale = (320 * PX, 140 * PX, 1); parts.append(d)
    # wheels
    rub = mat(prefix + '_rubber', (.014, .014, .015), .85, spec=.15)
    alloy = mat(prefix + '_alloy', (.75, .76, .78), .22, metal=1); dark_alloy = mat(prefix + '_alloyd', (.06, .065, .07), .3, metal=.8)
    capm = mat(prefix + '_cap', tex=os.path.join(TEX, 'cap.png'), rough=.25, metal=.3)
    wheels = []
    for wx in WX:
        for sd in (-1, 1):
            hub = bpy.data.objects.new(prefix + '_wheel', None); bpy.context.collection.objects.link(hub); hub.location = (wx * PX, sd * (HW - .14), 60 * PX); hub.parent = root
            ty = prim('cylinder', prefix + '_tyre', rub, vertices=48, radius=.385, depth=.235, rotation=(PI / 2, 0, 0))
            b2 = ty.modifiers.new('b', 'BEVEL'); b2.width = .07; b2.segments = 5; smooth_angle(ty, 40); ty.parent = hub
            rim = prim('cylinder', prefix + '_rim', dark_alloy, vertices=48, radius=.27, depth=.14, rotation=(PI / 2, 0, 0)); rim.parent = hub
            lip2 = prim('torus', prefix + '_riml', alloy, major_radius=.265, minor_radius=.022, major_segments=48, minor_segments=8, location=(0, sd * .1, 0), rotation=(PI / 2, 0, 0)); lip2.parent = hub
            for k in range(10):
                a = k * 2 * PI / 10
                sp = prim('cube', prefix + '_spoke', alloy, size=1, location=(math.cos(a) * .15, sd * .1, math.sin(a) * .15), rotation=(0, -a, 0)); sp.scale = (.23, .035, .045); sp.parent = hub
            cp = prim('cylinder', prefix + '_capc', capm, vertices=32, radius=.065, depth=.02, location=(0, sd * .12, 0), rotation=(PI / 2 * (1 if sd > 0 else -1), 0, 0)); cp.parent = hub
            wheels.append(hub)
    for p in parts: p.parent = root
    return root, wheels

# ----------------------------------------------------------------- passenger (simple, seen at distance)
def build_person():
    root = bpy.data.objects.new('man', None); bpy.context.collection.objects.link(root)
    skin = mat('skin', (.16, .085, .05), .5); skin.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value = .2
    jacket = mat('jacket', (.02, .17, .36), .7); pants = mat('pants', (.025, .03, .05), .8); shoe = mat('shoe', (.85, .85, .85), .5); hair = mat('hair', (.01, .01, .01), .9)
    def cap(name, m, r, h, loc, rot=(0, 0, 0), par=root):
        o = prim('cylinder', name, m, vertices=16, radius=r, depth=h, location=loc, rotation=rot)
        b = o.modifiers.new('b', 'BEVEL'); b.width = r * .95; b.segments = 6; smooth_angle(o, 60); o.parent = par; return o
    for x in (-.1, .1):
        cap('leg', pants, .075, .86, (0, x, .48)); s = prim('cube', 'shoe', shoe, size=1, location=(.05, x, .05)); s.scale = (.27, .12, .09); s.parent = root
    t = cap('torso', jacket, .2, .62, (0, 0, 1.15)); t.scale = (.78, 1, 1)
    cap('neck', skin, .055, .12, (0, 0, 1.47))
    h = prim('uv_sphere', 'head', skin, radius=.115, location=(0, 0, 1.6)); h.scale = (1, 1, 1.12); smooth_angle(h, 80); h.parent = root
    hr = prim('uv_sphere', 'hair', hair, radius=.12, location=(-.005, 0, 1.635)); hr.scale = (1, 1, .8); smooth_angle(hr, 80); hr.parent = root
    armL = bpy.data.objects.new('armL', None); bpy.context.collection.objects.link(armL); armL.parent = root; armL.location = (0, -.26, 1.36)
    cap('armLm', jacket, .055, .58, (0, 0, -.3), par=armL)
    armR = bpy.data.objects.new('armR', None); bpy.context.collection.objects.link(armR); armR.parent = root; armR.location = (0, .26, 1.36)
    cap('up', jacket, .055, .3, (0, 0, -.16), par=armR)
    fore = bpy.data.objects.new('fore', None); bpy.context.collection.objects.link(fore); fore.parent = armR; fore.location = (0, 0, -.32)
    cap('fa', jacket, .05, .28, (0, 0, -.14), par=fore)
    ph = prim('cube', 'phone', mat('phonem', (.01, .01, .01), .2, emit=(.16, .66, .88), emit_str=3), size=1, location=(.03, 0, -.3)); ph.scale = (.012, .075, .15); ph.parent = fore
    return root, armR, fore

# ----------------------------------------------------------------- shots (same choreography as timeline3d.js; three (x,y,z) -> blender (x,-z,y))
def b3(x, y, z): return Vector((x, -z, y))
def look(cam, pos, tgt, lens=None):
    cam.location = pos; d = tgt - pos; cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if lens: cam.data.lens = lens
CAR_R = polo.CAR_R
def show(o, v): o.scale = (1, 1, 1) if v else (0, 0, 0)
def pose(t, S):
    """set every animated object for time t (seconds); returns False when no 3D world shot is active"""
    car, wheels, traf, man, cam = S['car'], S['wheels'], S['traf'], S['man'], S['cam']
    man_root, rig = man
    def roll(ws, x):
        for w in ws: w.rotation_euler = (0, x / CAR_R, 0)
    def man_set(lift, vis, walk=None):
        human.pose_man(rig, lift, walk, t)
        show(man_root, vis)
    for c, ws in traf: show(c, False)
    if CUT['B'] <= t < CUT['C']:
        lt = t - CUT['B']; k = eio(seg(lt, 0, 4.7))
        show(car, False)
        man_root.location = b3(0, .18, -4.7); man_root.rotation_euler = (0, 0, -PI / 2 + math.sin(lt * 1.1) * .25 * (1 - seg(lt, 2, 2.6)))
        man_set(eio(seg(lt, 2.0, 2.7)), True)
        for i, (c, ws) in enumerate(traf):
            q = seg(lt, .2 + i * 1.3, 2.6 + i * 1.3); show(c, 0 < q < 1)
            x = lerp(70, -50, q); c.location = b3(x, 0, 2.1); c.rotation_euler = (0, 0, PI); roll(ws, -x)
        look(cam, b3(lerp(-6, -3.2, k), lerp(9, 1.6, k), lerp(30, 5.2, k)), b3(lerp(24, .2, k), lerp(46, 1.25, k), lerp(-124, -4.7, k)), 22)
        return True
    if CUT['D'] <= t < CUT['E']:
        lt = t - CUT['D']
        ar = eo4(seg(lt, .1, 2.0)); lv = ei(seg(lt, 3.7, 5.4)); x = lerp(-46, 1.1, ar) + lv * 60
        show(car, True); car.location = b3(x, 0, -2.1)
        car.rotation_euler = (0, -(wob(seg(lt, 1.75, 2.9), 1.1, 4.5) * .025 - seg(lt, 3.7, 4.1) * (1 - seg(lt, 4.1, 4.8)) * .012), 0); roll(wheels, x)
        gi = eio(seg(lt, 2.3, 3.2))
        man_root.location = b3(lerp(0, .55, gi), .18, lerp(-4.7, -3.35, gi)); man_root.rotation_euler = (0, 0, -PI / 2 - lerp(0, -.9, seg(lt, 1.6, 2.3)))
        wq = seg(lt, 2.3, 3.2)
        man_set(1 - seg(lt, 1.1, 1.6), lt < 3.0, (gi * 1.45) / .72 if 0 < wq < 1 else None)
        k = eio(seg(lt, 0, 5.4))
        look(cam, b3(lerp(9.5, 5.2, k) + lv * 9, lerp(1.0, 1.7, k), lerp(6.5, 9.6, k)), b3(lerp(-1.2, 1.0, k) + lv * 20, 1.1, -2.8), 24)
        return True
    if CUT['E'] <= t < CUT['F']:
        lt = t - CUT['E']; x = 70 + lt * 14
        show(man_root, False)
        show(car, True); car.location = b3(x, math.sin(lt * 19) * .004, -2.1); car.rotation_euler = (0, 0, 0); roll(wheels, x)
        k = eio(seg(lt, 0, 3.7)); a = lerp(-.3, 1.0, k); Rr = lerp(11, 9, k)
        look(cam, b3(x + math.sin(a) * Rr, lerp(1.7, 1.0, k), -2.1 + math.cos(a) * Rr), b3(x + .6, 1.3, -2.1), 24)
        return True
    return False

def build_world_scene():
    reset(); world(False)
    build_city()
    car, wheels = polo.build_polo('hero')
    traf = [polo.build_polo('traf%d' % i, col, False) for i, col in enumerate([(.03, .06, .12), (.35, .02, .03)])]
    man = avatar.build_avatar('man')
    cd = bpy.data.cameras.new('cam'); cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24; cd.clip_end = 3000
    cam = bpy.data.objects.new('cam', cd); bpy.context.collection.objects.link(cam); bpy.context.scene.camera = cam
    return dict(car=car, wheels=wheels, traf=traf, man=man, cam=cam)

def build_fcar_scene():
    reset(); world(True)
    sc = bpy.context.scene; sc.render.film_transparent = True
    car, wheels = polo.build_polo('end')
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.2; sun.angle = math.radians(3)
    so = bpy.data.objects.new('sun', sun); so.rotation_euler = (math.radians(50), 0, math.radians(-35)); bpy.context.collection.objects.link(so)
    sh = prim('plane', 'catcher', None, size=60); sh.is_shadow_catcher = True
    cd = bpy.data.cameras.new('fcam'); cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24; cd.angle_y = math.radians(40)
    cam = bpy.data.objects.new('fcam', cd); bpy.context.collection.objects.link(cam); sc.camera = cam
    look(cam, Vector((0, -17, 1.3)), Vector((0, 0, 1.3 + 17 * math.tan(math.radians(12.5)))))
    return dict(car=car, wheels=wheels, cam=cam)

def pose_fcar(t, S):
    lt = t - CUT['F']; cr = eo4(seg(lt, .9, 3.2)); cx = lerp(-12, 0, cr)
    S['car'].location = (cx, 0, 0); S['car'].rotation_euler = (0, 0, lerp(0, -.55, eio(seg(lt, 2.4, 4.2))) - .08 * math.sin(lt * .5) * seg(lt, 4.2, 5))
    for w in S['wheels']: w.rotation_euler = (0, cx / CAR_R, 0)

ANIM = lambda S: [S['car'], S['cam'], S['man'][0], S['man'][1], *S['wheels'], *[c for c, _ in S['traf']], *[w for _, ws in S['traf'] for w in ws]]
def keyframe_range(S, f0, f1, posefn, objs):
    sc = bpy.context.scene
    for f in range(f0 - 1, f1 + 1):
        posefn(f / FPS, S)
        for o in objs:
            o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f)
            o.keyframe_insert('scale', frame=f)
            if o.type == 'ARMATURE':
                for pb in o.pose.bones: pb.keyframe_insert('rotation_quaternion', frame=f)
    for o in objs:
        ad = o.animation_data
        if ad and ad.action:
            try:
                for fc in ad.action.fcurves:
                    for kp in fc.keyframe_points: kp.interpolation = 'LINEAR' if fc.data_path != 'hide_render' else 'CONSTANT'
            except Exception:
                pass

def render_frames(S, f0, f1, outdir, posefn, objs, scale):
    sc = bpy.context.scene; sc.render.resolution_percentage = int(scale * 100)
    os.makedirs(outdir, exist_ok=True)
    keyframe_range(S, f0, f1, posefn, objs)
    for f in range(f0, f1):
        out = os.path.join(outdir, 'f%04d.png' % f)
        if os.path.exists(out): continue
        sc.frame_set(f); sc.render.filepath = out
        bpy.ops.render.render(write_still=True)

if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    mode = a[0]
    if mode == 'still':
        t = float(a[1]); scale = float(a[3]) if len(a) > 3 else .5
        if t >= CUT['F']:
            S = build_fcar_scene(); f = round(t * FPS); render_frames(S, f, f + 1, os.path.dirname(os.path.abspath(a[2])) + '/_st', pose_fcar, [S['car'], *S['wheels']], scale)
        else:
            S = build_world_scene(); f = round(t * FPS); render_frames(S, f, f + 1, os.path.dirname(os.path.abspath(a[2])) + '/_st', pose, ANIM(S), scale)
        os.replace(os.path.dirname(os.path.abspath(a[2])) + '/_st/f%04d.png' % f, a[2])
    elif mode == 'frames':   # a[1] = "149-290,461-734"
        S = build_world_scene()
        for rg in a[1].split(','):
            f0, f1 = map(int, rg.split('-')); render_frames(S, f0, f1, a[2], pose, ANIM(S), float(a[3]) if len(a) > 3 else 1)
    elif mode == 'fcar':
        S = build_fcar_scene(); render_frames(S, int(a[1]), int(a[2]), a[3], pose_fcar, [S['car'], *S['wheels']], float(a[4]) if len(a) > 4 else 1)
    elif mode == 'save':     # a[1] = output folder: writes the editable .blend files
        out = os.path.abspath(a[1]); os.makedirs(out, exist_ok=True)
        S = build_world_scene(); sc = bpy.context.scene
        keyframe_range(S, 0, round(CUT['F'] * FPS), pose, ANIM(S))
        sc.frame_start, sc.frame_end, sc.frame_current = 0, round(CUT['F'] * FPS) - 1, 280
        sc.render.resolution_percentage = 100
        try: bpy.ops.file.pack_all()
        except Exception as e: print('pack:', e)
        bpy.ops.wm.save_as_mainfile(filepath=out + '/VW-Move-World.blend', compress=True)
        S = build_fcar_scene(); sc = bpy.context.scene
        f0, f1 = round(CUT['F'] * FPS), 900
        keyframe_range(S, f0, f1, pose_fcar, [S['car'], *S['wheels']])
        sc.frame_start, sc.frame_end, sc.frame_current = f0, f1 - 1, 880
        sc.render.resolution_percentage = 100
        try: bpy.ops.file.pack_all()
        except Exception as e: print('pack:', e)
        bpy.ops.wm.save_as_mainfile(filepath=out + '/VW-Move-EndCar.blend', compress=True)
        print('SAVED', out)
