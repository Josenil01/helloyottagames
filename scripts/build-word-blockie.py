"""Blender: original Blockie models for the words of utils/words.js without a Kenney model.

Style: chunky volumes, single-segment chamfers, flat faces, matte pastel palette (the same
look as the Kenney Cube Pets used by the games). Front = Blender -Y (3DSVG +Z).
Output: tools/3DSVG/Repository/HelloYotta/palavras/<slug>/ with GLB, OBJ + MTL, FBX and model.json.
Run:   blender --background --factory-startup --python scripts/build-word-blockie.py [-- slug slug ...]
No external models or textures are used.
"""
import bpy, bmesh, json, math, sys
from pathlib import Path
from mathutils import Vector, Matrix, Euler

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tools/3DSVG/Repository/HelloYotta/palavras'
PI = math.pi

PALETTE = dict(
    white='f5f5f0', offwhite='e6e4dc', black='3b3b45', dark='585a66', grey='b9bdc8', midgrey='8e94a3',
    skin='f3c6a5', skin2='d99a72', hair='6b4a3a', brown='a8714f', dbrown='7a4e36', wood='e2b47c', lwood='f0cf9c',
    red='ee6b65', dred='c4504f', orange='f8a35a', yellow='ffd76a', gold='f0c24f', cream='fbeacb', sand='ecd49b',
    green='86d38f', dgreen='4ea36a', lime='b8e07a', teal='5fcfc1', blue='73aaf0', dblue='4a72c4', navy='3e4c7e',
    sky='a8dcf5', water='76c3ef', purple='b590e2', pink='f6a5c6', lpink='f9c9da', peach='f9ab8c',
    steel='9aa6b8', bluegrey='9fb0c4', olive='9cbf5a')

parts = []
materials = {}


def linear(h):
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1)


def mat(name):
    if name not in materials:
        m = bpy.data.materials.new('HY_' + name)
        m.use_nodes = True
        shader = m.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value = linear(PALETTE[name])
        shader.inputs['Roughness'].default_value = .85
        shader.inputs['Metallic'].default_value = 0
        m.diffuse_color = linear(PALETTE[name])
        materials[name] = m
    return materials[name]


def done(obj, col):
    obj.data.materials.append(mat(col))
    for p in obj.data.polygons:
        p.use_smooth = False
    parts.append(obj)
    return obj


def bevel(obj, width):
    if width <= 0:
        return
    bpy.context.view_layer.objects.active = obj
    m = obj.modifiers.new('chamfer', 'BEVEL')
    m.width = width
    m.segments = 1
    m.limit_method = 'ANGLE'
    bpy.ops.object.modifier_apply(modifier=m.name)


def place(obj, loc, rot):
    obj.location = loc
    if rot:
        obj.rotation_euler = rot
    return obj


def box(size, loc, col, bev=.03, rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bevel(o, min(bev, min(size) * .3))
    return done(place(o, loc, rot), col)


def cyl(r, h, loc, col, n=12, rot=None, r2=None, bev=0):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=h)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r2, depth=h)
    o = bpy.context.object
    bevel(o, bev)
    return done(place(o, loc, rot), col)


def disc(r, loc, col, depth=.04, n=12):
    """Thin disc facing the front (-Y)."""
    return cyl(r, depth, loc, col, n=n, rot=(PI / 2, 0, 0))


def sph(r, loc, col, scale=(1, 1, 1), seg=10, rings=6, rot=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=r)
    o = bpy.context.object
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return done(place(o, loc, rot), col)


def hemi(r, loc, col, scale=(1, 1, 1), seg=12, rings=8):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -1e-4], context='VERTS')
    bmesh.ops.holes_fill(bm, edges=bm.edges, sides=0)
    for v in bm.verts:
        v.co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2]))
    return from_bm(bm, loc, col)


def from_bm(bm, loc, col, rot=None):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new('part')
    bm.to_mesh(mesh)
    bm.free()
    o = bpy.data.objects.new('part', mesh)
    bpy.context.collection.objects.link(o)
    return done(place(o, loc, rot), col)


def prism(pts, depth, loc, col, rot=None):
    """Polygon in the XZ plane (front view), extruded along Y."""
    bm = bmesh.new()
    vs = [bm.verts.new((x, -depth / 2, z)) for x, z in pts]
    face = bm.faces.new(vs)
    ret = bmesh.ops.extrude_face_region(bm, geom=[face])
    bmesh.ops.translate(bm, vec=(0, depth, 0), verts=[e for e in ret['geom'] if isinstance(e, bmesh.types.BMVert)])
    return from_bm(bm, loc, col, rot)


def tube(ro, ri, h, loc, col, n=16, rot=None):
    bm = bmesh.new()
    rings = []
    for r, z in [(ro, -h / 2), (ro, h / 2), (ri, h / 2), (ri, -h / 2)]:
        rings.append([bm.verts.new((r * math.cos(2 * PI * i / n), r * math.sin(2 * PI * i / n), z)) for i in range(n)])
    for a in range(4):
        b = (a + 1) % 4
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((rings[a][i], rings[a][j], rings[b][j], rings[b][i]))
    return from_bm(bm, loc, col, rot)


def torus(R, r, loc, col, rot=None, seg=14, mseg=6):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=seg, minor_segments=mseg)
    return done(place(bpy.context.object, loc, rot), col)


def beam(p1, p2, t, col, depth=None, bev=.01):
    p1, p2 = Vector(p1), Vector(p2)
    d = p2 - p1
    o = box((d.length, depth or t, t), (p1 + p2) / 2, col, bev=bev)
    o.rotation_euler = Vector((1, 0, 0)).rotation_difference(d.normalized()).to_euler()
    return o


def chain(points, t, col, depth=None):
    for a, b in zip(points, points[1:]):
        beam(a, b, t, col, depth)


def arc(cx, cz, r, a0, a1, y, t, col, n=7, depth=.04):
    pts = [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), y,
            cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
    chain(pts, t, col, depth)


def circle_pts(cx, cz, r, n=14, a0=0, a1=360):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n)))
            for i in range(n)]


def star_pts(r, inner=.45, n=5):
    return [((r if i % 2 == 0 else r * inner) * math.cos(PI / 2 + PI * i / n),
             (r if i % 2 == 0 else r * inner) * math.sin(PI / 2 + PI * i / n)) for i in range(2 * n)]


def rotate_group(objs, euler, pivot=(0, 0, 0)):
    p = Matrix.Translation(Vector(pivot))
    m = p @ Euler(euler).to_matrix().to_4x4() @ p.inverted()
    for o in objs:
        o.matrix_world = m @ o.matrix_world


def orient(o, direction):
    """Point the local Z axis of o along direction."""
    o.rotation_euler = Vector((0, 0, 1)).rotation_difference(Vector(direction).normalized()).to_euler()
    return o


def eye(x, z, y, s=.15, col='black'):
    box((s, .04, s * 1.15), (x, y - .01, z), col, bev=.012)
    box((s * .35, .02, s * .35), (x + s * .18, y - .035, z + s * .22), 'white', bev=0)


def eyes(dx, z, y, s=.15):
    eye(-dx, z, y, s)
    eye(dx, z, y, s)


def leg4(dx, dy, h, w, col, z0=0, foot=None):
    for x in (-dx, dx):
        for y in (-dy, dy):
            box((w, w, h), (x, y, z0 + h / 2), col, bev=.02)
            if foot:
                box((w * 1.1, w * 1.3, .07), (x, y - w * .15, .035), foot, bev=.01)


# ── ANIMAIS ───────────────────────────────────────────────────────────────

def pato():
    box((1.0, 1.25, .72), (0, .1, .5), 'white', .1)
    box((.12, .7, .4), (-.56, .15, .55), 'offwhite', .03)
    box((.12, .7, .4), (.56, .15, .55), 'offwhite', .03)
    box((.4, .25, .3), (0, .8, .8), 'white', .05, rot=(-.5, 0, 0))
    box((.72, .7, .7), (0, -.42, 1.12), 'white', .08)
    box((.46, .38, .15), (0, -.92, 1.0), 'orange', .04)
    box((.42, .3, .07), (0, -.88, .9), 'orange', .02)
    eyes(.2, 1.22, -.77, .13)
    for x in (-.25, .25):
        box((.08, .08, .18), (x, .05, .1), 'orange', .01)
        box((.26, .32, .06), (x, -.07, .03), 'orange', .01)


def rato():
    box((.9, 1.25, .7), (0, .25, .45), 'grey', .1)
    box((.8, .75, .68), (0, -.6, .55), 'grey', .08)
    box((.22, .18, .18), (0, -1.03, .45), 'pink', .04)
    for x in (-.32, .32):
        disc(.27, (x, -.55, 1.05), 'grey', depth=.07)
        disc(.17, (x, -.6, 1.04), 'pink', depth=.04)
    eyes(.18, .66, -.98, .13)
    chain([(0, .85, .35), (.1, 1.25, .32), (.3, 1.55, .45), (.45, 1.7, .7)], .07, 'pink')
    for x in (-.25, .25):
        box((.2, .26, .08), (x, -.15, .04), 'pink', .02)
        box((.2, .26, .08), (x, .6, .04), 'pink', .02)


def sapo():
    box((1.2, 1.1, .6), (0, 0, .36), 'green', .12)
    box((.8, .04, .34), (0, -.56, .3), 'lime', .02)
    for x in (-.34, .34):
        box((.38, .38, .36), (x, -.3, .78), 'green', .08)
        eye(x, .8, -.5, .18)
    arc(0, .62, .3, 205, 335, -.565, .045, 'dgreen')
    for x in (-.68, .68):
        box((.3, .6, .26), (x, .15, .15), 'green', .06)
        box((.28, .32, .07), (x * .8, -.45, .035), 'dgreen', .02)


def foca():
    box((.95, 1.25, .62), (0, .25, .32), 'bluegrey', .14)
    box((.8, .72, .8), (0, -.45, .9), 'bluegrey', .12)
    box((.46, .2, .3), (0, -.88, .78), 'offwhite', .06)
    box((.14, .05, .1), (0, -.99, .88), 'black', .02)
    eyes(.2, 1.07, -.82, .14)
    for x in (-.56, .56):
        box((.26, .42, .08), (x, -.35, .06), 'steel', .02, rot=(0, 0, .35 if x > 0 else -.35))
    for x in (-.22, .22):
        box((.36, .3, .06), (x, 1.0, .05), 'steel', .02, rot=(0, 0, .4 if x > 0 else -.4))


def zebra():
    box((.95, 1.5, .8), (0, .15, 1.05), 'white', .08)
    leg4(.3, .55, .7, .22, 'white')
    box((.5, .45, .8), (0, -.65, 1.45), 'white', .06)
    box((.6, .62, .62), (0, -.95, 1.85), 'white', .06)
    box((.5, .26, .32), (0, -1.33, 1.68), 'dark', .05)
    eyes(.18, 1.98, -1.27, .13)
    box((.12, .55, .22), (0, -.6, 1.82), 'black', .03)
    box((.12, .25, .14), (0, -.85, 2.2), 'black', .03)
    for x in (-.2, .2):
        box((.13, .08, .26), (x, -.95, 2.26), 'white', .02)
    for i, y in enumerate((-.45, -.15, .15, .45, .7)):
        for x in (-.485, .485):
            box((.04, .1, .62), (x, y, 1.08), 'black', 0)
    for z in (1.25, 1.55):
        box((.52, .04, .07), (0, -.89, z), 'black', 0)
    for z in (1.95, 2.08):
        box((.4, .04, .05), (0, -1.265, z + .03), 'black', 0)
    for x in (-.3, .3):
        for y in (-.55, .55):
            for z in (.25, .5):
                box((.235, .235, .06), (x, y, z), 'black', 0)
    beam((0, .9, 1.2), (0, 1.15, .75), .08, 'black')


def borboleta():
    box((.16, .16, .95), (0, 0, .95), 'dark', .05)
    sph(.15, (0, 0, 1.52), 'dark')
    eyes(.07, 1.55, -.13, .07)
    chain([(-.05, 0, 1.62), (-.2, 0, 1.9), (-.3, 0, 2.0)], .03, 'dark')
    chain([(.05, 0, 1.62), (.2, 0, 1.9), (.3, 0, 2.0)], .03, 'dark')
    sph(.05, (-.3, 0, 2.0), 'dark')
    sph(.05, (.3, 0, 2.0), 'dark')
    up = [(.08, 1.0), (.95, 1.5), (1.12, 1.05), (.75, .78), (.08, .85)]
    low = [(.08, .8), (.62, .66), (.72, .26), (.35, .24), (.08, .52)]
    for s in (-1, 1):
        prism([(s * x, z) for x, z in (up if s > 0 else up[::-1])], .06, (0, .02, 0), 'orange')
        prism([(s * x, z) for x, z in (low if s > 0 else low[::-1])], .06, (0, .02, 0), 'purple')
        disc(.13, (s * .7, -.03, 1.15), 'yellow', depth=.03)
        disc(.08, (s * .9, -.03, 1.35), 'white', depth=.03)
        disc(.1, (s * .45, -.03, .45), 'pink', depth=.03)


def tartaruga():
    hemi(.75, (0, .05, .25), 'dgreen', scale=(1, 1.15, .75))
    for x, y in ((0, -.1), (-.3, .25), (.3, .25), (-.3, -.35), (.3, -.35), (0, .45)):
        box((.22, .22, .06), (x, y, .25 + .48 * math.sqrt(max(0, 1 - (x / .75) ** 2 - ((y - .05) / .86) ** 2))), 'green', .02)
    box((1.5, 1.7, .12), (0, .05, .22), 'lime', .05)
    box((.42, .5, .4), (0, -.95, .42), 'lime', .08)
    eyes(.12, .5, -1.2, .1)
    arc(0, .4, .1, 210, 330, -1.21, .03, 'dgreen', n=4)
    leg4(.5, .45, .26, .28, 'lime')
    box((.12, .25, .1), (0, .95, .2), 'lime', .02)


def lagarto():
    box((.55, 1.4, .34), (0, .1, .3), 'green', .08)
    box((.5, .6, .32), (0, -.85, .34), 'green', .07)
    box((.42, .2, .16), (0, -1.2, .29), 'lime', .04)
    for x in (-.14, .14):
        box((.14, .14, .12), (x, -.92, .53), 'green', .03)
        eye(x, .55, -1.0, .1)
    chain([(0, .8, .3), (.12, 1.25, .25), (.35, 1.6, .2), (.6, 1.75, .17)], .2, 'green', .22)
    for x in (-.42, .42):
        for y in (-.45, .45):
            box((.4, .17, .14), (x, y, .14), 'green', .03)
            box((.12, .2, .05), (x * 1.4, y - .05, .025), 'dgreen', .01)
    for y in (-.3, .05, .4):
        box((.2, .18, .04), (0, y, .48), 'dgreen', .01)


def galinha():
    box((.9, 1.0, .9), (0, .1, .72), 'white', .12)
    box((.6, .58, .6), (0, -.32, 1.42), 'white', .08)
    for i, x in enumerate((-.13, 0, .13)):
        box((.11, .16, .2 + .06 * (i == 1)), (x, -.3, 1.8 + .03 * (i == 1)), 'red', .03)
    box((.24, .26, .15), (0, -.72, 1.38), 'yellow', .04)
    box((.13, .1, .2), (0, -.66, 1.16), 'red', .03)
    eyes(.17, 1.53, -.62, .12)
    for x in (-.5, .5):
        box((.12, .62, .46), (x, .12, .74), 'offwhite', .04)
    for i, a in enumerate((-.35, 0, .35)):
        box((.16, .2, .5), (a * .5, .6, 1.25), 'white', .04, rot=(-.5, a, 0))
    for x in (-.18, .18):
        box((.07, .07, .3), (x, .05, .15), 'orange', .01)
        box((.2, .3, .05), (x, -.05, .025), 'orange', .01)


def preguica():
    cyl(.1, 2.4, (0, 0, 2.05), 'brown', n=8, rot=(0, PI / 2, 0))
    for x in (-.55, -.3, .4, .7):
        box((.12, .12, .12), (x, 0, 2.17), 'dgreen', .03)
    for x in (-.36, .36):
        box((.2, .22, .72), (x, 0, 1.62), 'sand', .05)
        box((.2, .12, .1), (x, -.08, 1.98), 'cream', .02)
    box((.85, .7, .95), (0, .05, 1.15), 'sand', .14)
    box((.7, .5, .58), (0, -.4, 1.35), 'sand', .1)
    box((.56, .04, .42), (0, -.66, 1.32), 'cream', .05)
    for s in (-1, 1):
        box((.2, .03, .12), (s * .15, -.685, 1.37), 'brown', .02, rot=(0, s * .35, 0))
        eye(s * .14, 1.39, -.69, .08)
    box((.12, .04, .08), (0, -.7, 1.24), 'black', .02)
    arc(0, 1.24, .1, 210, 330, -.69, .025, 'dbrown', n=4)
    for x in (-.24, .24):
        box((.2, .22, .45), (x, 0, .5), 'sand', .05)
        box((.2, .12, .08), (x, -.08, .3), 'cream', .02)


def lobo():
    box((.85, 1.3, .75), (0, .2, .78), 'midgrey', .08)
    box((.6, .05, .55), (0, -.46, .75), 'offwhite', .04)
    leg4(.28, .4, .45, .2, 'midgrey', foot=None)
    box((.75, .7, .7), (0, -.62, 1.38), 'midgrey', .07)
    box((.4, .34, .26), (0, -1.12, 1.2), 'offwhite', .05)
    box((.15, .06, .1), (0, -1.3, 1.28), 'black', .02)
    eyes(.19, 1.5, -.98, .13)
    for s in (-1, 1):
        prism([(-.14, 0), (.14, 0), (0, .3)], .14, (s * .23, -.6, 1.72), 'midgrey')
        prism([(-.07, 0), (.07, 0), (0, .17)], .02, (s * .23, -.68, 1.75), 'pink')
    box((.22, .5, .22), (0, .95, 1.05), 'midgrey', .05, rot=(.7, 0, 0))
    box((.18, .16, .14), (0, 1.15, 1.28), 'offwhite', .03, rot=(.7, 0, 0))


# Lobos distintos da Defesa do Castelo: mesma base Blockie do lobo, com pelagem e acessorio proprios.
def lobo_variante(pelo, claro, orelha, extra):
    box((.85, 1.3, .75), (0, .2, .78), pelo, .08)
    box((.6, .05, .55), (0, -.46, .75), claro, .04)
    leg4(.28, .4, .45, .2, pelo, foot=None)
    box((.75, .7, .7), (0, -.62, 1.38), pelo, .07)
    box((.4, .34, .26), (0, -1.12, 1.2), claro, .05)
    box((.15, .06, .1), (0, -1.3, 1.28), 'black', .02)
    eyes(.19, 1.5, -.98, .13)
    for s in (-1, 1):
        prism([(-.14, 0), (.14, 0), (0, .3)], .14, (s * .23, -.6, 1.72), pelo)
        prism([(-.07, 0), (.07, 0), (0, .17)], .02, (s * .23, -.68, 1.75), orelha)
        # sobrancelhas bravas
        box((.2, .04, .06), (s * .19, -.99, 1.62), 'black', .01, rot=(0, s * .35, 0))
    box((.22, .5, .22), (0, .95, 1.05), pelo, .05, rot=(.7, 0, 0))
    box((.18, .16, .14), (0, 1.15, 1.28), claro, .03, rot=(.7, 0, 0))
    extra()


def bandana(col):
    def f():
        box((.8, .74, .12), (0, -.58, 1.0), col, .03)
        prism([(-.28, 0), (.28, 0), (0, -.32)], .06, (0, -.97, 1.0), col)
    return f


def tapa_olho():
    # tapa-olho no olho do lado visivel (+X) e tira descendo pela lateral da cabeca
    box((.3, .06, .28), (.19, -1.04, 1.5), 'black', .04)
    box((.05, .74, .07), (.39, -.62, 1.6), 'black', .01)


def topete_e_cachecol():
    for x, h in ((-.14, .22), (0, .3), (.14, .2)):
        box((.14, .14, h), (x, -.7, 1.73 + h / 2), 'white', .03)
    bandana('blue')()


def lobo_cinza():
    lobo_variante('dark', 'grey', 'pink', bandana('red'))


def lobo_marrom():
    lobo_variante('brown', 'cream', 'peach', tapa_olho)


def lobo_branco():
    lobo_variante('grey', 'white', 'lpink', topete_e_cachecol)


def ovelha():
    box((1.1, 1.3, .9), (0, .15, .85), 'white', .2)
    for x, y, z in ((-.35, -.2, 1.32), (.3, -.2, 1.32), (0, .2, 1.35), (-.35, .45, 1.3), (.35, .45, 1.3),
                    (-.6, 0, .95), (.6, 0, .95), (-.6, .45, .95), (.6, .45, .95)):
        sph(.25, (x, y, z), 'white')
    leg4(.3, .45, .45, .16, 'dark')
    box((.5, .48, .56), (0, -.68, 1.2), 'dark', .08)
    sph(.2, (0, -.6, 1.52), 'white')
    for s in (-1, 1):
        box((.3, .12, .12), (s * .35, -.62, 1.32), 'dark', .03, rot=(0, s * .3, 0))
        box((.13, .03, .13), (s * .12, -.935, 1.24), 'white', .02)
        box((.06, .02, .08), (s * .12, -.955, 1.23), 'black', 0)
    box((.12, .03, .06), (0, -.935, 1.05), 'pink', .01)


def formiga():
    sph(.4, (0, .62, .48), 'dark', scale=(1, 1.25, .9))
    sph(.22, (0, .05, .5), 'dark', scale=(1, 1.3, 1))
    sph(.33, (0, -.45, .62), 'dark')
    eyes(.14, .7, -.75, .12)
    arc(0, .55, .1, 210, 330, -.76, .03, 'black', n=4)
    for s in (-1, 1):
        chain([(s * .1, -.6, .9), (s * .3, -.85, 1.25), (s * .38, -1.0, 1.25)], .04, 'dark')
        for y in (-.15, .05, .25):
            chain([(s * .1, y, .5), (s * .5, y * 1.6, .62), (s * .72, y * 2.2, .02)], .05, 'dark')


def pombo():
    box((.7, 1.05, .7), (0, .1, 1.0), 'white', .12)
    box((.48, .46, .46), (0, -.42, 1.5), 'white', .08)
    box((.12, .24, .1), (0, -.75, 1.46), 'gold', .03)
    eyes(.13, 1.58, -.66, .1)
    for s in (-1, 1):
        prism([(0, 0), (.95, .45), (1.15, .75), (.85, .72), (.2, .32)], .5, (s * .3, .1, 1.05), 'offwhite',
              rot=(0, 0, 0) if s > 0 else (0, 0, PI))
        for i in range(3):
            box((.28, .5, .05), (s * (.75 + .17 * i), .1, 1.4 + .1 * i), 'white', .02, rot=(0, -s * .45, 0))
    box((.38, .45, .08), (0, .75, 1.0), 'offwhite', .02, rot=(.3, 0, 0))
    chain([(.04, -.85, 1.44), (.25, -.95, 1.3), (.45, -1.0, 1.18)], .03, 'dgreen')
    for i, (x, z) in enumerate(((.15, 1.39), (.28, 1.3), (.38, 1.22))):
        box((.12, .05, .07), (x, -.95 - .02 * i, z - .05), 'green', .01, rot=(0, .6, 0))
    for x in (-.12, .12):
        box((.06, .06, .25), (x, .05, .55), 'pink', .01)


def baleia():
    box((1.25, 2.0, 1.0), (0, .1, .6), 'blue', .25)
    box((1.0, .05, .4), (0, -.93, .32), 'sky', .08)
    box((.9, 1.6, .08), (0, .1, .1), 'sky', .03)
    eyes(.36, .82, -.92, .14)
    arc(0, .58, .3, 210, 330, -.93, .04, 'dblue')
    for s in (-1, 1):
        box((.35, .3, .08), (s * .72, -.1, .3), 'dblue', .02, rot=(0, s * .5, 0))
        box((.55, .3, .08), (s * .3, 1.35, 1.0), 'blue', .02, rot=(0, -s * .45, 0))
    box((.3, .5, .3), (0, 1.15, .82), 'blue', .05, rot=(-.4, 0, 0))
    for x, z, r in ((0, 1.25, .1), (0, 1.45, .12), (-.16, 1.6, .1), (.16, 1.6, .1), (-.26, 1.5, .08), (.26, 1.5, .08)):
        sph(r, (x, -.25, z), 'sky')


def cobra():
    torus(.58, .19, (0, .1, .19), 'green')
    torus(.4, .17, (0, .1, .5), 'green')
    box((.28, .3, .55), (0, -.22, .85), 'green', .08)
    box((.46, .55, .3), (0, -.45, 1.15), 'green', .08)
    eyes(.13, 1.21, -.73, .11)
    for s in (-1, 1):
        beam((0, -.75, 1.03), (s * .06, -.95, 1.0), .03, 'red')
    for a in range(0, 360, 45):
        box((.1, .1, .04), (.58 * math.cos(math.radians(a)), .1 + .58 * math.sin(math.radians(a)), .37), 'yellow', .01)
    box((.2, .05, .3), (0, -.375, .85), 'lime', .02)


def mosquito():
    sph(.18, (0, .05, 1.0), 'dark')
    box((.18, .75, .18), (0, .45, .88), 'midgrey', .06, rot=(.35, 0, 0))
    for y in (.3, .5, .7):
        box((.2, .05, .2), (0, y, .92 - (y - .3) * .35), 'dark', .02, rot=(.35, 0, 0))
    sph(.14, (0, -.25, 1.06), 'dark')
    for s in (-1, 1):
        sph(.075, (s * .09, -.34, 1.1), 'red')
        box((.75, .28, .03), (s * .45, .1, 1.25), 'sky', .02, rot=(0, -s * .35, 0))
        for y in (-.1, .05, .2):
            chain([(s * .1, y, .95), (s * .55, y * 2, 1.1), (s * .8, y * 3, .02)], .03, 'dark')
    beam((0, -.35, 1.0), (0, -.75, .7), .025, 'dark')


def tubarao():
    box((.85, 1.9, .78), (0, .1, .7), 'steel', .2)
    box((.75, 1.6, .1), (0, -.05, .33), 'white', .04)
    box((.7, .05, .32), (0, -.85, .48), 'white', .06)
    eyes(.3, .92, -.86, .13)
    box((.42, .04, .06), (0, -.87, .55), 'dark', .02)
    for x in (-.15, 0, .15):
        prism([(-.04, 0), (.04, 0), (0, -.08)], .02, (x, -.885, .53), 'white')
    prism([(-.3, 0), (.3, 0), (.15, .55)], .12, (0, .15, 1.05), 'steel', rot=(0, 0, PI / 2))
    for s in (-1, 1):
        box((.45, .35, .07), (s * .5, -.2, .45), 'steel', .02, rot=(0, s * .5, 0))
    box((.22, .45, .3), (0, 1.2, .75), 'steel', .04)
    prism([(0, -.1), (.12, .1), (.0, .65), (-.08, .55)], .1, (0, 1.4, .75), 'steel', rot=(0, 0, PI / 2))
    prism([(0, .1), (.12, -.1), (0, -.45), (-.08, -.35)], .1, (0, 1.4, .72), 'steel', rot=(0, 0, PI / 2))


# ── OBJETOS ───────────────────────────────────────────────────────────────

def bola(at=(0, 0, .8), r=.8):
    sph(r, at, 'white', seg=14, rings=9)
    dirs = [(0, -1, .15), (.75, -.6, .35), (-.75, -.6, .35), (0, -.35, .95), (.65, -.55, -.55), (-.65, -.55, -.55),
            (.95, .2, .2), (-.95, .2, .2), (0, .5, .85)]
    for d in dirs:
        d = Vector(d).normalized()
        o = cyl(r * .3, .06, tuple(Vector(at) + d * r * .97), 'black', n=5)
        orient(o, d)


def dado():
    box((1, 1, 1), (0, 0, .5), 'white', .12)
    pip = lambda loc, rot: cyl(.085, .04, loc, 'black', n=10, rot=rot)
    f = (PI / 2, 0, 0)
    for x, z in ((-.26, .24), (.26, .24), (0, .5), (-.26, .76), (.26, .76)):
        pip((x, -.505, z), f)
    for y, z in ((-.26, .24), (0, .5), (.26, .76)):
        pip((.505, y, z), (0, PI / 2, 0))
    pip((0, 0, 1.005), None)


def bota():
    box((.48, .52, .95), (0, .18, .7), 'brown', .06)
    box((.48, 1.0, .38), (0, -.1, .25), 'brown', .12)
    box((.52, 1.06, .09), (0, -.1, .045), 'dbrown', .02)
    box((.5, .32, .14), (0, .36, .1), 'dbrown', .02)
    box((.54, .58, .12), (0, .18, 1.14), 'wood', .03)
    for z in (.55, .72, .89):
        box((.3, .03, .04), (0, -.085, z), 'cream', .01)
    box((.36, .05, .5), (0, -.08, .72), 'dbrown', .03)


def mala():
    box((1.35, .48, .95), (0, 0, .58), 'orange', .07)
    for x in (-.4, .4):
        box((.13, .5, .97), (x, 0, .58), 'dbrown', .02)
    box((1.37, .5, .07), (0, 0, .58), 'dbrown', .02)
    chain([(-.22, 0, 1.05), (-.22, 0, 1.25), (.22, 0, 1.25), (.22, 0, 1.05)], .07, 'dark')
    box((.14, .04, .12), (0, -.255, .85), 'gold', .02)
    for x in (-.55, .55):
        cyl(.07, .05, (x, 0, .07), 'dark', n=8, rot=(0, PI / 2, 0))
    for x in (-.65, .65):
        for z in (.13, 1.03):
            box((.1, .5, .1), (x, 0, z), 'gold', .02)


def sapato():
    box((.48, 1.12, .32), (0, 0, .24), 'dbrown', .12)
    box((.46, .45, .25), (0, .3, .45), 'dbrown', .08)
    box((.3, .36, .04), (0, .28, .58), 'black', .01)
    box((.52, 1.16, .08), (0, 0, .04), 'black', .02)
    box((.44, .26, .12), (0, .42, .1), 'black', .02)
    box((.3, .2, .05), (0, -.05, .41), 'brown', .02, rot=(.4, 0, 0))
    for y in (-.12, .0):
        box((.24, .04, .03), (0, y, .43 + (.0 - y) * .3), 'cream', .005)


def tenis():
    box((.56, 1.2, .16), (0, 0, .08), 'white', .05)
    box((.5, 1.05, .38), (0, .03, .35), 'blue', .12)
    box((.5, .38, .26), (0, -.38, .28), 'white', .08)
    box((.44, .4, .3), (0, .32, .58), 'blue', .08)
    box((.3, .25, .06), (0, -.05, .55), 'white', .02, rot=(.35, 0, 0))
    for i, y in enumerate((-.2, -.07, .06)):
        box((.32, .04, .04), (0, y, .53 + .04 * i), 'white', .005)
    prism([(-.2, -.06), (.15, .1), (.25, .06), (-.1, -.12)], .02, (.26, 0, .32), 'red', rot=(0, 0, PI / 2))
    prism([(-.2, -.06), (.15, .1), (.25, .06), (-.1, -.12)], .02, (-.26, 0, .32), 'red', rot=(0, 0, PI / 2))
    box((.2, .08, .2), (0, .56, .62), 'red', .03)


def caneta():
    g = len(parts)
    cyl(.1, 1.1, (0, 0, .75), 'blue', n=10)
    cyl(.1, .14, (0, 0, .13), 'dark', n=10)
    cyl(.1, .14, (0, 0, 0), 'midgrey', n=10, r2=.03)
    cyl(.03, .07, (0, 0, -.1), 'black', n=6)
    cyl(.115, .5, (0, 0, 1.4), 'dblue', n=10)
    box((.05, .05, .42), (0, -.13, 1.36), 'grey', .015)
    rotate_group(parts[g:], (0, .6, 0))


def caderno():
    box((1.0, .16, 1.3), (.05, 0, .65), 'cream', .02)
    box((1.0, .05, 1.32), (.05, -.1, .66), 'red', .02)
    box((1.0, .05, 1.32), (.05, .1, .66), 'red', .02)
    for z in (.15, .32, .49, .66, .83, 1.0, 1.17):
        torus(.08, .02, (-.45, 0, z), 'grey', rot=(0, PI / 2, 0), seg=10, mseg=4)
    box((.6, .03, .3), (.1, -.135, .95), 'white', .01)
    for z in (1.0, .9):
        box((.42, .02, .03), (.1, -.152, z), 'midgrey', 0)
    box((.08, .03, .4), (.42, -.135, .4), 'dred', 0)


def telefone():
    box((.72, .1, 1.4), (0, 0, .72), 'dark', .06)
    box((.62, .02, 1.12), (0, -.055, .74), 'sky', .01)
    cols = ['red', 'yellow', 'green', 'purple', 'orange', 'blue', 'pink', 'teal', 'lime']
    for i, c in enumerate(cols):
        box((.12, .02, .12), (-.18 + .18 * (i % 3), -.07, 1.12 - .18 * (i // 3)), c, .02)
    box((.2, .02, .03), (0, -.07, .25), 'white', .01)
    cyl(.025, .02, (0, -.06, 1.36), 'black', n=8, rot=(PI / 2, 0, 0))


def bicicleta():
    for x in (-.8, .8):
        torus(.46, .055, (x, 0, .5), 'dark', rot=(PI / 2, 0, 0), seg=16)
        cyl(.06, .12, (x, 0, .5), 'grey', n=8, rot=(PI / 2, 0, 0))
        for a in (0, 45, 90, 135):
            c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
            beam((x - .43 * c, 0, .5 - .43 * s), (x + .43 * c, 0, .5 + .43 * s), .015, 'grey')
    red = 'red'
    rear, ped, seat, head, front = (-.8, 0, .5), (0, 0, .45), (-.25, 0, 1.1), (.55, 0, 1.12), (.8, 0, .5)
    for a, b in ((rear, ped), (ped, seat), (seat, rear), (seat, head), (head, ped), (head, front)):
        beam(a, b, .08, red)
    beam(seat, (-.3, 0, 1.22), .06, 'grey')
    box((.36, .16, .08), (-.32, 0, 1.26), 'dark', .03)
    beam(head, (.5, 0, 1.38), .06, 'grey')
    box((.08, .55, .07), (.5, 0, 1.4), 'dark', .02)
    cyl(.12, .06, (0, 0, .45), 'grey', n=10, rot=(PI / 2, 0, 0))
    box((.16, .08, .05), (.08, -.1, .3), 'dark', .02)


def cola():
    cyl(.38, 1.0, (0, 0, .5), 'white', n=14)
    cyl(.39, .45, (0, 0, .5), 'orange', n=14)
    box((.36, .03, .2), (0, -.385, .52), 'white', .02)
    cyl(.38, .12, (0, 0, 1.03), 'white', n=14, r2=.2)
    cyl(.17, .3, (0, 0, 1.22), 'orange', n=12)
    cyl(.1, .25, (0, 0, 1.48), 'orange', n=10, r2=.03)


def luva():
    box((.78, .3, .72), (0, 0, .75), 'teal', .1)
    for i, (x, h) in enumerate(((-.27, .48), (-.09, .58), (.09, .55), (.27, .45))):
        box((.17, .28, h), (x, 0, 1.08 + h / 2), 'teal', .07)
    box((.2, .28, .45), (-.45, 0, .85), 'teal', .07, rot=(0, .7, 0))
    box((.82, .34, .3), (0, 0, .25), 'white', .06)
    for z in (.18, .32):
        box((.84, .36, .04), (0, 0, z), 'teal', .01)
    disc(.1, (.15, -.17, .7), 'white', depth=.02)


def boneca():
    sph(.6, (0, 0, .55), 'red', scale=(1, .9, 1))
    sph(.42, (0, 0, 1.3), 'red', scale=(1, .9, 1.05))
    disc(.27, (0, -.34, 1.28), 'cream', depth=.06)
    box((.36, .04, .1), (0, -.36, 1.48), 'hair', .02)
    eyes(.1, 1.3, -.37, .07)
    for s in (-1, 1):
        disc(.05, (s * .16, -.38, 1.2), 'pink', depth=.02)
    arc(0, 1.2, .06, 210, 330, -.38, .02, 'dred', n=4)
    disc(.35, (0, -.52, .55), 'cream', depth=.05)
    for a in range(0, 360, 60):
        disc(.08, (.15 * math.cos(math.radians(a)), -.56, .58 + .15 * math.sin(math.radians(a))), 'yellow', depth=.03)
    disc(.07, (0, -.57, .58), 'dred', depth=.03)
    for s in (-1, 1):
        box((.06, .03, .2), (s * .12, -.56, .3), 'dgreen', .01, rot=(0, s * .5, 0))
    box((1.0, .9, .1), (0, 0, .05), 'dred', .05)


def mapa():
    g = len(parts)
    w = .55
    for i, x in enumerate((-w, 0, w)):
        o = box((w, .04, 1.1), (x, 0, .6), 'cream', .01)
        o.rotation_euler = (0, 0, .25 if i % 2 == 0 else -.25)
    for x, z, sx, sz, c in ((-.6, .8, .3, .25, 'green'), (-.45, .4, .2, .2, 'green'), (.05, .9, .25, .2, 'green'),
                            (.55, .35, .3, .3, 'green'), (.1, .35, .35, .15, 'water'), (.5, .85, .2, .15, 'water')):
        o = box((sx, .02, sz), (x, -.04 - .06 * (1 - abs(x) / .6), z), c, .01)
        o.rotation_euler = (0, 0, .25 if x < -.27 or x > .27 else -.25)
    for (x, z) in ((-.55, .25), (-.35, .55), (-.1, .65), (.15, .55), (.35, .65)):
        box((.06, .02, .04), (x, -.11, z), 'red', 0)
    for a in (.7, -.7):
        box((.18, .03, .045), (.52, -.08, .62), 'red', 0, rot=(0, a, -.25))


def pua():
    cyl(.09, 1.1, (0, 0, 1.6), 'wood', n=8, rot=(0, PI / 2, 0))
    for x in (-.55, .55):
        cyl(.1, .06, (x, 0, 1.6), 'brown', n=8, rot=(0, PI / 2, 0))
    cyl(.05, 1.0, (0, 0, 1.05), 'steel', n=8)
    for i in range(10):
        z = .12 + i * .055
        box((.24, .05, .03), (0, 0, z), 'grey', .005, rot=(0, .25, i * .65))
    cyl(.06, .14, (0, 0, .05), 'grey', n=8, r2=.005, rot=(PI, 0, 0))


def pente():
    box((1.5, .1, .28), (0, 0, .95), 'orange', .04)
    for i in range(15):
        x = -.65 + i * (1.3 / 14)
        box((.045, .08, .5), (x, 0, .58), 'orange', .01)
    box((1.3, .02, .05), (0, -.06, 1.0), 'yellow', 0)


def lapis():
    g = len(parts)
    cyl(.14, 1.2, (0, 0, .8), 'yellow', n=6)
    cyl(.14, .3, (0, 0, .05), 'lwood', n=6, r2=.04, rot=(PI, 0, 0))
    cyl(.045, .1, (0, 0, -.13), 'dark', n=6, r2=.005, rot=(PI, 0, 0))
    cyl(.15, .14, (0, 0, 1.47), 'grey', n=10)
    for z in (1.43, 1.51):
        cyl(.155, .02, (0, 0, z), 'midgrey', n=10)
    cyl(.14, .2, (0, 0, 1.64), 'pink', n=10, bev=.03)
    rotate_group(parts[g:], (0, .7, 0))


def onibus():
    box((1.05, 2.6, 1.05), (0, 0, .8), 'yellow', .1)
    box((1.07, 2.62, .1), (0, 0, .55), 'dark', .02)
    box((1.0, .05, .5), (0, -1.305, 1.0), 'navy', .03)
    for x in (-.53, .53):
        for y in (-.85, -.4, .05, .5, .95):
            box((.03, .35, .35), (x, y, 1.05), 'navy', .02)
    box((.5, .04, .14), (0, -1.31, 1.35), 'dark', .02)
    for x in (-.35, .35):
        box((.16, .04, .12), (x, -1.31, .55), 'white', .02)
    box((1.1, .14, .16), (0, -1.32, .35), 'dark', .03)
    for x in (-.5, .5):
        for y in (-.8, .85):
            cyl(.25, .22, (x, y, .28), 'dark', n=12, rot=(0, PI / 2, 0))
            cyl(.11, .24, (x, y, .28), 'grey', n=8, rot=(0, PI / 2, 0))
    box((.08, .3, .08), (-.6, -1.05, 1.15), 'dark', .02)


def robo():
    box((.95, .8, .78), (0, 0, 1.65), 'steel', .08)
    for x in (-.22, .22):
        box((.22, .05, .18), (x, -.41, 1.72), 'teal', .03)
    for x in (-.24, -.08, .08, .24):
        box((.08, .04, .14), (x, -.42, 1.45), 'dark', .01)
    cyl(.035, .3, (0, 0, 2.18), 'grey', n=6)
    sph(.08, (0, 0, 2.35), 'red')
    for x in (-.52, .52):
        cyl(.12, .08, (x, 0, 1.65), 'grey', n=10, rot=(0, PI / 2, 0))
    box((.3, .3, .1), (0, 0, 1.22), 'grey', .02)
    box((1.05, .7, .85), (0, 0, .78), 'bluegrey', .08)
    box((.55, .04, .45), (0, -.36, .82), 'dark', .03)
    for x, c in ((-.15, 'red'), (0, 'yellow'), (.15, 'green')):
        cyl(.05, .03, (x, -.39, .9), c, n=8, rot=(PI / 2, 0, 0))
    box((.36, .03, .05), (0, -.39, .72), 'teal', 0)
    for s in (-1, 1):
        box((.18, .22, .65), (s * .65, 0, .85), 'steel', .05)
        box((.24, .24, .16), (s * .65, 0, .45), 'grey', .04)
        box((.26, .3, .36), (s * .25, 0, .2), 'steel', .05)


def relogio(at=(0, 0, 0)):
    ax, ay, az = at
    cyl(.7, .35, (ax, ay, az + .85), 'red', n=16, rot=(PI / 2, 0, 0), bev=.04)
    cyl(.58, .04, (ax, ay - .17, az + .85), 'white', n=16, rot=(PI / 2, 0, 0))
    for a in range(0, 360, 30):
        r = .48
        s = (.05, .02, .11) if a % 90 == 0 else (.03, .02, .06)
        box(s, (ax + r * math.sin(math.radians(a)), ay - .2, az + .85 + r * math.cos(math.radians(a))), 'dark', 0,
            rot=(0, math.radians(a), 0))
    beam((ax, ay - .21, az + .85), (ax - .2, ay - .21, az + 1.08), .06, 'black', .02)
    beam((ax, ay - .21, az + .85), (ax + .3, ay - .21, az + 1.12), .045, 'black', .02)
    cyl(.05, .03, (ax, ay - .22, az + .85), 'red', n=8, rot=(PI / 2, 0, 0))
    for s in (-1, 1):
        hemi(.22, (ax + s * .42, ay, az + 1.48), 'gold', scale=(1, 1, .8))
        o = box((.06, .06, .2), (ax + s * .35, ay, az + 1.4), 'dark', .01)
        o.rotation_euler = (0, s * .6, 0)
        box((.08, .08, .2), (ax + s * .4, ay, az + .12), 'dark', .02, rot=(0, -s * .4, 0))
    box((.08, .08, .2), (ax, ay, az + 1.62), 'dark', .02)
    box((.3, .08, .06), (ax, ay, az + 1.72), 'dark', .02)


def magica():
    g = len(parts)
    cyl(.07, 1.5, (0, 0, .75), 'black', n=8)
    cyl(.075, .35, (0, 0, 1.4), 'white', n=8)
    rotate_group(parts[g:], (0, .6, 0), (0, 0, .2))
    for (x, z, r) in ((.85, 1.5, .22), (1.2, 1.1, .14), (.45, 1.75, .12), (1.15, 1.75, .1)):
        prism(star_pts(r), .08, (x, 0, z), 'yellow')


def bussola():
    cyl(.8, .28, (0, 0, .85), 'gold', n=20, rot=(PI / 2, 0, 0), bev=.04)
    cyl(.68, .04, (0, -.13, .85), 'cream', n=20, rot=(PI / 2, 0, 0))
    for a in range(0, 360, 45):
        L = .14 if a % 90 == 0 else .07
        box((.035, .02, L), (.55 * math.sin(math.radians(a)), -.155, .85 + .55 * math.cos(math.radians(a))), 'dark', 0,
            rot=(0, math.radians(a), 0))
    prism([(-.1, 0), (0, .5), (.1, 0)], .04, (0, -.18, .85), 'red')
    prism([(-.1, 0), (.1, 0), (0, -.5)], .04, (0, -.18, .85), 'grey')
    cyl(.06, .04, (0, -.21, .85), 'gold', n=8, rot=(PI / 2, 0, 0))
    torus(.16, .05, (0, 0, 1.78), 'gold', rot=(PI / 2, 0, 0), seg=12, mseg=5)
    box((.16, .16, .14), (0, 0, 1.66), 'gold', .03)


def ancora():
    c = 'navy'
    box((.17, .17, 1.35), (0, 0, .95), c, .03)
    torus(.2, .06, (0, 0, 1.82), c, rot=(PI / 2, 0, 0), seg=12, mseg=5)
    box((.9, .15, .15), (0, 0, 1.45), c, .03)
    for x in (-.47, .47):
        sph(.09, (x, 0, 1.45), c)
    pts = [(-.68, 0, .7), (-.6, 0, .45), (-.42, 0, .27), (-.2, 0, .17), (0, 0, .15), (.2, 0, .17), (.42, 0, .27),
           (.6, 0, .45), (.68, 0, .7)]
    chain(pts, .15, c)
    for s in (-1, 1):
        prism([(-.17, 0), (.17, 0), (0, .3)], .15, (s * .68, 0, .68), c, rot=(0, s * .35, 0))
    sph(.13, (0, 0, .14), c)


def aviao():
    cyl(.3, 2.0, (0, 0, .9), 'white', n=12, rot=(PI / 2, 0, 0))
    cyl(.3, .5, (0, -1.25, .9), 'white', n=12, r2=.05, rot=(PI / 2, 0, 0))
    cyl(.3, .6, (0, 1.3, .98), 'white', n=12, r2=.08, rot=(-PI / 2, 0, 0))
    box((.42, .1, .16), (0, -1.22, 1.06), 'navy', .03, rot=(-.35, 0, 0))
    box((3.0, .55, .08), (0, -.05, .8), 'blue', .03)
    box((1.2, .3, .07), (0, 1.45, 1.0), 'blue', .02)
    prism([(0, 0), (.55, 0), (.75, .6), (.45, .6)], .08, (0, 1.05, 1.05), 'blue', rot=(0, 0, PI / 2))
    for s in (-1, 1):
        cyl(.13, .45, (s * .75, -.15, .62), 'grey', n=10, rot=(PI / 2, 0, 0))
        for y in (-.7, -.35, 0, .35, .7):
            box((.04, .14, .12), (s * .29, y, 1.0), 'navy', .02)
    box((.04, 1.8, .06), (.3, 0, .82), 'blue', 0)
    box((.04, 1.8, .06), (-.3, 0, .82), 'blue', 0)


def pessego():
    sph(.62, (0, 0, .62), 'peach', scale=(1.05, 1, 1), seg=14, rings=8)
    for i in range(9):
        a = math.radians(-40 + i * 13)
        box((.035, .04, .17), (0, -.63 * math.cos(a), .62 + .63 * math.sin(a)), 'red', 0, rot=(a, 0, 0))
    box((.06, .06, .22), (0, 0, 1.28), 'brown', .01)
    prism([(0, 0), (.25, .12), (.5, .1), (.3, -.05)], .05, (.03, 0, 1.25), 'green', rot=(0, -.3, 0))
    prism([(0, 0), (-.2, .15), (-.38, .12), (-.22, -.03)], .05, (-.03, 0, 1.25), 'dgreen', rot=(0, .2, 0))


def canela():
    for x, z in ((-.2, .18), (.2, .18), (0, .5)):
        tube(.18, .1, 1.7, (x, 0, z), 'brown', n=12, rot=(0, PI / 2, .25))
        cyl(.1, 1.68, (x, 0, z), 'dbrown', n=8, rot=(0, PI / 2, .25))
    for dx in (-.25, .25):
        torus(.37, .035, (dx, -dx * .25, .32), 'cream', rot=(0, PI / 2, .25), seg=12, mseg=4)


def agua(at=(0, 0, 0), s=1.0, col='water', shine=True):
    ax, ay, az = at
    sph(.55 * s, (ax, ay, az + .55 * s), col, seg=14, rings=8)
    cyl(.53 * s, .95 * s, (ax, ay, az + 1.02 * s), col, n=14, r2=.0)
    if shine:
        box((.1 * s, .05 * s, .25 * s), (ax - .25 * s, ay - .48 * s, az + .72 * s), 'white', .02, rot=(0, -.4, 0))
        box((.08 * s, .05 * s, .08 * s), (ax - .3 * s, ay - .45 * s, az + .45 * s), 'white', .02)


def barraco():
    for i, (x, c) in enumerate(((-.6, 'wood'), (-.4, 'brown'), (-.2, 'lwood'), (0, 'wood'), (.2, 'brown'), (.4, 'lwood'), (.6, 'wood'))):
        box((.2, 1.0, .95 + .06 * (i % 2)), (x, 0, .48), c, .02)
    box((.3, .05, .6), (-.25, -.52, .3), 'dbrown', .02)
    box((.3, .05, .28), (.35, -.52, .6), 'navy', .02)
    for z in (.6,):
        box((.34, .06, .04), (.35, -.54, z), 'wood', 0)
    box((.45, .04, .3), (.15, -.53, .22), 'midgrey', .01, rot=(0, .15, 0))
    roof = box((1.7, 1.35, .07), (0, 0, 1.12), 'steel', .01)
    roof.rotation_euler = (.18, 0, 0)
    for x in (-.6, -.3, 0, .3, .6):
        o = box((.05, 1.36, .03), (x, 0, 1.16), 'grey', 0)
        o.rotation_euler = (.18, 0, 0)
    box((.2, .2, .2), (.55, .3, 1.2), 'midgrey', .02)


def escola():
    box((2.4, 1.0, 1.1), (0, 0, .55), 'red', .04)
    box((2.45, 1.05, .12), (0, 0, 1.12), 'white', .02)
    box((.8, 1.05, 1.6), (0, -.02, .8), 'cream', .04)
    prism([(-.5, 0), (.5, 0), (0, .45)], 1.05, (0, -.02, 1.6), 'dred')
    disc(.2, (0, -.56, 1.25), 'white', depth=.05)
    beam((0, -.6, 1.25), (0, -.6, 1.38), .03, 'dark')
    beam((0, -.6, 1.25), (.1, -.6, 1.25), .03, 'dark')
    box((.36, .05, .55), (0, -.54, .28), 'brown', .02)
    for x in (-.85, -.55, .55, .85):
        for z in (.35, .78):
            box((.22, .04, .24), (x, -.51, z), 'sky', .02)
    box((.04, .04, .7), (0, -.02, 2.35), 'grey', .01)
    box((.35, .03, .22), (.18, -.02, 2.58), 'blue', .01)
    for x in (-.85, .85):
        box((.22, .04, .05), (x, -.53, 1.0), 'white', 0)


def oca():
    hemi(1.2, (0, 0, 0), 'sand', scale=(1, 1, .95), seg=16, rings=10)
    for z, r in ((.3, 1.15), (.6, 1.0), (.85, .76)):
        torus(r, .03, (0, 0, z), 'wood', seg=16, mseg=4)
    box((.45, .3, .6), (0, -1.05, .3), 'dbrown', .04)
    cyl(.14, .35, (0, 0, 1.25), 'wood', n=8, r2=.0)
    cyl(1.5, .06, (0, 0, .0), 'olive', n=18)


def pata():
    c = 'dbrown'
    disc(.4, (0, 0, .5), c, depth=.18, n=14).scale = (1.15, 1, .85)
    for x, z in ((-.5, 1.0), (-.18, 1.22), (.18, 1.22), (.5, 1.0)):
        disc(.17, (x, 0, z), c, depth=.18, n=10).scale = (1, 1, 1.2)


def mao(at=(0, 0, 0), col='skin'):
    ax, ay, az = at
    box((.8, .26, .72), (ax, ay, az + .75), col, .08)
    for x, h in ((-.27, .5), (-.09, .6), (.09, .58), (.27, .45)):
        box((.16, .22, h), (ax + x, ay, az + 1.08 + h / 2), col, .06)
        box((.11, .02, .1), (ax + x, ay - .12, az + 1.04 + h), 'lpink', .01)
    box((.18, .24, .48), (ax - .48, ay - .02, az + .85), col, .06, rot=(0, .65, 0))
    box((.66, .3, .28), (ax, ay, az + .26), 'blue', .05)


def pe():
    box((1.25, .5, .34), (.12, 0, .2), 'skin', .12)
    box((.45, .45, .85), (-.35, 0, .7), 'skin', .1)
    box((.3, .48, .25), (-.42, 0, .2), 'skin', .1)
    for i, (y, s) in enumerate(((-.17, .15), (-.04, .12), (.07, .11), (.16, .1), (.23, .09))):
        box((s * 1.2, s, s), (.75 - .03 * i, y, .26 - .02 * i), 'skin', .03)
        box((s * .5, s * .7, .02), (.79 - .03 * i, y, .26 - .02 * i + s / 2), 'lpink', 0)
    box((.5, .5, .1), (-.35, 0, 1.15), 'blue', .03)


def dedo():
    box((.7, .45, .6), (0, 0, .6), 'skin', .1)
    box((.18, .22, .75), (-.17, -.02, 1.25), 'skin', .07)
    box((.12, .03, .14), (-.17, -.14, 1.52), 'lpink', .02)
    for z in (.5, .62, .74):
        box((.38, .03, .03), (.1, -.23, z), 'skin2', 0)
    box((.4, .16, .14), (-.05, -.22, .82), 'skin', .05, rot=(0, -.25, 0))
    box((.62, .5, .3), (0, 0, .15), 'blue', .05)


def dente():
    box((.95, .72, .72), (0, 0, 1.05), 'white', .16)
    for x in (-.25, .25):
        cyl(.2, .6, (x, 0, .45), 'white', n=8, r2=.08, rot=(PI, 0, 0))
        cyl(.2, .1, (x, 0, .72), 'white', n=8)
    eyes(.2, 1.12, -.36, .12)
    arc(0, 1.0, .12, 210, 330, -.37, .035, 'dark', n=5)
    disc(.06, (-.33, -.37, .97), 'pink', depth=.02)
    disc(.06, (.33, -.37, .97), 'pink', depth=.02)
    box((.12, .03, .3), (.3, -.37, 1.25), 'sky', .02, rot=(0, .3, 0))


def lua():
    outer = circle_pts(0, 0, 1, n=12, a0=70, a1=290) + [(math.cos(math.radians(290)), math.sin(math.radians(290)))]
    inner = circle_pts(.42, 0, .8, n=10, a0=250, a1=110) + [(.42 + .8 * math.cos(math.radians(110)), .8 * math.sin(math.radians(110)))]
    prism(outer + inner, .4, (0, 0, 1.0), 'yellow')
    for x, z, r in ((-.65, 1.25, .1), (-.75, .8, .08), (-.45, .55, .07)):
        disc(r, (x, -.21, z), 'gold', depth=.02)
    for x, z, r in ((.75, 1.55, .14), (.95, .85, .1), (.5, .35, .08)):
        prism(star_pts(r), .06, (x, 0, z), 'gold')


def terra():
    sph(.85, (0, 0, .85), 'water', seg=16, rings=10)
    for d, s in (((-.3, -.85, .35), (.35, .2, .4)), ((.4, -.8, -.1), (.3, .18, .45)), ((.1, -.7, .65), (.3, .15, .25)),
                 ((-.55, -.5, -.45), (.25, .15, .25)), ((.85, -.2, .3), (.2, .25, .3)), ((-.8, -.1, .35), (.15, .2, .3)),
                 ((0, -.3, -.95), (.4, .3, .12))):
        d = Vector(d).normalized()
        o = sph(1, tuple(Vector((0, 0, .85)) + d * .8), 'green' if d.z > -.9 else 'white', scale=s)
        orient(o, d)
    sph(1, (0, 0, 1.68), 'white', scale=(.32, .32, .08))


def planeta():
    sph(.62, (0, 0, .8), 'sand', seg=14, rings=9)
    for z, c in ((.62, 'orange'), (.98, 'orange'), (.8, 'cream')):
        r = math.sqrt(max(.01, .62 ** 2 - (z - .8) ** 2)) + .01
        cyl(r, .09, (0, 0, z), c, n=14)
    tube(1.15, .82, .04, (0, 0, .8), 'gold', n=24, rot=(.35, -.25, 0))
    tube(.8, .72, .045, (0, 0, .8), 'cream', n=24, rot=(.35, -.25, 0))


def chuva():
    for x, y, z, r in ((-.5, 0, 1.3, .38), (0, 0, 1.45, .5), (.5, 0, 1.3, .38), (-.25, -.1, 1.15, .35), (.25, -.1, 1.15, .35)):
        sph(r, (x, y, z), 'grey', scale=(1, .8, .85))
    box((1.4, .7, .3), (0, 0, 1.08), 'grey', .12)
    for x, z in ((-.5, .55), (0, .35), (.5, .55), (-.25, .05), (.25, .1), (.0, .7)):
        agua((x, 0, z), .22, 'blue', shine=False)


def oceano():
    big = [(-1.3, 0), (1.3, 0), (1.3, .4), (1.0, .52), (.85, .78), (.82, 1.02), (.92, 1.2), (.78, 1.36), (.48, 1.46),
           (.12, 1.38), (-.2, 1.1), (-.55, .78), (-.95, .58), (-1.3, .5)]
    prism(big, .9, (0, .2, 0), 'blue')
    prism([(.48, 1.46), (.78, 1.36), (.92, 1.2), (.82, 1.05), (.7, 1.22), (.5, 1.3), (.25, 1.32)], .95, (0, .2, .02), 'white')
    small = [(-1.4, 0), (1.4, 0), (1.4, .3), (.9, .45), (.4, .32), (-.1, .48), (-.6, .32), (-1.0, .45), (-1.4, .32)]
    prism(small, .5, (0, -.55, 0), 'water')
    for x in (-1.0, -.1, .9):
        sph(.09, (x, -.8, .45), 'white')


def vulcao():
    cyl(1.35, 1.25, (0, 0, .62), 'brown', n=10, r2=.4)
    cyl(.42, .12, (0, 0, 1.25), 'dbrown', n=10)
    hemi(.36, (0, 0, 1.22), 'orange', scale=(1, 1, .5))
    for a, L in ((-.35, .75), (.1, .95), (.5, .6)):
        o = box((.16, .1, L), (math.sin(a) * .55, -math.cos(a) * .55 - .05, 1.25 - L * .42), 'red', .04)
        o.rotation_euler = (-.75 * math.cos(a), .75 * math.sin(a), 0)
    for x, z, r in ((0, 1.75, .3), (-.3, 2.05, .25), (.25, 2.2, .3), (0, 2.5, .22)):
        sph(r, (x, .1, z), 'midgrey')


def pipoca():
    cyl(.55, 1.1, (0, 0, .55), 'white', n=12, r2=.72)
    for i in range(6):
        a = 2 * PI * i / 6 + PI / 12
        o = box((.2, .04, 1.08), (.63 * math.sin(a), -.63 * math.cos(a), .55), 'red', 0)
        o.rotation_euler = (math.atan2(.17, 1.1) * math.cos(a) * -1, math.atan2(.17, 1.1) * math.sin(a) * -1, a)
    cyl(.74, .08, (0, 0, 1.12), 'red', n=12)
    for x, y, z, r in ((0, 0, 1.35, .3), (-.38, -.15, 1.25, .22), (.38, -.15, 1.27, .22), (-.15, -.45, 1.22, .2),
                       (.2, -.42, 1.3, .2), (.05, .3, 1.38, .22), (-.35, .3, 1.28, .2), (.35, .3, 1.3, .2),
                       (-.12, -.15, 1.55, .18), (.2, .05, 1.6, .17), (-.25, .1, 1.5, .17)):
        sph(r, (x, y, z), 'cream' if (x + z) % .3 > .12 else 'yellow', seg=8, rings=5)


def pessoa(shirt, pants, hair='hair', skin='skin', shoes='dark', smile=True, z0=0.0, sleeves=None):
    for x in (-.14, .14):
        box((.22, .26, .45), (x, 0, z0 + .32), pants, .04)
        box((.24, .34, .12), (x, -.04, z0 + .06), shoes, .03)
    box((.64, .44, .6), (0, 0, z0 + .82), shirt, .06)
    for s in (-1, 1):
        box((.17, .22, .52), (s * .42, 0, z0 + .82), sleeves or shirt, .04)
        box((.16, .2, .14), (s * .42, 0, z0 + .5), skin, .03)
    box((.82, .74, .72), (0, 0, z0 + 1.5), skin, .09)
    for s in (-1, 1):
        box((.08, .18, .2), (s * .44, 0, z0 + 1.5), skin, .02)
    if hair:
        box((.86, .78, .2), (0, .02, z0 + 1.87), hair, .05)
        box((.86, .22, .5), (0, .3, z0 + 1.62), hair, .04)
        box((.86, .08, .12), (0, -.37, z0 + 1.77), hair, .02)
    eyes(.17, z0 + 1.52, -.37, .11)
    if smile:
        arc(0, z0 + 1.42, .12, 210, 330, -.38, .035, 'dred', n=5)


def bebe():
    for x in (-.16, .16):
        box((.24, .28, .3), (x, 0, .17), 'sky', .06)
    box((.6, .46, .45), (0, 0, .55), 'sky', .1)
    box((.4, .03, .25), (0, -.24, .6), 'white', .04)
    for s in (-1, 1):
        box((.17, .2, .36), (s * .38, 0, .6), 'sky', .05)
        box((.17, .2, .13), (s * .38, 0, .38), 'skin', .04)
    box((.95, .85, .85), (0, 0, 1.22), 'skin', .14)
    for s in (-1, 1):
        box((.08, .18, .2), (s * .5, 0, 1.22), 'skin', .02)
    chain([(0, -.1, 1.64), (.05, -.1, 1.78), (.15, -.1, 1.82), (.2, -.1, 1.75)], .07, 'hair')
    eyes(.2, 1.28, -.43, .12)
    disc(.13, (0, -.45, 1.05), 'pink', depth=.04)
    torus(.08, .025, (0, -.49, 1.05), 'pink', rot=(PI / 2, 0, 0), seg=10, mseg=4)
    for s in (-1, 1):
        disc(.07, (s * .3, -.44, 1.12), 'lpink', depth=.02)


def medico():
    pessoa('white', 'navy', sleeves='white')
    prism([(-.13, 0), (.13, 0), (0, -.3)], .02, (0, -.225, 1.12), 'sky')
    box((.04, .02, .55), (0, -.226, .8), 'offwhite', 0)
    torus(.25, .025, (0, -.05, 1.13), 'dark', rot=(.3, 0, 0), seg=14, mseg=4)
    chain([(.15, -.24, 1.07), (.12, -.25, .85), (.05, -.26, .72)], .03, 'dark')
    disc(.06, (.05, -.27, .7), 'grey', depth=.03)
    box((.16, .02, .16), (-.16, -.226, .9), 'white', .01)
    box((.1, .02, .03), (-.16, -.24, .9), 'red', 0)
    box((.03, .02, .1), (-.16, -.24, .9), 'red', 0)


def artista():
    pessoa('blue', 'dark', sleeves='blue')
    for z in (.65, .8, .95):
        box((.66, .45, .05), (0, 0, z), 'white', 0)
    o = cyl(.42, .1, (.08, .03, 1.95), 'dred', n=12, bev=.03)
    o.rotation_euler = (.15, -.2, 0)
    pal = [(-.35, 0), (-.25, .25), (.05, .32), (.35, .2), (.38, -.05), (.15, -.12), (0, -.05), (-.2, -.2)]
    prism(pal, .05, (.62, -.3, .62), 'lwood', rot=(0, -.3, 0))
    for (x, z), c in zip(((.45, .7), (.6, .78), (.76, .74), (.82, .6)), ('red', 'yellow', 'blue', 'green')):
        disc(.05, (x, -.34, z), c, depth=.03)
    beam((-.42, -.15, .5), (-.6, -.25, 1.05), .04, 'wood')
    box((.06, .06, .1), (-.61, -.25, 1.1), 'red', .01)


def penalti():
    for x in (-1.3, 1.3):
        box((.1, .1, 1.25), (x, .6, .62), 'white', .02)
    box((2.7, .1, .1), (0, .6, 1.25), 'white', .02)
    for x in [-1.1 + .22 * i for i in range(11)]:
        box((.02, .02, 1.2), (x, .75, .6), 'grey', 0)
    for z in (.2, .45, .7, .95, 1.15):
        box((2.5, .02, .02), (0, .75, z), 'grey', 0)
    box((3.0, 1.8, .06), (0, .1, -.03), 'green', .01)
    box((2.0, .05, .02), (0, .3, .005), 'white', 0)
    bola((0, -.5, .32), .32)


# ── ABSTRATOS (criados) ─────────────────────────────────────────────────

def rosto(expr):
    box((1.0, .62, .34), (0, 0, .17), 'teal', .08)
    box((.35, .35, .22), (0, 0, .42), 'skin', .02)
    box((1.1, 1.0, 1.0), (0, 0, 1.0), 'skin', .12)
    for s in (-1, 1):
        box((.1, .24, .26), (s * .58, 0, 1.0), 'skin', .03)
    box((1.14, 1.04, .22), (0, .02, 1.53), 'hair', .06)
    box((1.14, .26, .6), (0, .42, 1.25), 'hair', .05)
    y = -.5
    if expr == 'feliz':
        eyes(.24, 1.12, y, .15)
        for s in (-1, 1):
            box((.2, .04, .05), (s * .24, y - .01, 1.32), 'hair', .01)
        prism(circle_pts(0, 0, .26, n=8, a0=180, a1=360) + [(.26, 0)], .04, (0, y - .01, .88), 'dred')
        box((.36, .02, .06), (0, y - .03, .855), 'white', 0)
        disc(.07, (0, y - .03, .7), 'pink', depth=.02)
    elif expr == 'triste':
        eyes(.24, 1.08, y, .14)
        for s in (-1, 1):
            box((.22, .04, .05), (s * .24, y - .01, 1.27), 'hair', .01, rot=(0, s * .35, 0))
        arc(0, .7, .2, 25, 155, y - .01, .045, 'dred')
        agua((-.28, y - .04, .78), .12, 'water', shine=False)
    elif expr == 'medo':
        for s in (-1, 1):
            box((.22, .04, .26), (s * .24, y - .01, 1.1), 'white', .03)
            box((.07, .02, .09), (s * .24, y - .035, 1.1), 'black', 0)
            box((.22, .04, .05), (s * .24, y - .01, 1.33), 'hair', .01, rot=(0, s * .3, 0))
        prism(circle_pts(0, 0, .14, n=10), .04, (0, y - .01, .76), 'dred')
        agua((.5, y - .05, 1.15), .14, 'water', shine=False)
    elif expr == 'choro':
        for s in (-1, 1):
            arc(s * .24, 1.05, .1, 20, 160, y - .01, .04, 'black', n=4)
            box((.1, .03, .42), (s * .24, y - .02, .82), 'water', .02)
            agua((s * .24, y - .04, .5), .1, 'water', shine=False)
        prism([(-.22, 0), (.22, 0), (.14, -.22), (-.14, -.22)], .04, (0, y - .01, .86), 'dred')
        box((.25, .02, .06), (0, y - .035, .69), 'pink', 0)
    elif expr == 'cansado':
        for s in (-1, 1):
            box((.15, .04, .17), (s * .24, y, 1.08), 'black', .01)
            box((.18, .05, .1), (s * .24, y - .01, 1.13), 'skin2', .01)
            box((.18, .02, .03), (s * .24, y - .04, .97), 'skin2', 0)
        prism(circle_pts(0, 0, .09, n=10), .04, (0, y - .01, .75), 'dred')
        zs = lambda w, h, t: [(0, h), (w, h), (w, h - t), (t + .03, t), (w, t), (w, 0), (0, 0), (0, t), (w - t - .03, h - t), (0, h - t)]
        for x, z, k in ((.55, 1.55, 1), (.8, 1.85, 1.3), (1.1, 2.2, 1.6)):
            prism(zs(.18 * k, .2 * k, .045 * k), .06, (x, 0, z), 'blue')
    elif expr == 'silencio':
        eyes(.24, 1.1, y, .14)
        for s in (-1, 1):
            box((.2, .04, .05), (s * .24, y - .01, 1.3), 'hair', .01)
        box((.24, .03, .04), (0, y - .01, .8), 'dred', 0)
        box((.14, .14, .5), (0, y - .1, .85), 'skin2', .05)
        box((.36, .3, .3), (.05, y - .12, .48), 'skin2', .07)
        box((.16, .02, .1), (0, y - .175, 1.03), 'lpink', .01)
    elif expr == 'falar':
        eyes(.24, 1.12, y, .14)
        prism(circle_pts(0, 0, .15, n=10), .04, (0, y - .01, .78), 'dred')
        box((1.0, .25, .7), (1.15, -.1, 1.75), 'white', .15)
        prism([(0, 0), (.25, 0), (-.05, -.3)], .2, (.8, -.1, 1.42), 'white')
        for x in (.9, 1.15, 1.4):
            box((.12, .04, .12), (x, -.24, 1.75), 'dark', .03)
    elif expr == 'lembrar':
        for s in (-1, 1):
            box((.15, .04, .17), (s * .24, y, 1.1), 'white', .02)
            box((.08, .02, .08), (s * .24 + .03, y - .025, 1.15), 'black', 0)
        arc(0, .88, .1, 210, 330, y - .01, .035, 'dred', n=4)
        for x, z, r in ((.6, 1.55, .07), (.78, 1.75, .1)):
            sph(r, (x, -.2, z), 'white')
        for x, z, r in ((1.2, 2.05, .3), (.95, 2.15, .25), (1.45, 2.15, .25), (1.2, 2.35, .28)):
            sph(r, (x, 0, z), 'white', scale=(1, .6, 1))
        sph(.13, (1.2, -.25, 2.22), 'yellow')
        box((.1, .1, .1), (1.2, -.25, 2.06), 'grey', .02)


def feliz(): rosto('feliz')
def triste(): rosto('triste')
def medo(): rosto('medo')
def choro(): rosto('choro')
def cansado(): rosto('cansado')
def silencio(): rosto('silencio')
def falar(): rosto('falar')
def lembrar(): rosto('lembrar')


def conversa():
    box((1.3, .3, .85), (-.35, 0, 1.15), 'blue', .2)
    prism([(0, 0), (.3, 0), (-.15, -.35)], .24, (-.75, 0, .76), 'blue')
    for x in (-.65, -.35, -.05):
        box((.13, .04, .13), (x, -.17, 1.15), 'white', .03)
    box((1.15, .3, .75), (.45, -.25, .55), 'green', .2)
    prism([(0, 0), (-.3, 0), (.15, -.3)], .24, (.75, -.25, .2), 'green')
    for z in (.68, .5):
        box((.65, .04, .07), (.45, -.42, z), 'white', .02)


def haltere():
    cyl(.07, 1.7, (0, 0, .5), 'grey', n=8, rot=(0, PI / 2, 0))
    for s in (-1, 1):
        cyl(.5, .14, (s * .55, 0, .5), 'red', n=12, rot=(0, PI / 2, 0), bev=.02)
        cyl(.4, .12, (s * .68, 0, .5), 'dred', n=12, rot=(0, PI / 2, 0), bev=.02)
        cyl(.12, .1, (s * .8, 0, .5), 'grey', n=8, rot=(0, PI / 2, 0))


def pino():
    sph(.48, (0, 0, 1.35), 'red', seg=14, rings=8)
    cyl(.44, .95, (0, 0, .7), 'red', n=14, r2=.02, rot=(PI, 0, 0))
    disc(.19, (0, -.45, 1.38), 'white', depth=.06)
    cyl(.5, .04, (0, 0, .02), 'grey', n=16)
    cyl(.3, .045, (0, 0, .03), 'midgrey', n=16)


def seta():
    prism([(-1.0, -.24), (.25, -.24), (.25, -.55), (1.0, 0), (.25, .55), (.25, .24), (-1.0, .24)], .35, (0, 0, .7), 'green')
    prism([(-.95, .1), (.2, .1), (.2, .18), (-.95, .18)], .02, (0, -.19, .7), 'lime')


def certo():
    box((1.3, .28, 1.3), (0, 0, .65), 'green', .18)
    prism([(-.42, .02), (-.24, .2), (-.1, .06), (.3, .46), (.48, .28), (-.1, -.3)], .1, (0, -.17, .65), 'white')


def raio():
    prism([(.1, 1.0), (-.38, .02), (-.02, .02), (-.2, -.95), (.42, .18), (.06, .18), (.32, 1.0)], .3, (0, 0, 1.0), 'yellow')
    prism([(.12, .9), (-.25, .1), (-.15, .1), (.2, .9)], .02, (0, -.16, 1.0), 'gold')


def microscopio():
    box((1.0, .75, .14), (0, 0, .07), 'navy', .04)
    box((.25, .3, .9), (.25, .15, .55), 'white', .05)
    # Tube tilted towards the viewer side: eyepiece on top, objective over the stage.
    t, c = .45, Vector((-.05, 0, 1.3))
    d = Vector((math.sin(t), 0, math.cos(t)))
    chain([(.25, .15, .95), (.2, .1, 1.2), tuple(c + d * .1)], .2, 'white', .28)
    cyl(.12, .8, tuple(c), 'grey', n=10, rot=(0, t, 0))
    cyl(.085, .22, tuple(c + d * .5), 'dark', n=10, rot=(0, t, 0))
    cyl(.08, .2, tuple(c - d * .48), 'midgrey', n=8, rot=(0, t, 0))
    box((.65, .55, .06), (-.15, 0, .66), 'grey', .02)
    box((.3, .2, .02), (-.2, -.05, .7), 'sky', 0)
    for s in (-1, 1):
        cyl(.1, .08, (.25 + s * .17, .15, .6), 'dark', n=10, rot=(0, PI / 2, 0))


def grafico():
    box((1.8, .2, 1.4), (0, .15, .75), 'white', .06)
    box((1.5, .05, .04), (0, -.0, .2), 'dark', 0)
    box((.04, .05, 1.1), (-.75, -.0, .73), 'dark', 0)
    for x, h, c in ((-.5, .35, 'blue'), (-.15, .6, 'green'), (.2, .85, 'yellow'), (.55, 1.05, 'red')):
        box((.24, .2, h), (x, -.05, .22 + h / 2), c, .03)
    chain([(-.5, -.17, .65), (-.15, -.17, .9), (.2, -.17, 1.15), (.55, -.17, 1.35)], .04, 'dark')


def pergaminho():
    box((1.25, .05, 1.35), (0, 0, .85), 'cream', .01)
    for z in (.18, 1.52):
        cyl(.14, 1.45, (0, -.02, z), 'sand', n=10, rot=(0, PI / 2, 0))
        for x in (-.76, .76):
            cyl(.08, .1, (x, -.02, z), 'brown', n=8, rot=(0, PI / 2, 0))
    for i, z in enumerate((1.3, 1.17, 1.04, .91, .78, .65)):
        box((.9 - .2 * (i % 2), .02, .04), (-.05 - .1 * (i % 2), -.035, z), 'midgrey', 0)
    disc(.13, (.35, -.05, .42), 'red', depth=.04)


def sol(at, r, col, rays_col, a0=0, a1=360, n=12):
    ax, ay, az = at
    disc(r, (ax, ay, az), col, depth=.2, n=16)
    for i in range(n):
        a = math.radians(a0 + (a1 - a0) * (i + .5) / n)
        x, z = ax + (r + .22) * math.cos(a), az + (r + .22) * math.sin(a)
        o = prism([(-.1, -.12), (.1, -.12), (0, .16)], .12, (x, ay + .02, z), rays_col)
        o.rotation_euler = (0, -(a - PI / 2), 0)


def sol_nascente():
    sol((0, .2, .55), .7, 'yellow', 'gold', 0, 180, 7)
    box((2.8, .5, .6), (0, -.25, .3), 'water', .04)
    for x in (-.8, -.2, .5):
        box((.35, .03, .04), (x, -.51, .4), 'white', 0)
    hemi(.6, (-1.15, .1, .55), 'green', scale=(1, .6, .7))
    hemi(.5, (1.2, .1, .55), 'dgreen', scale=(1, .6, .7))


def por_do_sol():
    sol((.2, .3, .95), .7, 'orange', 'red', 0, 180, 7)
    cyl(.7, .2, (.2, .3, .95), 'orange', n=16, rot=(PI / 2, 0, 0))
    for x, w, h in ((-1.0, .5, 1.0), (-.45, .45, 1.45), (.05, .4, .8), (.5, .5, 1.2), (1.05, .45, .9)):
        box((w, .5, h), (x, -.2, h / 2), 'purple' if x not in (-.45, .5) else 'navy', .03)
        for z in [h - .2 - .25 * k for k in range(int(h / .3))]:
            box((w * .5, .02, .08), (x, -.46, z), 'yellow', 0)


def telescopio():
    o = cyl(.2, 1.6, (0, 0, 1.35), 'white', n=12)
    o.rotation_euler = (0, .95, 0)
    for d, r, c in ((.78, .23, 'blue'), (-.55, .14, 'dark'), (-.82, .09, 'dark'), (.15, .22, 'blue')):
        oo = cyl(r, .12, (math.sin(.95) * d, 0, 1.35 + math.cos(.95) * d), c, n=12)
        oo.rotation_euler = (0, .95, 0)
    disc(.18, (math.sin(.95) * .86, 0, 1.35 + math.cos(.95) * .86), 'sky', depth=.02).rotation_euler = (0, .95, 0)
    box((.2, .2, .2), (0, 0, 1.18), 'dark', .03)
    for a in (90, 210, 330):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        beam((0, 0, 1.12), (.55 * c, .55 * s, 0), .06, 'brown')


def coco():
    """Coconut seen from the front, with its three 'eyes' (holes) visible."""
    rx, ry, rz, cz = .75, .7, .8, .8
    sph(rx, (0, 0, cz), 'dbrown', scale=(1, ry / rx, rz / rx), seg=14, rings=9)
    for x, z in ((-.19, 1.02), (.19, 1.02), (0, .74)):
        y = -ry * math.sqrt(max(0, 1 - (x / rx) ** 2 - ((z - cz) / rz) ** 2))
        disc(.16, (x, y + .02, z), 'brown', depth=.06, n=10)
        disc(.1, (x, y - .02, z), 'black', depth=.06, n=10)


def concha():
    """Scallop shell standing up, front (-Y): fan with ribs and the small 'ears' at the hinge."""
    hz = .2
    pts = [(0, hz)]
    n = 18
    for i in range(n + 1):
        a = math.radians(12 + (156 * i / n))
        r = 1.0 if i % 2 == 0 else .93
        pts.append((r * math.cos(a), hz + r * 1.02 * math.sin(a)))
    prism(pts, .26, (0, 0, 0), 'peach')
    for i in range(0, n + 1, 2):
        a = math.radians(12 + (156 * i / n))
        beam((0, -.15, hz + .05), (.93 * math.cos(a), -.15, hz + .93 * 1.02 * math.sin(a)), .05, 'cream', depth=.04)
    prism([(-.36, 0), (.36, 0), (.2, .3), (-.2, .3)], .3, (0, 0, 0), 'pink')


def coqueiro():
    """Coconut palm seen from above, modelled on the front plane (XZ): fronds radiating
    from the crown, serrated leaflets and a midrib; coconuts in the centre."""
    cx, cz = 0, 1.0
    n = 7
    for i in range(n):
        a = 2 * PI * i / n + (.12 if i % 2 else -.08)
        L = 1.15 if i % 2 == 0 else 1.0
        ca, sa = math.cos(a), math.sin(a)
        upper, lower = [], []
        steps = 11
        for k in range(1, steps):
            t = k / steps
            w = .22 * math.sin(PI * t) ** .6 * (1 if k % 2 else .45)
            upper.append((t, w))
            lower.append((t, -w))
        local = [(0, .05)] + upper + [(1, 0)] + lower[::-1] + [(0, -.05)]
        pts = [(cx + L * (t * ca - w * sa), cz + L * (t * sa + w * ca)) for t, w in local]
        y = .03 * (i % 3)
        prism(pts, .08, (0, y, 0), 'green' if i % 2 == 0 else 'dgreen')
        beam((cx + .1 * ca, y - .06, cz + .1 * sa), (cx + L * .9 * ca, y - .06, cz + L * .9 * sa), .035, 'olive', depth=.02)
    disc(.2, (cx, -.12, cz), 'brown', depth=.06, n=10)
    for a in (90, 210, 330):
        r = math.radians(a)
        sph(.12, (cx + .12 * math.cos(r), -.22, cz + .12 * math.sin(r)), 'dbrown', seg=10, rings=6)


MODELS = {
    'coco': coco, 'concha': concha, 'coqueiro': coqueiro,
    'pato': pato, 'rato': rato, 'sapo': sapo, 'foca': foca, 'zebra': zebra, 'borboleta': borboleta,
    'tartaruga': tartaruga, 'lagarto': lagarto, 'galinha': galinha, 'preguica': preguica, 'lobo': lobo, 'lobo-cinza': lobo_cinza, 'lobo-marrom': lobo_marrom, 'lobo-branco': lobo_branco,
    'ovelha': ovelha, 'formiga': formiga, 'pombo': pombo, 'baleia': baleia, 'cobra': cobra, 'mosquito': mosquito,
    'tubarao': tubarao, 'bola': bola, 'dado': dado, 'bota': bota, 'mala': mala, 'sapato': sapato, 'tenis': tenis,
    'caneta': caneta, 'caderno': caderno, 'telefone': telefone, 'bicicleta': bicicleta, 'cola': cola, 'luva': luva,
    'boneca': boneca, 'mapa': mapa, 'pua': pua, 'pente': pente, 'lapis': lapis, 'onibus': onibus, 'robo': robo,
    'relogio': relogio, 'magica': magica, 'bussola': bussola, 'ancora': ancora, 'aviao': aviao, 'pessego': pessego,
    'canela': canela, 'agua': agua, 'barraco': barraco, 'escola': escola, 'oca': oca, 'pata': pata, 'mao': mao,
    'pe': pe, 'dedo': dedo, 'dente': dente, 'lua': lua, 'terra': terra, 'planeta': planeta, 'chuva': chuva,
    'oceano': oceano, 'vulcao': vulcao, 'bebe': bebe, 'medico': medico, 'artista': artista, 'penalti': penalti,
    'rosto-feliz': feliz, 'rosto-triste': triste, 'rosto-medo': medo, 'rosto-choro': choro,
    'rosto-cansado': cansado, 'rosto-silencio': silencio, 'falar': falar, 'lembrar': lembrar, 'conversa': conversa,
    'haltere': haltere, 'pino': pino, 'seta': seta, 'certo': certo, 'raio': raio, 'microscopio': microscopio,
    'grafico': grafico, 'pergaminho': pergaminho, 'sol-nascente': sol_nascente, 'por-do-sol': por_do_sol,
    'telescopio': telescopio, 'pipoca': pipoca,
}


def build(slug):
    global parts, materials
    bpy.ops.wm.read_factory_settings(use_empty=True)
    parts, materials = [], {}
    MODELS[slug]()
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.ops.object.join()
    model = bpy.context.object
    model.name = slug
    model['style'] = 'Hello Yotta Blockie: flat faces, chunky volumes, single-segment chamfers, matte pastel'
    model.data.calc_loop_triangles()
    folder = OUT / slug
    for sub in ('GLB format', 'OBJ format', 'FBX format'):
        (folder / sub).mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(folder / 'GLB format' / (slug + '.glb')), export_format='GLB', use_selection=True,
                              export_yup=True, export_materials='EXPORT', export_normals=True)
    bpy.ops.wm.obj_export(filepath=str(folder / 'OBJ format' / (slug + '.obj')), export_selected_objects=True,
                          export_materials=True, export_normals=True, forward_axis='NEGATIVE_Z', up_axis='Y')
    bpy.ops.export_scene.fbx(filepath=str(folder / 'FBX format' / (slug + '.fbx')), use_selection=True,
                             object_types={'MESH'}, axis_forward='-Z', axis_up='Y', add_leaf_bones=False, bake_anim=False)
    info = {'name': slug, 'pack': 'Hello Yotta · Palavras Blockie', 'status': 'ready',
            'style': 'Blockie, cubic volumes, single-segment chamfers, flat faces, matte pastel palette',
            'author': 'Hello Yotta / authored locally with Blender (scripts/build-word-blockie.py)',
            'statistics': {'vertices': len(model.data.vertices), 'triangles': len(model.data.loop_triangles),
                           'dimensions': [round(v, 3) for v in model.dimensions]},
            'front': 'Blender -Y / 3DSVG +Z', 'formats': ['fbx', 'glb', 'obj']}
    (folder / 'model.json').write_text(json.dumps(info, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('BUILT', slug, info['statistics']['triangles'], flush=True)


argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
for slug in (argv or list(MODELS)):
    build(slug)
print('DONE', len(argv or MODELS), flush=True)
