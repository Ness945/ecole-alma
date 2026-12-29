# Objets du monde. Chaque fonction pose un objet à l'origine, base au sol ; tous passent devant la même caméra.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
R = random.Random(7)
def leaves(*cols, w=.55): return [leaf_src(c, w) for c in cols]
def planks(n, x0, w, y, z, d, h, m, gap=.012, vert=False):
    for i in range(n): box((x0 + (i + .5) * w, y, z), (w - gap, d, h), m, .012, rot=(0, 0, 0))
def flower(kind, h=.42, stem=True, lean=0, at=(0, 0, 0), s=1.0, parent=None):
    # Une fleur sur tige ; les mêmes servent au massif, au potager et aux bouquets.
    e = empty(at, parent); e.scale = (s,) * 3; top = (lean, -.02, h); st = mat("leaf2", .7, .1)
    if stem: tube([(0, 0, 0), (lean * .4, .01, h * .55), top], .014, st, parent=e)
    f = empty(top, e); f.rotation_euler = (.55, lean * 1.2, 0)
    def petals(n, r, size, col, z=0, tilt=.15, vary=.06):
        m = mat(col, .6, vary)
        for i in range(n):
            a = 2 * math.pi * i / n + z * 9; q = empty((0, 0, z), f); q.rotation_euler = (0, 0, a); ball((r, 0, 0), size, m, rot=(0, -tilt, 0), parent=q, seg=16)
    if kind == "marguerite": petals(11, .095, (.062, .026, .014), "#ffffff", 0, .2, .02); ball((0, 0, .012), (.046, .046, .026), "yellow", parent=f, seg=16)
    if kind == "coquelicot": petals(4, .072, (.085, .085, .03), "#ee4a34", 0, .5); petals(4, .05, (.07, .07, .03), "#ff6a4c", .02, .7); ball((0, 0, .035), .03, "dark", parent=f, seg=16)
    if kind == "bleuet":
        petals(10, .082, (.052, .024, .018), "#4f74e8", 0, .3); petals(7, .045, (.036, .02, .02), "#7d5cd6", .02, .6)
    if kind == "tulipe":
        for i in range(6): a = i * math.pi / 3; ball((.045 * math.cos(a), .045 * math.sin(a), .075), (.048, .048, .088), mat("#f26a9a" if i % 2 else "#ff8bb2", .5, .06), rot=(math.sin(a) * .2, -math.cos(a) * .2, 0), parent=f, seg=16)
    if kind == "tournesol":
        petals(16, .150, (.078, .032, .014), "#ffb81f", 0, .12); petals(14, .125, (.07, .03, .014), "#ffd24a", .02, .25); ball((0, 0, .02), (.088, .088, .04), mat("#6b3f24", .95, .3, 60, bump=.8), parent=f)
    if kind == "lavande":
        for k, (dx, dh) in enumerate(((0, 0), (-.075, -.06), (.075, -.05), (-.03, .03), (.045, .02))):
            if stem and k: tube([(0, 0, .02), (dx + lean, 0, h + dh - .02)], .009, st, parent=e)
            for i in range(6): ball((dx * 1.1, 0, dh + i * .034 - .02), (.030 - i * .0028, .030 - i * .0028, .022), mat("#9a7be6" if i % 2 else "#b79af4", .7, .08), parent=f, seg=12)
    if kind == "rose":
        ball((0, 0, .06), (.075, .075, .07), mat("#e8416f", .5, .05), parent=f)
        for ring, (n, r, z, si, t) in enumerate(((5, .052, .075, .058, .9), (6, .078, .05, .068, .55), (7, .098, .025, .07, .2))): petals(n, r, (si, si * .95, .02), ["#f05f88", "#f47a9d", "#f893b0"][ring], z, t)
    if kind == "etoile":
        g = mat("#ffe27a", .4, 0, emit=.55)
        for i in range(5): a = i * 2 * math.pi / 5 + math.pi / 2; ball((.085 * math.cos(a), .085 * math.sin(a), 0), (.085, .034, .024), g, rot=(0, 0, a), parent=f, seg=16)
        ball((0, 0, .01), (.05, .05, .034), mat("#fff6d0", .3, 0, emit=.8), parent=f, seg=16); ball((0, 0, .02), (.02, .02, .03), "lilac", parent=f, seg=12)
    if stem and kind != "lavande":
        for sgn, z in ((-1, .32), (1, .5)): ball((sgn * .06 + lean * z, 0, h * z), (.075, .028, .016), st, rot=(0, -sgn * .65, 0), parent=e, seg=14)
    return e
KINDS = ["marguerite", "coquelicot", "bleuet", "tulipe", "tournesol", "lavande", "rose", "etoile"]
def bush(at, r, n=260, cols=("leaf", "leaf2", "leaf3"), size=.16, parent=None):
    foliage((at[0], at[1], at[2] + r[2] * .55), r, leaves(*cols), n, size, R, parent=parent)
# --- Jardin
def arbre():
    tr = mat("#9a6a45", .95, .22, 9, bump=.8); tube([(0, 0, -.1), (.03, 0, .7), (-.04, 0, 1.5), (.05, 0, 2.2)], .21, tr, radii=[1.45, 1, .85, .6])
    for a, l in ((.9, .75), (2.5, .7), (-.6, .6)): tube([(0, 0, 1.25), (math.cos(a) * l * .5, math.sin(a) * .2, 1.6), (math.cos(a) * l, math.sin(a) * .4, 2.1)], .085, tr, radii=[1.2, .9, .5])
    for a in (0.3, 1.8, 3.4, 5.0): tube([(math.cos(a) * .15, math.sin(a) * .15, .12), (math.cos(a) * .42, math.sin(a) * .36, .0)], .085, tr, radii=[1.1, .4])
    L = leaves("#7cbb49", "#5fa345", "#93cf55", "#4c9142", w=.62)
    for c, r, n in (((0, .1, 2.95), (1.15, .95, .85), 900), ((-.95, -.05, 2.45), (.75, .7, .6), 480), ((.98, 0, 2.5), (.78, .7, .62), 480), ((.1, -.45, 2.3), (.72, .55, .5), 420), ((.25, .1, 3.55), (.7, .65, .5), 380)): foliage(c, r, L, n, .19, R, core="#3f8a45")
    for p in ((-.9, -.72, 2.25), (.45, -1.0, 2.3), (1.2, -.66, 2.55), (-.3, -.88, 2.95), (.7, -.72, 3.2), (-1.35, -.55, 2.7)): ball(p, .095, mat("#ee4d3a", .35, .08), seg=20)
def banc(col="#4f9bd0"):
    m = mat(col, .6, .06); w = mat("wood2", .8, .1)
    for y, z in ((-.17, .36), (0, .36), (.17, .36)): box((0, -y, z), (1.5, .145, .05), m, .02)
    for z in (.56, .74): box((0, .27, z), (1.5, .045, .135), m, .02, rot=(-.14, 0, 0))
    for s in (-1, 1):
        box((s * .62, -.16, .17), (.07, .07, .34), w, .015); box((s * .62, .25, .42), (.07, .07, .84), w, .015, rot=(-.10, 0, 0)); box((s * .70, .02, .55), (.07, .5, .045), w, .018); box((s * .70, -.17, .45), (.055, .055, .2), w, .012)
def lanterne():
    k = mat("#3f5566", .5, .05, metal=.2); cone((0, 0, .05), .20, .16, .10, k); cone((0, 0, .55), .038, .032, 1.0, k); ball((0, 0, 1.03), .06, k); cone((0, 0, 1.10), .10, .15, .06, k)
    ball((0, 0, 1.27), (.125, .125, .155), mat("#ffe39a", .3, 0, emit=1.3)); 
    for i in range(4): a = i * math.pi / 2 + .78; tube([(.14 * math.cos(a), .14 * math.sin(a), 1.12), (.155 * math.cos(a), .155 * math.sin(a), 1.27), (.14 * math.cos(a), .14 * math.sin(a), 1.42)], .012, k)
    cone((0, 0, 1.49), .20, .035, .14, k); ball((0, 0, 1.585), .035, "gold")
def fontaine():
    s = mat("#dcd5c8", .9, .10, 8, bump=.2); wa = mat("#7fd0ea", .12, .06, 4); 
    lathe([(.0, 0), (.72, 0), (.76, .05), (.74, .10), (.70, .12), (.72, .30), (.78, .34), (.76, .39), (.66, .39), (.64, .28), (0, .26)], s); cone((0, 0, .31), .66, .66, .03, wa, bevel=0)
    cone((0, 0, .50), .12, .09, .42, s); lathe([(.0, .68), (.10, .68), (.36, .78), (.40, .84), (.37, .86), (.32, .82), (0, .80)], s); cone((0, 0, .825), .32, .32, .02, wa, bevel=0); cone((0, 0, .95), .07, .05, .25, s); ball((0, 0, 1.12), .085, s)
    for i in range(9): a = i * 2 * math.pi / 9; tube([(.02 * math.cos(a), .02 * math.sin(a), 1.17), (.10 * math.cos(a), .10 * math.sin(a), 1.32), (.21 * math.cos(a), .21 * math.sin(a), 1.12), (.27 * math.cos(a), .27 * math.sin(a), .84)], .013, mat("#d8f4ff", .1, 0, emit=.35))
    for i in range(12): a = i * 2 * math.pi / 12 + .2; tube([(.38 * math.cos(a), .38 * math.sin(a), .83), (.46 * math.cos(a), .46 * math.sin(a), .70), (.50 * math.cos(a), .50 * math.sin(a), .34)], .010, mat("#d8f4ff", .1, 0, emit=.35))
def arche():
    w = mat("#fffaf0", .7, .03)
    for s in (-1, 1):
        for y in (-.16, .16): tube([(s * .62, y, 0), (s * .62, y, 1.25), (s * .42, y, 1.72), (0, y, 1.88)], .035, w)
        for z in (.3, .6, .9, 1.2): tube([(s * .62, -.16, z), (s * .62, .16, z)], .022, w)
    L = leaves("leaf", "leaf2", "leaf3"); pts = [(-.62, z) for z in (.15, .4, .65, .9, 1.15)] + [(-.55, 1.42), (-.38, 1.66), (-.13, 1.80), (.13, 1.80), (.38, 1.66), (.55, 1.42)] + [(.62, z) for z in (1.15, .9, .65, .4, .15)]
    for x, z in pts: foliage((x, -.02, z), (.15, .20, .16), L, 60, .11, R)
    for i, (x, z) in enumerate(pts):
        for k in range(2): e = flower("rose", stem=False, at=(x + R.uniform(-.12, .12), -.21, z + R.uniform(-.10, .10) + .05), h=0, s=.62 if k else .8)
def pot():
    lathe([(0, .0), (.15, 0), (.205, .27), (.235, .28), (.24, .35), (.20, .36), (.19, .30), (0, .30)], mat("terracotta", .85, .08)); foliage((0, 0, .42), (.23, .22, .15), leaves("leaf", "leaf2", "leaf3"), 110, .12, R)
    for x, y, k, h in ((-.12, -.10, "marguerite", .24), (.11, -.12, "marguerite", .20), (0, -.02, "coquelicot", .32), (.15, .06, "marguerite", .30), (-.15, .06, "coquelicot", .27)): flower(k, h, at=(x, y, .36), s=.85)
def champignons():
    for x, y, s in ((0, 0, 1), (.27, -.13, .62), (-.24, -.10, .50)):
        e = empty((x, y, 0)); e.scale = (s,) * 3; lathe([(0, 0), (.13, 0), (.10, .15), (.09, .36), (0, .38)], mat("#fff4dd", .8, .05), parent=e); ball((0, 0, .36), (.31, .31, .22), mat("#e84a3c", .35, .06), parent=e); cone((0, 0, .335), .285, .30, .035, "#fbe6cc", parent=e)
        for a, u in ((-1.6, .55), (-.7, .45), (-2.5, .45), (-1.2, .1), (-2.1, .12), (.6, .4), (2.2, .5)):
            q = math.cos(u * 1.35); ball((.31 * q * math.cos(a), .31 * q * math.sin(a), .36 + .22 * math.sin(u * 1.35)), (.045, .045, .032), "white", parent=e, seg=14)
def massif():
    # Le massif sauvage près du banc : on y cueille toujours.
    L = leaves("leaf", "leaf2", "leaf3")
    for x, y, r in ((-.7, .08, .42), (-.1, .14, .46), (.55, .1, .42), (1.0, 0, .32), (-1.05, -.02, .32)): foliage((x, y, .10), (r, r * .75, .26), L, 230, .15, R)
    for i in range(30): x = R.uniform(-1.2, 1.2); y = R.uniform(-.26, .38); flower(["marguerite", "coquelicot", "bleuet"][i % 3], R.uniform(.38, .62), at=(x, y, .04), lean=R.uniform(-.06, .06), s=1.0)
def arrosoir():
    m = mat("#46b3a6", .35, .04); lathe([(0, 0), (.15, 0), (.16, .03), (.14, .25), (.12, .27), (.0, .265)], m); tube([(.11, -.02, .08), (.24, -.05, .17), (.33, -.08, .31)], .028, m, radii=[1.2, 1, .8]); cone((.345, -.085, .325), .03, .065, .05, m, rot=(-.2, .75, 0)); tube([(-.12, 0, .06), (-.27, .02, .16), (-.22, .02, .31), (-.06, 0, .27)], .019, m); tube([(-.07, 0, .26), (0, 0, .38), (.08, 0, .26)], .017, m)
def atelier():
    # Table de jardin où l'on compose les bouquets.
    w = mat("light", .8, .1, 10)
    for i in range(4): box((0, -.255 + i * .17, .56), (1.15, .16, .045), w, .014)
    for x in (-.5, .5):
        for y in (-.26, .26): box((x, y, .28), (.065, .065, .55), "wood2", .014)
    box((0, 0, .20), (1.0, .46, .03), w, .01); lathe([(0, 0), (.085, 0), (.115, .10), (.075, .20), (.09, .25), (.07, .25), (.06, .20), (0, .19)], mat("#5fb7d9", .2, .03), (-.30, .10, .585)); 
    for i, (k, x, y) in enumerate((("marguerite", .02, -.08), ("coquelicot", .16, -.03), ("bleuet", .30, -.10))): e = flower(k, .36, at=(x, y + .02, .60)); e.rotation_euler = (0, 1.45, .5 - i * .25)
    tube([(.36, .14, .60), (.42, .16, .66), (.48, .12, .60), (.42, .08, .60)], .012, mat("rose", .5, 0)); lathe([(0, 0), (.11, 0), (.13, .16), (.11, .17), (0, .16)], mat("terracotta", .8, .05), (-.25, .05, .215))
def panier():
    # Panier à jouets : c'est là que le compagnon attend sa balle.
    w = mat("#c98f55", .95, .22, 30, bump=.7); lathe([(0, 0), (.20, 0), (.26, .20), (.28, .22), (.25, .23), (.19, .05), (0, .05)], w); 
    for z in (.05, .11, .17): lathe([(.215 + z * .22, z - .02), (.235 + z * .22, z), (.215 + z * .22, z + .02)], w)
    balle((.05, -.03, .22)); ball((-.12, .06, .19), .09, "mint", seg=20)
def balle(at=(0, 0, .12)):
    ball(at, .12, mat("#ff6f61", .4, 0)); a = Vector(at)
    lathe([(.1195, -.022), (.1235, 0), (.1195, .022)], "white", at, rot=(.5, .35, 0)); ball(a + Vector((-.03, -.055, .098)), (.035, .035, .014), "yellow", seg=16, rot=(-.4, -.3, 0))
def pousse():
    for s in (-1, 1): ball((s * .055, 0, .155), (.065, .034, .016), mat("#7ecb4f", .6, .08), rot=(0, -s * .55, 0), seg=16)
    tube([(0, 0, 0), (.008, 0, .08), (0, 0, .145)], .012, "leaf3"); 
def motte(m):
    ball((0, 0, 0), (.235, .19, .07), mat(m, 1, .25, 14, bump=.8))
def vase():
    lathe([(0, 0), (.06, 0), (.095, .06), (.098, .11), (.06, .18), (.075, .215), (.06, .213), (.05, .18), (0, .16)], mat("#58b1d8", .15, .03)); lathe([(.099, .068), (.102, .078), (.099, .088)], "white"); lathe([(.097, .108), (.101, .116), (.095, .124)], "white")
# --- Maison
def table():
    w = mat("#c98d58", .55, .10, 5); cone((0, 0, .53), .56, .56, .055, w, bevel=.025, seg=64); cone((0, 0, .27), .07, .055, .5, w); 
    for i in range(3): a = i * 2 * math.pi / 3 - .5; tube([(0, 0, .14), (.17 * math.cos(a), .17 * math.sin(a), .12), (.34 * math.cos(a), .34 * math.sin(a), .02)], .04, w)
    lathe([(0, .0), (.30, 0), (.31, .004), (.30, .008), (0, .008)], mat("#fff4dd", .9, .03), (0, 0, .558), wave=.03, waves=16)
def tabouret():
    w = mat("light", .6, .08); cone((0, 0, .33), .20, .20, .05, w, bevel=.02); ball((0, 0, .375), (.18, .18, .045), mat("#ef7a5a", .85, .05))
    for i in range(3): a = i * 2 * math.pi / 3 + .5; tube([(.12 * math.cos(a), .12 * math.sin(a), .31), (.18 * math.cos(a), .18 * math.sin(a), 0)], .028, w)
def lampadaire():
    w = mat("#b87b4b", .5, .05); cone((0, 0, .025), .19, .17, .05, w); cone((0, 0, .65), .022, .022, 1.25, w); cone((0, 0, 1.36), .27, .15, .33, mat("#ffdf9c", .8, .02, emit=.75), bevel=0); lathe([(.268, 1.19), (.276, 1.20), (.268, 1.215)], "terracotta"); lathe([(.150, 1.515), (.157, 1.525), (.148, 1.535)], "terracotta"); tube([(.10, -.10, 1.2), (.10, -.10, 1.02)], .006, "gold"); ball((.10, -.10, 1.0), .018, "gold", seg=12)
def veilleuse():
    lathe([(0, 0), (.13, 0), (.105, .05), (.075, .16), (.08, .28), (0, .30)], mat("#fff4dd", .6, .02, emit=.12)); ball((0, 0, .29), (.24, .24, .165), mat("#ff9f8e", .5, .02, emit=.55))
    for a, u in ((-1.6, .5), (-.7, .4), (-2.5, .45), (-1.2, .05), (-2.0, 1.0), (-.2, .9)): q = math.cos(u); ball((.24 * q * math.cos(a), .24 * q * math.sin(a), .29 + .165 * math.sin(u)), (.036, .036, .025), mat("#fff8e4", .5, 0, emit=.6), seg=14)
def lit():
    w = mat("#c98d58", .6, .1); box((0, 0, .17), (1.06, 1.72, .16), w, .05); box((0, .86, .48), (1.12, .10, .80), w, .09); box((0, -.86, .28), (1.12, .09, .42), w, .07)
    box((0, 0, .33), (.98, 1.62, .20), "white", .08); box((0, -.22, .40), (1.05, 1.20, .16), mat("#8fb8ee", .9, .04), .07); box((0, .40, .45), (1.05, .20, .10), mat("#fff4dd", .9, .02), .045); ball((0, .62, .49), (.36, .17, .10), "white")
    for i, (x, y) in enumerate(((-.3, -.05), (.05, -.2), (.33, .1), (-.15, -.5), (.25, -.55), (-.38, -.75), (.02, .15), (.38, -.28))):
        for k in range(5): a = k * 2 * math.pi / 5 + i; ball((x + .032 * math.cos(a), y + .032 * math.sin(a), .485), (.034, .017, .008), "#fff3c4", rot=(0, 0, a), seg=10)
    for s in (-1, 1): ball((s * .53, .86, .90), .07, w)
def fauteuil():
    m = mat("#6fbfa6", .9, .06, 14); box((0, 0, .22), (.80, .66, .24), m, .09); ball((0, -.03, .37), (.33, .31, .09), mat("#8fd6b8", .9, .05, 14)); box((0, .27, .58), (.80, .20, .72), m, .10, rot=(-.10, 0, 0))
    for s in (-1, 1): box((s * .37, -.03, .40), (.18, .62, .30), m, .085); cone((s * .28, -.24, .05), .035, .045, .12, "wood2"); 
    ball((.10, .12, .52), (.17, .075, .15), mat("yellow", .9, .04), rot=(-.25, .25, 0))
def etagere():
    w = mat("#c98d58", .65, .1); box((0, .14, .62), (.95, .03, 1.22), "#a56f42", .01)
    for s in (-1, 1): box((s * .47, 0, .62), (.05, .32, 1.24), w, .015)
    for z in (.06, .44, .82, 1.22): box((0, 0, z), (.95, .32, .045), w, .012)
    cols = ["#e5533d", "#3f8fc4", "#ffc93c", "#5fa345", "#a98ae0", "#f28fae", "#46b3a6", "#fff4dd"]
    for z in (.085, .465, .845):
        x = -.42
        while x < .40:
            if R.random() < .16 and x < .2: ball((x + .07, -.02, z + .07), .07, R.choice(cols), seg=20); x += .16; continue
            t = R.uniform(.04, .075); h = R.uniform(.20, .29); box((x + t / 2, -.02, z + h / 2), (t - .004, .21, h), mat(R.choice(cols), .7, .03), .008, rot=(0, R.uniform(-.02, .02), 0)); x += t
    e = empty((.22, 0, 1.25)); e.scale = (.62,) * 3; lathe([(0, 0), (.12, 0), (.16, .2), (0, .2)], "terracotta", parent=e); foliage((0, 0, .32), (.22, .2, .18), leaves("leaf", "leaf3"), 70, .15, R, parent=e)
def tapis():
    for i, (r, c) in enumerate(((1.12, "#f4b9a0"), (.98, "#fff0d6"), (.78, "#ef8f6f"), (.58, "#fff0d6"), (.36, "#f4b9a0"))): cone((0, 0, .008 + i * .0035), r, r, .012, mat(c, 1, .08, 40, bump=.5), bevel=0, seg=72)
    for i in range(44): a = 2 * math.pi * i / 44; ball((1.14 * math.cos(a), 1.14 * math.sin(a), .012), (.045, .022, .012), "#fff0d6", rot=(0, 0, a), seg=8)
def tapis_etoile():
    def star(r, z, c): flat([((r if i % 2 == 0 else r * .62) * math.cos(math.pi / 2 + i * math.pi / 5), (r if i % 2 == 0 else r * .62) * math.sin(math.pi / 2 + i * math.pi / 5)) for i in range(10)], z, .014, mat(c, 1, .08, 40, bump=.5), .01)
    star(1.3, 0, "#5b6fc0"); star(1.1, .010, "#ffd766"); star(.92, .018, "#7d8fdc")
def maisonnette():
    p = mat("#f9c3d3", .7, .03); box((0, .14, .36), (.86, .04, .70), "#fff0d8", .01); box((0, 0, .03), (.90, .36, .06), p, .015); box((0, 0, .70), (.90, .36, .05), p, .015); [box((x, 0, .36), (.045, .34, .68), p, .012) for x in (-.43, 0, .43)]; box((0, 0, .37), (.86, .34, .035), p, .008)
    flat([(-.52, 0), (.52, 0), (0, .40)], 0, .40, "terracotta", .02).matrix_world = __import__("mathutils").Matrix.Translation((0, .20, .70)) @ __import__("mathutils").Matrix.Rotation(math.pi / 2, 4, "X")
    ball((0, -.205, .83), (.09, .02, .09), mat("#9ed8f0", .2, 0)); 
    for x, z, c in ((-.22, .11, "blue"), (.22, .11, "yellow"), (-.22, .44, "lilac"), (.22, .44, "mint")): box((x, -.02, z), (.24, .16, .11), c, .03); ball((x - .06, -.04, z + .10), .045, "white", seg=12); box((x + .04, .115, z + .17), (.12, .01, .10), mat("#9ed8f0", .4, 0), .01)
def plante():
    lathe([(0, 0), (.15, 0), (.19, .27), (.17, .28), (0, .26)], mat("#fff4dd", .6, .03)); lathe([(.168, .11), (.180, .14), (.182, .17)], "#46b3a6")
    m = mat("#4e9e57", .5, .1); 
    for i in range(11):
        a = i * 2.4; l = .30 + (i % 3) * .09; h = .78 - i * .035; p = Vector((math.cos(a) * l, math.sin(a) * l * .85, h)); tube([(0, 0, .26), (p.x * .4, p.y * .4, h * .85), p], .012, m); d = Vector((math.cos(a), math.sin(a), -.35)); o = ball(p + d * .08, (.17, .09, .014), m, seg=18); o.rotation_euler = (0, .35, a) if True else 0
def coussin():
    lathe([(0, .02), (.36, 0), (.44, .06), (.44, .14), (.36, .20), (.28, .16), (.24, .10), (0, .09)], mat("#a98ae0", .95, .06, 20)); ball((0, 0, .10), (.29, .28, .05), mat("#f3e6ff", 1, .04, 20))
PROPS = {k: v for k, v in dict(arbre=arbre, banc=banc, lanterne=lanterne, fontaine=fontaine, arche=arche, pot=pot, champignons=champignons, massif=massif, arrosoir=arrosoir, atelier=atelier, panier=panier, table=table, tabouret=tabouret, lampadaire=lampadaire, veilleuse=veilleuse, lit=lit, fauteuil=fauteuil, etagere=etagere, tapis=tapis, tapis_etoile=tapis_etoile, maisonnette=maisonnette, plante=plante, coussin=coussin, pousse=pousse, sec=lambda: motte("#9c6b48"), humide=lambda: motte("#5d3a2a"), vase=vase, balle=balle).items()}
SIZE = dict(arbre=(-2, -3.6, 4.6, 4.9), massif=(-1.8, -1.2, 3.8, 1.9), fontaine=(-1.1, -1.5, 2.6, 2.3), arche=(-1.1, -1.9, 2.6, 2.5), lit=(-.8, -1.4, 1.9, 2.4), tapis=(-1.5, -1.1, 3, 2.2), tapis_etoile=(-1.6, -1.2, 3.2, 2.4))
for k in KINDS:
    PROPS["fleur_" + k] = lambda k=k: (flower(k, .58 if k == "tournesol" else .46, s=1.25), flower(k, .30, at=(-.13, .05, 0), lean=-.05, s=1.0) if k not in ("tournesol",) else None, flower(k, .27, at=(.14, .02, 0), lean=.05, s=.95) if k not in ("tournesol",) else None)
    PROPS["tige_" + k] = lambda k=k: flower(k, .30, s=1.0)
if __name__ == "__main__":
    a = sys.argv[1:]; out = a[0]; os.makedirs(out, exist_ok=True)
    for name in (a[1].split(",") if len(a) > 1 and a[1] != "all" else PROPS):
        reset(); __import__("lib")._m.clear(); R.seed(name)
        if not name.startswith("tige_") and name not in ("vase", "balle", "arbre"): ground_catcher()
        PROPS[name](); x, y, w, h = SIZE.get(name, (-.9, -1.55, 2.2, 2.4)); shot(f"{out}/{name}.png", x, y, w, h, PPU, 40)
        open(f"{out}/{name}.txt", "w").write(f"{-x * PPU} {-y * PPU}")
