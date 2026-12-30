# Les parures du compagnon : huit accessoires, ajustés à chacun des quatre animaux.
# python parure.py SORTIE rendu [animaux] | essai | pack
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import lib, pals, care
from trousseau import star, heart
from math import pi, sin, cos
PARURES = ["pal_noeud", "pal_fete", "pal_couronne", "pal_fleurs", "pal_lunettes", "pal_bandana", "pal_grelot", "pal_tricot"]
KINDS = ["oeuf", "dragon", "licorne", "renard"]
# Sommet de la tête (repère de la tête, inclinaison), yeux, encolure (repère du corps : centre, rayon, inclinaison).
TOP = dict(oeuf=(0, -.01, .235, 0), dragon=(0, -.085, .275, 0), licorne=(.0, .035, .335, 0), renard=(0, -.03, .280, 0))
EYES = dict(oeuf=(.070, -.186, .02, .046), dragon=(.098, -.150, .165, .056), licorne=(.100, -.135, .175, .056), renard=(.092, -.142, .165, .054))
NECK = dict(oeuf=(0, 0, .175, .182, 0), dragon=(0, -.075, .290, .150, .55), licorne=(0, -.070, .300, .150, .55), renard=(0, -.070, .290, .152, .55))
def dress(kind, G):
    body, head = G["body"], G["head"]; g = ""
    B = lambda p, r, m, **k: ball(p, r, m, parent=k.pop("on", head), tag=g, seg=k.pop("seg", 24), **k)
    C = lambda p, a, b, h, m, **k: cone(p, a, b, h, m, parent=k.pop("on", head), tag=g, **k)
    T = lambda q, r, m, **k: tube(q, r, m, parent=k.pop("on", head), tag=g, **k)
    x, y, z, _ = TOP[kind]
    g = "pal_noeud"; m = mat("#e4577f", .7, .05); c = .085 if kind != "licorne" else .10
    for s in (-1, 1): B((c + s * .055, y - .01, z + .035), (.052, .026, .042), m, rot=(0, -s * .35, 0)); B((c + s * .055, y - .034, z + .035), (.024, .008, .018), "pink", rot=(0, -s * .35, 0))
    B((c, y - .015, z + .035), .024, "pink")
    g = "pal_fete"; C((x, y, z + .085), .078, .006, .19, mat("#64b6e6", .7, .03), rot=(.05, .10, 0), bevel=.004); B((x + .012, y - .005, z + .188), .030, "#ffe08a")
    for k in range(9): a = k * 2.4 - 1.6; h = .02 + .11 * k / 9; r = .078 * (1 - h / .19) + .004; B((x + r * cos(a) + h * .1, y + r * sin(a), z - .005 + h), (.013, .013, .013), ["#ff7f9f", "#ffd95a", "#ffffff"][k % 3], seg=10)
    for k in range(12): a = k * pi / 6; B((x + .076 * cos(a), y + .076 * sin(a), z - .004), .017, mat("#ff9ec6", .9, .05), seg=12)
    g = "pal_couronne"; go = mat("#ffc933", .25, 0, metal=.35); lathe([(.080, 0), (.084, .02), (.086, .042)], go, (x, y, z), parent=head, tag=g)
    for k in range(6): a = k * pi / 3 - pi / 2; C((x + .083 * cos(a), y + .083 * sin(a), z + .065), .028, .003, .055, go, bevel=.003); B((x + .083 * cos(a), y + .083 * sin(a), z + .096), .011, "white", seg=10); B((x + .088 * cos(a), y + .088 * sin(a), z + .022), .011, mat(["#e4577f", "#3f8fc4"][k % 2], .2, 0, emit=.2), seg=10)
    g = "pal_fleurs"
    for k in range(9):
        a = k * 2 * pi / 9 - pi / 2; r = .118 if kind != "oeuf" else .115; e = empty((x + r * cos(a), y + .01 + r * .95 * sin(a), z - .010), head); e.rotation_euler = Vector((cos(a), sin(a), 1.1)).to_track_quat("Z", "Y").to_euler(); cc = ["#ffffff", "#f28fae", "#ffd95a", "#b79af0"][k % 4]
        for q in range(5): t = q * 2 * pi / 5; B((.020 * cos(t), .020 * sin(t), .005), (.017, .017, .008), mat(cc, .7, .03), on=e, seg=12)
        B((0, 0, .011), .011, "gold" if cc != "#ffd95a" else "terracotta", on=e, seg=10); a += pi / 9; B((x + r * cos(a), y + .01 + r * .95 * sin(a), z - .022), (.026, .026, .012), "leaf", seg=10)
    g = "pal_lunettes"; ex, ey, ez, r = EYES[kind]; m = mat("#35486e", .3, 0)
    for s in (-1, 1): e = empty((s * ex, ey - .024, ez), head); e.rotation_euler = (pi / 2 - .05, 0, s * .45); T([(r * cos(t * pi / 6), r * sin(t * pi / 6), 0) for t in range(12)], .0085, m, cyclic=True, on=e); T([(s * (ex + r * .88), ey - .010, ez + .010), (s * (ex + r * 1.35), ey + .070, ez + .015)], .007, m)
    T([(-(ex - r * .92), ey - .034, ez + .008), (0, ey - .048, ez + .016), (ex - r * .92, ey - .034, ez + .008)], .008, m)
    nx, ny, nz, nr, tilt = NECK[kind]; n = empty((nx, ny, nz), body); n.rotation_euler = (tilt, 0, 0)
    def tour(m, t, r=nr): return T([(r * cos(k * pi / 8), r * sin(k * pi / 8), 0) for k in range(16)], t, m, cyclic=True, on=n)
    g = "pal_bandana"; m = mat("#e5533d", .85, .05); tour(m, .020); f = -nr - .012; o = flat([(-.105, .0), (.105, .0), (0, -.125)], 0, .014, m, .005, n); o["tag"] = g; o.location = (0, f, .008); o.rotation_euler = (pi / 2 - (.10 if kind == "oeuf" else .75), 0, 0)
    a = pi / 2 - (.10 if kind == "oeuf" else .75)
    for px, pz in ((-.045, -.030), (.0, -.030), (.045, -.030), (-.02, -.065), (.02, -.065), (0, -.098)): B((px, f + pz * cos(a) - .010 * sin(a) - .006, .008 + pz * sin(a) + .010 * cos(a)), .010, "white", on=n, seg=10)
    g = "pal_grelot"; tour(mat("#8a6fe0", .6, .03), .018); B((0, -nr - .030, -.026), .036, mat("#ffc62e", .22, 0, metal=.35), on=n); T([(-.022, -nr - .058, -.034), (0, -nr - .066, -.036), (.022, -nr - .058, -.034)], .004, "dark", on=n); B((0, -nr - .056, -.050), .007, "dark", on=n, seg=10)
    g = "pal_tricot"; P3 = [mat(q, .95, .06, 45, bump=.4) for q in ("#57b6a6", "#fff4dd", "#ff9b6a")]
    if kind == "oeuf":
        for k in range(8): h = .085 + k * .024; u = (h - .30) / .255; r = math.sqrt(max(0, 1 - u * u)); o = lathe([(.205 * r - .004, -.016), (.205 * r + .013, 0), (.205 * r - .004, .016)], P3[k % 3], (0, 0, h), parent=body, tag=g); o.scale = (1, .953, 1)
    else:
        for k in range(8): h = -.075 + k * .030; u = h / .20; r = math.sqrt(max(0, 1 - u * u)); o = lathe([(.155 * r - .004, -.020), (.155 * r + .013, 0), (.155 * r - .004, .020)], P3[k % 3], (0, .03 + h, .20), parent=body, tag=g, rot=(-pi / 2, 0, 0)); o.scale = (1, .94, 1)
def show(name, alone):
    for o in bpy.data.objects:
        t = o.get("tag")
        if t is None: continue
        o.hide_render = not (t in ("body", "detail") or t == name); o.is_holdout = alone and t != name
if __name__ == "__main__":
    out, what = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True); who = sys.argv[3].split(",") if len(sys.argv) > 3 else KINDS
    size = (-pals.W / 2, -pals.FOOT, pals.W, pals.H, pals.P)
    if what in ("rendu", "essai"):
        for kind in who:
            for part in (["marche"] if what == "essai" else ["marche", "poses"]):
                reset(); lib._m.clear(); G = (pals if part == "marche" else care).build(kind); dress(kind, G)
                for name in PARURES:
                    if what == "essai":
                        show(name, False)
                        for d, f in ((0, 0), (1, 2), (3, 0)): pals.pose(G, f, d); shot(f"{out}/e-{kind}-{name}-{d}.png", *size, 8)
                        continue
                    for a in ([(d, f) for d in range(8) for f in range(pals.FRAMES)] if part == "marche" else range(4)):
                        p = f"{out}/{kind}-{name}_" + ("%d_%d" % a if part == "marche" else "p%d" % a) + ".png"
                        if os.path.exists(p): continue
                        if part == "marche": pals.pose(G, a[1], a[0])
                        else: care.pose(G, care.POSES[a], kind)
                        show(name, True)
                        if part == "poses":
                            for o in bpy.data.objects:
                                if (o in G["open"] and care.POSES[a] in G["shut"]) or any(o in v for n, v in G["shut"].items() if n != care.POSES[a]): o.hide_render = True
                        shot(p, *size, 16)
    if what == "pack":
        from PIL import Image
        dst = os.path.dirname(os.path.abspath(__file__)) + "/../../frontend/assets/world/"; w, h = round(pals.W * pals.P), round(pals.H * pals.P)
        for kind in KINDS:
            for name in PARURES:   # huit lignes de marche, puis une ligne de poses
                if not os.path.exists(f"{out}/{kind}-{name}_p3.png") or not os.path.exists(f"{out}/{kind}-{name}_7_4.png"): continue
                S = Image.new("RGBA", (w * 5, h * 9))
                for d in range(8):
                    for f in range(5): S.paste(Image.open(f"{out}/{kind}-{name}_{d}_{f}.png"), (f * w, d * h))
                for f in range(4): S.paste(Image.open(f"{out}/{kind}-{name}_p{f}.png"), (f * w, 8 * h))
                S.save(f"{dst}par-{kind}-{name[4:]}.webp", quality=84, method=6, alpha_quality=88)
