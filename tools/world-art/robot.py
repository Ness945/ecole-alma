# Le petit robot de l'Île des songes : quatre couleurs, quatre directions, content et étourdi ; puis les dalles du parcours.
# python robot.py SORTIE robot [numéros] | sol | pack
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import lib
from math import pi, sin, cos
P = 200; W, H, FOOT = 1.0, 1.1, .90
COLORS = ["#7cc4ee", "#f29ab8", "#8fd6a8", "#f6c65b"]
POSES = ["bas", "droite", "haut", "gauche", "content", "oups"]
def star(x, y, z, r, m, th=.03, rx=pi / 2, parent=None):
    o = flat([(r * (1 if i % 2 == 0 else .52) * sin(i * pi / 5), r * (1 if i % 2 == 0 else .52) * cos(i * pi / 5)) for i in range(10)], 0, th, m, .012, parent); o.location = (x, y, z); o.rotation_euler = (rx, 0, 0); return o
def robot(color, pose):
    c, cream, dark = mat(color, .42, .04), mat("#fffaf0", .5, .03), mat("#33305c", .25, 0)
    root = empty(); G = empty((0, 0, .05 if pose == "content" else 0), root)
    for s in (-1, 1):
        box((s * .115, -.015, .055), (.13, .22, .10), dark, .045, parent=root if pose != "content" else G); ball((s * .115, -.02, .115), (.05, .06, .05), cream, parent=G)
    box((0, 0, .23), (.34, .28, .24), c, .09, parent=G)
    box((0, -.142, .235), (.17, .02, .12), cream, .03, parent=G)
    for i, k in enumerate(("#f2728c", "#ffd152", "#6fd0a0")): ball((-.05 + i * .05, -.156, .235), (.017, .010, .017), mat(k, .35, 0, emit=.25), parent=G)
    head = empty((0, 0, .36), G)
    if pose == "oups": head.rotation_euler = (.10, .22, 0)
    if pose == "content": head.rotation_euler = (-.12, 0, 0)
    box((0, 0, .15), (.46, .34, .29), c, .12, parent=head)
    box((0, -.160, .15), (.36, .035, .20), dark, .07, parent=head)
    glow = mat("#a8f4ff", .3, 0, emit=1.1)
    if pose == "content":
        for s in (-1, 1): tube([(s * .085 - .033, -.186, .150), (s * .085, -.187, .180), (s * .085 + .033, -.186, .150)], .011, glow, parent=head)
        tube([(-.045, -.186, .105), (0, -.188, .082), (.045, -.186, .105)], .010, glow, parent=head)
    elif pose == "oups":
        for s in (-1, 1): tube([(s * .085 + .030 * cos(a) * (1 - a / 16), -.186, .160 + .030 * sin(a) * (1 - a / 16)) for a in [i * .8 for i in range(14)]], .007, glow, parent=head)
        tube([(-.05, -.186, .092), (-.017, -.187, .106), (.017, -.187, .088), (.05, -.186, .102)], .009, glow, parent=head)
    else:
        for s in (-1, 1): ball((s * .085, -.180, .160), (.027, .010, .036), glow, parent=head)
        tube([(-.032, -.186, .103), (0, -.188, .092), (.032, -.186, .103)], .009, glow, parent=head)
    for s in (-1, 1): cone((s * .245, 0, .15), .065, .05, .05, cream, rot=(0, s * pi / 2, 0), parent=head)
    tube([(0, 0, .28), (.0, .01, .37)], .013, cream, parent=head); star(0, .02, .42, .062, mat("yellow", .4, 0, emit=.2), .028, parent=head)
    # Une flèche claire sur la tête : on voit toujours de quel côté il regarde.
    o = flat([(-.075, .05), (0, -.075), (.075, .05), (0, .015)], .292, .014, cream, .005, head)
    up = {"content": 2.5, "oups": 1.0}.get(pose, .35)
    for s in (-1, 1):
        a = up; tube([(s * .17, 0, .29), (s * (.17 + .10 * sin(a)), -.02, .29 - .10 * cos(a)), (s * (.17 + .15 * sin(a)), -.06, .29 - .16 * cos(a))], .030, cream, parent=G); ball((s * (.17 + .15 * sin(a)), -.065, .29 - .17 * cos(a)), .042, c, parent=G)
    root.rotation_euler = (0, 0, {"droite": pi / 2, "haut": pi, "gauche": -pi / 2}.get(pose, 0)); return root
def nuage():
    m = mat("#d9c8f4", .85, .05, 5); box((0, 0, -.09), (.94, .94, .18), m, .085)
    R = random.Random(3)
    for x in (-.36, -.12, .13, .37): ball((x, -.42, -.17), (.15, .10, .11 + R.random() * .03), mat("#b9a3e6", .9, .05))
    box((0, 0, .002), (.78, .78, .012), mat("#e9dcfb", .8, .03), .006)
def base():
    nuage(); cone((0, 0, .025), .37, .35, .05, "violet"); cone((0, 0, .055), .30, .29, .03, mat("#8ff0d2", .4, 0, emit=.5)); cone((0, 0, .072), .23, .22, .02, "violet")
    o = flat([(.02, .17), (-.10, -.01), (-.015, -.01), (-.03, -.17), (.10, .03), (.015, .03)], .082, .014, mat("#fff2a8", .4, 0, emit=.5), .004)
def etoile():
    ground_catcher(); o = star(0, 0, .27, .20, mat("yellow", .35, .04, emit=.12), .07); o.rotation_euler = (pi / 2 - .18, 0, 0)
    for s in (-1, 1): ball((s * .05, -.086, .285), (.015, .008, .022), "dark")
    tube([(-.03, -.084, .235), (0, -.088, .222), (.03, -.084, .235)], .006, "dark")
if __name__ == "__main__":
    out, what = sys.argv[1], sys.argv[2]; os.makedirs(out + "/r", exist_ok=True); test = len(sys.argv) > 3
    if what == "robot":
        for j, c in enumerate(COLORS):
            if test and str(j) not in sys.argv[3]: continue
            for f, k in enumerate(POSES):
                reset(); lib._m.clear(); robot(c, k); ground_catcher(); shot(f"{out}/r/robot_{j}_{f}.png", -W / 2, -FOOT, W, H, P, 16)
    if what == "sol":
        for k, fn in dict(nuage=nuage, base=base, etoile=etoile).items():
            reset(); lib._m.clear(); random.seed(5); fn(); shot(f"{out}/r/{k}.png", -.6, -.75, 1.2, 1.5, 180, 20)
    if what == "pack":
        from pathlib import Path; from PIL import Image; import numpy as np
        src = Path(__file__).with_name("pack.py").read_text(encoding="utf-8"); exec(src[src.index("SHADOW ="):src.index("meta = {}")]); front = Path(__file__).resolve().parents[2] / "frontend/assets/world"
        def soft(path):
            # Même ombre que le reste du monde, fondue avant le bord de la case.
            v = np.asarray(clean(Image.open(path).convert("RGBA"))).astype(float).copy(); n = v.shape[1]; v[..., 3] *= np.clip((n - 1 - np.arange(n)) / 30, 0, 1); return Image.fromarray(v.astype("uint8"))
        S = Image.new("RGBA", (200 * 6, 220 * 4)); [S.paste(soft(f"{out}/r/robot_{j}_{f}.png"), (200 * f, 220 * j)) for j in range(4) for f in range(6)]; S.save(front / "robot.webp", quality=88, method=6, alpha_quality=92)
        S = Image.new("RGBA", (216 * 3, 270)); [S.paste((soft(f"{out}/r/{k}.png") if k == "etoile" else Image.open(f"{out}/r/{k}.png").convert("RGBA")), (216 * i, 0)) for i, k in enumerate(("nuage", "base", "etoile"))]; S.save(front / "robot-sol.webp", quality=88, method=6, alpha_quality=92)
