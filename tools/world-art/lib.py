# Outils communs des décors de « Chez Alma ». Une seule caméra, une seule lumière, une seule palette pour tout.
# Repère du jeu : x vers la droite, y vers le bas de l'écran (vers nous), h vers le haut. Dans Blender : (x, -y, h).
import bpy, math, random
from mathutils import Vector
TILT = math.radians(40)            # hauteur de la caméra au-dessus de l'horizon
SIN, COS = math.sin(TILT), math.cos(TILT)
PPU = 160                          # pixels par unité
PAL = dict(cream="#f6e6c8", creme2="#fff4dd", terracotta="#d9714a", terra2="#b9543a", blue="#3f8fc4", blue2="#2f6f9f",
  wood="#b87b4b", wood2="#8d5a38", light="#e0b27a", grass="#8cc152", grass2="#6fae45", leaf="#5fa345", leaf2="#3f8a45", leaf3="#8bc24a",
  soil="#8a5a3c", soil2="#6a4330", stone="#d8cdbb", stone2="#b9ad9b", pink="#f28fae", rose="#e4577f", red="#e5533d", yellow="#ffc93c",
  gold="#f0b429", lilac="#a98ae0", violet="#7d5cc6", white="#fffaf0", mint="#8fd6b8", sky="#9ed8f0", dark="#4a3440", plum="#5a3d66")
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"; c = s.cycles
    c.samples = 32; c.use_denoising = True; c.max_bounces = 5; c.use_adaptive_sampling = True
    s.render.film_transparent = True
    s.view_settings.view_transform = "Standard"; s.view_settings.look = "None"
    s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"
    s.render.use_persistent_data = True
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True
    bg = w.node_tree.nodes.get("Background") or w.node_tree.nodes.new("ShaderNodeBackground")
    out = w.node_tree.nodes.get("World Output") or w.node_tree.nodes.new("ShaderNodeOutputWorld")
    w.node_tree.links.new(bg.outputs[0], out.inputs[0])
    bg.inputs[0].default_value = (0.80, 0.88, 1.0, 1); bg.inputs[1].default_value = 0.62
    l = bpy.data.lights.new("sun", "SUN"); l.energy = 3.1; l.angle = math.radians(9); l.color = (1, .93, .80)
    o = bpy.data.objects.new("sun", l); s.collection.objects.link(o)
    # Le soleil vient toujours d'en haut à gauche, un peu devant : les ombres partent vers la droite et le fond.
    o.rotation_euler = Vector((0.62, 0.30, -1.0)).to_track_quat("-Z", "Y").to_euler()
    cam = bpy.data.cameras.new("cam"); cam.type = "ORTHO"; cam.sensor_fit = "HORIZONTAL"; cam.clip_end = 200
    co = bpy.data.objects.new("cam", cam); s.collection.objects.link(co); s.camera = co
    co.rotation_euler = (math.pi / 2 - TILT, 0, 0)
    return s
def srgb(h):
    h = PAL.get(h, h).lstrip("#")
    f = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)
_m = {}
def mat(color, rough=.75, vary=.10, scale=6, emit=0, bump=0, alpha=1, metal=0):
    k = (color, rough, vary, scale, emit, bump, alpha, metal)
    try:
        if k in _m and _m[k].name: return _m[k]
    except ReferenceError: _m.clear()
    m = bpy.data.materials.new("m"); m.use_nodes = True; n = m.node_tree; b = n.nodes.get("Principled BSDF")
    col = srgb(color); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    b.inputs["Base Color"].default_value = col
    if vary or bump:
        t = n.nodes.new("ShaderNodeTexCoord"); z = n.nodes.new("ShaderNodeTexNoise"); z.inputs["Scale"].default_value = scale; z.inputs["Detail"].default_value = 3
        n.links.new(t.outputs["Object"], z.inputs["Vector"])
        if vary:
            r = n.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements
            e[0].position = .3; e[1].position = .7
            e[0].color = tuple(c * (1 - vary) for c in col[:3]) + (1,); e[1].color = tuple(min(1, c * (1 + vary)) for c in col[:3]) + (1,)
            n.links.new(z.outputs[0], r.inputs[0]); n.links.new(r.outputs[0], b.inputs["Base Color"])
        if bump:
            u = n.nodes.new("ShaderNodeBump"); u.inputs["Strength"].default_value = bump; u.inputs["Distance"].default_value = .03
            n.links.new(z.outputs[0], u.inputs["Height"]); n.links.new(u.outputs[0], b.inputs["Normal"])
    if emit: b.inputs["Emission Color"].default_value = col; b.inputs["Emission Strength"].default_value = emit
    if alpha < 1: b.inputs["Alpha"].default_value = alpha
    _m[k] = m; return m
M = lambda m: mat(m) if isinstance(m, str) else m
def put(o, m=None, parent=None, tag=None):
    if m: o.data.materials.clear(); o.data.materials.append(M(m))
    if parent: o.parent = parent
    if tag: o["tag"] = tag
    return o
def _mesh(name, me, loc, rot, parent, m, tag, smooth=True):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = rot
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return put(o, m, parent, tag)
import bmesh
def ball(loc, r, m, rot=(0, 0, 0), parent=None, tag=None, seg=32):
    r = (r, r, r) if isinstance(r, (int, float)) else r
    b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=seg, v_segments=seg // 2, radius=1); me = bpy.data.meshes.new("b"); b.to_mesh(me); b.free()
    o = _mesh("ball", me, loc, rot, parent, m, tag); o.scale = r; return o
def box(loc, size, m, bevel=.04, rot=(0, 0, 0), parent=None, tag=None):
    b = bmesh.new(); bmesh.ops.create_cube(b, size=1)
    for v in b.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    me = bpy.data.meshes.new("c"); b.to_mesh(me); b.free()
    o = _mesh("box", me, loc, rot, parent, m, tag, False)
    if bevel:
        d = o.modifiers.new("bv", "BEVEL"); d.width = bevel; d.segments = 4; d.limit_method = "NONE"
        for p in me.polygons: p.use_smooth = True
        w = o.modifiers.new("wn", "WEIGHTED_NORMAL")
    return o
def cone(loc, r1, r2, h, m, rot=(0, 0, 0), parent=None, tag=None, bevel=.02, seg=40):
    b = bmesh.new(); bmesh.ops.create_cone(b, cap_ends=True, segments=seg, radius1=r1, radius2=max(r2, .0001), depth=h); me = bpy.data.meshes.new("k"); b.to_mesh(me); b.free()
    o = _mesh("cone", me, loc, rot, parent, m, tag)
    if bevel:
        d = o.modifiers.new("bv", "BEVEL"); d.width = bevel; d.segments = 3; d.angle_limit = .6
    o.modifiers.new("wn", "WEIGHTED_NORMAL"); return o
def tube(pts, r, m, parent=None, tag=None, radii=None, cyclic=False):
    c = bpy.data.curves.new("t", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 6; c.use_fill_caps = True; c.resolution_u = 10
    s = c.splines.new("BEZIER"); s.bezier_points.add(len(pts) - 1); s.use_cyclic_u = cyclic
    for i, p in enumerate(pts):
        q = s.bezier_points[i]; q.co = p; q.handle_left_type = q.handle_right_type = "AUTO"
        if radii: q.radius = radii[i]
    o = bpy.data.objects.new("tube", c); bpy.context.scene.collection.objects.link(o); return put(o, m, parent, tag)
def lathe(profile, m, loc=(0, 0, 0), parent=None, tag=None, seg=48, wave=0, waves=8, rot=(0, 0, 0)):
    # Révolution d'un profil [(rayon, hauteur)…] ; « wave » ondule le bas (jupes, corolles).
    v, f = [], []; n = len(profile); lo = min(h for _, h in profile); hi = max(h for _, h in profile)
    for r, h in profile:
        for i in range(seg):
            a = 2 * math.pi * i / seg; k = 1 + wave * math.cos(waves * a) * ((hi - h) / (hi - lo + 1e-6))
            v.append((r * k * math.cos(a), r * k * math.sin(a), h))
    for j in range(n - 1):
        for i in range(seg): a, b = j * seg + i, j * seg + (i + 1) % seg; f.append((a, b, b + seg, a + seg))
    me = bpy.data.meshes.new("l"); me.from_pydata(v, [], f); me.update()
    o = _mesh("lathe", me, loc, rot, parent, m, tag)
    d = o.modifiers.new("so", "SOLIDIFY"); d.thickness = .015
    d = o.modifiers.new("ss", "SUBSURF"); d.levels = d.render_levels = 1
    return o
def empty(loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new("e", None); bpy.context.scene.collection.objects.link(o); o.location = loc; o.parent = parent; return o
def flat(pts, z, th, m, bevel=.03, parent=None):
    # Dalle extrudée à partir d'un contour.
    b = bmesh.new(); vs = [b.verts.new((x, y, 0)) for x, y in pts]; f = b.faces.new(vs); b.normal_update()
    if f.normal.z < 0: f.normal_flip()
    r = bmesh.ops.extrude_face_region(b, geom=[f]); bmesh.ops.translate(b, vec=(0, 0, th), verts=[e for e in r["geom"] if isinstance(e, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(b, faces=b.faces); me = bpy.data.meshes.new("f"); b.to_mesh(me); b.free()
    o = _mesh("flat", me, (0, 0, z), (0, 0, 0), parent, m, None)
    d = o.modifiers.new("bv", "BEVEL"); d.width = bevel; d.segments = 3; d.angle_limit = .7; o.modifiers.new("wn", "WEIGHTED_NORMAL"); return o
def inst(src, loc, rot, sc, parent=None):
    o = bpy.data.objects.new("i", src.data); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    o.scale = (sc,) * 3 if isinstance(sc, (int, float)) else sc; o.parent = parent; return o
def leaf_src(color, w=.5, l=1, rough=.7):
    # Petite feuille bombée, réutilisée des milliers de fois.
    v, f = [], []; N = 6
    for i in range(N + 1):
        t = i / N; ww = w * math.sin(math.pi * min(1, t * .92 + .04)) ** .8 * .5; z = .25 * math.sin(math.pi * t) * l
        v += [(-ww, t * l, z - .05), (0, t * l, z), (ww, t * l, z - .05)]
    for i in range(N): a = i * 3; f += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
    me = bpy.data.meshes.new("lf"); me.from_pydata(v, [], f); me.update()
    o = _mesh("leaf", me, (0, 0, -500), (0, 0, 0), None, mat(color, rough, .16, .9), None); return o
def foliage(center, radii, srcs, n, size, rnd, core="leaf2", parent=None):
    ball(center, tuple(r * .93 for r in radii), core, parent=parent)
    for _ in range(n):
        u, a = rnd.uniform(-.75, 1), rnd.uniform(0, 2 * math.pi); q = math.sqrt(1 - u * u); d = Vector((q * math.cos(a), q * math.sin(a), u))
        p = Vector((center[0] + d.x * radii[0], center[1] + d.y * radii[1], center[2] + d.z * radii[2]))
        nrm = Vector((d.x / radii[0], d.y / radii[1], d.z / radii[2])).normalized()
        o = inst(rnd.choice(srcs), p, (0, 0, 0), size * rnd.uniform(.75, 1.25), parent)
        o.rotation_euler = (nrm.to_track_quat("Z", "Y") @ Vector((0, 0, 1)).rotation_difference(Vector((0, .45, 1)).normalized())).to_euler()
        o.rotation_euler.rotate_axis("Z", rnd.uniform(0, 6.28))
def ground_catcher(size=12):
    o = box((0, 0, -.5), (size, size, 1), "white", 0); o.is_shadow_catcher = True; return o
def shot(path, x0, y0, w, h, ppu=PPU, samples=32):
    # Image couvrant [x0, x0+w] × [y0, y0+h] dans le plan de l'écran : horizontal = x, vertical (vers le bas) = y·sin − h·cos.
    s = bpy.context.scene; cam = s.camera
    s.render.resolution_x = round(w * ppu); s.render.resolution_y = round(h * ppu); s.render.resolution_percentage = 100
    cam.data.ortho_scale = w; s.cycles.samples = samples
    v = -(y0 + h / 2); up = Vector((0, SIN, COS)); back = Vector((0, -COS, SIN))
    cam.location = Vector((x0 + w / 2, 0, 0)) + up * v + back * 60
    s.render.filepath = path; bpy.ops.render.render(write_still=True)
