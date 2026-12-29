# Le compagnon : œuf à pattes, dragon, licorne, renard. Le corps est rendu clair pour prendre la couleur choisie par Alma.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
P = 200; W, H, FOOT = 1.12, .98, .80; FRAMES = 5  # 0 repos, 1 à 4 petit bond
def eyes(head, x, y, z, r=.030):
    for s in (-1, 1): ball((s * x, y, z), (r, r * .5, r * 1.3), mat("#3b2430", .25, 0), rot=(0, 0, s * .4), parent=head, tag="detail"); ball((s * x - .009, y - r * .5, z + r * .5), (r * .36, r * .2, r * .4), mat("#ffffff", .3, 0, emit=.6), parent=head, tag="detail")
    for s in (-1, 1): ball((s * x * 1.55, y + .025, z - .055), (.028, .012, .018), mat("#f59a92", .9, 0), rot=(0, 0, s * .7), parent=head, tag="detail")
def build(kind):
    G = dict(root=empty()); b = G["body"] = empty((0, 0, 0), G["root"]); h = G["head"] = empty((0, -.10, .33), b); C = dict(tag="body"); D = dict(tag="detail"); c = mat("#efece8", .7, .04, 12)
    legs = G["legs"] = []
    if kind == "oeuf":
        ball((0, 0, .30), (.205, .195, .255), c, parent=b, **C)
        for a, z, r in ((-1.9, .20, .045), (-1.1, .17, .05), (-.3, .28, .055), (.9, .24, .05), (2.2, .30, .055), (-2.8, .20, .05), (-2.3, .46, .036), (-.7, .45, .036), (.9, .44, .04)):
            u = (z - .30) / .255; q = math.sqrt(1 - u * u); ball((.176 * q * math.cos(a), .166 * q * math.sin(a), .30 + (z - .30) * .92), (r, r, r), mat("#fff3c4", .7, 0), parent=b, **D)
        h.location = (0, 0, .30); eyes(h, .07, -.186, .02, .026)
        for s in (-1, 1): e = empty((s * .075, 0, .08), b); legs.append(e); tube([(0, 0, 0), (0, 0, -.05)], .022, "gold", parent=e, **D); ball((0, -.03, -.063), (.045, .065, .02), "gold", parent=e, **D)
        return G
    ball((0, .03, .20), (.155, .20, .145), c, parent=b, **C)
    for x in (-.085, .085):
        for y in (-.09, .14): e = empty((x, y, .12), b); legs.append(e); tube([(0, 0, 0), (0, 0, -.07)], .048, c, parent=e, **C); ball((0, -.01, -.085), (.052, .06, .034), mat({"licorne": "#ffcf5a", "renard": "#5a3d3a"}.get(kind, "#efece8"), .6, 0), parent=e, tag="detail" if kind != "dragon" else "body")
    if kind == "dragon":
        ball((0, -.10, .19), (.115, .11, .115), "#fff0c8", parent=b, **D); ball((0, 0, .13), (.20, .185, .17), c, parent=h, **C); ball((0, -.14, .085), (.125, .10, .085), c, parent=h, **C); eyes(h, .098, -.150, .165, .031)
        for s in (-1, 1):
            ball((s * .04, -.235, .11), (.012, .008, .010), "dark", parent=h, **D); cone((s * .10, .03, .32), .035, .008, .12, "gold", rot=(-.25, s * .3, 0), parent=h, **D)
            e = empty((s * .10, .06, .30), b); G["w" + str(s)] = e; o = flat([(0, 0), (s * .10, .16), (s * .26, .17), (s * .22, .07), (s * .25, -.02), (s * .13, -.01)], 0, .018, mat("#ffb86b", .6, .05), .006, parent=e); o["tag"] = "detail"; e.rotation_euler = (1.15, 0, s * .15)
        for y, z, r in ((.10, .345, .045), (.20, .29, .04)): cone((0, y, z), r, .004, .09, "gold", parent=b, **D)
        for y, z in ((-.02, .305), (.10, .27)): cone((0, y, z), .04, .004, .09, "gold", rot=(-.3, 0, 0), parent=h, **D)
        tube([(0, .18, .17), (0, .32, .11), (.05, .42, .16)], .065, c, parent=b, radii=[1.1, .7, .25], **C); cone((.055, .435, .19), .05, .004, .08, "gold", rot=(-.5, 0, 0), parent=b, **D); tube([(-.045, -.236, .062), (0, -.245, .05), (.045, -.236, .062)], .007, "dark", parent=h, **D)
    if kind == "licorne":
        ball((0, 0, .15), (.175, .17, .17), c, parent=h, **C); ball((0, -.13, .08), (.105, .10, .08), mat("#ffe9ef", .7, .02), parent=h, **D); eyes(h, .100, -.135, .175, .031)
        cone((0, -.075, .385), .034, .004, .20, "gold", rot=(.28, 0, 0), parent=h, **D)
        for s in (-1, 1): ball((s * .115, .02, .30), (.035, .022, .065), c, rot=(0, s * .35, 0), parent=h, **C); ball((s * .028, -.226, .085), (.008, .006, .01), "dark", parent=h, **D)
        for i, (x, y, z, r) in enumerate(((0, -.09, .30, .06), (.05, -.03, .32, .065), (-.04, .05, .32, .07), (.04, .12, .27, .07), (-.03, .165, .19, .07), (.03, .18, .10, .065), (-.02, .18, .02, .055))): ball((x, y, z), r, mat(["#ff9ec6", "#c9a4f5", "#8fd8f0"][i % 3], .8, .06), parent=h, **D)
        for i, (y, z, r) in enumerate(((.22, .24, .06), (.29, .20, .068), (.33, .13, .062), (.34, .06, .045))): ball((.02, y, z), r, mat(["#ff9ec6", "#c9a4f5", "#8fd8f0"][i % 3], .8, .06), parent=b, **D)
    if kind == "renard":
        w = mat("#fff6ea", .8, .03); ball((0, -.12, .19), (.10, .09, .11), w, parent=b, **D); ball((0, 0, .14), (.195, .17, .155), c, parent=h, **C); ball((0, -.13, .085), (.10, .11, .07), w, parent=h, **D); ball((0, -.238, .10), (.022, .018, .018), "dark", parent=h, **D); eyes(h, .092, -.142, .165, .029)
        for s in (-1, 1): ball((s * .115, -.075, .085), (.075, .075, .06), w, parent=h, **D); cone((s * .12, .01, .31), .068, .006, .17, c, rot=(0, s * .22, 0), parent=h, **C); cone((s * .12, -.028, .30), .038, .004, .11, "dark", rot=(.10, s * .22, 0), parent=h, **D)
        tube([(0, .18, .16), (.03, .33, .15), (.05, .43, .27)], .11, c, parent=b, radii=[.45, 1, .75], **C); ball((.055, .445, .325), (.075, .07, .085), w, parent=b, **D)
    return G
def pose(G, f, d):
    p = [0, .6, 1, .45, 0][f]; G["root"].rotation_euler = (0, 0, d * math.pi / 4); G["body"].location.z = [0, .05, .11, .05, 0][f]; G["body"].rotation_euler = ([0, -.12, 0, .12, .03][f], 0, 0); G["body"].scale = (1, 1, [1, 1.05, 1.03, 1, .93][f]); G["head"].rotation_euler = ([-.15, -.10, -.18, -.24, -.18][f], 0, 0)
    n = len(G["legs"])
    for i, l in enumerate(G["legs"]): front = i % 2 == 0 if n == 4 else True; l.rotation_euler = ((-.75 if front else .75) * p if n == 4 else .5 * p, 0, 0)
    for s in (-1, 1):
        if "w%d" % s in G: G["w%d" % s].rotation_euler = (1.15 - p * .5, 0, s * .15)
if __name__ == "__main__":
    a = sys.argv[1:]; out = a[0]; os.makedirs(out, exist_ok=True)
    for kind in a[1].split(","):
        reset(); __import__("lib")._m.clear(); G = build(kind); t = len(a) > 2
        for L in (["all"] if t else ["body", "detail"]):
            for o in bpy.data.objects:
                g = o.get("tag")
                if g: o.hide_render = g == "detail" and L == "body"; o.is_holdout = L == "detail" and g == "body"
            for d, f in ([(0, 0), (1, 2), (2, 0), (5, 2)] if t else [(d, f) for d in range(8) for f in range(FRAMES)]): pose(G, f, d); shot(f"{out}/{kind}-{L}_{d}_{f}.png", -W / 2, -FOOT, W, H, P, 24)
