# Alma, dessinée une seule fois en volumes, puis photographiée sous huit angles et dix poses.
# Couches séparées (peau, visage, cheveux, tenue, chapeau) : une nouvelle tenue garde la même marche.
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import trousseau
P = 200; W, H = 1.04, 1.42       # pixels par unité ; cellule de 208 × 284 pixels, pieds à 1.22 du haut
FOOT = 1.22
STYLES = ["longs", "couettes", "carre", "chignon"]
OUTFITS = ["salopette", "robe", "cire", "fee", "astronaute"]
HATS = ["paille", "fleurs", "couronne", "bonnet"]
def build():
    G = {}
    root = G["root"] = empty(); body = G["body"] = empty((0, 0, .30), root); head = G["head"] = empty((0, 0, .38), body)
    t = lambda n: dict(tag=n)
    skin = mat("#f3efe9", .62, .02); 
    # Peau : tête, oreilles, cou, bras, jambes.
    ball((0, 0, .26), (.285, .27, .265), skin, parent=head, **t("skin"))
    ball((0, -.03, .16), (.225, .215, .15), skin, parent=head, **t("skin"))
    for s in (-1, 1): ball((s * .275, .01, .21), (.045, .035, .06), skin, parent=head, **t("skin"))
    ball((0, -.268, .19), (.022, .022, .018), skin, parent=head, **t("skin"))
    cone((0, 0, .36), .065, .06, .12, skin, parent=body, **t("skin"))
    ball((0, 0, .16), (.115, .085, .17), skin, parent=body, **t("skin"))
    for i, s in ((0, -1), (1, 1)):
        a = G["arm%d" % i] = empty((s * .125, 0, .285), body); f = G["fore%d" % i] = empty((s * .055, 0, -.13), a)
        tube([(0, 0, 0), (s * .055, 0, -.13)], .038, skin, parent=a, **t("skin")); ball((s * .055, 0, -.13), .038, skin, parent=a, **t("skin"))
        tube([(0, 0, 0), (s * .02, -.01, -.11)], .034, skin, parent=f, **t("skin")); ball((s * .022, -.012, -.13), (.043, .043, .046), skin, parent=f, **t("skin"))
        l = G["leg%d" % i] = empty((s * .062, 0, .04), body); k = G["knee%d" % i] = empty((0, 0, -.14), l)
        tube([(0, 0, 0), (0, 0, -.14)], .048, skin, parent=l, **t("skin")); ball((0, 0, -.14), .047, skin, parent=l, **t("skin"))
        tube([(0, 0, 0), (0, 0, -.13)], .043, skin, parent=k, **t("skin")); ball((0, -.03, -.165), (.05, .08, .038), skin, parent=k, **t("skin"))
    # Visage : grands yeux brillants, sourire, joues.
    def on(x, z, off=0):
        y = -math.sqrt(max(0, 1 - (x / .285) ** 2 - ((z - .26) / .265) ** 2)) * .27; return (x, y - off, z)
    for s in (-1, 1):
        rz = s * .38; x, y, z = on(s * .108, .225)
        ball((x, y + .004, z), (.036, .016, .050), mat("#3b2430", .25, 0), rot=(0, 0, rz), parent=head, **t("eyes"))
        ball((x - .010, y - .012, z + .019), (.0125, .006, .0145), mat("#ffffff", .3, 0, emit=.6), rot=(0, 0, rz), parent=head, **t("eyes"))
        ball((x + .013, y - .011, z - .020), (.007, .005, .008), mat("#ffffff", .3, 0, emit=.4), rot=(0, 0, rz), parent=head, **t("eyes"))
        tube([on(s * .070, .222, .006), on(s * .108, .206, .010), on(s * .146, .222, .006)], .009, mat("#3b2430", .5, 0), parent=head, **t("blink"))
        tube([on(s * .070, .322, .004), on(s * .108, .330, .004), on(s * .145, .306, .004)], .0065, mat("#6b4238", .8, 0), parent=head, **t("face"))
        q = on(s * .168, .145); ball((q[0], q[1] + .012, q[2]), (.042, .016, .028), mat("#f59a92", .9, 0, alpha=.75), rot=(0, 0, s * .68), parent=head, **t("face"))
    tube([on(-.056, .136, .002), on(-.030, .108, .004), on(0, .097, .005), on(.030, .108, .004), on(.056, .136, .002)], .0085, mat("#a8424a", .6, 0), parent=head, **t("face"))
    hair(G, head); outfits(G, body); hats(head); trousseau.dress(G, body, head)
    return G
def hair(G, head):
    c = mat("#e9e6e2", .55, .10, 14)
    def cap(tag, back=1.0):
        # Calotte + frange en grosses mèches, dégageant le front.
        ball((0, .045, .315), (.312, .292, .262), c, parent=head, tag=tag); ball((0, .10, .20), (.292, .225, .225 * back), c, parent=head, tag=tag)
        for x, z, r in ((-.225, .355, .4), (-.13, .400, .22), (-.03, .415, .05), (.075, .408, -.12), (.175, .385, -.3), (.24, .34, -.45)):
            y = -math.sqrt(max(0, 1 - (x / .33) ** 2)) * .235; ball((x, y, z), (.078, .062, .10), c, rot=(-.35, r, 0), parent=head, tag=tag)
        for s in (-1, 1): ball((s * .272, -.05, .235), (.045, .06, .125), c, rot=(0, s * .1, 0), parent=head, tag=tag)
    for st in STYLES: cap("hair:" + st)
    g = "hair:longs"
    for x, y, l in ((-.22, .09, .21), (-.12, .17, .25), (0, .195, .26), (.12, .17, .25), (.22, .09, .21)): ball((x, y, .05), (.095, .085, l), c, rot=(.05, 0, 0), parent=head, tag=g)
    for s in (-1, 1): ball((s * .262, .0, .06), (.055, .07, .16), c, parent=head, tag=g)
    g = "hair:couettes"
    for s in (-1, 1):
        ball((s * .325, .07, .29), (.085, .085, .085), c, parent=head, tag=g); ball((s * .37, .07, .17), (.088, .088, .15), c, rot=(0, -s * .22, 0), parent=head, tag=g); ball((s * .395, .07, .05), (.05, .05, .085), c, rot=(0, -s * .1, 0), parent=head, tag=g)
        o = lathe([(.062, -.02), (.07, 0), (.062, .02)], mat("#ff6f91", .5, 0), (s * .305, .065, .33), parent=head, tag="tie:couettes"); o.rotation_euler = (0, s * 1.1, 0)
    g = "hair:carre"
    for i in range(9):
        a = math.radians(-20 + 220 * i / 8); ball((.255 * math.cos(a), .02 + .215 * math.sin(a), .10), (.085, .085, .155), c, parent=head, tag=g)
    g = "hair:chignon"
    ball((0, .08, .60), (.135, .13, .115), c, parent=head, tag=g); tube([(-.09, .02, .60), (0, -.05, .635), (.09, .02, .60)], .025, c, parent=head, tag=g)
    lathe([(.092, -.022), (.105, 0), (.092, .022)], mat("#ffc93c", .5, 0), (0, .075, .525), parent=head, tag="tie:chignon")
def outfits(G, body):
    arm, fore, leg, knee = ([G[k + str(i)] for i in (0, 1)] for k in ("arm", "fore", "leg", "knee"))
    S = ((0, -1), (1, 1))
    def shoes(tag, m, sole="white", boot=0, w=1.0):
        for i, s in S:
            ball((0, -.034, -.163), (.066 * w, .098 * w, .054), m, parent=knee[i], tag=tag); box((0, -.034, -.196), (.118 * w, .178 * w, .026), sole, .012, parent=knee[i], tag=tag)
            if boot: cone((0, 0, -.163 + boot / 2), .064 * w, .070 * w, boot, m, parent=knee[i], tag=tag, bevel=.02)
    def sleeves(tag, m, long=False, r=.056, puff=0):
        for i, s in S:
            tube([(0, 0, .0), (s * .055, 0, -.13)] if long else [(-s * .01, 0, .0), (s * .038, 0, -.085)], r, m, parent=arm[i], tag=tag, radii=[1.08, 1])
            ball((0, 0, .0), r * 1.12 + puff, m, parent=arm[i], tag=tag)
            if long: ball((s * .055, 0, -.13), r, m, parent=arm[i], tag=tag); tube([(0, 0, 0), (s * .016, -.008, -.092)], r * .95, m, parent=fore[i], tag=tag, radii=[1, 1.08])
    def legs(tag, m, r=.066, long=True):
        for i, s in S:
            tube([(0, 0, .03), (0, 0, -.14)], r, m, parent=leg[i], tag=tag)
            if long: ball((0, 0, -.14), r * .98, m, parent=leg[i], tag=tag); tube([(0, 0, 0), (0, 0, -.105)], r * .96, m, parent=knee[i], tag=tag, radii=[1, 1.1])
    # Salopette : jean corail, tee-shirt rayé, baskets.
    g = "outfit:salopette"; jean = mat("#ef7a5a", .8, .08, 20); tee = mat("#fff6e4", .85, .03)
    ball((0, 0, .24), (.142, .108, .125), tee, parent=body, tag=g); sleeves(g, tee)
    for z in (.225, .275, .325):
        rr = math.sqrt(max(0, 1 - ((z - .24) / .125) ** 2)); lathe([(.1435 * rr, -.009), (.1445 * rr, .009)], mat("#3f8fc4", .85, 0), (0, 0, z), parent=body, tag=g).scale = (1, .765, 1)
    ball((0, 0, .11), (.155, .125, .125), jean, parent=body, tag=g); legs(g, jean, .07); box((0, -.105, .235), (.15, .03, .13), jean, .02, rot=(-.10, 0, 0), parent=body, tag=g)
    box((0, -.122, .22), (.07, .02, .055), mat("#ffb08f", .8, .05), .012, rot=(-.10, 0, 0), parent=body, tag=g)
    for s in (-1, 1): tube([(s * .058, -.105, .29), (s * .075, -.05, .355), (s * .075, .05, .345), (s * .04, .11, .20)], .017, jean, parent=body, tag=g); ball((s * .058, -.122, .285), (.014, .009, .014), "gold", parent=body, tag=g)
    shoes(g, mat("#3f8fc4", .6, 0))
    # Robe marguerite : grande corolle jaune, col blanc, ballerines.
    g = "outfit:robe"; d = mat("#ffd35c", .8, .05); 
    ball((0, 0, .245), (.135, .105, .13), d, parent=body, tag=g); lathe([(.115, .19), (.17, .11), (.225, .02), (.262, -.075), (.268, -.095)], d, parent=body, tag=g, wave=.05, waves=9)
    lathe([(.262, -.078), (.274, -.098), (.268, -.108)], "white", parent=body, tag=g, wave=.05, waves=9); sleeves(g, d, puff=.012)
    lathe([(.132, .165), (.142, .185), (.132, .205)], mat("#fff6e4", .8, 0), parent=body, tag=g).scale = (1, .8, 1)
    lathe([(.075, .365), (.13, .335), (.135, .325)], "white", parent=body, tag=g)
    for a in range(0, 360, 45):
        a = math.radians(a + 12); r = .232; e = empty((r * math.cos(a), r * math.sin(a), -.015), body); e.rotation_euler = Vector((math.cos(a), math.sin(a), .45)).to_track_quat("Z", "Y").to_euler()
        for k in range(6): b = k * math.pi / 3; ball((.022 * math.cos(b), .022 * math.sin(b), .006), (.016, .016, .007), "white", parent=e, tag=g, seg=12)
        ball((0, 0, .01), (.013, .013, .010), "gold", parent=e, tag=g, seg=12)
    shoes(g, mat("#e4577f", .5, 0), "rose")
    # Ciré jaune et bottes vertes.
    g = "outfit:cire"; y = mat("#ffb91f", .28, .03); lathe([(.10, .355), (.15, .30), (.165, .20), (.195, .06), (.225, -.05), (.222, -.07)], y, parent=body, tag=g, wave=.02, waves=5)
    ball((0, 0, .28), (.15, .118, .10), y, parent=body, tag=g); sleeves(g, y, True, .062); legs(g, mat("#3f6f9f", .8, .05), .058)
    lathe([(.075, .39), (.12, .365), (.155, .32), (.12, .30)], y, parent=body, tag=g); ball((0, .15, .33), (.13, .075, .085), y, parent=body, tag=g)
    tube([(0, -.123, .33), (0, -.172, .19), (0, -.205, .04), (0, -.232, -.06)], .008, "terra2", parent=body, tag=g)
    for z, q in ((.25, -.160), (.15, -.186), (.05, -.212)): ball((.028, q, z), (.017, .010, .017), "white", parent=body, tag=g)
    for s in (-1, 1): box((s * .115, -.172, .03), (.075, .02, .05), y, .01, rot=(-.2, 0, s * .55), parent=body, tag=g)
    shoes(g, mat("#4fae6b", .25, 0), "leaf2", .125, 1.12)
    # Fée : tutu lilas en couches, ailes, chaussons.
    g = "outfit:fee"; li = mat("#b79af0", .6, .06); ball((0, 0, .235), (.132, .102, .125), li, parent=body, tag=g)
    for i, (r, z, col) in enumerate(((.285, -.005, "#d9c8ff"), (.265, .035, "#f4b9dc"), (.235, .075, "#c9b2f7"))): lathe([(.10, .16 - i * .005), (r * .72, z + .045), (r, z), (r * 1.01, z - .012)], mat(col, .6, .03), parent=body, tag=g, wave=.085, waves=11 + i)
    lathe([(.128, .145), (.138, .163), (.128, .18)], "gold", parent=body, tag=g).scale = (1, .82, 1)
    for i, s in S: ball((0, 0, .005), (.066, .06, .052), mat("#f4b9dc", .6, .03), parent=arm[i], tag=g)
    w = mat("#c8f0ff", .2, .05, 8, .12, alpha=.88); w2 = mat("#ffffff", .3, 0, emit=.2)
    for s in (-1, 1):
        e = empty((s * .03, .115, .25), body); e.rotation_euler = (0, 0, s * -.42); G["wing%d" % (s > 0)] = e
        ball((s * .20, .02, .135), (.20, .013, .125), w, rot=(0, -s * .62, 0), parent=e, tag=g); ball((s * .145, .02, -.05), (.14, .012, .085), w, rot=(0, s * .45, 0), parent=e, tag=g)
        tube([(0, .015, .02), (s * .14, .004, .12), (s * .30, .004, .22)], .006, w2, parent=e, tag=g); tube([(0, .015, .0), (s * .12, .004, -.04), (s * .22, .004, -.09)], .005, w2, parent=e, tag=g)
    shoes(g, mat("#f28fae", .5, 0), "pink"); 
    for i, s in S: ball((0, -.125, -.135), .022, "white", parent=knee[i], tag=g)
    # Astronaute : combinaison blanche, sac à dos, liserés orange.
    g = "outfit:astronaute"; a = mat("#f4f6fb", .5, .03); o = mat("#ff8a3c", .5, 0); ball((0, 0, .20), (.172, .145, .185), a, parent=body, tag=g); legs(g, a, .078); sleeves(g, a, True, .066)
    lathe([(.10, .345), (.135, .355), (.135, .385), (.10, .395)], mat("#8fa3c7", .4, 0, metal=.2), parent=body, tag=g)
    box((0, .165, .215), (.21, .12, .25), mat("#cfd8ea", .5, .03), .04, parent=body, tag=g); box((0, .228, .27), (.10, .02, .05), o, .01, parent=body, tag=g)
    for s in (-1, 1): cone((s * .06, .17, .075), .032, .025, .05, mat("#7687a8", .4, 0), parent=body, tag=g)
    box((0, -.146, .225), (.12, .03, .075), mat("#3f6fc4", .4, 0), .014, rot=(-.08, 0, 0), parent=body, tag=g)
    for x, c in ((-.03, "red"), (0, "yellow"), (.03, "mint")): ball((x, -.165, .235), (.0105, .007, .0105), mat(c, .4, 0, emit=.5), parent=body, tag=g)
    lathe([(.158, .075), (.172, .09), (.160, .105)], o, parent=body, tag=g).scale = (1, .85, 1)
    for i, s in S: lathe([(.066, -.012), (.073, 0), (.066, .012)], o, (s * .016, -.008, -.085), parent=fore[i], tag=g); lathe([(.080, -.012), (.087, 0), (.080, .012)], o, (0, 0, -.08), parent=knee[i], tag=g)
    shoes(g, mat("#e4e9f4", .5, 0), "#8fa3c7", .05, 1.2)
def hats(head):
    g = "hat:paille"; s = mat("#efcf83", .9, .12, 40, bump=.4)
    lathe([(.0, .20), (.12, .195), (.215, .15), (.262, .06), (.272, .0), (.36, -.018), (.44, -.005), (.445, .0)], s, (0, .03, .40), parent=head, tag=g, rot=(-.10, 0, 0))
    lathe([(.268, .012), (.278, .04), (.262, .072)], mat("#e4577f", .6, 0), (0, .03, .40), parent=head, tag=g, rot=(-.10, 0, 0))
    g = "hat:fleurs"
    for i in range(14):
        a = i * 2 * math.pi / 14; p = (.305 * math.cos(a), .035 + .29 * math.sin(a), .425 + .02 * math.sin(a)); c = ["#ffffff", "#f28fae", "#ffc93c", "#b79af0"][i % 4]
        e = empty(p, head); e.rotation_euler = Vector((math.cos(a), math.sin(a), .9)).to_track_quat("Z", "Y").to_euler(); q = 1.25 if i % 2 else .95
        for k in range(5): b = k * 2 * math.pi / 5; ball((.036 * q * math.cos(b), .036 * q * math.sin(b), .008), (.029 * q, .029 * q, .013), mat(c, .7, .03), parent=e, tag=g, seg=14)
        ball((0, 0, .018), .018 * q, "gold" if c != "#ffc93c" else "terracotta", parent=e, tag=g, seg=12); a += .22
        ball((.302 * math.cos(a), .035 + .287 * math.sin(a), .40), (.045, .045, .02), "leaf", parent=head, tag=g, seg=12)
    g = "hat:couronne"; go = mat("#ffc933", .25, 0, metal=.35)
    lathe([(.165, 0), (.172, .03), (.176, .06)], go, (0, .03, .545), parent=head, tag=g)
    for i in range(7):
        a = i * 2 * math.pi / 7 - math.pi / 2; cone((.170 * math.cos(a), .03 + .170 * math.sin(a), .645), .048, .004, .12, go, parent=head, tag=g); ball((.170 * math.cos(a), .03 + .170 * math.sin(a), .71), .018, go, parent=head, tag=g, seg=12)
        ball((.178 * math.cos(a), .03 + .178 * math.sin(a), .58), .020, mat(["#e4577f", "#3f8fc4", "#4fae6b"][i % 3], .2, 0, emit=.15), parent=head, tag=g, seg=12)
    g = "hat:bonnet"; k = mat("#4aa7b5", .95, .15, 45, bump=.6)
    ball((0, .045, .40), (.326, .305, .235), k, parent=head, tag=g); lathe([(.318, -.045), (.342, -.02), (.342, .03), (.318, .055)], mat("#fff4dd", .95, .06, 45, bump=.6), (0, .035, .385), parent=head, tag=g, rot=(-.12, 0, 0)).scale = (1, .94, 1)
    ball((0, .07, .675), .078, mat("#fff4dd", 1, .15, 60, bump=1), parent=head, tag=g)
FRAMES = 10  # 0 repos, 1 à 8 marche, 9 geste
def pose(G, f, d):
    # d = 0 face à nous, puis un huitième de tour à chaque fois (1 = vers la droite et vers nous).
    G["root"].rotation_euler = (0, 0, d * math.pi / 4)
    walk = 1 <= f <= 8; p = 2 * math.pi * (f - 1) / 8 if walk else 0; sw = math.sin(p) if walk else 0
    G["body"].location.z = .30 + (abs(math.cos(p)) * .030 - .006 if walk else 0); G["body"].rotation_euler = (.07 if walk else 0, math.cos(p) * .035 if walk else 0, -sw * .10)
    G["head"].rotation_euler = (-.22 if walk else -.24, -math.cos(p) * .03 if walk else 0, sw * .07)
    for i, s in ((0, 1), (1, -1)):
        a = s * sw; lift = max(0, s * math.cos(p)) if walk else 0
        G["leg%d" % i].rotation_euler = (-a * .62 - lift * .30, 0, 0); G["knee%d" % i].rotation_euler = (lift * .95 + max(0, -a) * .22, 0, 0)
        G["arm%d" % i].rotation_euler = (a * .75, 0, 0); G["fore%d" % i].rotation_euler = (-.30 - max(0, -a) * .35 if walk else -.12, 0, 0)
    if f == 9:
        G["body"].rotation_euler = (.16, 0, 0)
        for i in (0, 1): G["arm%d" % i].rotation_euler = (-1.05, 0, 0); G["fore%d" % i].rotation_euler = (-.35, 0, 0)
    for k in ("wing0", "wing1"): s = 1 if k == "wing1" else -1; G[k].rotation_euler = (0, 0, s * (-.42 + (.16 * math.sin(p * 2) if walk else 0)))
def layer(name):
    hold = {"skin": [], "face": ["skin"], "eyes": ["skin"], "blink": ["skin"], "tie": ["skin", "hair:" + name.split(":")[-1]], "outfit": ["skin"], "hair": ["skin", "outfit:salopette"], "hat": ["skin"], "acc": ["skin"] + ([] if name.split(":")[-1] in ("lunettes", "coeurs", "etoilees") else ["outfit:salopette"])}[name.split(":")[0]]
    for o in bpy.data.objects:
        t = o.get("tag")
        if t is None: continue
        o.hide_render = not (t == name or t in hold); o.is_holdout = t in hold and t != name
def views(name, dirs, frames, out, G):
    layer(name)
    for d in dirs:
        for f in frames:
            p = f"{out}/{name.replace(':', '-')}_{d}_{f}.png"
            if not os.path.exists(p): pose(G, f, d); shot(p, -W / 2, -FOOT, W, H, P, 16)
if __name__ == "__main__":
    a = sys.argv[1:]; out = a[0]; os.makedirs(out, exist_ok=True); reset(); G = build()
    if a[1] == "essayage":
        # Planche d'essai des nouveautés : une par image, de face puis de dos.
        T = trousseau; L = [("outfit", x) for x in T.OUTFITS] + [("hat", x) for x in T.HATS] + [("hair", x) for x in T.STYLES] + [("acc", x) for x in T.FRONT + T.BACK]
        only = a[2].split(",") if len(a) > 2 else None
        for k, x in L:
            if only and x not in only: continue
            w = dict(outfit="salopette", hat=None, hair="longs", acc=None); w[k] = x; tags = ["skin", "face", "eyes"] + [q + ":" + str(v) for q, v in w.items()] + ["tie:" + w["hair"]]
            for o in bpy.data.objects:
                t = o.get("tag")
                if t: o.hide_render = t not in tags
            for d, f in ((0, 0), (1, 2), (4, 0)):
                pose(G, f, d); shot(f"{out}/{k}-{x}-{d}.png", -W / 2, -FOOT, W, H, P, 8)
    elif a[1] == "test":
        # Planche d'essai : tout visible ensemble, sans couches.
        for n, (st, ou, ha, d, f) in enumerate([("couettes", "salopette", None, 0, 0), ("longs", "robe", "paille", 1, 2), ("carre", "cire", None, 2, 4), ("chignon", "fee", None, 4, 1), ("longs", "astronaute", "bonnet", 0, 3), ("carre", "robe", "fleurs", 7, 6), ("couettes", "fee", "couronne", 0, 0), ("couettes", "salopette", None, 5, 7)]):
            for o in bpy.data.objects:
                t = o.get("tag")
                if t: o.hide_render = t not in ("skin", "face", "hair:" + st, "eyes", "outfit:" + ou, "hat:" + str(ha), "tie:" + st)
            pose(G, f, d); shot(f"{out}/t{n}.png", -W / 2, -FOOT, W, H, P * 1.6, 32)
    else:
        for name in a[1].split(","): views(name, range(8), [0] if name == "blink" else range(FRAMES), out, G)
