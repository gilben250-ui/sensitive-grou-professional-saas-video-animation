"""VW Polo (Mk5, 5-door) built from the blueprint in ref/polo-blueprint.jpg, with Move branding.

Body = loft of squircle cross-sections along the length: side-view roof/bottom lines (traced), plan-view width,
front-view tumblehome (width vs height); wheel arches cut by lifting the section floor over each wheel.
Paint / glass / black trim / lamps / shut lines come from projected masks (polo_masks.py), so edges stay crisp.
Units: metres. Origin = middle of the wheelbase on the ground, +X = forward, +Z = up.
"""
import bpy, bmesh, math, os
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__)); TEX = os.path.join(HERE, 'tex')
PI = math.pi
def interp(pts, x):
    if x <= pts[0][0]: return pts[0][1]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if x <= x1: return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return pts[-1][1]

sx = lambda px: (px - 86) * 3.29 / 1000          # blueprint side px -> m from the nose
sz = lambda py: (572 - py) * 3.29 / 1000
TOP = [(sx(a), sz(b)) for a, b in [(86, 395), (90, 386), (95, 368), (100, 357), (110, 348), (120, 339), (130, 332), (150, 322), (170, 314), (200, 304), (230, 295),
       (260, 288), (300, 280), (340, 273), (370, 270), (390, 267), (410, 256), (440, 239), (470, 222), (500, 205), (530, 190), (560, 175), (590, 161), (620, 149),
       (650, 143), (700, 136), (750, 131), (800, 129), (850, 128), (900, 128), (950, 130), (1000, 133), (1050, 138), (1100, 144), (1130, 150), (1155, 155),
       (1163, 160), (1170, 180), (1200, 204), (1230, 232), (1250, 255), (1260, 269), (1266, 290), (1270, 315), (1270, 340), (1273, 365), (1284, 378),
       (1291, 395), (1294, 420), (1295, 445)]]
BOT = [(sx(a), sz(b)) for a, b in [(86, 505), (92, 516), (110, 521), (200, 521), (240, 523), (430, 534), (600, 536), (900, 536), (1000, 534),
       (1190, 500), (1240, 495), (1270, 488), (1285, 478), (1295, 470)]]
LEN = sx(1295)
XW = (sx(335), sx(1093)); ZW = .286; RA = .362        # wheel centres (from nose), wheel centre height, arch radius
XC = (XW[0] + XW[1]) / 2                              # origin: middle of the wheelbase
PLAN = [((px - 68) * 3.298 / 1000, k / 255) for px, k in [(68, 60), (70, 67), (74, 121), (78, 127), (82, 132), (90, 145), (102, 163), (114, 177), (126, 189),
        (140, 201), (160, 216), (180, 229), (200, 239), (220, 247), (260, 251), (300, 253), (340, 254), (700, 255), (1100, 251), (1140, 249), (1180, 244),
        (1200, 234), (1212, 222), (1224, 207), (1236, 188), (1248, 162), (1256, 135), (1262, 110), (1268, 60)]]
HZ = [(0, .93), (.2, .95), (.35, .98), (.5, 1), (.8, 1), (.9, .97), (.97, .92), (1.0, .885), (1.1, .857), (1.2, .822), (1.3, .77), (1.4, .715), (1.46, .66), (1.6, .6)]
HWMAX = .841

def zt(X): return interp(TOP, X)
def zb(X):
    z = interp(BOT, X)
    for xw in XW:
        d = abs(X - xw)
        if d < RA: z = max(z, ZW + math.sqrt(RA * RA - d * d))
    return z
def hw(X, z): return HWMAX * interp(PLAN, X) * interp(HZ, z)

def stations():
    xs, x = [], 0.0
    while x < LEN:
        near_end = x < .45 or x > LEN - .4
        near_arch = any(abs(abs(x - xw) - RA) < .05 for xw in XW)
        xs.append(x); x += .004 if near_arch else (.01 if near_end else .02)
    xs.append(LEN); return xs

def section(X, M=160, pt=5., pb=14.):
    top, bot = zt(X), zb(X); top = max(top, bot + .01); zm, hh = (top + bot) / 2, (top - bot) / 2
    pts = []
    for i in range(M):
        th = -PI / 2 + 2 * PI * i / M            # start at the bottom centre, go round via +Y side
        s, c = math.sin(th), math.cos(th)
        p = pt if s > 0 else pb
        zz = zm + hh * math.copysign(abs(s) ** (2 / p), s)
        yy = hw(X, zz) * math.copysign(abs(c) ** (2 / p), c)
        pts.append((yy, zz, s < -.55))           # flag: floor / arch tunnel
    return pts

def body_mesh(name):
    xs = stations(); M = 160
    bm = bmesh.new(); under = bm.verts.layers.float.new('under')
    rows = []
    for X in xs:
        row = []
        for yy, zz, fl in section(X, M):
            v = bm.verts.new((XC - X, yy, zz)); v[under] = 1. if fl else 0.; row.append(v)
        rows.append(row)
    for a, b in zip(rows, rows[1:]):
        for i in range(M):
            j = (i + 1) % M; bm.faces.new((a[i], a[j], b[j], b[i]))
    for row, flip in ((rows[0], False), (rows[-1], True)):
        c = bm.verts.new(sum((v.co for v in row), Vector()) / len(row)); c[under] = 0.
        for i in range(M):
            j = (i + 1) % M; f = (row[i], row[j], c) if not flip else (row[j], row[i], c); bm.faces.new(f)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    # copy the float layer into a point attribute the shader can read
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    return o

# ------------------------------------------------------------------ materials
def _img(path, packed=True):
    im = bpy.data.images.load(path, check_existing=True)
    if packed: im.alpha_mode = 'CHANNEL_PACKED'
    im.colorspace_settings.name = 'Non-Color'; return im

def body_material(name, paint):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links
    for n in list(N): N.remove(n)
    out = N.new('ShaderNodeOutputMaterial')
    tc = N.new('ShaderNodeTexCoord'); sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
    geo = N.new('ShaderNodeNewGeometry'); vt = N.new('ShaderNodeVectorTransform'); vt.vector_type = 'NORMAL'; vt.convert_from = 'WORLD'; vt.convert_to = 'OBJECT'
    L.new(geo.outputs['Normal'], vt.inputs[0]); ns = N.new('ShaderNodeSeparateXYZ'); L.new(vt.outputs[0], ns.inputs[0])
    def math_(op, a, b=None, v1=None):
        n = N.new('ShaderNodeMath'); n.operation = op
        if isinstance(a, (int, float)): n.inputs[0].default_value = a
        else: L.new(a, n.inputs[0])
        if b is not None:
            if isinstance(b, (int, float)): n.inputs[1].default_value = b
            else: L.new(b, n.inputs[1])
        return n.outputs[0]
    def proj(img, uexpr, vexpr):  # returns (color, alpha) sockets of an image sampled at (u, v)
        cmb = N.new('ShaderNodeCombineXYZ'); L.new(uexpr, cmb.inputs[0]); L.new(vexpr, cmb.inputs[1])
        t = N.new('ShaderNodeTexImage'); t.image = _img(os.path.join(TEX, img)); t.extension = 'CLIP'; t.interpolation = 'Cubic'
        L.new(cmb.outputs[0], t.inputs[0]); return t.outputs['Color'], t.outputs['Alpha']
    x, y, z = sep.outputs[0], sep.outputs[1], sep.outputs[2]
    Xn = math_('MULTIPLY', math_('SUBTRACT', XC, x), .25)          # (XC - x) / 4  -> 0..1 over 4 m from the nose
    Yn = math_('MULTIPLY_ADD', y, .5) if False else math_('ADD', math_('MULTIPLY', y, .5), .5)
    Zn = math_('DIVIDE', z, 1.6)
    Ym = math_('ADD', math_('MULTIPLY', y, -.5), .5)               # mirrored Y for the rear view
    sides = [proj('polo_side.png', Xn, Zn), proj('polo_front.png', Yn, Zn), proj('polo_rear.png', Ym, Zn), proj('polo_top.png', Xn, Yn)]
    nx, ny, nz = ns.outputs[0], ns.outputs[1], ns.outputs[2]
    p4 = lambda s: math_('POWER', s, 4.)
    w = [p4(math_('ABSOLUTE', ny)), p4(math_('MAXIMUM', nx, 0.)), p4(math_('MAXIMUM', math_('MULTIPLY', nx, -1.), 0.)), p4(math_('MAXIMUM', nz, 0.))]
    tot = math_('ADD', math_('ADD', w[0], w[1]), math_('ADD', math_('ADD', w[2], w[3]), 1e-4))
    col = None; alp = None
    for (c, a), wi in zip(sides, w):
        k = math_('DIVIDE', wi, tot)
        vc = N.new('ShaderNodeVectorMath'); vc.operation = 'SCALE'; L.new(c, vc.inputs[0]); L.new(k, vc.inputs['Scale'])
        ac = math_('MULTIPLY', a, k)
        if col is None: col, alp = vc.outputs[0], ac
        else:
            ad = N.new('ShaderNodeVectorMath'); ad.operation = 'ADD'; L.new(col, ad.inputs[0]); L.new(vc.outputs[0], ad.inputs[1]); col = ad.outputs[0]
            alp = math_('ADD', alp, ac)
    rgb = N.new('ShaderNodeSeparateColor'); L.new(col, rgb.inputs[0])
    R, G, B = rgb.outputs[0], rgb.outputs[1], rgb.outputs[2]
    und = N.new('ShaderNodeAttribute'); und.attribute_name = 'under'
    G = math_('MAXIMUM', G, und.outputs['Fac'])
    # BSDFs
    def bsdf(color, rough, metal=0., coat=0., emit=None, es=0., spec=.5):
        b = N.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough
        b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .02
        b.inputs['Specular IOR Level'].default_value = spec
        if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
        return b
    pb = bsdf(paint, .3, coat=1.)
    groove = math_('ADD', math_('MULTIPLY', alp, .75), .25)
    tint = N.new('ShaderNodeMix'); tint.data_type = 'RGBA'; tint.blend_type = 'MULTIPLY'; tint.inputs[0].default_value = 1
    tint.inputs[6].default_value = (*paint, 1)
    gcol = N.new('ShaderNodeCombineColor'); L.new(groove, gcol.inputs[0]); L.new(groove, gcol.inputs[1]); L.new(groove, gcol.inputs[2])
    L.new(gcol.outputs[0], tint.inputs[7]); L.new(tint.outputs[2], pb.inputs['Base Color'])
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .5; bump.inputs['Distance'].default_value = .004
    L.new(alp, bump.inputs['Height']); L.new(bump.outputs['Normal'], pb.inputs['Normal']); L.new(bump.outputs['Normal'], pb.inputs['Coat Normal'])
    black = bsdf((.012, .013, .015), .38, spec=.3)
    glass = bsdf((.006, .007, .01), .02, coat=1.)
    head = bsdf((.85, .87, .9), .08, metal=.9, coat=1., emit=(1., .97, .92), es=2.5)
    tail = bsdf((.5, .02, .02), .1, coat=1., emit=(1., .04, .02), es=4.)
    isfront = math_('GREATER_THAN', x, 0.)
    lamp = N.new('ShaderNodeMixShader'); L.new(isfront, lamp.inputs[0]); L.new(tail.outputs[0], lamp.inputs[1]); L.new(head.outputs[0], lamp.inputs[2])
    m1 = N.new('ShaderNodeMixShader'); L.new(G, m1.inputs[0]); L.new(pb.outputs[0], m1.inputs[1]); L.new(black.outputs[0], m1.inputs[2])
    m2 = N.new('ShaderNodeMixShader'); L.new(R, m2.inputs[0]); L.new(m1.outputs[0], m2.inputs[1]); L.new(glass.outputs[0], m2.inputs[2])
    m3 = N.new('ShaderNodeMixShader'); L.new(B, m3.inputs[0]); L.new(m2.outputs[0], m3.inputs[1]); L.new(lamp.outputs[0], m3.inputs[2])
    L.new(m3.outputs[0], out.inputs['Surface'])
    return m

def simple(name, color, rough, metal=0., coat=0., tex=None, spec=.5):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Specular IOR Level'].default_value = spec
    if tex:
        im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(tex, check_existing=True); im.extension = 'CLIP'
        nt.links.new(im.outputs['Color'], b.inputs['Base Color'])
        geo = nt.nodes.new('ShaderNodeNewGeometry'); inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1
        mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'
        nt.links.new(geo.outputs['Backfacing'], inv.inputs[1]); nt.links.new(inv.outputs[0], mul.inputs[0]); nt.links.new(im.outputs['Alpha'], mul.inputs[1])
        nt.links.new(mul.outputs[0], b.inputs['Alpha'])
    return m

# ------------------------------------------------------------------ parts
def rounded(name, m, loc, size, levels=2, parent=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.data.materials.append(m); o.location = loc; sd = o.modifiers.new('s', 'SUBSURF'); sd.levels = sd.render_levels = levels
    for p in o.data.polygons: p.use_smooth = True
    if parent: o.parent = parent
    return o

def decal(name, m, loc, rot, size, target, parent, res=(24, 12)):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=res[0], y_subdivisions=res[1], size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = (size[0], size[1], 1); o.data.materials.append(m)
    sw = o.modifiers.new('wrap', 'SHRINKWRAP'); sw.target = target; sw.wrap_method = 'NEAREST_SURFACEPOINT'; sw.offset = .0025
    for p in o.data.polygons: p.use_smooth = True
    o.parent = parent; return o

def wheel(prefix, mats, loc, side, parent):
    rub, alloy, dark, capm = mats
    hub = bpy.data.objects.new(prefix + '_wheel', None); bpy.context.collection.objects.link(hub); hub.location = loc; hub.parent = parent
    def cyl(name, m, r, d, y=0., verts=64, bev=0.):
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=(0, y, 0), rotation=(PI / 2, 0, 0))
        o = bpy.context.active_object; o.name = name; o.data.materials.append(m)
        if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 6
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40)); o.parent = hub; return o
    cyl(prefix + '_tyre', rub, .291, .185, bev=.06)
    cyl(prefix + '_barrel', dark, .19, .15, y=side * .005)
    bpy.ops.mesh.primitive_torus_add(major_radius=.188, minor_radius=.014, major_segments=64, minor_segments=10, location=(0, side * .082, 0), rotation=(PI / 2, 0, 0))
    lip = bpy.context.active_object; lip.data.materials.append(alloy); lip.parent = hub
    for k in range(6):   # six split spokes, as on the blueprint
        a = k * PI / 3
        for off in (-.11, .11):
            aa = a + off * .5
            bpy.ops.mesh.primitive_cube_add(size=1, location=(math.cos(aa) * .105, side * .086, math.sin(aa) * .105), rotation=(0, -aa, 0))
            sp = bpy.context.active_object; sp.scale = (.17, .03, .04); sp.data.materials.append(alloy); sp.parent = hub
            b = sp.modifiers.new('b', 'BEVEL'); b.width = .008; b.segments = 3
    cp = cyl(prefix + '_cap', capm, .045, .014, y=side * .1, verts=32)
    if side < 0: cp.rotation_euler = (-PI / 2, 0, 0)
    return hub

def build_polo(prefix='polo', paint=(.86, .87, .89), branded=True):
    root = bpy.data.objects.new(prefix, None); bpy.context.collection.objects.link(root)
    body = body_mesh(prefix + '_body'); body.parent = root
    for p in body.data.polygons: p.use_smooth = True
    bpy.context.view_layer.objects.active = body; body.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(50)); body.select_set(False)
    body.data.materials.append(body_material(prefix + '_bodym', paint))
    paintm = simple(prefix + '_paint', paint, .3, coat=1.)
    black = simple(prefix + '_black', (.012, .013, .015), .4, spec=.3)
    chrome = simple(prefix + '_chrome', (.92, .92, .94), .08, metal=1.)
    # mirrors: painted cap on a black sail
    for s in (1, -1):
        rounded(prefix + '_mirror', paintm, (XC - 1.43, s * .905, 1.0), (.2, .16, .12), parent=root)
        rounded(prefix + '_mirrorbase', black, (XC - 1.38, s * .8, .965), (.1, .1, .06), parent=root)
        for hx, hz in ((sx(735), sz(325)), (sx(1000), sz(310))):
            rounded(prefix + '_handle', paintm, (XC - hx, s * (hw(hx, hz) + .006), hz), (.13, .02, .03), parent=root)
    # antenna
    bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=.012, radius2=.004, depth=.2, location=(XC - sx(1080), 0, zt(sx(1080)) + .08), rotation=(0, -.6, 0))
    an = bpy.context.active_object; an.data.materials.append(black); an.parent = root
    # badges, plates, branding (shrink-wrapped onto the body)
    badge = simple(prefix + '_badge', (1, 1, 1), .2, coat=1., tex=os.path.join(TEX, 'badge.png'))
    plate = simple(prefix + '_plate', (1, 1, 1), .35, tex=os.path.join(TEX, 'plate.png'))
    decal(prefix + '_fbadge', badge, (XC + .1, 0, .705), (PI / 2, 0, PI / 2), (.15, .15), body, root, (8, 8))
    decal(prefix + '_rbadge', badge, (XC - LEN - .1, 0, .93), (PI / 2, 0, -PI / 2), (.15, .15), body, root, (8, 8))
    decal(prefix + '_fplate', plate, (XC + .1, 0, .525), (PI / 2, 0, PI / 2), (.52, .11), body, root, (16, 4))
    decal(prefix + '_rplate', plate, (XC - LEN - .1, 0, .53), (PI / 2, 0, -PI / 2), (.52, .11), body, root, (16, 4))
    if branded:
        dm = simple(prefix + '_door', (1, 1, 1), .3, coat=1., tex=os.path.join(TEX, 'door.png'))
        hm = simple(prefix + '_hatch', (1, 1, 1), .3, coat=1., tex=os.path.join(TEX, 'hatch.png'))
        for s in (1, -1):
            decal(prefix + '_decal', dm, (XC - 2.2, s * .9, .6), (PI / 2, 0, PI if s > 0 else 0), (1.0, .4375), body, root, (40, 18))
    # wheels
    mats = (simple(prefix + '_rubber', (.014, .014, .015), .85, spec=.15), simple(prefix + '_alloy', (.86, .87, .89), .28, metal=.85, coat=.5),
            simple(prefix + '_alloyd', (.12, .125, .13), .4, metal=.7), simple(prefix + '_capm', (1, 1, 1), .25, tex=os.path.join(TEX, 'cap.png')))
    wheels = []
    for xw in XW:
        for s in (1, -1):
            wheels.append(wheel(prefix, mats, (XC - xw, s * .735, ZW), s, root))
    return root, wheels

CAR_R = .291
