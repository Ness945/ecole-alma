# Tout ce qui sert au compagnon : gamelle, friandises, baquet, paniers, jouets, et ses poses (mange, dort, content).
# python care.py SORTIE items [nom,…] | poses [essai] | pack
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import pals
from math import sin, cos, pi
KINDS = ("oeuf", "dragon", "licorne", "renard")
def arc(profile, m, a0=0, a1=2 * pi, seg=56, th=.03):
    # Paroi tournante, entière ou seulement sa moitié avant : le compagnon se glisse entre les deux.
    v, f = [], []; full = a1 - a0 > 6.28; n = seg if full else seg + 1
    for r, h in profile:
        for i in range(n): a = a0 + (a1 - a0) * i / seg; v.append((r * cos(a), r * sin(a), h))
    for j in range(len(profile) - 1):
        for i in range(seg): a, b = j * n + i, j * n + (i + 1) % n; f.append((a, b, b + n, a + n))
    me = bpy.data.meshes.new("a"); me.from_pydata(v, [], f); me.update(); from lib import _mesh
    o = _mesh("arc", me, (0, 0, 0), (0, 0, 0), None, m, None); d = o.modifiers.new("so", "SOLIDIFY"); d.thickness = th; return o
def ring(r, z, t, m, front=False, squash=1):
    n = 28; pts = [(r * cos(a), r * sin(a) * squash, z) for a in ([pi + i * pi / 14 for i in range(15)] if front else [i * 2 * pi / n for i in range(n)])]
    return tube(pts, t, m, cyclic=not front)
def star(x, y, z, r, m, th=.03, rot=0):
    o = flat([(r * (1 if i % 2 == 0 else .5) * sin(i * pi / 5 + rot), r * (1 if i % 2 == 0 else .5) * cos(i * pi / 5 + rot)) for i in range(10)], 0, th, m, .012); o.location = (x, y, z); return o
def gamelle():
    lathe([(.10, .0), (.20, .005), (.215, .05), (.195, .115), (.17, .115), (.15, .05), (.0, .045)], "mint")
    ring(.187, .118, .016, "cream")
    for a in (-2.2, -1.57, -.94): ball((.207 * cos(a), .207 * sin(a), .06), (.026, .014, .024), "yellow", rot=(0, 0, a + pi / 2))
def pomme():
    ball((0, 0, .10), (.115, .115, .105), mat("red", .35, .08)); ball((0, 0, .195), (.045, .045, .02), "terra2"); tube([(0, 0, .18), (.012, 0, .23), (.03, 0, .26)], .010, "wood2")
    ball((.07, -.01, .245), (.05, .022, .014), "leaf", rot=(0, -.4, .2)); ball((-.045, -.085, .145), (.022, .012, .03), mat("#ffd9cf", .3, 0), rot=(0, -.5, 0))
def carotte():
    cone((0, 0, .075), .012, .078, .31, mat("#f58a3c", .6, .06), rot=(0, pi / 2, .5)); ball((.135, .073, .075), (.05, .076, .076), mat("#f58a3c", .6, .06), rot=(0, 0, .5))
    for i, d in enumerate((-.5, -.1, .35, .8)): tube([(.165, .09, .09), (.23 + .02 * i, .10 + d * .06, .15 + .02 * (i % 2)), (.29, .11 + d * .14, .17 + .05 * (i % 2))], .017, "leaf" if i % 2 else "leaf3")
    for x in (-.07, .0, .07): ball((x * .88, x * .48 - .055, .115), (.006, .024, .006), "terracotta", rot=(0, 0, .5))
def myrtilles():
    for i, (x, y, z) in enumerate(((-.08, -.03, .055), (.03, -.07, .055), (.09, .03, .055), (-.02, .06, .055), (-.02, -.01, .13), (.06, -.01, .125))):
        ball((x, y, z), .062, mat("#4a62b8" if i % 2 else "#5a78cf", .45, .08)); ball((x, y - .02, z + .054), (.02, .02, .010), "dark")
    ball((-.13, .03, .10), (.07, .032, .014), "leaf", rot=(0, .3, .7)); ball((.13, .07, .10), (.06, .03, .014), "leaf3", rot=(0, -.3, -.6))
def biscuit():
    o = star(0, .0, .06, .165, mat("#dfa45c", .8, .10, 14), .05); o.rotation_euler = (.55, 0, .1); o = star(0, -.016, .115, .125, "#fff0dc", .016); o.rotation_euler = (.55, 0, .1)
    for i, (x, y) in enumerate(((0, .05), (-.055, -.0), (.05, .0), (.0, -.045))): ball((x, y * .85 - .025, .142 + y * .55), .014, ["rose", "sky", "yellow", "lilac"][i])
def planks(front):
    a0, a1 = (pi, 2 * pi) if front else (0, 2 * pi); n = 9 if front else 18
    for i in range(n):
        a = a0 + (i + .5) * (a1 - a0) / n; box((.392 * cos(a), .392 * sin(a), .135), (.132, .042, .27), "light" if i % 2 else "wood", .014, rot=(0, 0, a + pi / 2))
    for z in (.065, .205): ring(.418, z, .014, "blue", front)
def baquet():
    planks(False); cone((0, 0, .03), .37, .37, .05, "wood2"); cone((0, 0, .165), .372, .372, .02, mat("sky", .12, .05), bevel=0)
    R = random.Random(4)
    for i in range(20): a = i * pi / 10; ball((.315 * cos(a), .315 * sin(a), .185), R.uniform(.035, .065), mat("#ffffff", .5, 0))
def baquet_av():
    planks(True); R = random.Random(9)
    for i in range(9): a = pi + (i + .5) * pi / 9; ball((.31 * cos(a), .31 * sin(a), .20), R.uniform(.045, .075), mat("#ffffff", .5, 0))
def eponge():
    box((0, 0, .06), (.24, .16, .11), mat("yellow", .95, .14, 26, bump=.6), .035); box((0, 0, .015), (.242, .162, .035), "leaf", .012)
def panier_c(front, kind):
    pillow = dict(panier="#f7a8b8", nuage="#a9d8f2", royal="#8f6fd0")[kind]
    if not front: ball((0, 0, .075), (.36, .30, .075), mat(pillow, .9, .06, 9)); cone((0, 0, .03), .33, .35, .05, "wood2" if kind == "panier" else "creme2")
    if kind == "panier":
        for i, z in enumerate((.045, .09, .135, .18)):
            r = .36 + .018 * i; n = 40; k = (range(20, 41) if front else range(n))
            tube([((r + .014 * (-1) ** (j + i)) * cos(j * 2 * pi / n), (r + .014 * (-1) ** (j + i)) * sin(j * 2 * pi / n) * .86, z) for j in k], .027, "light" if i % 2 else "wood", cyclic=not front)
        ring(.425, .22, .036, "wood", front, .86)
    if kind == "nuage":
        R = random.Random(2)
        for i in range(15):
            a = i * 2 * pi / 15 + .1; r = R.uniform(.105, .135)
            if not front or sin(a) < .02: ball((.385 * cos(a), .385 * sin(a) * .86, .115 + R.uniform(-.015, .02)), r, mat("#fbfaff", .85, .03))
    if kind == "royal":
        for z, r, t, c in ((.07, .375, .075, "violet"), (.17, .385, .062, "lilac")): ring(r, z, t, c, front, .86)
        for i in range(12):
            a = i * pi / 6 + .26
            if not front or sin(a) < 0: ball((.41 * cos(a), .41 * sin(a) * .86, .225), .034, mat("gold", .3, .05))
def panier(): panier_c(False, "panier")
def panier_av(): panier_c(True, "panier")
def nuage(): panier_c(False, "nuage")
def nuage_av(): panier_c(True, "nuage")
def royal(): panier_c(False, "royal")
def royal_av(): panier_c(True, "royal")
def pelote(brin=True):
    ball((0, 0, .15), .142, mat("rose", .95, .08, 10)); R = random.Random(3)
    for i in range(11):
        u = Vector((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-1, 1))).normalized(); a = u.orthogonal().normalized(); b = u.cross(a); o = R.uniform(-.06, .06); r = math.sqrt(.147 ** 2 - o * o)
        tube([tuple(Vector((0, 0, .15)) + u * o + (a * cos(t) + b * sin(t)) * r) for t in [j * pi / 8 for j in range(16)]], .011, "pink" if i % 3 else "#f7b6ca", cyclic=True)
    if brin: tube([(.10, -.06, .03), (.22, -.12, .015), (.30, -.04, .015), (.39, -.10, .015)], .011, "pink")
def pelote_roule(): pelote(False)
def cerceau():
    n = 24; cols = ("red", "yellow")
    for i in range(12): tube([(.47 * cos(a), 0, .66 + .47 * sin(a)) for a in [(i * 2 + j * 1.02) * pi / 12 for j in (0, .5, 1, 1.5, 2)]], .045, cols[i % 2])
    for s in (-1, 1): box((s * .40, 0, .045), (.17, .44, .09), "blue", .03); tube([(s * .40, 0, .08), (s * .41, 0, .42)], .034, "blue2")
    for a in range(5): b = pi / 2 + (a - 2) * .45; star(.47 * cos(b), -.05, .66 + .47 * sin(b), .055, "gold", .02).rotation_euler = (pi / 2, 0, 0)
def tunnel():
    root = empty(); cols = ("mint", "creme2", "yellow", "creme2", "pink", "creme2", "sky")
    for i, c in enumerate(cols):
        x = (i - 3) * .215; o = lathe([(.375, -.112), (.40, -.055), (.40, .055), (.375, .112)], c, (x, 0, .37), root, rot=(0, pi / 2, 0)); ring_ = tube([(x - .108, .388 * cos(a), .37 + .388 * sin(a)) for a in [j * pi / 12 for j in range(24)]], .020, "terracotta", parent=root, cyclic=True)
    tube([(.755, .388 * cos(a), .37 + .388 * sin(a)) for a in [j * pi / 12 for j in range(24)]], .036, "terracotta", parent=root, cyclic=True); tube([(-.755, .388 * cos(a), .37 + .388 * sin(a)) for a in [j * pi / 12 for j in range(24)]], .036, "terracotta", parent=root, cyclic=True)
    for s in (-1, 1): box((s * .5, -.34, .03), (.12, .16, .06), "terra2", .02, parent=root); box((s * .5, .34, .03), (.12, .16, .06), "terra2", .02, parent=root)
    cone((.70, 0, .37), .36, .36, .02, "plum", rot=(0, pi / 2, 0), parent=root)
    root.rotation_euler = (0, 0, -.42)
ITEMS = dict(gamelle=gamelle, pomme=pomme, carotte=carotte, myrtilles=myrtilles, biscuit=biscuit, baquet=baquet, baquet_av=baquet_av, eponge=eponge, panier_osier=panier, panier_osier_av=panier_av, panier_nuage=nuage, panier_nuage_av=nuage_av, panier_royal=royal, panier_royal_av=royal_av, pelote=pelote, pelote_roule=pelote_roule, cerceau=cerceau, tunnel=tunnel)
FREE = ("_av", "pomme", "carotte", "myrtilles", "biscuit", "eponge", "_roule")   # sans ombre au sol : posés dans autre chose, ou en mouvement
BIG = dict.fromkeys(("gamelle", "pomme", "carotte", "myrtilles", "biscuit", "eponge", "pelote", "pelote_roule"), 2.5)   # petits objets, rendus plus grands pour rester nets dans le tiroir
BOX = (-1.1, -1.35, 2.3, 2.0)
POSES = ("mange", "croque", "dort", "content")
def pose(G, k, kind):
    d = dict(mange=.35, croque=.35, dort=.40, content=.25)[k]; G["root"].rotation_euler = (0, 0, d * pi / 4); b, h = G["body"], G["head"]; egg = kind == "oeuf"; z = .30 if egg else .33
    b.location = (0, 0, dict(mange=0, croque=0, dort=-.05, content=.03)[k]); b.scale = (1, 1, dict(mange=.97, croque=1, dort=.86, content=1.04)[k])
    b.rotation_euler = (dict(mange=.34, croque=.16, dort=.10, content=-.06)[k] if egg else 0, 0, 0)
    h.location = (0, 0, z) if egg else (0, *dict(mange=(-.17, .20), croque=(-.14, .27), dort=(-.13, .20), content=(-.09, .34))[k]); h.rotation_euler = (0 if egg else dict(mange=.42, croque=.12, dort=.20, content=-.30)[k], 0, 0)
    for i, l in enumerate(G["legs"]): l.rotation_euler = ((1.25 if i % 2 else -1.25, 0, 0) if k == "dort" and not egg else (-.9, 0, 0) if k == "dort" else (0, 0, 0))
    for s in (-1, 1):
        if "w%d" % s in G: G["w%d" % s].rotation_euler = (dict(dort=1.5, content=.65).get(k, 1.15), 0, s * .15)
def build(kind):
    lids = []
    def eyes(head, x, y, z, r=.030):
        before = set(bpy.data.objects); real(head, x, y, z, r); lids.append(([o for o in bpy.data.objects if o not in before][:4], head, x, y, z, r))
    real = pals.eyes; pals.eyes = eyes; G = pals.build(kind); pals.eyes = real; opened, head, x, y, z, r = lids[0]; G["open"] = opened; G["shut"] = {}
    for name, up in (("dort", -1), ("content", 1)): G["shut"][name] = [tube([(s * x + r * 1.25 * q, y - r * .75 + abs(q) * .012 + abs(s * x + r * q) * .10, z + up * r * (.75 - 1.1 * q * q)) for q in (-1, -.5, 0, .5, 1)], .0095, "dark", parent=head, tag="detail") for s in (-1, 1)]
    return G
if __name__ == "__main__":
    out, what = sys.argv[1], sys.argv[2]; os.makedirs(out + "/c", exist_ok=True); rest = sys.argv[3:]
    if what == "items":
        for k in (rest[0].split(",") if rest else ITEMS):
            reset(); import lib; lib._m.clear(); random.seed(5)
            if not any(k.endswith(f) for f in FREE): ground_catcher()
            ITEMS[k](); shot(f"{out}/c/{k}.png", *BOX, 160 * BIG.get(k, 1), 22); print("fait", k, flush=True)
    if what == "poses":
        for kind in (rest[0].split(",") if rest else KINDS):
            reset(); import lib; lib._m.clear(); G = build(kind)
            for L in (["all"] if len(rest) > 1 else ["body", "detail"]):
                for f, k in enumerate(POSES):
                    pose(G, k, kind)
                    for o in bpy.data.objects:
                        g = o.get("tag"); hidden = (o in G["open"] and k in G["shut"]) or any(o in v for n, v in G["shut"].items() if n != k)
                        if g: o.hide_render = hidden or (g == "detail" and L == "body"); o.is_holdout = L == "detail" and g == "body"
                    shot(f"{out}/c/pose-{kind}-{L}_{f}.png", -pals.W / 2, -pals.FOOT, pals.W, pals.H, pals.P, 24)
            print("fait", kind, flush=True)
    if what == "pack":
        from pathlib import Path; from PIL import Image; import numpy as np
        src = Path(__file__).with_name("pack.py").read_text(encoding="utf-8"); exec(src[src.index("SHADOW ="):src.index("meta = {}")]); front = Path(__file__).resolve().parents[2] / "frontend"
        L = []
        for k in ITEMS:
            im = Image.open(f"{out}/c/{k}.png"); im = clean(im) if not any(k.endswith(f) for f in FREE) else im.convert("RGBA"); b = im.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox(); L.append((k, im.crop(b), round(1.1 * 160 * BIG.get(k, 1)) - b[0], round(1.35 * 160 * BIG.get(k, 1)) - b[1]))
        L.sort(key=lambda t: -t[1].height); W = 1024; x = y = row = 0; meta, pos = {}, []
        for k, im, ax, ay in L:
            if x + im.width + 2 > W: x, y, row = 0, y + row + 2, 0
            pos.append((im, x, y)); meta[k] = [x, y, im.width, im.height, ax, ay] + ([BIG[k]] if k in BIG else []); x += im.width + 2; row = max(row, im.height)
        S = Image.new("RGBA", (W, y + row)); [S.paste(i, (a, b)) for i, a, b in pos]; S.save(front / "assets/world/soins.webp", quality=90, method=6, alpha_quality=92)
        for layer in ("body", "detail"):
            S = Image.new("RGBA", (224 * 4, 196 * 4)); [S.paste(Image.open(f"{out}/c/pose-{k}-{layer}_{f}.png"), (224 * f, 196 * j)) for j, k in enumerate(KINDS) for f in range(4)]; S.save(front / f"assets/world/soins-{layer}.webp", quality=86, method=6, alpha_quality=90)
        (front / "js/care-atlas.js").write_text("// Écrit par tools/world-art/care.py : [x, y, largeur, hauteur, point au sol x, point au sol y, agrandissement] dans assets/world/soins.webp.\nexport const CARE = " + json.dumps(meta, separators=(",", ":")).replace("],", "],\n") + ";\n", encoding="utf-8")
