# Les habitants du village : six animaux qui marchent, avec la même charpente et la même démarche qu'Alma (girl.py).
# python habitants.py SORTIE test [noms] | feuilles [noms] | pack
# Une ligne par direction (0 à 4 ; les trois autres sont les mêmes en miroir), une colonne par pose :
# 0 repos, 1 à 8 marche, 9 geste, 10 yeux fermés, 11 joie.
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import lib, girl
P = 160; W, H, FOOT = 1.10, 1.56, 1.36; DIRS, FRAMES = 5, 12
NAMES = ["luna", "mila", "nino", "gaston", "rose", "basile"]
S = ((0, -1), (1, 1))
def star(loc, r, m, parent, rot=(math.pi / 2, 0, 0)):
    o = flat([(r * (1 if i % 2 == 0 else .5) * math.sin(i * math.pi / 5), r * (1 if i % 2 == 0 else .5) * math.cos(i * math.pi / 5)) for i in range(10)], 0, .022, m, .008, parent); o.location = loc; o.rotation_euler = rot; return o
def flower(loc, r, c, parent, rot):
    e = empty(loc, parent); e.rotation_euler = rot
    for k in range(5): a = k * 2 * math.pi / 5; ball((r * math.cos(a), r * math.sin(a), 0), (r * .8, r * .8, r * .4), c, parent=e, seg=14)
    ball((0, 0, r * .3), r * .55, "yellow", parent=e, seg=12); return e
def rig(fur, paw=None, belly=None):
    G = {}; root = G["root"] = empty(); body = G["body"] = empty((0, 0, .30), root); G["head"] = empty((0, 0, .38), body)
    paw = paw or fur
    ball((0, 0, .17), (.165, .135, .20), fur, parent=body)
    if belly: ball((0, -.045, .16), (.125, .105, .16), belly, parent=body)
    for i, s in S:
        a = G["arm%d" % i] = empty((s * .135, 0, .285), body); f = G["fore%d" % i] = empty((s * .055, 0, -.12), a)
        tube([(0, 0, 0), (s * .055, 0, -.12)], .050, fur, parent=a); ball((0, 0, 0), .052, fur, parent=a); ball((s * .055, 0, -.12), .049, fur, parent=a)
        tube([(0, 0, 0), (s * .02, -.01, -.09)], .046, fur, parent=f); ball((s * .022, -.012, -.115), (.056, .054, .056), paw, parent=f)
        l = G["leg%d" % i] = empty((s * .072, 0, .04), body); k = G["knee%d" % i] = empty((0, 0, -.14), l)
        tube([(0, 0, 0), (0, 0, -.14)], .062, fur, parent=l); ball((0, 0, -.14), .060, fur, parent=l)
        tube([(0, 0, 0), (0, 0, -.12)], .058, fur, parent=k); ball((0, -.03, -.165), (.070, .098, .044), paw, parent=k)
        G["wing%d" % i] = empty((0, 0, 0), body)
    return G
def face(G, muzzle, nose="dark", eye="#3b2430", r=.031, x=.104, z=.225, brow=None, cheeks=True, mz=.125, ms=(.105, .075, .072), lift=0):
    h = G["head"]; G["open"], G["shut"], G["smile"], G["laugh"] = [], [], [], []
    def on(px, pz, off=0): return (px, -math.sqrt(max(0, 1 - (px / .30) ** 2 - ((pz - .24) / .275) ** 2)) * .275 - off - lift, pz)
    ball((0, -.225, mz), ms, muzzle, parent=h); ball((0, -.225 - ms[1] * .93, mz + .035), (.030, .018, .021), nose, parent=h)
    for s in (-1, 1):
        rz = s * .36; q = on(s * x, z)
        G["open"] += [ball((q[0], q[1] + .004, q[2]), (r * 1.15, r * .5, r * 1.6), mat(eye, .22, 0), rot=(0, 0, rz), parent=h),
            ball((q[0] - .010, q[1] - .014, q[2] + .020), (.0125, .006, .0145), mat("#ffffff", .3, 0, emit=.6), parent=h), ball((q[0] + .013, q[1] - .012, q[2] - .020), (.007, .005, .008), mat("#ffffff", .3, 0, emit=.4), parent=h)]
        G["shut"].append(tube([on(s * (x - .038), z - .004, .008), on(s * x, z + .018, .012), on(s * (x + .038), z - .004, .008)], .0095, mat("#3b2430", .5, 0), parent=h))
        if brow: tube([on(s * (x - .042), z + .088, .012), on(s * x, z + .105, .016), on(s * (x + .046), z + .085, .012)], .017, brow, parent=h)
        if cheeks: q = on(s * .185, .135); ball((q[0], q[1] + .010, q[2]), (.042, .016, .028), mat("#f59a92", .9, 0), rot=(0, 0, s * .68), parent=h)
    y = -.232 - ms[1] * .92
    G["smile"].append(tube([(-.040, y + .018, mz - .012), (-.018, y, mz - .030), (0, y - .002, mz - .016), (.018, y, mz - .030), (.040, y + .018, mz - .012)], .0075, mat("#8a3a44", .6, 0), parent=h))
    G["laugh"].append(ball((0, y + .012, mz - .028), (.036, .020, .032), mat("#a8424a", .6, 0), parent=h)); G["laugh"].append(ball((0, y - .001, mz - .042), (.022, .012, .014), mat("#ff9a9a", .6, 0), parent=h))
def head(G, fur, w=.30, d=.275, t=.265, z=.25): ball((0, 0, z), (w, d, t), fur, parent=G["head"]); ball((0, -.03, z - .10), (w * .84, d * .84, .165), fur, parent=G["head"])
def sleeves(G, m, long=False, r=.062):
    for i, s in S:
        tube([(0, 0, .005), (s * .055, 0, -.12)] if long else [(-s * .01, 0, .005), (s * .036, 0, -.08)], r, m, parent=G["arm%d" % i]); ball((0, 0, .003), r * 1.08, m, parent=G["arm%d" % i])
        if long: ball((s * .055, 0, -.12), r, m, parent=G["arm%d" % i]); tube([(0, 0, 0), (s * .014, -.008, -.07)], r * .97, m, parent=G["fore%d" % i])
def legs(G, m, r=.074, long=True):
    for i, s in S:
        tube([(0, 0, .03), (0, 0, -.13)], r, m, parent=G["leg%d" % i])
        if long: ball((0, 0, -.14), r * .98, m, parent=G["leg%d" % i]); tube([(0, 0, 0), (0, 0, -.085)], r * .97, m, parent=G["knee%d" % i])
def dress(G, m, hem=None, r=.275, wave=.05):
    b = G["body"]; ball((0, 0, .235), (.158, .128, .145), m, parent=b); lathe([(.13, .20), (.18, .12), (.235, .03), (r, -.06), (r + .004, -.085)], m, parent=b, wave=wave, waves=9)
    if hem: lathe([(r - .002, -.066), (r + .013, -.088), (r + .004, -.10)], hem, parent=b, wave=wave, waves=9)
def shirt(G, m, r=(.178, .148, .185), z=.19): ball((0, 0, z), r, m, parent=G["body"])
def luna():
    f = mat("#fbf6f2", .75, .03, 12); G = rig(f, mat("#a98ad8", .5, .04)); b, h = G["body"], G["head"]; head(G, f); face(G, mat("#ffdfe4", .7, .02), "#c98a94", "#5b2350", r=.034, ms=(.115, .085, .080))
    cs = ["#ff8fc4", "#b593ee", "#7fd3ee"]; mm = [mat(c, .7, .07, 9) for c in cs]
    cone((0, -.225, .625), .052, .007, .30, mat("#ffc933", .28, 0, metal=.3), rot=(.42, 0, 0), parent=h)
    for t in (.22, .42, .62): q = .050 * (1 - t) + .008; a = t * .30 - .15; lathe([(q, -.007), (q + .005, 0), (q, .007)], mat("#e59f1f", .3, 0, metal=.3), (0, -.225 - a * math.sin(.42), .625 + a * math.cos(.42)), parent=h, rot=(.42, 0, 0))
    for s in (-1, 1): ball((s * .205, .02, .52), (.058, .036, .105), f, rot=(0, s * .42, 0), parent=h); ball((s * .208, -.012, .515), (.034, .018, .072), mat("#ffc4cc", .8, 0), rot=(0, s * .42, 0), parent=h)
    ball((0, .07, .335), (.325, .285, .275), mm[0], parent=h); ball((0, .17, .14), (.27, .19, .26), mm[0], parent=h)
    lock = lambda pts, w, c, rr=(.75, 1.1, 1.05, .45): tube(pts, w, mm[c], parent=h, radii=rr)
    lock([(.02, -.10, .60), (.14, -.235, .52), (.27, -.17, .38), (.305, -.06, .20)], .066, 0); lock([(-.02, -.10, .60), (-.12, -.235, .53), (-.245, -.19, .42), (-.30, -.08, .28)], .060, 0)
    lock([(.0, -.13, .59), (.05, -.27, .505), (.13, -.285, .41), (.12, -.29, .375)], .043, 1); lock([(.0, -.12, .59), (-.02, -.275, .51), (.02, -.31, .42), (.055, -.305, .375)], .034, 2)
    for s in (-1, 1):
        lock([(s * .10, .02, .60), (s * .30, .06, .46), (s * .335, .05, .22), (s * .27, .0, .02), (s * .33, -.03, -.06)], .070, 1 if s > 0 else 2, (.7, 1, 1.05, .9, .35))
        lock([(s * .08, .10, .60), (s * .25, .22, .44), (s * .30, .20, .18), (s * .22, .16, -.06), (s * .27, .12, -.15)], .078, 2 if s > 0 else 1, (.7, 1, 1.05, .9, .35))
        lock([(s * .03, .12, .61), (s * .12, .32, .42), (s * .15, .36, .16), (s * .10, .28, -.10), (s * .14, .26, -.18)], .080, 1 if s > 0 else 2, (.7, 1, 1.05, .9, .35))
    lock([(0, .12, .61), (0, .36, .42), (.0, .385, .14), (.02, .30, -.12), (-.03, .28, -.20)], .072, 0, (.7, 1, 1.05, .9, .35))
    star((.225, -.165, .40), .062, mat("#ffc933", .3, 0, metal=.2), h, (math.pi / 2 - .2, 0, .75))
    for k, (x, c) in enumerate(((-.045, 1), (0, 0), (.045, 2))): tube([(x * .3, .13, .12), (x, .27, .14), (x * 1.5, .34, .0), (x * 1.1, .30, -.14), (x * 1.6, .35, -.19)], .050, mm[c], parent=b, radii=[.7, 1.1, 1.2, .9, .3])
    te = mat("#2fa7a0", .6, .04); lathe([(.105, .335), (.128, .35), (.105, .368)], te, parent=b)
    for s in (-1, 1): ball((s * .055 + .06, -.125, .335), (.045, .022, .032), te, rot=(0, s * -.45, 0), parent=b); ball((.06 + s * .025, -.135, .28), (.018, .012, .045), te, rot=(0, s * .3, 0), parent=b)
    ball((.06, -.138, .335), .018, te, parent=b); lathe([(.030, -.009), (.040, 0), (.030, .009)], mat("#ffc933", .25, 0, metal=.35), (-.035, -.142, .285), parent=b, rot=(math.pi / 2, 0, 0))
    return G
def mila():
    f = mat("#fff8ef", .8, .04, 14); G = rig(f); b, h = G["body"], G["head"]; head(G, f); face(G, mat("#ffffff", .8, 0), "#e58a94", "#3f6b4a", ms=(.088, .062, .058), mz=.14)
    for s in (-1, 1):
        ball((s * .19, .0, .46), (.082, .05, .125), f, rot=(0, s * .50, 0), parent=h); ball((s * .19, -.034, .452), (.050, .025, .085), mat("#f9b9c0", .8, 0), rot=(0, s * .50, 0), parent=h)
        for k in (-1, 1): tube([(s * .10, -.262, .135 + k * .012), (s * .235, -.235, .145 + k * .032)], .0042, mat("#c9b9a8", .8, 0), parent=h)
    w = mat("#ffffff", .85, .02); cone((0, .02, .555), .165, .172, .11, w, parent=h); lathe([(.172, -.018), (.180, 0), (.172, .018)], mat("#f28fae", .7, 0), (0, .02, .52), parent=h)
    for x, y, z, r in ((-.10, .02, .655, .10), (.10, .02, .655, .10), (0, -.05, .665, .105), (0, .10, .665, .10), (0, .02, .70, .11)): ball((x, y, z), r, w, parent=h)
    r = mat("#f27a9c", .75, .06); dress(G, r, "white"); sleeves(G, r)
    ap = mat("#fffdf6", .85, .02); ball((0, -.060, .215), (.112, .098, .125), ap, parent=b); lathe([(.150, .155), (.162, .168), (.150, .182)], ap, parent=b).scale = (1.04, .92, 1)
    for q in range(-4, 5): a = q * .19 - math.pi / 2; tube([(.170 * math.cos(a), .165 * math.sin(a), .155), (.215 * math.cos(a), .212 * math.sin(a), .06), (.268 * math.cos(a), .268 * math.sin(a), -.03)], .034, ap, parent=b)
    ball((0, -.262, .02), (.036, .016, .030), "rose", parent=b)
    tube([(0, .15, .06), (.10, .27, .05), (.20, .30, .16), (.18, .28, .28)], .042, f, parent=b, radii=[1, 1, .95, .8]); return G
def nino():
    f = mat("#d9c3a8", .85, .06, 14); w = mat("#fff6ea", .85, .02); G = rig(f, None, w); b, h = G["body"], G["head"]; head(G, f); face(G, w, "#d98a90", "#3b2430", ms=(.098, .066, .066))
    for s in (-1, 1): ball((s * .10, .03, .66), (.062, .040, .21), f, rot=(.05, s * .14, 0), parent=h); ball((s * .103, -.004, .655), (.036, .018, .165), mat("#f6bcb6", .85, 0), rot=(.05, s * .14, 0), parent=h)
    for s in (-1, 1): box((s * .013, -.297, .088), (.024, .014, .034), "white", .006, parent=h)
    g = mat("#4c6fae", .35, 0)
    for s in (-1, 1): tube([(s * .108 + .066 * math.cos(a), -.284 + .055 * abs(math.cos(a) * .5 + s * .5) , .222 + .066 * math.sin(a)) for a in [k * math.pi / 5 for k in range(10)]], .0085, g, parent=h, cyclic=True)
    tube([(-.045, -.296, .232), (0, -.302, .24), (.045, -.296, .232)], .0085, g, parent=h)
    t = mat("#4aa7b5", .9, .10, 30, bump=.3); shirt(G, t); sleeves(G, t, True); lathe([(.105, .335), (.135, .352), (.118, .378)], mat("#fff4dd", .9, 0), parent=b)
    for z in (.10, .16): lathe([(.176, -.010), (.181, 0), (.176, .010)], mat("#fff4dd", .9, 0), (0, 0, z), parent=b).scale = (1, .84, 1)
    legs(G, mat("#7a5a86", .85, .06)); ball((0, .165, .06), (.075, .065, .07), w, parent=b)
    bk = mat("#d9583f", .7, .04); box((.0, .158, .235), (.20, .07, .17), bk, .035, parent=b)
    for s in (-1, 1): tube([(s * .08, .13, .30), (s * .095, 0, .36), (s * .09, -.125, .26), (s * .10, -.10, .14)], .013, bk, parent=b)
    return G
def gaston():
    f = mat("#9a6844", .9, .08, 14); l = mat("#e5bf92", .9, .03); G = rig(f, None, l); b, h = G["body"], G["head"]; head(G, f, .315, .285, .27); face(G, l, "dark", "#2f1c18", ms=(.125, .085, .088), mz=.13, brow=mat("#6d4529", .9, 0))
    for s in (-1, 1): ball((s * .235, .02, .455), (.088, .055, .088), f, parent=h); ball((s * .235, -.024, .452), (.052, .025, .052), l, parent=h)
    s_ = mat("#f6e2b4", .85, .04); shirt(G, s_, (.192, .162, .19)); sleeves(G, s_, r=.066)
    for z in (.20, .26, .32):
        rr = math.sqrt(max(0, 1 - ((z - .19) / .19) ** 2)); lathe([(.193 * rr, -.010), (.196 * rr, 0), (.193 * rr, .010)], mat("#d9583f", .85, 0), (0, 0, z), parent=b).scale = (1, .85, 1)
    j = mat("#5b9a4d", .85, .08, 18); ball((0, 0, .11), (.202, .172, .155), j, parent=b); legs(G, j, .080); box((0, -.150, .215), (.18, .04, .13), j, .022, rot=(-.08, 0, 0), parent=b); box((0, -.176, .20), (.09, .02, .055), mat("#74b264", .85, 0), .012, rot=(-.08, 0, 0), parent=b)
    for s in (-1, 1): tube([(s * .072, -.150, .27), (s * .095, -.05, .368), (s * .09, .07, .355), (s * .05, .15, .20)], .018, j, parent=b); ball((s * .072, -.168, .268), (.016, .010, .016), "gold", parent=b)
    st = mat("#efcf83", .9, .12, 40, bump=.4); lathe([(.0, .19), (.12, .185), (.20, .14), (.232, .05), (.242, .0), (.34, -.015), (.40, 0), (.405, .006)], st, (0, .03, .475), parent=h, rot=(-.10, 0, 0)); lathe([(.240, .012), (.250, .036), (.236, .06)], mat("#5b9a4d", .7, 0), (0, .03, .475), parent=h, rot=(-.10, 0, 0))
    ball((0, .19, .08), .055, f, parent=b)
    for i, s in S: ball((0, -.036, -.163), (.080, .110, .058), mat("#6b5a4a", .6, .03), parent=G["knee%d" % i])
    return G
def rose():
    f = mat("#b9a7b8", .85, .05, 14); w = mat("#fff3f0", .85, 0); G = rig(f, mat("#f3b8bd", .8, 0)); b, h = G["body"], G["head"]; head(G, f, .285, .265, .25); face(G, w, "#e4577f", "#3b2430", ms=(.082, .078, .058), mz=.13, r=.032)
    for s in (-1, 1): ball((s * .245, .03, .47), (.135, .045, .135), f, rot=(0, 0, s * .15), parent=h); ball((s * .245, -.010, .47), (.098, .022, .098), mat("#f6b3bb", .85, 0), rot=(0, 0, s * .15), parent=h)
    flower((.155, -.175, .425), .034, "#fff6ea", h, (.9, .45, 0)); flower((.075, -.190, .447), .026, "#ffb0c4", h, (.85, .2, 0))
    d = mat("#ffcf5a", .8, .05); dress(G, d, "#fff6ea"); sleeves(G, d)
    for a in range(20, 380, 60):
        a = math.radians(a); e = flower((.238 * math.cos(a), .238 * math.sin(a), .005), .017, "#ffffff", b, (0, 0, 0)); e.rotation_euler = Vector((math.cos(a), math.sin(a), .45)).to_track_quat("Z", "Y").to_euler()
    lathe([(.152, .155), (.164, .170), (.152, .185)], mat("#5b9a4d", .7, 0), parent=b).scale = (1, .85, 1)
    tube([(0, .15, .03), (.05, .28, -.03), (.14, .36, .04), (.24, .34, .14)], .017, mat("#f3b8bd", .8, 0), parent=b, radii=[1.3, 1, .8, .5]); return G
def basile():
    k = mat("#6b6a78", .9, .07, 14); w = mat("#f7f3ee", .9, .03); G = rig(k); b, h = G["body"], G["head"]; head(G, w); g = mat("#9b99aa", .9, .05, 14)
    for s in (-1, 1):
        ball((s * .135, -.045, .275), (.080, .232, .236), g, rot=(0, s * -.10, 0), parent=h); ball((s * .225, .03, .455), (.066, .045, .066), k, parent=h); ball((s * .225, -.012, .455), (.038, .02, .038), w, parent=h)
    ball((0, .06, .27), (.285, .235, .25), k, parent=h); ball((0, -.02, .335), (.055, .262, .185), w, parent=h)
    face(G, w, "dark", "#241c2a", x=.118, z=.232, ms=(.110, .085, .070), cheeks=False, lift=.016)
    m = mat("#ffffff", .95, .02)
    for s in (-1, 1): ball((s * .050, -.292, .110), (.058, .022, .026), m, rot=(0, s * .30, 0), parent=h); ball((s * .100, -.276, .098), (.030, .018, .018), m, rot=(0, s * .1, 0), parent=h)
    v = mat("#7d4b8c", .85, .06); shirt(G, v, (.190, .158, .19)); sleeves(G, w, True); ball((0, -.115, .275), (.062, .052, .085), w, parent=b)
    for z in (.09, .135, .18): ball((.0, -.160, z), (.013, .009, .013), "gold", parent=b)
    for s in (-1, 1): ball((s * .036, -.165, .325), (.040, .020, .028), "red", rot=(0, s * -.25, 0), parent=b)
    ball((0, -.172, .325), .014, "red", parent=b); legs(G, mat("#56607c", .85, .05)); tube([(.02, -.158, .13), (.07, -.160, .10), (.125, -.125, .135)], .006, "gold", parent=b)
    c = mat("#56607c", .9, .06); ball((0, .035, .475), (.235, .225, .085), c, parent=h); ball((0, -.17, .458), (.155, .095, .022), c, rot=(.12, 0, 0), parent=h); ball((0, .04, .558), .020, c, parent=h)
    for i, s in S: ball((0, -.036, -.163), (.076, .106, .054), mat("#6d4529", .5, .03), parent=G["knee%d" % i])
    tube([(0, .15, .05), (0, .24, .04), (0, .30, .09)], .05, k, parent=b, radii=[1, 1, .6]); return G
def pose(G, f, d):
    girl.pose(G, 0 if f in (10, 11) else f, d)
    if f == 11:
        G["body"].location.z = .335; G["head"].rotation_euler = (-.30, 0, 0)
        for i, s in S: G["arm%d" % i].rotation_euler = (-.25, s * -2.25, 0); G["fore%d" % i].rotation_euler = (-.15, s * -.3, 0); G["leg%d" % i].rotation_euler = (-.25 if i else .20, 0, 0); G["knee%d" % i].rotation_euler = (.35, 0, 0)
    for k, on in (("open", f not in (10, 11)), ("shut", f in (10, 11)), ("smile", f != 11), ("laugh", f == 11)):
        for o in G[k]: o.hide_render = not on
if __name__ == "__main__":
    out, what = sys.argv[1], sys.argv[2]; os.makedirs(out + "/h", exist_ok=True); names = sys.argv[3].split(",") if len(sys.argv) > 3 else NAMES
    if what == "pack":
        from PIL import Image
        sys.argv = ["pack.py", out, out, out + "/x.js", ""]; from pack import clean
        w, h = round(W * P), round(H * P)
        for n in names:
            s = Image.new("RGBA", (w * FRAMES, h * DIRS))
            for d in range(DIRS):
                for f in range(FRAMES): s.paste(clean(Image.open(f"{out}/h/{n}_{d}_{f}.png").convert("RGBA")), (f * w, d * h))
            p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../frontend/assets/world/hab-%s.webp" % n); s.save(p, quality=88, method=6); print(n, s.size, os.path.getsize(p))
    else:
        for n in names:
            reset(); lib._m.clear(); G = globals()[n]()
            for d in ([0, 1, 3] if what == "test" else range(DIRS)):
                for f in ([0, 11] if what == "test" else range(FRAMES)):
                    pose(G, f, d); shot(f"{out}/h/{'t_' if what == 'test' else ''}{n}_{d}_{f}.png", -W / 2, -FOOT, W, H, P * (2 if what == "test" else 1), 20)
