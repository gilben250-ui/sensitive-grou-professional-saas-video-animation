"""The client-supplied avatar (ref/avatar.usdz, kept out of git) rigged with a fitted skeleton.

The USDZ has no skeleton, so build_avatar() fits one to its measured proportions, skins the joined mesh with
Blender's automatic (bone heat) weights and uses the same bone names as human.py, so human.pose_man drives it.
build_avatar(name) -> (root, rig); root sits at the feet and faces +X like the old placeholder man.
"""
import bpy, math, os
import numpy as np
from mathutils import Vector

import human

SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ref', 'avatar.usdz')

# joint positions measured on the model (metres; model faces -Y, +X is his left, feet at z = 0)
SPINE = [('root', (0, .01, .93), (0, .01, 1.0)), ('spine01', (0, .01, 1.0), (0, .01, 1.13)),
         ('spine02', (0, .01, 1.13), (0, .015, 1.27)), ('spine03', (0, .015, 1.27), (0, .02, 1.42)),
         ('neck01', (0, .02, 1.42), (0, .01, 1.5)), ('neck02', (0, .01, 1.5), (0, .0, 1.57)),
         ('head', (0, .0, 1.57), (0, .0, 1.8))]


def arm_line(V):
    """shoulder, elbow, wrist, fingertip on the +X side from the arm vertices"""
    a = V[(V[:, 0] > .2) & (V[:, 2] > .8)]
    c = a.mean(0); _, _, vt = np.linalg.svd(a - c); d = vt[0]
    if d[0] < 0: d = -d
    sh = np.array([.175, .03, 1.44])
    tip = c + d * ((a - c) @ d).max()
    L = np.linalg.norm(tip - sh); u = (tip - sh) / L
    return sh, sh + u * L * .40, sh + u * L * .755, tip


def build_avatar(name='man'):
    coll = bpy.context.collection
    before = set(bpy.data.objects)
    bpy.ops.wm.usd_import(filepath=SRC)
    new = [o for o in bpy.data.objects if o not in before]
    empties = [o.name for o in new if o.type == 'EMPTY']
    meshes = [o for o in new if o.type == 'MESH']
    for o in meshes:
        mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes: o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.join()
    body = bpy.context.view_layer.objects.active; body.name = name + '_body'
    for n in empties: bpy.data.objects.remove(bpy.data.objects[n])
    for p in body.data.polygons: p.use_smooth = True
    V = np.array([v.co for v in body.data.vertices])
    sh, el, wr, tip = arm_line(V)
    ad = bpy.data.armatures.new(name + '_rig'); rig = bpy.data.objects.new(name + '_rig', ad); coll.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    eb = {}
    def bone(n, h, t, par=None, roll=0.):
        b = ad.edit_bones.new(n); b.head = Vector(h); b.tail = Vector(t); b.roll = roll
        if par: b.parent = eb[par]
        eb[n] = b
    prev = None
    for n, h, t in SPINE:
        bone(n, h, t, prev); prev = n
    for s, sg in (('L', 1), ('R', -1)):
        m = np.array([sg, 1, 1])
        bone('clavicle.' + s, (sg * .02, .02, 1.40), sh * m, 'spine03')
        bone('upperarm01.' + s, sh * m, el * m, 'clavicle.' + s)
        bone('lowerarm01.' + s, el * m, wr * m, 'upperarm01.' + s)
        bone('wrist.' + s, wr * m, tip * m, 'lowerarm01.' + s)
        bone('upperleg01.' + s, (sg * .095, .0, .95), (sg * .13, .01, .5), 'root')
        bone('lowerleg01.' + s, (sg * .13, .01, .5), (sg * .155, .06, .09), 'upperleg01.' + s)
        bone('foot.' + s, (sg * .155, .06, .09), (sg * .16, -.19, .025), 'lowerleg01.' + s)
    for n in ('lowerarm01.L', 'lowerarm01.R'): eb[n].use_connect = True
    bpy.ops.object.mode_set(mode='OBJECT')
    for pb in rig.pose.bones: pb.rotation_mode = 'QUATERNION'
    # automatic weights
    bpy.ops.object.select_all(action='DESELECT')
    body.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active = rig
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    # glasses, hair, eyes and teeth move rigidly with the head
    rigid = {i for i, m in enumerate(body.data.materials) if m and m.name.split('.')[0] in
             ('Wolf3D_Glasses', 'Wolf3D_Hair', 'Wolf3D_Eye', 'Wolf3D_Teeth')}
    vs = {v for p in body.data.polygons if p.material_index in rigid for v in p.vertices}
    for g in body.vertex_groups: g.remove(list(vs))
    body.vertex_groups.get('head', None) or body.vertex_groups.new(name='head')
    body.vertex_groups['head'].add(list(vs), 1., 'REPLACE')
    # phone in the right hand
    import bmesh
    ph = bpy.data.objects.new(name + '_phone', bpy.data.meshes.new(name + '_phone'))
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bm.to_mesh(ph.data); bm.free()
    ph.scale = (.072, .15, .008); coll.objects.link(ph)
    ph.data.materials.append(human.mat('av_phone', (.01, .01, .012), .2))
    ph.parent = rig; ph.parent_type = 'BONE'; ph.parent_bone = 'wrist.R'
    ph.location = (0, -.1, .02)
    root = bpy.data.objects.new(name, None); coll.objects.link(root)
    rig.parent = root; rig.rotation_euler = (0, 0, math.pi / 2)      # model faces -Y; the scene expects +X
    return root, rig
