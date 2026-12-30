# « Le village prend vie » : la place, la pâtisserie d'Alma (dehors et dedans), ses équipements, ses gâteaux et la fête.
# python bourg.py SORTIE objets [noms] | place | dedans [0-3] | pack
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import lib
from math import pi, sin, cos
R = random.Random(12)
Q, B, C, T = box, ball, cone, tube
BOXES = {}          # nom : (demi-largeur, hauteur montrée, profondeur devant), en unités
def prop(hw, top, front=.35, ppu=160, ground=True):
    def deco(f): BOXES[f.__name__] = (f, hw, top, front, ppu, ground); return f
    return deco
WOODS = ("wood", "wood2", "light")
COULEURS = ["#ee7f9d", "#57b6a6", "#a98ae0", "#f2a93b"]      # rose, menthe, lilas, miel
MURS = ["#fff0dc", "#fdf3df", "#fff1e6", "#fff4dc"]
DEDANS = [("#fbdde2", "#f3a9ba"), ("#d9f0e6", "#8ccfbd"), ("#e8def8", "#bfa6ea"), ("#fdeac4", "#f4c56c")]
def star(x, y, z, r, m, th=.03, rx=pi / 2):
    o = flat([(r * (1 if i % 2 == 0 else .5) * sin(i * pi / 5), r * (1 if i % 2 == 0 else .5) * cos(i * pi / 5)) for i in range(10)], 0, th, m, .012); o.location = (x, y, z); o.rotation_euler = (rx, 0, 0); return o
def ring(x, y, z, r, t, m, rot=(0, 0, 0)): o = T([(r * cos(i * pi / 8), r * sin(i * pi / 8), 0) for i in range(16)], t, m, cyclic=True); o.location = (x, y, z); o.rotation_euler = rot; return o
# --- La boutique, vue de la place
def shop(c, old=False):
    wall = "#d8ccb8" if old else MURS[0]; c = "#9a9186" if old else c; tr = "#8b7a68" if old else "#ffffff"; roof = "#8f8378" if old else c
    Q((0, 1.25, 1.25), (4.2, 2.5, 2.5), mat(wall, .9, .10 if old else .04, 3), .08); Q((0, 1.25, .14), (4.32, 2.56, .28), "stone2")
    for s in (-1, 1):
        for k in range(13):
            if old and (s, k) in ((-1, 3), (-1, 9)): continue
            Q((-2.13 + k * .355, 1.25 + s * .70, 3.02), (.37, 1.78, .20), mat(roof, .8, .14 if old else .06, 4), .085, rot=(s * -.52, .05 * (k % 3 - 1) if old else 0, 0))
    Q((0, 1.25, 3.46), (4.55, .32, .26), mat(roof, .8, .08), .1); Q((0, 1.25, 2.52), (4.45, 2.85, .16), mat(tr, .8, .05), .07)
    if old: Q((-1.1, .52, 2.98), (.62, 1.2, .05), "dark", .02, rot=(.52, 0, 0)); Q((-1.0, .42, 3.05), (.9, .18, .05), "wood", .01, rot=(.52, 0, .5))
    Q((1.35, 1.5, 3.55), (.46, .46, .9), mat("#a3705c" if old else "terracotta", .9, .15), .05); Q((1.35, 1.5, 4.0), (.58, .58, .14), "terra2", .04)
    # Vitrines et porte.
    for s in (-1, 1):
        u = s * 1.34; Q((u, -.02, 1.12), (1.22, .14, 1.32), mat(tr, .7, .04)); Q((u, -.075, 1.15), (1.04, .08, 1.10), mat("#54727c" if old else "#7fb6c9", .2, .05)); Q((u, -.13, .40), (1.34, .36, .15), mat("wood2" if old else "light", .8, .1))
        if old:
            for r_, z in ((.35, 1.35), (-.28, .95), (.12, 1.15)): Q((u, -.15, z), (1.38, .05, .17), mat("wood", .9, .2), .015, rot=(0, r_, 0))
        else:
            Q((u, -.115, 1.38), (1.04, .05, .05), tr); Q((u, -.115, 1.15), (.05, .05, 1.10), tr)
            for k in range(3):
                v = u - .34 + .34 * k; C((v, -.17, .53), .03, .09, .12, "white"); B((v, -.17, .64), (.115, .10, .085), ["#f7a8bd", "#fff3dc", "#b98a5c"][(k + (s > 0)) % 3]); B((v, -.18, .735), .035, "red")
    Q((0, -.02, .98), (1.06, .16, 1.96), mat(tr, .7, .04)); Q((0, -.09, .93), (.86, .10, 1.80), mat("#6f5a48" if old else c, .7, .08))
    Q((0, -.15, 1.28), (.58, .05, .72), mat("#4a5a60" if old else "#a9d9ea", .2, .04)); B((.33, -.17, .86), .055, "gold")
    if old: Q((0, -.19, 1.05), (1.15, .05, .17), mat("wood", .9, .2), .015, rot=(0, .5, 0)); Q((0, -.20, 1.0), (1.15, .05, .17), mat("wood2", .9, .2), .015, rot=(0, -.42, 0))
    Q((0, -.38, .06), (1.3, .62, .12), "stone")
    # Auvent rayé et enseigne : le nom est écrit par le jeu.
    if old:
        for k in range(9):
            if k in (2, 6): continue
            Q((-1.96 + k * .49, -.34, 1.98 + .05 * sin(k * 2)), (.46, .72, .05), mat("#c9bda6" if k % 2 else "#a99a86", .95, .2), .02, rot=(.55 + .1 * sin(k * 3), 0, 0))
        Q((.12, -.16, 2.50), (2.3, .10, .52), mat("wood2", .95, .25), .03, rot=(0, -.09, 0))
    else:
        for k in range(14):
            m = mat(c if k % 2 == 0 else "#fffaf0", .8, .04); u = -2.015 + k * .31; Q((u, -.36, 1.98), (.315, .84, .10), m, .04, rot=(.42, 0, 0)); B((u, -.75, 1.80), (.158, .075, .14), m)
        Q((0, -.30, 2.62), (2.72, .14, .66), mat("light", .7, .06), .08); Q((0, -.36, 2.62), (2.54, .08, .52), mat("#fffaf0", .8, .02), .06)
        for s in (-1, 1):
            e = (s * 1.62, -.26, 2.72); C((e[0], e[1], 2.60), .11, .19, .26, mat(c, .7, .03)); 
            for j, (r_, z) in enumerate(((.20, .0), (.16, .10), (.11, .19), (.055, .26))): lathe([(r_ * .75, -.05), (r_, 0), (r_ * .7, .05)], "white", (e[0], e[1], 2.77 + z)); B((e[0], e[1], 2.77 + z), (r_ * .85, r_ * .85, .06), "white")
            B((e[0], e[1] - .02, 3.10), .065, "red")
            C((s * 2.02, -.42, .20), .15, .21, .40, "terracotta"); B((s * 2.02, -.42, .56), .25, "leaf")
            for j in range(5): B((s * 2.02 + .17 * cos(j * 1.3), -.60, .56 + .14 * sin(j * 1.3)), .06, ["yellow", "white", "pink"][j % 3])
    if old:
        for x, z in ((-1.95, .3), (1.9, .25), (-.75, .15), (.8, .12)):
            for j in range(5): B((x + R.uniform(-.2, .2), -.35 + R.uniform(-.1, .1), z * R.random()), (.10, .08, .16), R.choice(["leaf", "leaf2", "grass2"]))
        for s in (-1, 1): T([(s * 1.98, -.04, 2.3), (s * 1.84, -.10, 2.15), (s * 1.75, -.06, 2.42)], .006, "white")
FAC = dict(hw=2.75, top=6.0, front=1.05, ppu=120)
@prop(**FAC)
def boutique_vieille(): shop(None, True)
@prop(**FAC)
def boutique_0(): shop(COULEURS[0])
@prop(**FAC)
def boutique_1(): shop(COULEURS[1])
@prop(**FAC)
def boutique_2(): shop(COULEURS[2])
@prop(**FAC)
def boutique_3(): shop(COULEURS[3])
# --- La place
def bassin(eau):
    st = mat("#d8cdbb", .85, .10, 5); lathe([(.0, .02), (1.02, .02), (1.10, .10), (1.10, .36), (1.04, .42), (.92, .42), (.90, .16), (0, .14)], st); 
    for i in range(12): a = i * pi / 6; Q((1.03 * cos(a), 1.03 * sin(a), .43), (.24, .46, .08), mat("#e6dccb", .85, .08), .03, rot=(0, 0, a))
    C((0, 0, .55), .20, .13, .9, st); lathe([(.12, .92), (.40, 1.02), (.54, 1.14), (.50, 1.17), (.12, 1.04)], st); C((0, 0, 1.24), .10, .07, .30, st)
    if eau:
        w = mat("#7fd3f0", .08, .06, 4); C((0, 0, .33), .92, .92, .04, w, bevel=0); C((0, 0, 1.13), .47, .47, .03, w, bevel=0); star(0, -.02, 1.40, .15, "gold", .05)
        for i in range(8):
            a = i * pi / 4 + .2; T([(.48 * cos(a), .48 * sin(a), 1.15), (.60 * cos(a), .60 * sin(a), 1.02), (.68 * cos(a), .68 * sin(a), .36)], .026, mat("#c6f0ff", .1, 0, alpha=.85), radii=[.8, 1, 1.4]); B((.68 * cos(a), .68 * sin(a), .37), (.09, .09, .03), "white")
        for i in range(6): a = i * pi / 3; T([(0, 0, 1.40), (.12 * cos(a), .12 * sin(a), 1.62), (.30 * cos(a), .30 * sin(a), 1.17)], .016, mat("#c6f0ff", .1, 0, alpha=.85))
    else:
        for i in range(16): a = R.uniform(0, 6.3); r_ = R.uniform(.1, .8); B((r_ * cos(a), r_ * sin(a), .20), (.08, .06, .02), R.choice(["#c98b4a", "#d9a85a", "#a3703c"]), rot=(.2, 0, a))
        for a in (.8, 2.2, -1.2, -1.9): B((1.08 * cos(a), 1.08 * sin(a), .32), (.13, .10, .10), R.choice(["leaf", "leaf2"]))
        T([(.35, -1.08, .38), (.30, -1.11, .28), (.36, -1.12, .15)], .010, "dark")
@prop(1.35, 1.85, 1.3)
def fontaine_seche(): bassin(False)
@prop(1.35, 1.85, 1.3)
def fontaine(): bassin(True)
@prop(.75, 1.7, .4)
def tableau():
    for s in (-1, 1): Q((s * .52, 0, .62), (.09, .09, 1.24), "wood2", .02)
    Q((0, 0, .92), (1.16, .08, .72), "wood"); Q((0, -.045, .92), (1.02, .04, .58), mat("#e9c58d", .95, .12, 30))
    for s in (-1, 1): Q((s * .34, 0, 1.40), (.76, .34, .07), "terracotta", .03, rot=(0, s * .42, 0))
    for x, z, w, h, c, r_ in ((-.30, 1.0, .28, .32, "#fffaf0", .06), (.05, .92, .26, .24, "#ffe08a", -.08), (.34, 1.0, .24, .30, "#cdebf5", .05), (-.02, .74, .34, .14, "#ffd0dc", .03)): Q((x, -.075, z), (w, .012, h), c, .004, rot=(0, r_, 0)); B((x, -.088, z + h * .42), .016, "red")
@prop(.45, 2.05, .3)
def reverbere():
    k = mat("#3f5566", .5, .05, metal=.2); C((0, 0, .07), .20, .15, .14, k); C((0, 0, .80), .050, .040, 1.36, k); C((0, 0, 1.50), .10, .16, .07, k); B((0, 0, 1.68), (.15, .15, .17), mat("#ffe9a8", .3, 0, emit=1.0)); C((0, 0, 1.88), .24, .04, .14, k); B((0, 0, 1.97), .04, "gold")
@prop(.65, 1.45, .35)
def panneau():
    Q((0, 0, .60), (.11, .11, 1.2), "wood2", .02); B((0, 0, 1.24), .08, "gold")
    o = flat([(-.42, -.15), (.30, -.15), (.50, 0), (.30, .15), (-.42, .15)], 0, .06, mat("light", .8, .1), .02); o.location = (.02, -.10, .95); o.rotation_euler = (pi / 2, 0, 0)
@prop(1.25, 2.35, .6)
def fleuriste():
    Q((0, 0, .36), (1.9, .62, .72), mat("#8bbf6a", .8, .08)); Q((0, -.02, .75), (2.02, .72, .08), "light")
    for s in (-1, 1): Q((s * .93, .22, .85), (.07, .07, 1.7), "wood", .02)
    for k in range(7): m = mat("#5b9a4d" if k % 2 == 0 else "#fffaf0", .8, .04); u = -.87 + k * .29; Q((u, -.02, 1.70), (.295, .86, .07), m, .03, rot=(.30, 0, 0)); B((u, -.44, 1.56), (.146, .06, .10), m)
    for i, c in enumerate(("#f28fae", "#ffc93c", "#a98ae0", "#ffffff", "#ee5a45")):
        x = -.76 + i * .38; C((x, -.10, .87), .10, .14, .19, mat("#c9d6da", .4, .05, metal=.2))
        for j in range(8): a = j * 2.4; r_ = .035 + .013 * j; B((x + r_ * cos(a), -.10 + r_ * sin(a) * .8, 1.04 + .05 * ((j * 3) % 4) / 2), .054, mat(c, .7, .05)); 
        for j in range(4): B((x + .10 * cos(j * 1.6), -.10 + .09 * sin(j * 1.6), .98), (.06, .05, .04), "leaf")
# --- Dans la pâtisserie
@prop(.85, 2.4, 1.35)
def comptoir():
    c = mat("#ffffff", .7, .03); Q((0, 0, .39), (.78, 2.05, .78), c, .05); Q((0, 0, .81), (.94, 2.2, .09), mat("light", .55, .10, 8), .035)
    for k in range(5): Q((.40, -.80 + .40 * k, .40), (.04, .32, .56), mat("#f7c7d2", .8, .03), .02)
    for k in range(2): Q((-.18 + .36 * k, -1.04, .40), (.30, .04, .56), mat("#f7c7d2", .8, .03), .02)
    Q((0, .62, .94), (.46, .40, .20), mat("#57b6a6", .45, .05), .04); Q((0, .72, 1.13), (.42, .14, .26), mat("#57b6a6", .45, .05), .04, rot=(-.25, 0, 0)); Q((0, .645, 1.15), (.32, .02, .14), "#e6fbe9", .01, rot=(-.25, 0, 0))
    for i in range(3):
        for j in range(2): Q((-.11 + .11 * i, .52 - j * .09, 1.045), (.08, .06, .03), "white", .01)
    B((-.24, -.72, .90), (.075, .075, .055), "gold"); B((-.24, -.72, .955), .02, "red")
def fourneau(big):
    w = 1.75 if big else 1.25; c = mat("#e9795d" if big else "#f4ead8", .5, .05); Q((0, 0, .62), (w, .82, 1.24), c, .07); Q((0, 0, 1.28), (w + .10, .90, .10), mat("#5a5563", .4, .05), .03)
    for s in ((-1, 1) if big else (0,)):
        u = s * .42; d = .74 if big else .92; Q((u, -.42, .58), (d, .07, .74), mat("#5a5563", .4, .04), .05); Q((u, -.465, .60), (d - .20, .04, .44), mat("#ffb347", .3, .15, 5, emit=.55), .03); T([(u - d * .34, -.52, .88), (u + d * .34, -.52, .88)], .024, mat("#e8e4dd", .25, 0, metal=.6))
        for z in (.52, .66): Q((u, -.487, z), (d - .22, .012, .018), "dark", .004)
    for k in range(4 if big else 3): C((-.36 + .28 * k if big else -.28 + .28 * k, -.43, 1.10), .052, .045, .05, "gold", rot=(pi / 2, 0, 0))
    C((-w * .3, .10, 1.42), .15, .17, .20, mat("#7fb6c9", .35, .05, metal=.2)); C((-w * .3, .10, 1.53), .175, .16, .03, "white"); C((w * .28, .12, 1.65), .13, .13, .65, mat("#5a5563", .4, .05))
@prop(.95, 2.4, .65)
def four(): fourneau(False)
@prop(1.15, 2.4, .65)
def four_grand(): fourneau(True)
def etageres(n):
    w = 1.85; Q((0, .18, .60 + .10 * n), (w, .08, 1.2 + .2 * n), mat("#f7e8cf", .8, .05), .03); Q((0, -.05, .20), (w, .56, .40), mat("#f7c7d2", .8, .04), .04)
    for s in (-1, 1): Q((s * (w / 2), -.02, .62 + .1 * n), (.08, .60, 1.24 + .2 * n), "light", .03)
    for k in range(n): Q((0, -.10 + .10 * k, .44 + .34 * k), (w - .08, .44 - .06 * k, .05), "white", .015)
    Q((0, .02, 1.26 + .2 * n), (w + .14, .72, .08), "light", .03)
@prop(1.15, 2.25, .5)
def vitrine(): etageres(2)
@prop(1.15, 2.5, .5)
def vitrine_grande(): etageres(3)
@prop(1.25, 1.6, .75)
def table_cafe():
    C((0, 0, .04), .24, .20, .08, "white"); C((0, 0, .36), .045, .045, .64, "white"); C((0, 0, .70), .50, .50, .07, mat("#fffaf0", .6, .03)); ring(0, 0, .70, .50, .025, mat("#f28fae", .6, 0))
    C((0, .02, .80), .055, .075, .13, "sky"); 
    for a in (0, 2.1, 4.2): B((.045 * cos(a), .02 + .045 * sin(a), .93), .050, ["pink", "yellow", "white"][int(a / 2.1 + .1)])
    for s in (-1, 1):
        x = s * .78; C((x, 0, .38), .24, .24, .07, mat("#f28fae", .8, .04)); 
        for a in range(4): b = a * pi / 2 + .78; T([(x + .16 * cos(b), .16 * sin(b), .35), (x + .20 * cos(b), .20 * sin(b), .0)], .018, "white")
        T([(x + s * .20, -.17, .38), (x + s * .27, -.15, .84), (x + s * .27, .15, .84), (x + s * .20, .17, .38)], .022, "white")
@prop(.70, 1.75, .35)
def recettes():
    Q((0, 0, .70), (1.06, .34, 1.4), "wood", .04)
    for k in range(3): Q((0, -.10, .24 + .44 * k), (.92, .18, .36), "wood2", .01)
    cs = ["#ee7f9d", "#57b6a6", "#ffc93c", "#a98ae0", "#3f8fc4", "#ee5a45", "#fffaf0"]
    for k in range(3):
        x = -.40
        for i in range(8):
            w = .07 + .035 * R.random(); h = .24 + .08 * R.random()
            if k == 1 and i > 4: break
            Q((x + w / 2, -.17, .08 + .44 * k + h / 2), (w - .008, .16, h), mat(cs[(i * 3 + k) % 7], .8, .06), .010); x += w
    for s in (0, 1): C((.20 + .17 * s, -.17, .60), .07, .07, .17, mat(["#e8416f", "#f2a93b"][s], .2, .03)); C((.20 + .17 * s, -.17, .70), .075, .075, .04, "white")
@prop(.62, 1.5, .35)
def musique():
    Q((0, 0, .30), (.86, .44, .60), mat("#f7e8cf", .8, .05), .04); 
    for s in (-1, 1): Q((s * .20, -.225, .30), (.36, .02, .44), "light", .01); B((s * .05, -.245, .32), .022, "gold")
    Q((0, 0, .82), (.62, .30, .38), mat("#57b6a6", .5, .05), .08); C((-.13, -.155, .82), .115, .115, .03, "#fffaf0", rot=(pi / 2, 0, 0)); C((-.13, -.172, .82), .06, .06, .02, "dark", rot=(pi / 2, 0, 0))
    Q((.15, -.155, .89), (.20, .02, .10), "#ffe9a8", .01); 
    for k in range(2): B((.09 + .12 * k, -.165, .75), .032, "gold")
    T([(.24, .05, 1.0), (.34, .06, 1.32)], .010, "stone2"); B((.34, .06, 1.33), .022, "red")
@prop(.75, .62, .8, ground=False)
def ardoise():
    Q((0, 0, 0), (1.30, .06, .98), "wood", .03); Q((0, -.035, 0), (1.16, .03, .84), mat("#3c5a50", .9, .08), .01); Q((0, -.07, -.52), (1.0, .09, .05), "wood2", .01)
# --- Les gâteaux
def dore(c="#dd9a4a"): return mat(c, .55, .14, 7)
@prop(.30, .32, .22)
def croissant():
    for i in range(7):
        a = -1.25 + i * 2.5 / 6; r_ = .060 + .038 * cos(a); B((.155 * sin(a), .06 - .13 * cos(a) + .03, .072), (.045, r_, r_ * .95), dore("#d98c3a" if i % 2 else "#e8a552"), rot=(0, 0, -a * -1 + pi / 2 * 0))
@prop(.30, .32, .22)
def cookie():
    C((0, 0, .035), .170, .160, .065, dore("#d8a05a"), bevel=.03)
    for i in range(9): a = i * 2.4; r_ = .045 * math.sqrt(i); B((r_ * cos(a), r_ * sin(a), .066), (.024, .022, .015), "#5a3524")
@prop(.30, .46, .22)
def muffin():
    lathe([(.0, .01), (.095, .01), (.130, .15), (.125, .16)], mat("#f28fae", .8, .03)); 
    for i in range(16): a = i * pi / 8; T([(.100 * cos(a), .100 * sin(a), .015), (.136 * cos(a), .136 * sin(a), .15)], .011, mat("#f9b7c8", .8, 0))
    for r_, z in ((.150, .19), (.120, .25), (.078, .305)): B((0, 0, z), (r_, r_, .055), "white")
    B((0, 0, .365), .045, "red")
@prop(.30, .42, .22)
def brioche():
    B((0, 0, .11), (.165, .155, .115), dore("#e0a050")); B((0, 0, .245), (.080, .080, .075), dore("#d98f3c"))
    for i in range(8): a = i * pi / 4; B((.115 * cos(a), .108 * sin(a), .07), (.062, .062, .070), dore("#e8ae60"))
@prop(.34, .30, .22)
def eclair():
    T([(-.185, 0, .065), (0, 0, .070), (.185, 0, .065)], .075, dore("#e2a95c")); T([(-.165, -.005, .115), (0, -.005, .122), (.165, -.005, .115)], .052, mat("#6b3f2a", .2, .04)); 
    for k in range(5): T([(-.13 + k * .065 - .012, -.035, .160), (-.13 + k * .065 + .012, .028, .165)], .007, "white")
@prop(.30, .34, .22)
def macaron():
    m = mat("#a98ae0", .55, .05); B((0, 0, .055), (.145, .145, .055), m); C((0, 0, .095), .135, .135, .04, "white"); B((0, 0, .145), (.145, .145, .062), m); ring(0, 0, .072, .142, .012, mat("#bfa6ea", .8, .1, 40)); ring(0, 0, .118, .142, .012, mat("#bfa6ea", .8, .1, 40))
@prop(.30, .32, .22)
def tartelette():
    lathe([(0, .01), (.120, .01), (.165, .09), (.150, .10), (.13, .075), (0, .07)], dore("#dfa257"), wave=0); C((0, 0, .085), .140, .140, .03, mat("#fff3c4", .5, 0))
    for i in range(6): a = i * pi / 3; B((.080 * cos(a), .080 * sin(a), .125), (.045, .045, .050), mat("#e8394a", .25, .06))
    B((0, 0, .150), .050, mat("#e8394a", .25, .06)); B((.03, -.02, .20), (.035, .02, .012), "leaf")
@prop(.30, .28, .22)
def beignet():
    ring(0, 0, .070, .110, .068, dore("#dca055")); ring(0, 0, .090, .110, .060, mat("#f79ab6", .25, .02))
    for i in range(16): a = i * 2.4; r_ = .075 + .070 * ((i * 7) % 5) / 5; B((r_ * cos(a), r_ * sin(a), .150 - abs(r_ - .11) * .35), (.016, .007, .007), ["#ffffff", "#ffc93c", "#7fd3ee", "#a98ae0"][i % 4], rot=(0, 0, a * 3))
def carton(ferme):
    c = mat("#ffd9e2", .8, .03); w, d, h = 1.10, .52, .20
    if ferme:
        Q((0, 0, .15), (w, d, .30), c, .02); Q((0, 0, .15), (.12, d + .02, .315), "rose", .008); Q((0, 0, .15), (w + .02, .12, .315), "rose", .008)
        for s in (-1, 1): B((s * .10, 0, .345), (.105, .055, .045), "rose", rot=(0, s * .35, 0))
        B((0, 0, .345), .04, "rose")
    else:
        Q((0, 0, .02), (w, d, .04), c, .01)
        for s in (-1, 1): Q((s * w / 2, 0, h / 2), (.03, d, h), c, .01)
        Q((0, d / 2, h / 2), (w, .03, h), c, .01); Q((0, -d / 2, .05), (w, .03, .10), c, .01); Q((0, d / 2 + .10, h + .12), (w, .03, .30), mat("#f7a8bd", .8, .03), .01, rot=(-.6, 0, 0))
        for i in range(1, 5): Q((-w / 2 + i * w / 5, 0, .05), (.012, d, .10), "white", .003)
        Q((0, 0, .05), (w, .012, .10), "white", .003)
@prop(.72, .62, .38)
def boite(): carton(True)
@prop(.72, .95, .42)
def boite_ouverte(): carton(False)
@prop(.98, .62, .62)
def plaque():
    Q((0, 0, .03), (1.56, .92, .04), mat("#aab2bd", .35, .05, metal=.4), .02)
    for s in (-1, 1): Q((s * .78, 0, .05), (.03, .94, .07), mat("#8d96a3", .35, 0, metal=.4), .01); Q((0, s * .46, .05), (1.56, .03, .07), mat("#8d96a3", .35, 0, metal=.4), .01)
@prop(.46, .40, .44)
def assiette(): lathe([(0, .01), (.20, .012), (.33, .06), (.345, .055), (.21, .0)], "white"); ring(0, 0, .056, .335, .010, mat("#f28fae", .6, 0))
# --- Les courses
@prop(.36, .40, .28)
def oeufs():
    Q((0, 0, .05), (.52, .34, .10), mat("#b9a9c9", .95, .1), .04)
    for i in range(3):
        for j in range(2): B((-.16 + .16 * i, -.075 + .15 * j, .145), (.062, .062, .082), ["#fff3e2", "#f3cfa6"][(i + j) % 2])
@prop(.30, .55, .25)
def farine():
    Q((0, 0, .20), (.32, .22, .40), "#fff6e2", .05); Q((0, 0, .42), (.32, .10, .07), "#f0e2c4", .02); Q((0, -.114, .19), (.22, .01, .20), "#f2a93b", .02)
    for s in (-1, 0, 1): B((s * .045, -.124, .21), (.016, .008, .045), "white", rot=(0, s * .5, 0))
@prop(.30, .60, .25)
def lait():
    C((0, 0, .17), .115, .115, .34, "white"); C((0, 0, .39), .115, .055, .12, "white"); C((0, 0, .47), .062, .062, .06, "blue"); C((0, 0, .18), .119, .119, .14, mat("#7fc4ea", .5, 0))
@prop(.34, .32, .25)
def beurre(): Q((0, 0, .02), (.52, .30, .04), "white", .015); Q((-.02, 0, .11), (.36, .20, .15), "#ffe07a", .02); Q((.20, 0, .10), (.05, .20, .14), "#ffeaa0", .012, rot=(0, .35, 0))
@prop(.30, .45, .25)
def sucre():
    C((0, 0, .15), .14, .14, .30, mat("#d6f0f7", .1, .02)); C((0, 0, .14), .125, .125, .24, "white"); C((0, 0, .33), .15, .15, .07, "pink"); B((0, 0, .39), .035, "rose")
@prop(.34, .40, .28)
def fraises():
    lathe([(.0, .01), (.16, .01), (.24, .14), (.225, .15)], mat("#d9a86a", .9, .15, 20))
    for x, y, z in ((-.10, -.06, .16), (.10, -.06, .16), (0, .08, .17), (0, -.10, .20), (-.05, .0, .25), (.09, .03, .24)): B((x, y, z), (.070, .070, .080), mat("#e8394a", .3, .08)); B((x, y, z + .075), (.040, .040, .012), "leaf")
@prop(.34, .28, .25)
def chocolat():
    Q((0, 0, .05), (.46, .28, .07), mat("#6b3f2a", .4, .05), .015)
    for i in range(4):
        for j in range(2): Q((-.165 + .11 * i, -.065 + .13 * j, .09), (.09, .11, .03), mat("#7d4c33", .4, .05), .012)
    Q((-.12, 0, .06), (.24, .30, .085), "#ee7f9d", .015)
@prop(.30, .55, .25)
def bougies():
    Q((0, 0, .10), (.36, .20, .20), "#7fd3ee", .02)
    for i, c in enumerate(("#ee7f9d", "#ffc93c", "#a98ae0", "#57b6a6")): C((-.12 + .08 * i, 0, .28), .022, .022, .24, c); B((-.12 + .08 * i, 0, .42), (.012, .012, .024), mat("#ffb347", .3, 0, emit=.8))
# --- La fête
NAPPES = ["#ee7f9d", "#7cc4ee", "#b793ee"]
def buffet(c):
    m = mat(c, .85, .04); Q((0, 0, .36), (2.5, 1.10, .72), m, .05); Q((0, 0, .735), (2.62, 1.22, .05), "white", .025)
    for k in range(9): B((-1.16 + k * .29, -.60, .69), (.150, .035, .10), "white")
    for k in range(4): B((-1.29, -.42 + k * .28, .69), (.035, .145, .10), "white"); B((1.29, -.42 + k * .28, .69), (.035, .145, .10), "white")
    for k in range(8): B((-1.02 + k * .29, -.565, .34 + .10 * (k % 2)), (.045, .02, .045), "white")
    for s in (-1, 1):
        for j in range(2): C((s * (.72 + .30 * j), -.30 + .12 * j, .79), .055, .070, .10, mat(["#ffc93c", "#8fd6b8"][j], .5, 0)); 
        lathe([(0, 0), (.13, .0), (.20, .03)], "white", (s * .98, .24, .765))
@prop(1.65, 1.7, .95)
def buffet_0(): buffet(NAPPES[0])
@prop(1.65, 1.7, .95)
def buffet_1(): buffet(NAPPES[1])
@prop(1.65, 1.7, .95)
def buffet_2(): buffet(NAPPES[2])
def ballons(cs):
    for i, (x, y, z) in enumerate(((0, 0, 1.60), (-.24, .03, 1.36), (.25, .02, 1.40), (.05, -.06, 1.20))):
        c = cs[i % len(cs)]; B((x, y, z), (.165, .165, .20), mat(c, .18, .02)); C((x, y, z - .205), .008, .03, .04, c); T([(x, y, z - .22), (x * .5, y, .7), (0, 0, .12)], .005, "white"); B((x - .055, y - .13, z + .07), (.025, .012, .040), mat("#ffffff", .3, 0, emit=.5))
    Q((0, 0, .06), (.20, .20, .12), "gold", .03)
@prop(.60, 1.95, .3)
def ballons_0(): ballons(["#ee5a7f", "#ffc93c", "#5bb8e8"])
@prop(.60, 1.95, .3)
def ballons_1(): ballons(["#b793ee", "#f7b2cb", "#fff3f6"])
@prop(.60, 1.95, .3)
def ballons_2(): ballons(["#57b6a6", "#ffc93c", "#ff9b6a"])
@prop(.75, .85, .55)
def cadeaux():
    for x, y, w, h, c, r_ in ((-.26, .05, .48, .42, "#7cc4ee", "white"), (.28, .10, .42, .30, "#ffc93c", "rose"), (.05, -.22, .34, .26, "#ee7f9d", "white"), (.26, .10, .28, .22, "#a98ae0", "yellow")):
        z = .30 if c == "#a98ae0" else 0; Q((x, y, z + h / 2), (w, w * .8, h), c, .02); Q((x, y, z + h / 2), (.07, w * .8 + .015, h + .015), r_, .006); Q((x, y, z + h / 2), (w + .015, .07, h + .015), r_, .006)
        for s in (-1, 1): B((x + s * .06, y, z + h + .03), (.06, .035, .03), r_, rot=(0, s * .4, 0))
# Le gâteau se compose : une couche par choix, toutes au même point.
GB, GC = ["#f3cf8a", "#7a4a33", "#f7a8bd"], ["#fffaf0", "#f79ab6", "#a6e3cf"]
def etage(z, r, h, c, top): C((0, 0, z + h / 2), r, r, h, mat(c, .8, .08, 14), bevel=.03); C((0, 0, z + h / 2), r + .004, r + .004, .035, mat("#fff6e4", .8, 0), bevel=0)
CAKE = dict(hw=.62, top=1.0, front=.6, ground=False)
def base(i): C((0, 0, .015), .50, .50, .03, "white"); etage(.03, .42, .26, GB[i], 0); etage(.34, .28, .22, GB[i], 0)
def creme(i):
    m = mat(GC[i], .5, .02)
    for r_, z in ((.42, .295), (.28, .565)):
        C((0, 0, z), r_ + .012, r_ + .012, .05, m, bevel=.022); n = 14 if r_ > .3 else 10
        for k in range(n): a = k * 2 * pi / n; T([(r_ * cos(a), r_ * sin(a), z), ((r_ + .018) * cos(a), (r_ + .018) * sin(a), z - .045 - .035 * (k % 3))], .032, m)
        for k in range(n): a = (k + .5) * 2 * pi / n; B(((r_ - .035) * cos(a), (r_ - .035) * sin(a), z + .035), .036, m) if r_ > .3 else None
def garni(i):
    for r_, z, n in ((.36, .345, 12), (.21, .605, 8)):
        for k in range(n):
            a = (k + .25) * 2 * pi / n; p = (r_ * cos(a), r_ * sin(a), z + .02)
            if i == 0: B(p, (.045, .045, .050), mat("#e8394a", .25, .05)); B((p[0], p[1], p[2] + .046), (.026, .026, .009), "leaf")
            if i == 1: o = star(p[0], p[1], p[2] + .02, .055, mat("#ffc933", .3, 0), .02, 1.0)
            if i == 2:
                for j in range(5): b = j * 2 * pi / 5; B((p[0] + .030 * cos(b), p[1] + .030 * sin(b), p[2]), (.024, .024, .014), ["#ffffff", "#c9b2f7"][k % 2], seg=12)
                B((p[0], p[1], p[2] + .012), .017, "yellow", seg=12)
for _i in range(3):
    for _n, _f in (("base", base), ("creme", creme), ("garni", garni)): BOXES["g_%s_%d" % (_n, _i)] = ((lambda f, i: lambda: f(i))(_f, _i), .62, 1.0, .6, 160, False)
@prop(.10, .34, .06, ground=False)
def bougie():
    C((0, 0, .09), .018, .018, .18, mat("#7cc4ee", .5, 0)); 
    for k in range(3): ring(0, 0, .04 + .05 * k, .018, .005, "white")
    T([(0, 0, .18), (.002, 0, .20)], .004, "dark")
# Une seule pièce de guirlande de chaque sorte : le jeu les accroche le long du fil.
def fanion(c): o = flat([(-.13, 0), (.13, 0), (0, -.27)], 0, .02, mat(c, .8, .04), .008); o.rotation_euler = (pi / 2 - .1, 0, 0)
def lampion(c):
    m = mat(c, .6, .03, emit=.35); B((0, 0, -.17), (.135, .135, .125), m); C((0, 0, -.045), .05, .05, .03, "gold"); C((0, 0, -.30), .05, .05, .03, "gold")
    for k in range(-2, 3): ring(0, 0, -.17 + k * .045, .137 * math.sqrt(max(.05, 1 - (k * .045 / .127) ** 2)), .004, "white")
def fleurette(c):
    B((-.08, .02, -.05), (.07, .03, .035), "leaf"); B((.08, .02, -.05), (.07, .03, .035), "leaf2")
    for k in range(6): a = k * pi / 3; B((.062 * cos(a), -.03, -.075 + .062 * sin(a)), (.045, .025, .045), mat(c, .7, .04))
    B((0, -.05, -.075), (.036, .022, .036), "yellow")
GUIR = ["#ee5a7f", "#ffc93c", "#5bb8e8", "#8fd68a"]
for _i, _c in enumerate(GUIR):
    for _n, _f in (("fanion", fanion), ("lampion", lampion), ("fleurette", fleurette)): BOXES["%s_%d" % (_n, _i)] = ((lambda f, c: lambda: f(c))(_f, _c), .20, .10, .52, 160, False)
# --- Les deux grands décors
def tree(x, y, h, s=1):
    C((x, -y, h * .4), .15 * s, .10 * s, h * .8, "wood2")
    for dx, dz, r_, c in ((0, 0, .85, "leaf"), (-.45, .24, .66, "leaf3"), (.46, .16, .62, "leaf"), (0, .70, .64, "grass")): B((x + dx * s, -y, h + dz * s), r_ * s, c, seg=24)
    for i in range(6): B((x + R.uniform(-.6, .6) * s, -y - .70 * s, h + R.uniform(-.29, .62) * s), .085, "red", seg=12)
def pave(inside, step=.62):
    for j in range(40):
        for i in range(40):
            x, y = (i + .5 * (j % 2)) * step * 1.35, 4.5 + j * step
            if x < 21 and y < 13 and inside(x, y): Q((x, -y, -.06), (step * 1.33, step * .975, .15), mat(R.choice(["#f8d7a7", "#f4cfa0", "#f9dcad", "#f4d2a3"]), .85, .05), .055)
def plaza(x, y): return ((x - 10) / 4.9) ** 2 + ((y - 7.75) / 3.15) ** 2 < 1 or abs(y - 7.5) < 1.0 or (4.55 < y < 5.75 and 1.4 < x < 18.6)
def decor_place():
    import places; bpy.context.scene.render.film_transparent = False
    Q((10, -5, -.21), (30, 26, .4), mat("#8ac24f", .95, .12, .6)); pave(plaza)
    for a in range(48):
        t = a * pi / 24; Q((10 + 2.05 * cos(t), -7.85 + 1.62 * sin(t), .02), (.25, .16, .07), mat("#eeb084", .85, .05), .03, rot=(0, 0, t + pi / 2))
    star(10, -7.85, .03, .95, mat("#f6c98a", .85, .04), .05, 0)
    # La tour de l'horloge de Basile, au milieu.
    st = mat("#efe2cb", .85, .07, 4); Q((10, -3.6, 1.7), (1.7, 1.5, 3.4), st, .06); Q((10, -3.6, .2), (1.86, 1.66, .4), "stone2"); Q((10, -3.6, 3.42), (1.9, 1.7, .16), "white", .05)
    for k in range(6): Q((10, -3.6, 3.62 + k * .16), (1.95 - k * .30, 1.75 - k * .27, .17), mat("#6f86b8", .8, .06), .05)
    B((10, -3.6, 4.62), .10, "gold"); C((10, -4.36, 2.66), .60, .60, .10, "gold", rot=(pi / 2, 0, 0)); C((10, -4.42, 2.66), .52, .52, .05, "white", rot=(pi / 2, 0, 0))
    for k in range(12): t = k * pi / 6; B((10 + .43 * sin(t), -4.45, 2.66 + .43 * cos(t)), .030 if k % 3 else .042, "dark")
    Q((10, -4.36, .72), (.78, .08, 1.30), "wood2"); Q((10, -4.40, .70), (.62, .06, 1.18), mat("#6f86b8", .7, .06)); B((10.2, -4.45, .68), .04, "gold"); Q((10, -4.52, .05), (1.0, .42, .10), "stone")
    # La maison de Luna, à droite.
    x = 15.6; c = "#b79af0"; Q((x, -3.35, 1.15), (3.5, 2.4, 2.3), mat("#fdf1f6", .85, .04), .09); Q((x, -3.35, .15), (3.6, 2.5, .3), "stone2"); Q((x, -3.35, 2.34), (3.75, 2.75, .15), "white", .06)
    for s in (-1, 1):
        for k in range(11): Q((x - 1.75 + k * .35, -3.35 + s * .68, 2.80), (.365, 1.72, .20), mat(c, .8, .06), .085, rot=(-s * .52, 0, 0))
    Q((x, -3.35, 3.24), (3.82, .30, .25), mat(c, .8, .06), .1); Q((x - 1.0, -3.0, 3.3), (.42, .42, .8), "terracotta", .05); Q((x - 1.0, -3.0, 3.7), (.54, .54, .13), "terra2", .04)
    C((x, -4.62, 3.05), .40, .40, .08, "white", rot=(pi / 2, 0, 0)); T([(x + .30 * cos(t) - .02, -4.68, 3.05 + .30 * sin(t)) for t in [.9 + k * .45 for k in range(11)]], .055, mat("#ffc933", .3, 0, emit=.2), radii=[.2, .5, .8, 1, 1.15, 1.2, 1.15, 1, .8, .5, .2])
    Q((x, -4.58, .92), (.96, .14, 1.84), "white"); Q((x, -4.64, .88), (.78, .10, 1.70), mat("#2fa7a0", .7, .05)); star(x, -4.70, 1.30, .15, "gold", .03); B((x + .28, -4.71, .80), .05, "gold"); Q((x, -4.85, .05), (1.1, .5, .10), "stone")
    for s in (-1, 1):
        u = x + s * 1.12; Q((u, -4.57, 1.25), (.80, .12, .92), "white"); Q((u, -4.62, 1.25), (.62, .06, .74), mat("#a9d9ea", .2, .05)); Q((u, -4.65, 1.25), (.05, .04, .74), "white"); Q((u, -4.65, 1.25), (.62, .04, .05), "white"); Q((u, -4.70, .70), (.88, .26, .18), "wood")
        for k in range(6): B((u - .34 + k * .136, -4.74, .83 + .03 * (k % 2)), .075, ["#ff8fc4", "#b593ee", "#7fd3ee"][k % 3])
        for d in (-1, 1): Q((u + d * .50, -4.60, 1.25), (.18, .06, .92), mat(c, .8, .05))
    for i in range(17): tree(i * 1.28 - .2, .15 + .25 * (i % 2), R.uniform(1.6, 2.3))
    for x_, y_ in ((.35, 5.1), (.55, 9.7), (19.6, 5.15), (19.4, 9.8), (7.35, 3.1), (12.75, 3.2), (18.6, 3.2)): tree(x_, y_, 1.45, .85)
    for i in range(46): x_ = R.random() * 20; B((x_, -11.35 - R.uniform(0, .5), .19), (.62, .70, R.uniform(.40, .70)), R.choice(["leaf", "leaf3", "grass2"]), seg=18)
    for i in range(26): B((R.random() * 20, -10.85, .42), .075, R.choice(["yellow", "pink", "white"]), seg=12)
    for i in range(150):
        x_, y_ = R.uniform(.3, 19.7), R.uniform(4.6, 10.9)
        if plaza(x_, y_) or plaza(x_ + .3, y_) or plaza(x_ - .3, y_): continue
        cc = R.choice(["#ffffff", "#ffe27a", "#f9b7cf"])
        for j in range(5): a = j * 1.257; B((x_ + .035 * cos(a), -y_ + .035 * sin(a), .02), (.030, .030, .012), cc, seg=8)
        B((x_, -y_, .03), .02, "gold", seg=8)
    for x0, x1 in ((1.9, 3.4), (16.6, 18.2)):
        for k in range(9): xx = x0 + (x1 - x0) * k / 8; B((xx, -6.15, .10), (.12, .11, .13), "leaf"); B((xx, -6.24, .22), .075, ["#f28fae", "#ffffff", "#ffc93c"][k % 3])
def decor_dedans(i):
    mur, bas = DEDANS[i]; bpy.context.scene.render.film_transparent = False
    Q((5, -3, -.5), (16, 14, 1), "#6b4a3a", 0)
    for a in range(18):
        for b in range(12):
            x, y = -.4 + a * .62, .30 + b * .62
            if x < 10.6 and y < 7.2: Q((x, -y, -.02), (.60, .60, .06), mat("#fff6e6" if (a + b) % 2 else bas, .55, .03), .018)
    Q((5, .06, 1.4), (11.5, .14, 3.4), mat(mur, .9, .03)); Q((5, -.03, .45), (11.5, .06, .9), mat("#fffaf0", .8, .02))
    for k in range(30): Q((-.4 + k * .38, -.07, .45), (.05, .02, .84), mat(bas, .8, .02), .006)
    Q((5, -.08, .92), (11.5, .10, .08), "white", .02); Q((5, -.06, .06), (11.5, .08, .14), "white", .02); Q((5, -.04, 2.95), (11.5, .16, .16), "white", .03)
    for k in range(38):
        x, z = R.uniform(-.2, 10.2), R.uniform(1.15, 2.75); B((x, -.02, z), (.045, .012, .045), mat("#ffffff", .9, 0))
    # La fenêtre donne sur les arbres ; la porte vitrée sur la place.
    Q((4.7, -.05, 1.85), (1.7, .10, 1.35), "white"); Q((4.7, -.09, 1.85), (1.48, .06, 1.13), mat("#bfe6f5", .3, .05, emit=.25)); B((4.3, -.10, 1.55), (.42, .03, .28), "#8bc24a"); B((5.0, -.10, 1.50), (.50, .03, .24), "#6fae45")
    Q((4.7, -.13, 1.85), (.06, .04, 1.13), "white"); Q((4.7, -.13, 1.85), (1.48, .04, .06), "white"); Q((4.7, -.18, 1.16), (1.9, .30, .08), "light")
    for k in range(9): m = mat(COULEURS[i] if k % 2 == 0 else "#fffaf0", .8, .03); Q((3.86 + k * .21, -.20, 2.50), (.212, .34, .06), m, .02, rot=(.7, 0, 0)); B((3.86 + k * .21, -.33, 2.37), (.106, .04, .08), m)
    Q((8.7, -.05, 1.05), (1.30, .12, 2.2), "white"); Q((8.7, -.10, 1.02), (1.08, .08, 2.04), mat(COULEURS[i], .7, .04)); Q((8.7, -.15, 1.32), (.76, .04, 1.14), mat("#bfe6f5", .3, .05, emit=.25)); B((9.06, -.18, .92), .05, "gold")
    T([(8.35, -.18, 2.32), (8.35, -.34, 2.36)], .012, "gold"); C((8.35, -.36, 2.24), .085, .035, .12, "gold")
    Q((8.7, -.62, .012), (1.35, .72, .02), mat(COULEURS[i], .95, .08, 30), .008)
    for s in (0, 1): x = 1.9 + s * 4.9; T([(x, -.45, 3.1), (x, -.45, 2.62)], .012, "dark"); lathe([(.05, .16), (.20, .0), (.19, -.01)], mat(COULEURS[i], .5, .03), (x, -.45, 2.5)); B((x, -.45, 2.50), .075, mat("#fff0b8", .3, 0, emit=1.2))
    Q((-.52, -3.2, 1.4), (.16, 8, 3.4), mat(mur, .9, .03)); Q((10.52, -3.2, 1.4), (.16, 8, 3.4), mat(mur, .9, .03))
PLACE, DEDANS_V = (0, -2.5, 20, 10.3), (-.4, -2.4, 10.8, 6.9)
def sauve(im, path, q): im.save(path, quality=q, method=6); print(os.path.basename(path), im.size, os.path.getsize(path))
if __name__ == "__main__":
    out, what = sys.argv[1], sys.argv[2]; os.makedirs(out + "/b", exist_ok=True); arg = sys.argv[3].split(",") if len(sys.argv) > 3 else None
    if what == "objets":
        for n in arg or BOXES:
            f, hw, top, front, ppu, ground = BOXES[n]; reset(); lib._m.clear(); R.seed(5); f()
            if ground: ground_catcher()
            y0, h = -top * COS - .05, top * COS + .05 + front * SIN; shot(f"{out}/b/{n}.png", -hw, y0, 2 * hw, h, ppu, 28); open(f"{out}/b/{n}.txt", "w").write(f"{hw * ppu} {-y0 * ppu} {ppu / 160}")
    if what == "place": reset(); lib._m.clear(); R.seed(5); decor_place(); shot(out + "/place.png", *PLACE, 120, 20)
    if what == "dedans":
        for i in arg or "0123": reset(); lib._m.clear(); R.seed(5); decor_dedans(int(i)); shot(f"{out}/dedans-{i}.png", *DEDANS_V, 150, 20)
    if what == "pack":
        from PIL import Image
        here = os.path.dirname(os.path.abspath(__file__)); dst = here + "/../../frontend/assets/world/"
        sys.argv = ["pack.py", out, dst, here + "/x.js", ""]
        src = open(here + "/pack.py").read(); ns = {"np": __import__("numpy"), "Image": Image}; ns["SHADOW"] = eval([l for l in src.splitlines() if l.startswith("SHADOW")][0].split("=", 1)[1]) if "\nSHADOW" in src else (38, 49, 58)
        exec(src[src.index("def clean"):src.index("meta = {}")], ns); L = []
        for n in BOXES:
            ax, ay, k = map(float, open(f"{out}/b/{n}.txt").read().split()); im = ns["clean"](Image.open(f"{out}/b/{n}.png")); b = im.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox(); L.append((n, im.crop(b), ax - b[0], ay - b[1], k))
        L.sort(key=lambda t: -t[1].height); W = 2040; x = y = row = 0; pos, meta = [], {}
        for n, im, ax, ay, k in L:
            if x + im.width + 2 > W: x, y, row = 0, y + row + 2, 0
            pos.append((im, x, y)); meta[n] = [x, y, im.width, im.height, round(ax), round(ay)] + ([k] if k != 1 else []); x += im.width + 2; row = max(row, im.height)
        S = Image.new("RGBA", (W, y + row)); [S.paste(i, (a, b)) for i, a, b in pos]; sauve(S, dst + "bourg.webp", 88)
        open(here + "/../../frontend/js/bourg-atlas.js", "w").write("// Écrit par tools/world-art/bourg.py : [x, y, largeur, hauteur, point au sol x, point au sol y, échelle] dans assets/world/bourg.webp.\nexport const BOURG = " + json.dumps(meta, separators=(",", ":")).replace("],", "],\n") + ";\n")
        sauve(Image.open(out + "/place.png").convert("RGB"), dst + "place.webp", 88)
        for i in range(4):
            # Carrelage adouci : les gâteaux et les habitants doivent ressortir, pas le sol.
            im = Image.open(f"{out}/dedans-{i}.png").convert("RGB"); w, h = im.size; bas = im.crop((0, 368, w, h))
            im.paste(Image.blend(bas, Image.new("RGB", bas.size, (255, 246, 228)), .5), (0, 368)); im.save(f"{out}/sol-{i}.png"); sauve(im, dst + f"dedans-{i}.webp", 86)
