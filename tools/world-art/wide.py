# Les deux décors : le jardin (16 × 12 unités) et la pièce de la maison (9 × 6 unités).
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import lib, props
R = random.Random(11)
XY = lambda x, y, h=0: (x, -y, h)      # repère du jeu vers Blender
GARDEN = (0, -2.5, 16, 10.3); ROOM = (-.6, -2.45, 10.2, 6.75)
PLOTS = [(1.9 + c * 1.15, 8.0 + r * 1.15) for r in range(2) for c in range(4)]
SLABS = [(5.0, 4.75, .52), (5.12, 5.42, .46), (5.42, 6.02, .47), (5.9, 6.5, .45), (6.5, 6.86, .47), (7.15, 7.1, .45), (7.8, 7.36, .47), (8.4, 7.72, .46), (8.88, 8.22, .46), (9.2, 8.82, .48), (9.36, 9.46, .46), (9.46, 10.1, .48), (9.5, 10.76, .46), (9.5, 11.4, .5), (9.5, 12.05, .5),
  (4.75, 6.55, .36), (4.4, 7.1, .34), (9.6, 7.35, .36), (10.35, 7.15, .36), (11.1, 7.1, .36), (11.85, 7.2, .35)]
def on_path(x, y, m=0): return any((x - a) ** 2 + ((y - b) * 1.25) ** 2 < (r + m) ** 2 for a, b, r in SLABS)
def near_house(x, y, m=.1): return 2.2 - m < x < 7.8 + m and y < 4.15 + m
def in_plot(x, y): return 1.2 < x < 6.05 and 7.35 < y < 9.75
def ground():
    m = bpy.data.materials.new("grass"); m.use_nodes = True; n = m.node_tree; b = n.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = .95
    t = n.nodes.new("ShaderNodeTexCoord"); a = n.nodes.new("ShaderNodeTexNoise"); a.inputs["Scale"].default_value = .55; a.inputs["Detail"].default_value = 5; r = n.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements
    e[0].position = .32; e[1].position = .70; e[0].color = srgb("#6fae45"); e[1].color = srgb("#a5d160"); q = r.color_ramp.elements.new(.5); q.color = srgb("#8ac24f")
    n.links.new(t.outputs["Object"], a.inputs["Vector"]); n.links.new(a.outputs[0], r.inputs[0]); n.links.new(r.outputs[0], b.inputs["Base Color"])
    g = box(XY(8, 6, -.5), (36, 36, 1), m, 0)
    # Brins d'herbe par petites touffes, absents du chemin et des parcelles.
    src = []
    for c in ("#7fba49", "#93cb55", "#6aa841", "#a8d766"):
        v, f = [], []
        for k in range(6):
            a = k * 1.05 + .3; x, y = .035 * math.cos(a), .03 * math.sin(a); l = .085 + .03 * (k % 3); i = len(v); v += [(x - .012, y, 0), (x + .012, y, 0), (x + math.cos(a) * .035, y + math.sin(a) * .03, l)]; f.append((i, i + 1, i + 2))
        me = bpy.data.meshes.new("t"); me.from_pydata(v, [], f); o = lib._mesh("t", me, (0, 0, -300), (0, 0, 0), None, mat(c, .9, .1, 2), None, False); src.append(o)
    k = 0
    while k < 13500:
        x, y = R.uniform(-.3, 22.3), R.uniform(.2, 16.4); k += 1
        if on_path(x, y, -.02) or near_house(x, y) or in_plot(x, y): continue
        inst(R.choice(src), XY(x, y), (0, 0, R.uniform(0, 6)), R.uniform(.55, 1.05))
    for i in range(240):
        x, y = R.uniform(.7, 21.3), R.uniform(4.4, 15.6)
        if on_path(x, y, .12) or near_house(x, y) or in_plot(x, y): continue
        c = R.choice(["#ffffff", "#ffffff", "#ffe27a", "#f9b7cf"])
        for j in range(5): a = j * 1.257; ball(XY(x + .026 * math.cos(a), y + .026 * math.sin(a), .055), (.024, .024, .01), mat(c, .7, 0), seg=8)
        ball(XY(x, y, .06), .015, "gold", seg=8)
def slabs():
    for x, y, r in SLABS:
        n = R.choice((6, 7, 7, 8)); o = R.uniform(0, 6); pts = [(x + r * R.uniform(.86, 1.05) * math.cos(o + 2 * math.pi * i / n), -y + r * .80 * R.uniform(.86, 1.05) * math.sin(o + 2 * math.pi * i / n)) for i in range(n)]
        flat(pts, -.01, .046 + (x*29+y*17)%1*.019, mat(R.choice(["#e3d8c4", "#d9cdb8", "#e9dfcd", "#d6cbc0"]), .92, .09, 5, bump=.25), .035)
def house():
    w = mat("#f8ead0", .95, .05, 3, bump=.12); X, Y0, Y1, H = 5.0, 1.0, 4.0, 2.15
    box(XY(X, (Y0 + Y1) / 2, H / 2), (5.2, Y1 - Y0, H), w, .05); box(XY(X, Y1 + .02, .14), (5.3, .12, .30), mat("#cdbfa8", .95, .1, 5, bump=.3), .04)
    # Toit : tuiles rondes posées une à une.
    ridge = 3.75; ye, yr = Y1 + .42, 2.4; run = ye - yr; slope = math.atan2(ridge - H + .18, run); L = math.hypot(run, ridge - H + .18); tiles = [mat(c, .85, .12, 4) for c in ("#dd7850", "#d26a45", "#e58a60", "#c9603f", "#e07f55")]
    box(XY(X, (ye + yr) / 2, (H - .18 + ridge) / 2 - .05), (5.75, L, .08), "#a4502f", .02, rot=(slope, 0, 0)); box(XY(X, yr - run / 2, (H - .18 + ridge) / 2 - .05), (5.75, L, .08), "#a4502f", .02, rot=(-slope, 0, 0))
    src = [None] * len(tiles)
    for i, m in enumerate(tiles):
        o = ball((0, 0, -200), (.158, .20, .062), m, seg=20); src[i] = o
    rows = 11
    for r in range(rows):
        t = (r + .5) / rows; y = ye - t * run; z = H - .18 + t * (ridge - H + .18) + .02
        for c in range(20 - (r % 2)): x = X - 2.85 + .15 + (c + (r % 2) * .5) * .30; o = inst(R.choice(src), XY(x, y, z), (slope, R.uniform(-.05, .05), 0), 1); o.scale = (.158, .20, .062)
    for c in range(16): ball(XY(X - 2.7 + c * .36, yr, ridge + .04), (.21, .13, .10), tiles[c % 5], seg=20)
    # Cheminée, lucarne ronde sur le toit.
    b = mat("#c98468", .95, .15, 9, bump=.4); box(XY(6.7, 2.15, 3.85), (.52, .46, 1.1), b, .04); box(XY(6.7, 2.15, 4.42), (.64, .58, .12), "stone", .03); cone(XY(6.7, 2.15, 4.55), .13, .11, .2, "terracotta")
    d = empty(XY(4.0, 3.35, 2.98)); box((0, .25, -.05), (.95, .8, .60), w, .04, parent=d)
    for s in (-1, 1): box((s * .28, .18, .37), (.80, 1.05, .09), "#d26a45", .03, rot=(0, s * .62, 0), parent=d)
    cone((0, -.155, .06), .23, .23, .06, "white", rot=(math.pi / 2, 0, 0), parent=d); cone((0, -.18, .06), .17, .17, .05, mat("#ffe6a6", .3, 0, emit=.5), rot=(math.pi / 2, 0, 0), parent=d); box((0, -.21, .06), (.34, .02, .025), "white", .004, parent=d); box((0, -.21, .06), (.025, .02, .34), "white", .004, parent=d)
    # Porte : encadrement arrondi, marche, auvent.
    cone(XY(X, Y1 + .02, 1.27), .56, .56, .16, mat("#fffaf0", .8, .03), rot=(math.pi / 2, 0, 0), seg=64); box(XY(X, Y1 + .02, .64), (1.12, .168, 1.28), mat("#fffaf0", .8, .03), .02)
    hole = mat("#5a3524", .9, 0); cone(XY(X, Y1 + .065, 1.25), .44, .44, .10, hole, rot=(math.pi / 2, 0, 0), seg=64, bevel=0); box(XY(X, Y1 + .065, .66), (.88, .106, 1.18), hole, 0)
    glow = mat("#ffcf86", .8, .1, 3, emit=.55); cone(XY(X, Y1 + .118, 1.25), .41, .41, .01, glow, rot=(math.pi / 2, 0, 0), seg=64, bevel=0); box(XY(X, Y1 + .118, .67), (.82, .016, 1.16), glow, 0); box(XY(X, Y1 + .125, .16), (.82, .01, .16), mat("#b87b4b"), 0)
    flat([(X - .72, -Y1 - .02), (X + .72, -Y1 - .02), (X + .62, -Y1 - .50), (X - .62, -Y1 - .50)], 0, .085, mat("#d8cdbb", .95, .1, 5, bump=.25), .03)
    # Fenêtres à volets et jardinières.
    for wx in (3.3, 6.7):
        box(XY(wx, Y1 + .02, 1.25), (.92, .10, .88), "white", .03); box(XY(wx, Y1 + .075, 1.25), (.74, .02, .70), mat("#bfe6f5", .15, .08, 2, emit=.12), 0); box(XY(wx, Y1 + .095, 1.25), (.035, .02, .70), "white", .005); box(XY(wx, Y1 + .095, 1.25), (.74, .02, .035), "white", .005)
        for s in (-1, 1):
            box(XY(wx + s * .63, Y1 + .05, 1.25), (.30, .06, .90), "blue", .02)
            for k in range(5): box(XY(wx + s * .63, Y1 + .088, .95 + k * .15), (.22, .02, .05), "#5aa5d6", .008)
        box(XY(wx, Y1 + .20, .72), (.98, .26, .20), "terracotta", .03); foliage(XY(wx, Y1 + .20, .87), (.48, .16, .12), props.leaves("leaf", "leaf3"), 120, .10, R)
        for k in range(9): props.flower(["coquelicot", "marguerite", "rose"][k % 3], .0, stem=False, at=XY(wx - .42 + k * .105, Y1 + .28 - (k % 2) * .06, .98 + (k % 3) * .03), s=.72)
    # Rosier grimpant et buissons au pied des murs.
    L = props.leaves("leaf", "leaf2", "leaf3")
    for x, z, r in ((4.22, .25, .2), (4.17, .6, .19), (4.2, .95, .18), (4.27, 1.32, .18), (4.42, 1.64, .18), (4.68, 1.86, .17), (5.0, 1.93, .16), (5.3, 1.87, .15)):
        foliage(XY(x, Y1 + .14, z), (r, .12, r * 1.05), L, 60, .11, R); props.flower("rose", 0, stem=False, at=XY(x + R.uniform(-.08, .08), Y1 + .27, z + R.uniform(-.05, .1)), s=.75); props.flower("rose", 0, stem=False, at=XY(x + R.uniform(-.14, .14), Y1 + .25, z + R.uniform(-.14, .02)), s=.55)
    for x, r in ((2.55, .30), (2.95, .24), (7.35, .32), (6.95, .22)): foliage(XY(x, Y1 + .25, r * .6), (r, r * .8, r * .8), L, 150, .13, R)
def door(angle):
    X, Y1 = 5.0, 4.0; e = empty(XY(X - .41, Y1 + .19, 0)); e.rotation_euler = (0, 0, -angle); d = mat("#3f8fc4", .5, .04)
    cone((.41, 0, 1.25), .405, .405, .06, d, rot=(math.pi / 2, 0, 0), seg=64, parent=e); box((.41, 0, .67), (.81, .066, 1.16), d, .012, parent=e)
    for k in range(1, 4): box((.41 - .405 + k * .2025, -.032, .80), (.012, .016, 1.30 if k == 2 else 1.2), "blue2", 0, parent=e)
    cone((.41, -.03, 1.22), .15, .15, .02, "white", rot=(math.pi / 2, 0, 0), parent=e); cone((.41, -.036, 1.22), .115, .115, .02, mat("#ffe6a6", .3, 0, emit=.6), rot=(math.pi / 2, 0, 0), parent=e); ball((.68, -.055, .70), .035, mat("gold", .25, 0, metal=.4), parent=e)
def borders():
    L = props.leaves("#5fa345", "#4c9142", "#7cbb49", "#6cb04b"); LD = props.leaves("#4f9a4a", "#3f8a45", "#68ad4a")
    x = -.3
    while x < 22.6:      # rideau d'arbres au fond
        r = R.uniform(.95, 1.35)
        if not 2.6 < x < 7.4 or True: foliage(XY(x, R.uniform(-1.6, -.7), R.uniform(1.0, 1.6)), (r, .8, r * 1.0), LD, 420, .24, R)
        x += R.uniform(1.0, 1.5)
    x = -.1
    while x < 22.4:      # haie taillée
        if not 2.0 < x < 7.9: foliage(XY(x, .55, .52), (.60, .42, .58), L, 300, .16, R)
        x += .85
    for sx in (.12, 21.88):
        for y in [1.2 + i * .8 for i in range(19)]: foliage(XY(sx + R.uniform(-.06, .06), y, .42), (.40, .52, .46), L, 220, .16, R)
    for x in [.4 + i * .85 for i in range(26)]:
        if 8.5 < x < 10.55: continue
        foliage(XY(x, 16.02, .28), (.55, .34, .36), L, 240, .16, R)
    w = mat("#fffaf0", .75, .03)   # portillon ouvert
    for s in (-1, 1):
        box(XY(9.5 + s * .84, 15.9, .50), (.13, .13, 1.0), w, .03); ball(XY(9.5 + s * .84, 15.9, 1.06), .095, "terracotta")
        for k in range(4): box(XY(9.5 + s * (.90 + .02 * k), 15.76 - k * .16, .38), (.03, .10, .62 - .04 * k), w, .012)
    for x, y, r in ((1.0, 5.4, .36), (.95, 6.4, .28), (21.1, 4.9, .34), (21.2, 14.9, .36), (1.0, 11.1, .34)): foliage(XY(x, y, r * .6), (r, r * .85, r * .85), L, 190, .14, R)
def plots():
    x0, x1, y0, y1 = 1.32, 5.92, 7.45, 9.72; s = mat("#8a5a3c", 1, .22, 9, bump=.8)
    box(XY((x0 + x1) / 2, (y0 + y1) / 2, .02), (x1 - x0, y1 - y0, .10), s, .05); w = mat("light", .85, .12, 6)
    for y in (y0, y1): box(XY((x0 + x1) / 2, y, .09), (x1 - x0 + .12, .09, .18), w, .03)
    for x in (x0, x1): box(XY(x, (y0 + y1) / 2, .09), (.09, y1 - y0, .18), w, .03)
    for i in range(160): ball(XY(R.uniform(x0 + .1, x1 - .1), R.uniform(y0 + .1, y1 - .1), .07), R.uniform(.012, .035), R.choice([mat("#a06e4a", 1, .1), mat("#6f452f", 1, .1)]), seg=8)
def garden(part):
    ground(); slabs(); borders(); plots(); house()
    tree = len(bpy.data.objects); n0 = set(bpy.data.objects); props.arbre()
    root = empty(XY(12.6, 4.6))
    for o in set(bpy.data.objects) - n0:
        if o is root or o.location.z < -100: continue
        if o.parent is None: o.parent = root
        o.visible_camera = False      # l'arbre n'est présent que par son ombre : il est dessiné par le jeu
    if part is None: door(0)
    else: door(part)
def room(style):
    walls = dict(creme=("#f7e3c4", "#efd3ac"), etoiles=("#5f78c4", "#4c62ad"), fleurs=("#f9d5d9", "#f3bcc6"))[style]; fl = mat("#dba873", .55, .12, 3); w = mat("#fff6e4", .7, .03); wood = mat("#b87b4b", .6, .1)
    for i in range(12):        # parquet
        y = .25 + i * .5; x = -.3 - (i % 3) * .7
        x = -(i % 3) * .7
        while x < 14: a, b = max(x, 0), min(x + 2.1, 14); x += 2.1; box(XY((a + b) / 2, y, -.03), (b - a - .012, .488, .06), mat(R.choice(["#dfae7a", "#d9a56e", "#e4b684", "#d39d66"]), .5, .10, 4), .008)
    box(XY(7, -.06, 1.4), (14.0, .12, 2.8), mat(walls[0], .95, .03, 2), 0)
    if style == "creme":
        for i in range(28): box(XY(.25 + i * .5, .003, 1.8), (.16, .008, 2.0), mat(walls[1], .95, .02), 0)
    for i in range(240 if style != "creme" else 0):
        r = i // 24; x = .3 + (i % 24) * .6 + (r % 2) * .3; z = .95 + r * .24
        if x > 13.9 or z > 2.7: continue
        if style == "etoiles": o = flat([((.052 if k % 2 == 0 else .023) * math.cos(math.pi / 2 + k * math.pi / 5), (.052 if k % 2 == 0 else .023) * math.sin(math.pi / 2 + k * math.pi / 5)) for k in range(10)], 0, .006, mat("#ffe9a0", .6, 0, emit=.25), 0); o.rotation_euler = (math.pi / 2, 0, 0); o.location = XY(x, .008, z)
        else:
            for k in range(5): a = k * 1.257; ball(XY(x + .034 * math.cos(a), .005, z + .034 * math.sin(a)), (.024, .005, .024), mat("#ee8fa6" if (i + r) % 2 else "#ffffff", .8, 0), seg=10)
            ball(XY(x, .010, z), (.014, .005, .014), "gold", seg=10)
    box(XY(7, .02, .40), (14.0, .05, .80), w, .01); box(XY(7, .045, .82), (14.0, .06, .06), w, .02); box(XY(7, .045, .07), (14.0, .06, .14), w, .02)
    for i in range(28): box(XY(.25 + i * .5, .048, .44), (.40, .012, .56), mat("#f6ead4", .7, .02), .01)
    for x in (-.14, 14.14): o = box(XY(x, 2.95, 1.4), (.28, 6.3, 2.8), wood, .05); o.visible_shadow = False
    box(XY(7, -.08, 2.84), (14.56, .34, .14), wood, .04)
    for x in (.9, 8.1): box(XY((0 if x < 4 else 5.25) + (3.75 if x < 4 else 8.75) / 2, 6.08, .10), (3.75 if x < 4 else 8.75, .24, .30), wood, .04)
    box(XY(4.5, 6.08, -.045), (1.5, .26, .06), "stone", .02); flat([(3.92, -5.88), (5.08, -5.88), (5.08, -5.28), (3.92, -5.28)], 0, .022, mat("#46b3a6", 1, .15, 40, bump=.6), .01); flat([(4.02, -5.80), (4.98, -5.80), (4.98, -5.36), (4.02, -5.36)], .012, .016, mat("#8fd6c6", 1, .15, 40, bump=.6), .01)
    # Fenêtre sur le jardin.
    X, Z = 6.6, 1.72; box(XY(X, .02, Z), (1.75, .10, 1.28), "white", .04); box(XY(X, .078, Z), (1.56, .01, 1.09), mat("#a9dcf3", .4, 0, emit=.75), 0)
    ball(XY(X - .24, .086, Z - .34), (.52, .004, .20), mat("#8bc24a", .8, .1, emit=.35)); ball(XY(X + .36, .085, Z - .30), (.40, .004, .24), mat("#6fae45", .8, .1, emit=.35))
    for k in range(3): ball(XY(X - .45 + k * .13, .087, Z + .28 + (k % 2) * .03), (.11, .003, .07), mat("#ffffff", .5, 0, emit=.8))
    box(XY(X, .098, Z - .49), (1.56, .008, .14), mat("#7cbb49", .8, .1, emit=.35), 0); box(XY(X, .10, Z - .60), (1.80, .10, .15), "white", .02); box(XY(X, .095, Z), (.045, .03, 1.1), "white", .01); box(XY(X, .095, Z), (1.56, .03, .045), "white", .01); box(XY(X, .19, Z - .66), (1.95, .34, .07), "white", .025)
    cu = mat("#ef8f6f", .9, .05); tube([XY(X - 1.18, .16, Z + .78), XY(X + 1.18, .16, Z + .78)], .028, wood)
    for s in (-1, 1):
        for k in range(5): tube([XY(X + s * (1.02 - k * .085), .15 + (k % 2) * .035, Z + .76), XY(X + s * (1.04 - k * .07), .16 + (k % 2) * .04, Z - .05), XY(X + s * (1.06 - k * .075), .15 + (k % 2) * .035, Z - .74)], .055, cu)
    X, Z = 11.5, 1.72; box(XY(X, .02, Z), (1.75, .10, 1.28), "white", .04); box(XY(X, .078, Z), (1.56, .01, 1.09), mat("#a9dcf3", .4, 0, emit=.75), 0)
    ball(XY(X - .24, .086, Z - .34), (.52, .004, .20), mat("#8bc24a", .8, .1, emit=.35)); ball(XY(X + .36, .085, Z - .30), (.40, .004, .24), mat("#6fae45", .8, .1, emit=.35))
    for k in range(3): ball(XY(X - .45 + k * .13, .087, Z + .28 + (k % 2) * .03), (.11, .003, .07), mat("#ffffff", .5, 0, emit=.8))
    box(XY(X, .098, Z - .49), (1.56, .008, .14), mat("#7cbb49", .8, .1, emit=.35), 0); box(XY(X, .10, Z - .60), (1.80, .10, .15), "white", .02); box(XY(X, .095, Z), (.045, .03, 1.1), "white", .01); box(XY(X, .095, Z), (1.56, .03, .045), "white", .01); box(XY(X, .19, Z - .66), (1.95, .34, .07), "white", .025)
    cu = mat("#ef8f6f", .9, .05); tube([XY(X - 1.18, .16, Z + .78), XY(X + 1.18, .16, Z + .78)], .028, wood)
    for s in (-1, 1):
        for k in range(5): tube([XY(X + s * (1.02 - k * .085), .15 + (k % 2) * .035, Z + .76), XY(X + s * (1.04 - k * .07), .16 + (k % 2) * .04, Z - .05), XY(X + s * (1.06 - k * .075), .15 + (k % 2) * .035, Z - .74)], .055, cu)
    # Armoire à miroir : c'est là qu'Alma se change.
    A = 1.55; box(XY(A, .33, 1.05), (1.55, .62, 2.0), wood, .05); box(XY(A, .33, 2.08), (1.72, .74, .12), wood, .04); ball(XY(A, .60, 2.17), (.34, .06, .13), wood); 
    for s in (-1, 1): box(XY(A + s * .37, .655, 1.10), (.68, .04, 1.72), mat("#d39a63", .55, .08), .03); ball(XY(A + s * .08, .70, 1.0), .034, "gold", seg=14)
    box(XY(A - .37, .682, 1.16), (.47, .02, 1.28), mat("#f3d9a0", .5, 0), .02); box(XY(A - .37, .695, 1.16), (.40, .016, 1.20), mat("#cfeaf5", .08, .05, 1.5, metal=.25, emit=.12), .01)
    for s in (-1, 1): ball(XY(A + s * .62, .33, .03), .06, "wood2")
    # Cadres et étagère murale.
    for x, z, bw, bh, c in ((3.35, 1.95, .62, .50, "#9ed8f0"), (4.18, 1.72, .46, .60, "#ffd9a0")):
        box(XY(x, .03, z), (bw, .05, bh), "gold", .02); box(XY(x, .058, z), (bw - .12, .01, bh - .12), mat(c, .8, .05), 0)
    ball(XY(3.35, .066, 1.86), (.20, .004, .10), "leaf3"); ball(XY(3.47, .066, 2.05), (.055, .004, .055), mat("yellow", .5, 0)); 
    for k in range(5): a = k * 1.257; ball(XY(4.18 + .085 * math.cos(a), .066, 1.74 + .085 * math.sin(a)), (.06, .004, .06), "pink")
    ball(XY(4.18, .07, 1.74), (.045, .006, .045), "yellow")
    # Panier d'angle du compagnon : tapis rond de paille.
    cone(XY(7.95, 1.25, .012), .66, .66, .018, mat("#e8c98f", 1, .15, 30, bump=.5), bevel=0, seg=60).scale = (1, .92, 1)


