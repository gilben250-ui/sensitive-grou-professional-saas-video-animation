"""Realistic rigged man built from the CC0 MakeHuman base mesh, macro targets, skeleton and weights (data in ./mh).

build_man(name) -> (root, rig)   root: empty at the feet, faces +X;  rig: armature with the MakeHuman 'default' skeleton.
pose_man(rig, lift, walk, look, t)  sets bone rotations (phone lift 0..1, walk phase in cycles, idle time t).
"""
import bpy, bmesh, gzip, json, math, os
import numpy as np
from mathutils import Vector, Euler, Matrix, Quaternion

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'mh')
MUSCLE, HEIGHT, PROP = .7, .56, .8            # MakeHuman macro sliders (0..1, .5 = average)


def load_obj():
    V, VT, F, FT, G = [], [], [], [], []
    g = None
    with open(os.path.join(D, 'base.obj')) as fh:
        for ln in fh:
            if ln.startswith('v '): V.append([float(x) for x in ln.split()[1:4]])
            elif ln.startswith('vt '): VT.append([float(x) for x in ln.split()[1:3]])
            elif ln.startswith('g '): g = ln.split()[1]
            elif ln.startswith('f '):
                p = [s.split('/') for s in ln.split()[1:]]
                F.append([int(a[0]) - 1 for a in p]); FT.append([int(a[1]) - 1 for a in p]); G.append(g)
    return np.array(V), np.array(VT), F, FT, G


def target(name):
    out = []
    with gzip.open(os.path.join(D, 'targets', name + '.target.gz'), 'rt') as fh:
        for ln in fh:
            s = ln.split()
            if len(s) == 4 and not ln.startswith('#'): out.append((int(s[0]), float(s[1]), float(s[2]), float(s[3])))
    a = np.array(out).reshape(-1, 4); return a[:, 0].astype(int), a[:, 1:]


def shaped_verts():
    V, VT, F, FT, G = load_obj()
    mx = (MUSCLE - .5) * 2; mus = [('averagemuscle', 1 - mx), ('maxmuscle', mx)]
    ws = [('african-male-young', 1.)]
    for m, w in mus:
        ws += [('universal-male-young-%s-averageweight' % m, w),
               ('male-young-%s-averageweight-maxheight' % m, w * (HEIGHT - .5) * 2),
               ('male-young-%s-averageweight-idealproportions' % m, w * (PROP - .5) * 2)]
    for n, w in ws:
        if w <= 0: continue
        idx, d = target(n); V[idx] += d * w
    B = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1) * .1          # MakeHuman decimetres, y-up -> blender metres, z-up
    return B, VT, F, FT, G


def mat(name, col, rough, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    for k, v in kw.items(): b.inputs[k].default_value = v
    return m


def skin_mat():
    m = mat('mh_skin', (.13, .062, .036), .42, **{'Subsurface Weight': .25, 'Subsurface Scale': .006,
                                                  'Specular IOR Level': .45, 'Coat Weight': .08, 'Coat Roughness': .35})
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Subsurface Radius'].default_value = (1., .35, .18)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 900; n.inputs['Detail'].default_value = 3
    nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
    bm = nt.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .12; bm.inputs['Distance'].default_value = .0004
    nt.links.new(n.outputs['Fac'], bm.inputs['Height']); nt.links.new(bm.outputs['Normal'], b.inputs['Normal'])
    n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 18
    nt.links.new(tc.outputs['Object'], n2.inputs['Vector'])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (.105, .05, .03, 1); ramp.color_ramp.elements[1].color = (.15, .075, .045, 1)
    nt.links.new(n2.outputs['Fac'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    return m


def fabric(name, col, rough, scale=260, strength=.25, sheen=.4):
    m = mat(name, col, rough, **{'Sheen Weight': sheen, 'Sheen Roughness': .5, 'Specular IOR Level': .3})
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    w = nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = scale; w.inputs['Distortion'].default_value = 2
    nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 7; n.inputs['Detail'].default_value = 4
    nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
    mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'ADD'
    nt.links.new(w.outputs['Fac'], mx.inputs[0]); nt.links.new(n.outputs['Fac'], mx.inputs[1])
    bm = nt.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = strength; bm.inputs['Distance'].default_value = .002
    nt.links.new(mx.outputs['Value'], bm.inputs['Height']); nt.links.new(bm.outputs['Normal'], b.inputs['Normal'])
    hsv = nt.nodes.new('ShaderNodeHueSaturation'); hsv.inputs['Color'].default_value = (*col, 1)
    nt.links.new(n.outputs['Fac'], hsv.inputs['Value']); hsv.inputs['Fac'].default_value = 1
    # value 0.5 -> unchanged; noise 0.3..0.7 gives a soft +-20% wear variation
    nt.links.new(hsv.outputs['Color'], b.inputs['Base Color'])
    return m


def hair_mat():
    m = mat('mh_hair', (.006, .004, .003), .75, **{'Specular IOR Level': .25})
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1400; n.inputs['Detail'].default_value = 6
    nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
    bm = nt.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value = .9; bm.inputs['Distance'].default_value = .002
    nt.links.new(n.outputs['Fac'], bm.inputs['Height']); nt.links.new(bm.outputs['Normal'], b.inputs['Normal'])
    return m


def eye_mat():
    m = mat('mh_eye', (.06, .05, .045), .05, **{'Coat Weight': 1})
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(tc.outputs['UV'], sep.inputs['Vector'])
    # MakeHuman eye UVs: iris is a disc in the middle of the map
    v = nt.nodes.new('ShaderNodeVectorMath'); v.operation = 'DISTANCE'; v.inputs[1].default_value = (.5, .5, 0)
    nt.links.new(tc.outputs['UV'], v.inputs[0])
    r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].position = .0; e[0].color = (.004, .002, .001, 1); e[1].position = .32; e[1].color = (.09, .08, .07, 1)
    e.new(.2).color = (.02, .01, .005, 1); e.new(.27).color = (.03, .015, .008, 1)
    nt.links.new(v.outputs['Value'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
    return m


def build_rig(name, B, coll):
    R = json.load(open(os.path.join(D, 'rig.default.json')))
    gi = json.load(open(os.path.join(D, 'groups.json')))

    def pos(spec):
        s = spec['strategy']
        if s == 'CUBE': return B[gi[spec['cube_name']]].mean(0)
        if s == 'VERTEX': return B[spec['vertex_index']]
        return B[spec['vertex_indices']].mean(0)
    ad = bpy.data.armatures.new(name); rig = bpy.data.objects.new(name, ad); coll.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    for bn, b in R.items():
        eb = ad.edit_bones.new(bn); eb.head = Vector(pos(b['head'])); eb.tail = Vector(pos(b['tail']))
        if (eb.tail - eb.head).length < 1e-4: eb.tail = eb.head + Vector((0, 0, .01))
        eb.roll = b['roll']
    for bn, b in R.items():
        if b.get('parent'): ad.edit_bones[bn].parent = ad.edit_bones[b['parent']]; ad.edit_bones[bn].use_connect = b.get('use_connect', False)
    bpy.ops.object.mode_set(mode='OBJECT')
    for pb in rig.pose.bones: pb.rotation_mode = 'QUATERNION'
    return rig


def subset_object(name, B, VT, F, FT, sel, mats, W, rig, coll, offset=0., solid=0., subsurf=1, smooth=0):
    """mesh of the faces `sel` (list of face indices), keeping original vertex indices for the skin weights"""
    used = sorted({v for i in sel for v in F[i]}); remap = {v: k for k, v in enumerate(used)}
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(B[v]) for v in used], [], [[remap[v] for v in F[i]] for i in sel])
    uv = me.uv_layers.new(name='UVMap')
    li = 0
    for i in sel:
        for t in FT[i]: uv.data[li].uv = VT[t]; li += 1
    for m in mats: me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new(name, me); coll.objects.link(ob)
    for bn, lst in W.items():
        g = None
        for v, w in lst:
            k = remap.get(v)
            if k is None: continue
            if g is None: g = ob.vertex_groups.new(name=bn)
            g.add([k], w, 'REPLACE')
    if offset:
        d = ob.modifiers.new('off', 'DISPLACE'); d.direction = 'NORMAL'; d.mid_level = 0; d.strength = offset
    if smooth:
        sm = ob.modifiers.new('sm', 'SMOOTH'); sm.factor = 1; sm.iterations = smooth
    a = ob.modifiers.new('arm', 'ARMATURE'); a.object = rig
    if solid:
        s = ob.modifiers.new('sol', 'SOLIDIFY'); s.thickness = solid; s.offset = 1
    if subsurf:
        s = ob.modifiers.new('sub', 'SUBSURF'); s.levels = 1; s.render_levels = subsurf
    ob.parent = rig
    return ob, remap


def sneakers(name, B, F, S, rig, coll):
    """rounded sneaker per foot, sized from the foot vertices and parented to the foot bone"""
    upper = mat('mh_shoe', (.85, .85, .83), .5, **{'Sheen Weight': .3})
    sole = mat('mh_sole', (.03, .03, .03), .7)
    for side, sg in (('L', 1), ('R', -1)):
        vs = np.array([B[v] for i in S for v in F[i] if B[v][0] * sg > 0])
        lo, hi = vs.min(0), vs.max(0)
        x0, x1 = lo[0] - .008, hi[0] + .008; y0, y1 = lo[1] - .012, hi[1] + .014; z1 = min(hi[2], .1) + .01
        bm = bmesh.new()
        nx, ny, nz = 3, 6, 2
        grid = {}
        for i in range(nx + 1):
            for j in range(ny + 1):
                for k in range(nz + 1):
                    if 0 < i < nx and 0 < j < ny and 0 < k < nz: continue
                    u, v, w = i / nx, j / ny, k / nz           # v = 0 toe (front, -Y) .. 1 heel
                    top = lerp(.045, z1, min(1, v * 1.6))      # toe box is low, ankle collar high
                    grid[i, j, k] = bm.verts.new((lerp(x0, x1, u) + (sg * -.006 if v < .3 else 0), lerp(y0, y1, v), w * top))
        def f(*k):
            try: bm.faces.new([grid[q] for q in k])
            except Exception: pass
        for i in range(nx):
            for j in range(ny):
                f((i, j, 0), (i, j + 1, 0), (i + 1, j + 1, 0), (i + 1, j, 0)); f((i, j, nz), (i + 1, j, nz), (i + 1, j + 1, nz), (i, j + 1, nz))
        for i in range(nx):
            for k in range(nz):
                f((i, 0, k), (i + 1, 0, k), (i + 1, 0, k + 1), (i, 0, k + 1)); f((i, ny, k), (i, ny, k + 1), (i + 1, ny, k + 1), (i + 1, ny, k))
        for j in range(ny):
            for k in range(nz):
                f((0, j, k), (0, j, k + 1), (0, j + 1, k + 1), (0, j + 1, k)); f((nx, j, k), (nx, j + 1, k), (nx, j + 1, k + 1), (nx, j, k + 1))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new(name + '_shoe' + side); bm.to_mesh(me); bm.free()
        me.materials.append(upper); me.materials.append(sole)
        for p in me.polygons:
            p.use_smooth = True
            if p.center.z < .012: p.material_index = 1
        ob = bpy.data.objects.new(me.name, me); coll.objects.link(ob)
        sub = ob.modifiers.new('sub', 'SUBSURF'); sub.levels = 2; sub.render_levels = 3
        bone = rig.data.bones['foot.' + side]
        ob.parent = rig; ob.parent_type = 'BONE'; ob.parent_bone = bone.name
        M = bone.matrix_local.copy(); M.translation = bone.tail_local
        ob.matrix_parent_inverse = M.inverted()


def lerp(a, b, t): return a + (b - a) * t


def build_man(name='man', jacket=(.02, .12, .30), pants=(.018, .02, .028), shirt=(.8, .8, .78)):
    coll = bpy.context.collection
    B, VT, F, FT, G = shaped_verts()
    B[:, 2] -= B[:, 2][[i for f, g in zip(F, G) if g == 'body' for i in f]].min()      # soles on z = 0
    W = json.load(open(os.path.join(D, 'weights.default.json')))['weights']
    rig = build_rig(name + '_rig', B, coll)
    # dominant bone per vertex
    dom = {}
    for bn, lst in W.items():
        for v, w in lst:
            if w > dom.get(v, ('', 0))[1]: dom[v] = (bn, w)
    def bone_of(i):
        c = {}
        for v in F[i]: b = dom.get(v, ('', 0))[0]; c[b] = c.get(b, 0) + 1
        return max(c, key=c.get)
    body = [i for i, g in enumerate(G) if g == 'body']
    cz = {i: B[F[i]][:, 2].mean() for i in body}
    H = max(cz.values())
    waist, ankle = .555 * H, .065 * H
    R = json.load(open(os.path.join(D, 'rig.default.json')))
    def under(root):
        out = {root}; ch = True
        while ch:
            ch = False
            for bn, bd in R.items():
                if bd.get('parent') in out and bn not in out: out.add(bn); ch = True
        return out
    headset = under('neck02'); handset = under('wrist.L') | under('wrist.R'); footset = under('foot.L') | under('foot.R')
    J, P, S = [], [], []
    for i in body:
        b = bone_of(i); z = cz[i]
        if b in headset or b in handset: continue
        if b in footset or z < ankle: S.append(i); continue
        if z > .515 * H: J.append(i)
        if z < .6 * H and not b.startswith(('upperarm', 'lowerarm', 'shoulder', 'clavicle')): P.append(i)
    # short hair: the scalp part of the hair helper only
    hz = B[[v for f, g in zip(F, G) if g == 'body' for v in f]][:, 2].max()
    hair = []
    for i, g in enumerate(G):
        if g != 'helper-hair': continue
        c = B[F[i]].mean(0)
        if c[2] > hz - (.085 if c[1] < -.0 else .13): hair.append(i)
    skin = skin_mat()
    ob, _ = subset_object(name + '_body', B, VT, F, FT, body, [skin], W, rig, coll, subsurf=2)
    eyes = [i for i, g in enumerate(G) if g in ('helper-l-eye', 'helper-r-eye')]
    subset_object(name + '_eyes', B, VT, F, FT, eyes, [eye_mat()], W, rig, coll)
    subset_object(name + '_hair', B, VT, F, FT, hair, [hair_mat()], W, rig, coll, offset=.004, solid=.006)
    subset_object(name + '_pants', B, VT, F, FT, P, [fabric('mh_pants', pants, .75, 500, .35, .2)], W, rig, coll, offset=.016, solid=.004, smooth=4)
    subset_object(name + '_jacket', B, VT, F, FT, J, [fabric('mh_jacket', jacket, .7, 320, .3, .5)], W, rig, coll, offset=.028, solid=.006, smooth=6)
    sneakers(name, B, F, S, rig, coll)
    root = bpy.data.objects.new(name, None); coll.objects.link(root)
    rig.parent = root; rig.rotation_euler = (0, 0, math.pi / 2)      # MakeHuman faces -Y; the scene expects +X
    ph = bpy.data.objects.new(name + '_phone', bpy.data.meshes.new(name + '_phone'))
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.to_mesh(ph.data); bm.free()
    ph.scale = (.072, .008, .15); coll.objects.link(ph)
    pm = mat('mh_phone', (.01, .01, .012), .2, **{'Emission Color': (.16, .66, .88, 1), 'Emission Strength': 0})
    ph.data.materials.append(pm)
    ph.parent = rig; ph.parent_type = 'BONE'; ph.parent_bone = 'wrist.R'
    ph.location = (-.02, .07, .03); ph.rotation_euler = (0, 0, 0)
    return root, rig


X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))   # armature space: +X = his left, -Y = front, +Z = up


def _q(rig, bn, *rots):
    """rotate bone bn by rotations given in armature space at rest: _q(rig, 'head', (X, .3), ...) applied right-to-left"""
    q = Quaternion()
    for ax, ang in rots: q = q @ Quaternion(ax, ang)
    R = rig.data.bones[bn].matrix_local.to_quaternion()
    rig.pose.bones[bn].rotation_quaternion = R.inverted() @ q @ R


def _aim(rig, bn, d, twist=0.):
    """point bone bn along armature-space direction d, accounting for its parent's current pose"""
    bpy.context.view_layer.update()
    pb = rig.pose.bones[bn]; R = pb.bone.matrix_local.to_quaternion()
    par = pb.parent
    Qp = par.matrix.to_quaternion() @ par.bone.matrix_local.to_quaternion().inverted() if par else Quaternion()
    rest = (pb.bone.tail_local - pb.bone.head_local).normalized()
    delta = (Qp @ rest).rotation_difference(Vector(d).normalized())
    pb.rotation_quaternion = R.inverted() @ Qp.inverted() @ delta @ Qp @ R @ Quaternion((0, 1, 0), twist)


def _rx(v, a):
    return Matrix.Rotation(a, 3, 'X') @ Vector(v)


def pose_man(rig, lift=0., walk=None, t=0.):
    """lift: 0 arms relaxed .. 1 phone held up in front of the chest; walk: phase in steps (None = standing)"""
    for pb in rig.pose.bones:
        pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
    br = math.sin(t * 1.9) * .02
    sw = 0.; ph = 0.
    if walk is not None: ph = walk * math.pi; sw = math.sin(ph)
    _q(rig, 'spine03', (X, -br)); _q(rig, 'neck01', (X, br * .5), (Z, math.sin(t * .7) * .06))
    if walk is not None:
        _q(rig, 'spine02', (Z, sw * .06))
        for s, sg in (('L', 1), ('R', -1)):
            a = sw * sg
            lift_leg = max(0., math.sin(ph + (0 if sg > 0 else math.pi) - .9))
            _q(rig, 'upperleg01.' + s, (X, -LEG_SWING * a))
            _q(rig, 'lowerleg01.' + s, (X, KNEE * lift_leg + .08))
            _q(rig, 'foot.' + s, (X, FOOT * a * .6 - .1 * lift_leg))
    for s, sg in (('L', 1), ('R', -1)):
        a = -ARM_SWING * sw * sg
        up = _rx((sg * .13, .03, -1), a); fo = _rx((sg * .05, -.28, -1), a * 1.4)
        if s == 'R' and lift > 0:
            k = lift
            up = up.lerp(Vector((-.12, -.42, -1)).normalized(), k)
            fo = fo.lerp(Vector((.28, -1, .42)).normalized(), k)
        _aim(rig, 'upperarm01.' + s, up)
        _aim(rig, 'lowerarm01.' + s, fo)
        if s == 'R' and lift > 0:
            _aim(rig, 'wrist.R', fo.lerp(Vector((.15, -1, .15)), lift), twist=PHONE_TWIST * lift)
    if lift > 0:
        _q(rig, 'neck02', (X, HEAD_DOWN * .5 * lift)); _q(rig, 'head', (X, HEAD_DOWN * lift))


# axis conventions, tuned against test renders
ARM_DOWN = 1.05; LOWER_BEND = .0; LEG_SWING = .45; KNEE = .9; FOOT = .25; ARM_SWING = .35
PHONE_TWIST = 0.; HEAD_DOWN = .35
