# La grande penderie : tenues, chapeaux, coiffures et accessoires ajoutés à Alma (girl.py). Mêmes repères, même squelette.
# Une tenue se range autour du corps, un chapeau sur la tête ; « acc » se porte en plus (lunettes, cou, dos).
import math
from lib import *
OUTFITS = ["pyjama", "arcenciel", "patissiere", "detective", "manteau", "pirate", "princesse", "dino", "magicienne", "heroine", "chevaliere", "licorne", "abeille", "kimono"]
HATS = ["noeud", "chat", "lapin", "beret", "casquette", "toque", "loupe", "tricorne", "magie", "capuche", "corne", "antennes", "diademe", "casque"]
STYLES = ["tresses", "queue", "boucles", "macarons", "court"]
FRONT = ["lunettes", "coeurs", "etoilees", "echarpe", "collier", "medaille"]
BACK = ["cape", "papillon", "sac", "guitare"]
pi = math.pi; S2 = ((0, -1), (1, 1))
def st(pts, r=.02, n=5, k=.45): return [((r if i % 2 == 0 else r * k) * math.cos(pi / 2 + i * pi / n), (r if i % 2 == 0 else r * k) * math.sin(pi / 2 + i * pi / n)) for i in range(2 * n)]
def star(p, r, m, parent, tag, nrm=(0, -1, 0), th=.012):
    o = flat(st(0, r), 0, th, m, .003, parent); o["tag"] = tag or ""; o.location = p; o.rotation_euler = Vector(nrm).to_track_quat("Z", "Y").to_euler(); return o
def heart(p, r, m, parent, tag, nrm=(0, -1, 0), th=.012):
    q = [i * 2 * pi / 28 for i in range(28)]; o = flat([(r * math.sin(t) ** 3, r * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in q], 0, th, m, .003, parent)
    o["tag"] = tag or ""; o.location = p; o.rotation_euler = Vector(nrm).to_track_quat("Z", "Y").to_euler(); return o
def dress(G, body, head):
    arm, fore, leg, knee = ([G[k + str(i)] for i in (0, 1)] for k in ("arm", "fore", "leg", "knee")); g = ""
    B = lambda p, r, m, **k: ball(p, r, m, parent=k.pop("on", body), tag=g, **k)
    X = lambda p, s, m, b=.012, **k: box(p, s, m, b, parent=k.pop("on", body), tag=g, **k)
    C = lambda p, a, b, h, m, **k: cone(p, a, b, h, m, parent=k.pop("on", body), tag=g, **k)
    L = lambda q, m, p=(0, 0, 0), **k: lathe(q, m, p, parent=k.pop("on", body), tag=g, **k)
    T = lambda q, r, m, **k: tube(q, r, m, parent=k.pop("on", body), tag=g, **k)
    def ringy(z, r, h, m, sy=.80, on=None): o = L([(r - .008, -h), (r, 0), (r - .008, h)], m, (0, 0, z), on=on or body); o.scale = (1, sy, 1); return o
    def shoes(m, sole="white", boot=0, w=1.0):
        for i, s in S2:
            B((0, -.034, -.163), (.066 * w, .098 * w, .054), m, on=knee[i]); X((0, -.034, -.196), (.118 * w, .178 * w, .026), sole, on=knee[i])
            if boot: C((0, 0, -.163 + boot / 2), .064 * w, .070 * w, boot, m, on=knee[i])
    def sleeves(m, long=True, r=.058, puff=0, wide=1.08):
        for i, s in S2:
            T([(0, 0, .0), (s * .055, 0, -.13)] if long else [(-s * .01, 0, .0), (s * .038, 0, -.085)], r, m, on=arm[i], radii=[1.08, 1]); B((0, 0, 0), r * 1.12 + puff, m, on=arm[i])
            if long: B((s * .055, 0, -.13), r, m, on=arm[i]); T([(0, 0, 0), (s * .016, -.008, -.092)], r * .95, m, on=fore[i], radii=[1, wide])
    def cuffs(m, r=.066, t=.016):
        for i, s in S2: L([(r - .006, -t), (r + .004, 0), (r - .006, t)], m, (s * .016, -.008, -.088), on=fore[i])
    def legs(m, r=.066, long=True):
        for i, s in S2:
            T([(0, 0, .03), (0, 0, -.14)] if long else [(0, 0, .03), (0, 0, -.09)], r, m, on=leg[i])
            if long: B((0, 0, -.14), r * .98, m, on=leg[i]); T([(0, 0, 0), (0, 0, -.105)], r * .96, m, on=knee[i], radii=[1, 1.1])
    def chest(m, s=(.142, .108, .13)): B((0, 0, .24), s, m)
    def belly(m, s=(.155, .125, .125)): B((0, 0, .11), s, m)
    def collar(m): L([(.075, .365), (.13, .335), (.135, .325)], m)
    # Pyjama à pois et chaussons lapins.
    g = "outfit:pyjama"; m = mat("#9fd9ee", .9, .04); chest(m, (.150, .118, .135)); belly(m, (.160, .132, .12)); sleeves(m); legs(m, .070); cuffs("white"); collar("white")
    for k in range(26):
        a = k * 2.4; z = .06 + .27 * ((k * 7) % 26) / 26; q = math.sqrt(max(0, 1 - ((z - .2) / .2) ** 2)) * .03 + .134; B((q * math.cos(a), q * .80 * math.sin(a), z), (.015, .015, .015), "white", seg=10)
    for z in (.27, .19, .11): B((0, -.128, z), (.014, .012, .014), "rose", seg=12)
    shoes(mat("#fff6f2", .95, .05), "pink")
    for i, s in S2:
        for q in (-1, 1): B((q * .030, -.03, -.095), (.016, .012, .052), "white", on=knee[i], rot=(.35, q * .2, 0)); B((q * .030, -.041, -.093), (.008, .006, .036), "pink", on=knee[i], rot=(.35, q * .2, 0)); B((q * .024, -.118, -.142), .008, "dark", on=knee[i], seg=10)
        B((0, -.132, -.155), .010, "rose", on=knee[i], seg=10)
    # Pull arc-en-ciel et jupe en jean.
    g = "outfit:arcenciel"; w = mat("#fff4e2", .95, .06, 40, bump=.3); chest(w, (.150, .116, .135)); sleeves(w, r=.060); belly(w, (.150, .118, .11))
    for k, c in enumerate(("#ee6a63", "#f9a94b", "#ffd95a", "#7cc97f", "#64b6e6", "#a78be0")): z = .325 - k * .030; rr = math.sqrt(max(0, 1 - ((z - .24) / .15) ** 2)); ringy(z, .154 * rr + .004, .0135, mat(c, .9, .04), .785)
    for i, s in S2: L([(.060, -.013), (.068, 0), (.060, .013)], mat("#ee6a63", .9, 0), (s * .010, -.005, -.05), on=fore[i]); L([(.060, -.013), (.069, 0), (.060, .013)], mat("#64b6e6", .9, 0), (s * .015, -.008, -.080), on=fore[i])
    j = mat("#4f7fb8", .85, .12, 26); L([(.135, .15), (.165, .10), (.200, .02), (.222, -.055), (.218, -.065)], j, wave=.035, waves=8); ringy(.145, .148, .016, mat("#3f6a9f", .8, .05), .85)
    ringy(-.045, .224, .006, mat("#ffd95a", .7, 0), 1); X((.0, -.148, .145), (.034, .02, .028), "gold", .006); shoes(mat("#ffce3a", .35, 0), "white", .09)
    # Pâtissière : robe rose, grand tablier blanc, poche en cœur.
    g = "outfit:patissiere"; m = mat("#f58fae", .8, .05); chest(m, (.138, .106, .13)); L([(.115, .19), (.165, .11), (.215, .02), (.248, -.075), (.252, -.092)], m, wave=.05, waves=9); sleeves(m, False, .058, .010); collar("white")
    a = mat("#fffaf0", .85, .02); X((0, -.112, .245), (.145, .022, .125), a, .02, rot=(-.10, 0, 0))
    for q in range(-4, 5): t = q * .19; L([(.028, .055), (.030, -.02), (.034, -.095)], a, (.205 * math.sin(t), -.205 * math.cos(t), .02), rot=(0, 0, 0)).scale = (1.35, .55, 1)
    o = L([(.128, .165), (.175, .11), (.224, .02), (.250, -.055), (.252, -.068)], a); o.scale = (.80, 1.03, 1); o.location = (0, -.012, 0)
    ringy(.165, .142, .014, "white", .83); heart((0, -.128, .238), .034, mat("#e4577f", .6, 0), body, g, (0, -1, .1)); heart((.075, -.218, .035), .036, mat("#f58fae", .6, 0), body, g, (.33, -1, .45))
    for s in (-1, 1): B((s * .055, .150, .175), (.060, .022, .040), "white", rot=(0, s * .4, 0)); T([(s * .02, .150, .16), (s * .06, .185, .08), (s * .075, .20, .00)], .014, "white"); T([(s * .055, -.110, .30), (s * .075, -.05, .355), (s * .072, .05, .345), (s * .03, .115, .19)], .015, "white")
    B((0, .158, .175), .022, "white"); shoes(mat("#ffffff", .6, 0), "rose")
    # Détective : imperméable beige à ceinture, col relevé.
    g = "outfit:detective"; m = mat("#d9b27c", .75, .06, 14); chest(m, (.156, .124, .135)); L([(.11, .355), (.152, .30), (.158, .20), (.150, .145), (.185, .06), (.215, -.05), (.218, -.10), (.214, -.112)], m, wave=.025, waves=6); sleeves(m, r=.062); legs(mat("#6b4a3a", .85, .05), .054)
    ringy(.150, .180, .018, mat("#8d5a38", .6, .06), 1); X((0, -.182, .150), (.050, .02, .046), "gold", .01); X((0, -.189, .150), (.026, .02, .022), "#8d5a38", .004); cuffs(mat("#c39a63", .75, .05), .070)
    for s in (-1, 1):
        o = flat([(0, 0), (s * .085, .035), (s * .088, -.025), (s * .03, -.105)], 0, .014, mat("#c39a63", .75, .05), .005, body); o["tag"] = g; o.location = (s * .012, -.146, .335); o.rotation_euler = (1.32, 0, s * .22)
        for z, y in ((.225, -.152), (.075, -.182), (0, -.204)): B((s * .045, y, z), (.014, .010, .014), "terra2", seg=12)
        X((s * .125, -.160, .045), (.070, .02, .018), mat("#c39a63", .75, .05), .006, rot=(-.2, 0, s * .6))
    shoes(mat("#8d5a38", .4, .05), "dark", .06)
    # Manteau d'hiver rouge bordé de blanc.
    g = "outfit:manteau"; m = mat("#d94a4f", .9, .06, 20); f = mat("#fffaf2", 1, .10, 60, bump=.9); chest(m, (.156, .124, .135)); L([(.11, .355), (.155, .30), (.162, .20), (.195, .08), (.240, -.05), (.250, -.09)], m, wave=.03, waves=7); sleeves(m, r=.064); legs(mat("#fff0dc", .9, .04), .054)
    L([(.232, -.105), (.262, -.120), (.272, -.09), (.256, -.062), (.236, -.066)], f); L([(.085, .385), (.135, .375), (.158, .345), (.140, .312), (.10, .312)], f)
    for z, y in ((.27, -.140), (.20, -.152), (.13, -.170), (.05, -.200), (-.03, -.226)): B((0, y - .012, z), (.026, .018, .038), "white", seg=16)
    for z, y in ((.235, -.162), (.105, -.194), (.01, -.224)): B((.046, y, z), (.018, .012, .016), "gold", seg=12)
    for i, s in S2: L([(.052, -.022), (.080, -.008), (.080, .014), (.056, .026)], f, (s * .016, -.008, -.085), on=fore[i]); L([(.058, -.022), (.086, -.008), (.086, .014), (.060, .026)], f, (0, 0, -.045), on=knee[i])
    shoes(mat("#8d5a38", .7, .08), "dark", .10, 1.08)
    # Pirate : chemise bouffante, gilet rouge, ceinturon, bas rayés.
    g = "outfit:pirate"; w = mat("#fff8ea", .85, .03); chest(w, (.146, .112, .132)); sleeves(w, r=.064, puff=.008, wide=1.25); cuffs(w, .058); n = mat("#c9434a", .75, .06)
    L([(.118, .345), (.152, .29), (.157, .20), (.160, .12)], n).scale = (1, .82, 1); X((0, -.128, .235), (.105, .035, .21), w, .02, rot=(-.06, 0, 0))
    for z in (.30, .27): T([(-.03, -.150, z), (0, -.156, z - .012), (.03, -.150, z)], .006, "terra2")
    for s in (-1, 1): T([(s * .056, -.143, .33), (s * .058, -.150, .23), (s * .062, -.142, .13)], .008, "gold")
    b = mat("#35486e", .85, .08); belly(b, (.158, .128, .10)); legs(b, .078, False); ringy(.135, .164, .022, mat("#5a3d2e", .5, .05), .84); X((0, -.146, .135), (.062, .02, .056), "gold", .01); X((0, -.153, .135), (.034, .02, .028), "#5a3d2e", .004)
    for i, s in S2:
        T([(0, 0, -.05), (0, 0, -.14)], .054, "white", on=leg[i]); B((0, 0, -.14), .053, "white", on=leg[i]); T([(0, 0, 0), (0, 0, -.10)], .050, "white", on=knee[i])
        for z in (-.02, -.06, -.10): L([(.050, -.011), (.055, 0), (.050, .011)], "red", (0, 0, z), on=knee[i])
        L([(.052, -.010), (.058, 0), (.052, .010)], "red", (0, 0, -.125), on=leg[i])
    shoes(mat("#4a3440", .35, 0), "#2f2430"); 
    for i, s in S2: X((0, -.108, -.125), (.044, .02, .034), "gold", .006, on=knee[i], rot=(.6, 0, 0))
    # Princesse : longue robe bleue, voile et perles.
    g = "outfit:princesse"; m = mat("#7fb6ee", .55, .06); m2 = mat("#cfe6ff", .5, .04); chest(m, (.134, .104, .13)); L([(.112, .175), (.175, .11), (.235, .02), (.275, -.10), (.300, -.215), (.300, -.232)], m2, wave=.045, waves=10)
    L([(.118, .185), (.186, .12), (.245, .035), (.278, -.045), (.284, -.075)], m, wave=.10, waves=7); ringy(.165, .142, .014, "gold", .83); L([(.291, -.222), (.306, -.232), (.300, -.246)], "gold", wave=.045, waves=10)
    for i, s in S2: B((0, 0, .005), (.078, .070, .062), m2, on=arm[i]); L([(.044, -.010), (.050, 0), (.044, .010)], "gold", (s * .024, 0, -.055), on=arm[i])
    L([(.080, .352), (.122, .338), (.142, .310), (.136, .298)], m2, wave=.05, waves=12); B((0, -.132, .300), (.020, .012, .024), mat("#e4577f", .2, 0, emit=.2)); 
    for k in range(14): a = k * 2 * pi / 14 + .1; r = .268; B((r * math.cos(a), r * math.sin(a), -.085), .012, "white", seg=10)
    for k in range(9): a = k * 2.4; r = .292; star((r * math.cos(a), r * math.sin(a), -.165 + .03 * (k % 3)), .020, "gold", body, g, (math.cos(a), math.sin(a), .35), .006)
    shoes(mat("#ffffff", .3, 0), "gold")
    # Dinosaure : combinaison verte, ventre jaune, crête et queue.
    g = "outfit:dino"; m = mat("#6cc070", .9, .08, 14); y = mat("#ffe79a", .9, .04); chest(m, (.162, .128, .145)); belly(m, (.182, .152, .135)); sleeves(m, r=.068); legs(m, .080); B((0, -.064, .175), (.122, .114, .165), y)
    for z in (.09, .15, .21, .265): T([(-.075, -.158 + abs(z - .16) * .30, z), (0, -.178 + abs(z - .16) * .30, z - .008), (.075, -.158 + abs(z - .16) * .30, z)], .005, mat("#f0c765", .9, 0))
    T([(0, .10, .10), (0, .22, .03), (0, .33, .02), (0, .42, .08)], .085, m, radii=[1.15, .85, .5, .12]); o = mat("#ff9f5a", .8, .03)
    for q, z, r in ((.128, .30, .042), (.148, .22, .046), (.185, .135, .046), (.245, .100, .040), (.325, .068, .030)): C((0, q, z), r, .004, r * 2, o, rot=(-.95, 0, 0), bevel=.006)
    shoes(m, "leaf2", 0, 1.22)
    for i, s in S2:
        for q in (-1, 0, 1): B((q * .042, -.135, -.175), (.015, .020, .015), "white", on=knee[i], seg=12)
    # Magicienne : robe violette semée d'étoiles, manches larges.
    g = "outfit:magicienne"; m = mat("#6f55b8", .75, .10, 9); L([(.10, .35), (.148, .29), (.146, .19), (.185, .07), (.235, -.07), (.262, -.175), (.260, -.19)], m, wave=.035, waves=8); chest(m, (.150, .116, .132)); sleeves(m, r=.060, wide=1.55); L([(.255, -.168), (.274, -.186), (.262, -.20)], "gold", wave=.035, waves=8)
    for i, s in S2: L([(.080, -.012), (.094, 0), (.084, .012)], "gold", (s * .018, -.009, -.098), on=fore[i])
    ringy(.165, .164, .016, "gold", 1); star((0, -.166, .165), .046, mat("#fff0a8", .3, 0, emit=.25), body, g, (0, -1, .1)); L([(.078, .372), (.138, .345), (.175, .300), (.170, .288)], mat("#8f74d8", .7, .06), wave=.09, waves=6)
    for k in range(20): a = k * 2.4 - 1.35; z = .09 - .235 * ((k * 7) % 20) / 20; r = .200 + (.09 - z) * .33; star((r * math.cos(a), r * math.sin(a), z), .017 + .008 * (k % 3), mat("#ffe27a", .4, 0, emit=.2), body, g, (math.cos(a), math.sin(a), .38), .006)
    shoes(mat("#4a3a86", .4, 0), "gold", .04)
    # Super-héroïne : combinaison turquoise, éclair, cape rouge.
    g = "outfit:heroine"; m = mat("#2fa7b8", .5, .04); chest(m); belly(m, (.150, .120, .12)); sleeves(m, r=.053); legs(m, .064); r = mat("#ec4f5c", .55, .05); L([(.128, .15), (.160, .10), (.198, .035), (.205, .02)], mat("#ffd23f", .6, .03), wave=.05, waves=10)
    ringy(.155, .150, .017, r, .84); B((0, -.118, .245), (.062, .014, .058), "white", rot=(-.1, 0, 0)); o = flat([(.010, .046), (-.030, -.006), (-.004, -.006), (-.014, -.046), (.030, .010), (.004, .010)], 0, .010, mat("#ffb400", .4, 0, emit=.2), .002, body); o["tag"] = g; o.location = (0, -.128, .245); o.rotation_euler = (1.47, 0, 0)
    L([(.085, .372), (.118, .355), (.128, .335), (.118, .322)], r); cl = body; v, fa = [], []
    for a in range(9):
        for b_ in range(8): t = b_ / 7; u = (a / 8 - .5) * 2; v.append((u * (.115 + .155 * t), .120 + .165 * t + .018 * math.cos(u * 9) * t - .05 * u * u * (1 - t), .335 - .47 * t))
    for a in range(8):
        for b_ in range(7): p = a * 8 + b_; fa.append((p, p + 1, p + 9, p + 8))
    me = bpy.data.meshes.new("cp"); me.from_pydata(v, [], fa); me.update(); o = bpy.data.objects.new("cp", me); bpy.context.scene.collection.objects.link(o); put(o, r, body, g); [setattr(q, "use_smooth", True) for q in me.polygons]; d = o.modifiers.new("s", "SOLIDIFY"); d.thickness = .014; d = o.modifiers.new("u", "SUBSURF"); d.levels = d.render_levels = 1
    for i, s in S2: L([(.050, -.03), (.066, -.02), (.068, .025), (.052, .03)], r, (s * .016, -.008, -.068), on=fore[i])
    shoes(r, "#ffd23f", .115, 1.05)
    # Chevaliere : cotte argentée, tunique bleue au lion d'or remplacé par une étoile.
    g = "outfit:chevaliere"; a = mat("#cdd6e4", .28, .05, 30, metal=.45); chest(a, (.150, .116, .135)); sleeves(a, r=.058); legs(a, .066); belly(a, (.155, .125, .115)); t = mat("#3f72c4", .75, .06)
    L([(.112, .335), (.150, .28), (.154, .20), (.158, .14), (.182, .05), (.205, -.045), (.206, -.06)], t, wave=.03, waves=6).scale = (.98, .90, 1); ringy(.150, .180, .018, mat("#8d5a38", .5, .05), .95); X((0, -.174, .150), (.046, .02, .042), "gold", .01)
    star((0, -.140, .245), .055, "gold", body, g, (0, -1, .1)); L([(.200, -.045), (.214, -.058), (.206, -.070)], "gold", wave=.03, waves=6).scale = (.98, .90, 1)
    for i, s in S2: B((s * .008, 0, .018), (.078, .074, .056), a, on=arm[i]); L([(.055, -.012), (.082, 0), (.070, .014)], "gold", (s * .012, 0, -.022), on=arm[i]); B((0, -.045, -.14), (.040, .028, .040), a, on=leg[i])
    cuffs(a, .070, .024); shoes(a, "#7f8ba0", .075, 1.08)
    # Licorne : combinaison douce, crinière pastel et queue.
    g = "outfit:licorne"; m = mat("#fff3f8", .95, .05, 30, bump=.25); chest(m, (.162, .128, .145)); belly(m, (.180, .150, .135)); sleeves(m, r=.068); legs(m, .080); B((0, -.066, .175), (.118, .110, .160), mat("#ffd3e4", .9, .03)); P3 = ["#ff9ec6", "#c9a4f5", "#8fd8f0", "#ffe08a"]
    for k, (q, z, r) in enumerate(((.125, .33, .045), (.140, .27, .046), (.150, .21, .044), (.158, .155, .040))): B((.012 * (-1) ** k, q, z), r, mat(P3[k], .85, .05))
    for k in range(4): T([(0, .13, .10), ((k - 1.5) * .035, .24, .11), ((k - 1.5) * .060, .31, .02), ((k - 1.5) * .050, .33, -.09)], .030, mat(P3[k], .85, .05), radii=[.7, 1.1, 1, .3])
    star((0, -.182, .175), .050, "gold", body, g, (0, -1, 0)); cuffs(mat("#c9a4f5", .8, .03), .074); shoes(mat("#ffcf5a", .4, 0), "gold", .03, 1.12)
    # Abeille : rayures, petite jupe et ailes légères.
    g = "outfit:abeille"; y = mat("#ffc93c", .85, .05); k_ = mat("#4a3440", .85, .04); chest(y, (.148, .116, .135)); belly(y, (.165, .140, .120)); sleeves(k_, r=.050); legs(k_, .056)
    for z, r in ((.275, .143), (.205, .151), (.135, .166)): ringy(z, r, .017, k_, .81)
    for i, (r, z, c) in enumerate(((.250, .00, "#4a3440"), (.232, .030, "#ffd75e"))): L([(.110, .135), (r * .75, z + .045), (r, z), (r * 1.01, z - .012)], mat(c, .7, .03), wave=.08, waves=11 + i)
    C((0, .155, .115), .030, .004, .08, k_, rot=(-1.9, 0, 0), bevel=.006); w = mat("#e4f7ff", .2, .04, 8, .15, alpha=.82)
    for s in (-1, 1): B((s * .165, .150, .335), (.155, .012, .090), w, rot=(0, -s * .55, s * .35)); B((s * .135, .150, .205), (.110, .012, .062), w, rot=(0, s * .30, s * .35))
    L([(.080, .368), (.122, .350), (.130, .334)], k_, wave=.06, waves=10); shoes(mat("#4a3440", .4, 0), "yellow", .05)
    # Kimono fleuri, grande ceinture et nœud dans le dos.
    g = "outfit:kimono"; m = mat("#f7a8a0", .7, .05); chest(m, (.146, .114, .135)); L([(.108, .34), (.146, .29), (.146, .18), (.158, .08), (.172, -.05), (.186, -.185), (.184, -.198)], m); L([(.180, -.182), (.194, -.198), (.184, -.210)], "white")
    for i, s in S2: T([(0, 0, 0), (s * .055, 0, -.13)], .060, m, on=arm[i]); B((0, 0, 0), .064, m, on=arm[i]); B((s * .055, 0, -.13), .062, m, on=arm[i]); X((s * .030, .028, -.090), (.070, .150, .150), m, .03, on=fore[i]); X((s * .030, .028, -.162), (.074, .155, .018), "white", .008, on=fore[i])
    for s in (-1, 1): T([(s * .070, -.055, .36), (s * .035, -.120, .29), (-s * .020, -.142, .215)], .017, "white" if s < 0 else mat("#5b8fd0", .7, 0))
    b = mat("#5b8fd0", .7, .05); L([(.150, .118), (.174, .122), (.177, .165), (.174, .208), (.150, .212)], b); ringy(.165, .186, .010, "gold", 1)
    for s in (-1, 1): B((s * .072, .162, .185), (.075, .034, .052), b, rot=(0, s * .35, 0)); X((s * .035, .162, .085), (.052, .018, .13), b, .01, rot=(0, -s * .15, 0))
    B((0, .178, .180), (.030, .028, .034), "gold")
    for k in range(17):
        a = k * 2.4 - 1.2; z = .07 - .20 * ((k * 5) % 17) / 17; r = .172 + (.07 - z) * .11; e = empty((r * math.cos(a), r * math.sin(a), z), body); e.rotation_euler = Vector((math.cos(a), math.sin(a), .1)).to_track_quat("Z", "Y").to_euler()
        for q in range(5): t = q * 2 * pi / 5; B((.015 * math.cos(t), .015 * math.sin(t), .003), (.012, .012, .005), ["white", "#ffd95a", "#e4577f"][k % 3], on=e, seg=10)
        B((0, 0, .006), (.008, .008, .006), "gold", on=e, seg=10)
    shoes("white", "terra2")
    # ---- Chapeaux ----
    H = dict(on=head)
    g = "hat:noeud"; m = mat("#e4577f", .7, .05)
    for s in (-1, 1): B((.03 + s * .125, .02, .605), (.115, .055, .085), m, rot=(0, -s * .28, 0), **H); B((.03 + s * .125, -.032, .605), (.055, .012, .038), mat("#c43f68", .7, .03), rot=(0, -s * .28, 0), **H); X((.03 + s * .055, .035, .545), (.055, .02, .12), m, .01, rot=(0, -s * .5, 0), **H)
    B((.03, 0, .600), (.046, .052, .052), mat("#f58fae", .7, .03), **H)
    def band(m, r=.330): T([(-r, .035, .235), (-r * .80, .035, .455), (0, .035, .590), (r * .80, .035, .455), (r, .035, .235)], .020, m, **H)
    g = "hat:chat"; m = mat("#4a3440", .9, .06, 30, bump=.3); band(m)
    for s in (-1, 1): C((s * .185, .035, .610), .088, .010, .175, m, rot=(0, s * .30, 0), bevel=.02, **H).scale = (1, .45, 1); C((s * .183, .006, .597), .054, .006, .115, "pink", rot=(.06, s * .30, 0), bevel=.01, **H).scale = (1, .40, 1)
    g = "hat:lapin"; m = mat("#fff6f0", .95, .05, 30, bump=.3); band(m)
    for s in (-1, 1): B((s * .120, .030, .625), (.060, .035, .125), m, rot=(0, s * .16, 0), **H); B((s * .122, .000, .620), (.031, .016, .092), "pink", rot=(0, s * .16, 0), **H)
    g = "hat:beret"; m = mat("#d5444c", .95, .08, 30, bump=.4); B((.045, .045, .515), (.325, .300, .110), m, rot=(-.10, .20, 0), **H); L([(.262, -.028), (.282, 0), (.262, .030)], mat("#b5343d", .9, .05), (0, .03, .440), rot=(-.10, .08, 0), **H); T([(.06, .045, .60), (.07, .045, .655)], .014, m, **H)
    g = "hat:casquette"; m = mat("#3f8fc4", .8, .05); B((0, .035, .400), (.322, .302, .225), m, **H); o = B((0, -.300, .445), (.235, .175, .022), mat("#ffc93c", .7, .03), rot=(.02, 0, 0), **H); L([(.312, -.02), (.328, 0), (.312, .02)], mat("#2f6f9f", .8, .03), (0, .035, .390), **H).scale = (1, .94, 1)
    B((0, .035, .628), .022, "yellow", **H); star((0, -.248, .530), .056, "white", head, g, (0, -1, .55))
    g = "hat:toque"; m = mat("#fffdf8", .9, .02); L([(.255, -.05), (.268, .0), (.262, .10), (.250, .12)], m, (0, .03, .470), **H)
    for k in range(7): a = k * 2 * pi / 7; B((.165 * math.cos(a), .03 + .165 * math.sin(a), .572), (.150, .145, .095), m, **H)
    B((0, .03, .610), (.19, .19, .070), m, **H); L([(.262, -.02), (.275, 0), (.262, .02)], mat("#f58fae", .8, 0), (0, .03, .455), **H)
    g = "hat:loupe"; m = mat("#c39a63", .9, .10, 26, bump=.3); d = mat("#8d5a38", .9, .08); B((0, .035, .410), (.325, .305, .215), m, **H); B((0, -.265, .445), (.190, .135, .024), d, rot=(.08, 0, 0), **H); B((0, .315, .390), (.190, .120, .024), d, rot=(-.30, 0, 0), **H)
    for s in (-1, 1): B((s * .290, .035, .455), (.050, .125, .125), d, rot=(0, -s * .45, 0), **H)
    for t in (0, pi / 2): T([(.326 * math.cos(t), .035 + .306 * math.sin(t), .42), (.23 * math.cos(t), .035 + .22 * math.sin(t), .570), (0, .035, .628), (-.23 * math.cos(t), .035 - .22 * math.sin(t), .570), (-.326 * math.cos(t), .035 - .306 * math.sin(t), .42)], .008, d, **H)
    for s in (-1, 1): B((s * .045, .035, .640), (.050, .024, .032), d, rot=(0, -s * .3, 0), **H)
    g = "hat:tricorne"; m = mat("#3b3350", .75, .08, 12); L([(0, .20), (.13, .195), (.225, .14), (.262, .03), (.265, 0)], m, (0, .035, .405), **H); v, fa = [], []; N = 48
    for i in range(N):
        a = 2 * pi * i / N; f3 = .5 + .5 * math.cos(3 * (a + pi / 2)); r = .335 + .135 * f3; v += [(.255 * math.cos(a), .035 + .255 * math.sin(a), .405), (r * .86 * math.cos(a), .035 + r * .86 * math.sin(a), .42 + .05 * (1 - f3)), (r * math.cos(a) * (.90 + .10 * f3), .035 + r * math.sin(a) * (.90 + .10 * f3), .44 + .165 * (1 - f3))]
    for i in range(N): p, q = i * 3, ((i + 1) % N) * 3; fa += [(p, q, q + 1, p + 1), (p + 1, q + 1, q + 2, p + 2)]
    me = bpy.data.meshes.new("tc"); me.from_pydata(v, [], fa); me.update(); o = bpy.data.objects.new("tc", me); bpy.context.scene.collection.objects.link(o); put(o, m, head, g); [setattr(q, "use_smooth", True) for q in me.polygons]; d = o.modifiers.new("s", "SOLIDIFY"); d.thickness = .02; d = o.modifiers.new("u", "SUBSURF"); d.levels = d.render_levels = 1
    T([v[i * 3 + 2] for i in range(0, N, 3)], .013, "gold", cyclic=True, **H); star((0, -.250, .560), .058, "gold", head, g, (0, -1, .5))
    g = "hat:magie"; m = mat("#6f55b8", .75, .10, 9); L([(.262, .0), (.220, .10), (.155, .195), (.085, .270), (.030, .312), (0, .322)], m, (0, .03, .42), rot=(-.10, .10, 0), **H); L([(.24, .02), (.33, -.01), (.43, -.022), (.44, -.015)], m, (0, .03, .42), rot=(-.10, .06, 0), wave=.03, waves=5, **H); L([(.258, .0), (.262, .03), (.246, .06)], "gold", (0, .03, .43), rot=(-.10, .08, 0), **H)
    for k in range(12): a = k * 2.4 - 1.4; z = .50 + .17 * ((k * 5) % 12) / 12; r = .245 - (z - .50) * .72; star((r * math.cos(a) + (z - .42) * .10, .03 + (z - .42) * .10 + r * math.sin(a), z), .032 - .006 * (k % 3), mat("#ffe27a", .4, 0, emit=.25), head, g, (math.cos(a), math.sin(a), .5), .008)
    B((.040, .065, .742), .030, "gold", **H)
    g = "hat:capuche"; m = mat("#6cc070", .9, .08, 14)
    def hood(m):
        B((0, .060, .330), (.345, .318, .300), m, **H); B((0, .12, .17), (.318, .245, .235), m, **H)
        for s in (-1, 1): B((s * .285, .005, .200), (.062, .115, .205), m, **H)
        T([(-.275, -.105, .10), (-.300, -.118, .28), (-.215, -.175, .455), (0, -.215, .525), (.215, -.175, .455), (.300, -.118, .28), (.275, -.105, .10)], .040, m, **H)
    hood(m)
    for s in (-1, 1): B((s * .135, -.080, .640), (.066, .060, .066), m, **H); B((s * .135, -.125, .650), (.044, .026, .046), "white", **H); B((s * .132, -.147, .650), (.022, .010, .028), "dark", **H)
    for q, z, r in ((.06, .655, .052), (.22, .600, .055), (.335, .470, .055), (.380, .310, .050)): C((0, q, z), r, .004, r * 2.1, mat("#ff9f5a", .8, .03), rot=(-(q - .02) * 3.4, 0, 0), bevel=.006, **H)
    for k in range(-3, 4): C((k * .062, -.232 + abs(k) * .012, .475 - abs(k) ** 1.6 * .012), .020, .003, .045, "white", rot=(pi, 0, 0), bevel=.003, **H)
    g = "hat:corne"; band("white"); C((0, -.050, .690), .052, .004, .24, mat("#ffc93c", .35, 0, metal=.2), rot=(.16, 0, 0), bevel=.004, **H)
    for z, r in ((.62, .050), (.665, .040), (.71, .030), (.75, .022)): L([(r - .006, -.008), (r + .003, 0), (r - .006, .008)], "white", (0, -.062 + (.69 - z) * .16, z), rot=(.16, .18, 0), **H)
    for s in (-1, 1): B((s * .205, .035, .560), (.048, .028, .088), "white", rot=(0, s * .5, 0), **H); B((s * .205, .010, .557), (.024, .012, .056), "pink", rot=(0, s * .5, 0), **H)
    for k, (x, z, c) in enumerate(((-.115, .565, "#ff9ec6"), (.115, .565, "#c9a4f5"), (-.055, .600, "#8fd8f0"), (.055, .600, "#ffe08a"))):
        for q in range(5): t = q * 2 * pi / 5; B((x + .030 * math.cos(t), -.005, z + .030 * math.sin(t)), (.024, .012, .024), mat(c, .8, 0), seg=12, **H)
        B((x, -.018, z), .014, "gold", seg=12, **H)
    g = "hat:antennes"; band(mat("#4a3440", .7, 0))
    for s in (-1, 1): T([(s * .095, .035, .575), (s * .130, .0, .645), (s * .190, -.05, .665)], .013, mat("#4a3440", .7, 0), **H); B((s * .200, -.055, .678), .050, mat("#ffc93c", .6, .03), **H)
    g = "hat:diademe"; go = mat("#ffd257", .22, 0, metal=.35); T([(-.300, .02, .400), (-.215, -.125, .470), (0, -.215, .505), (.215, -.125, .470), (.300, .02, .400)], .015, go, **H)
    for x, h in ((-.18, .055), (-.10, .085), (0, .135), (.10, .085), (.18, .055)): y = -.215 + x * x * 2.7; z = .505 - x * x * 1.0; T([(x - .045, y + .012, z), (x, y - .004, z + h), (x + .045, y + .012, z)], .010, go, **H); B((x, y - .004, z + h + .012), .017, "white", **H); B((x, y - .012, z + .034), (.016 + h * .08, .010, .018 + h * .09), mat(["#e4577f", "#7fb6ee"][int(abs(x) * 100) % 2], .15, 0, emit=.25), **H)
    g = "hat:casque"; m = mat("#8a6fe0", .4, .03); T([(-.335, .02, .245), (-.300, .02, .470), (0, .02, .620), (.300, .02, .470), (.335, .02, .245)], .030, m, **H)
    for s in (-1, 1): o = C((s * .335, .015, .225), .105, .098, .075, m, rot=(0, pi / 2, 0), bevel=.025, **H); C((s * .378, .015, .225), .060, .060, .02, mat("#ffc93c", .4, 0), rot=(0, pi / 2, 0), bevel=.008, **H); C((s * .297, .015, .225), .100, .100, .035, mat("#fff4dd", .9, .03), rot=(0, pi / 2, 0), bevel=.015, **H)
    # ---- Coiffures : claires, teintées à l'écran ----
    c = mat("#e9e6e2", .55, .10, 14)
    def cap():
        B((0, .045, .315), (.312, .292, .262), c, **H); B((0, .10, .20), (.292, .225, .225), c, **H)
        for x, z, r in ((-.225, .355, .4), (-.13, .400, .22), (-.03, .415, .05), (.075, .408, -.12), (.175, .385, -.3), (.24, .34, -.45)): B((x, -math.sqrt(max(0, 1 - (x / .33) ** 2)) * .235, z), (.078, .062, .10), c, rot=(-.35, r, 0), **H)
        for s in (-1, 1): B((s * .272, -.05, .235), (.045, .06, .125), c, rot=(0, s * .1, 0), **H)
    g = "hair:tresses"; cap()
    for s in (-1, 1):
        for k in range(6): B((s * (.300 - .012 * k), .01 - .025 * k, .135 - .062 * k), (.056 - .003 * k, .052 - .003 * k, .046), c, rot=(0, s * (.5 if k % 2 else -.5), 0), **H)
        B((s * .232, -.140, -.262), (.034, .032, .052), c, **H)
    g = "tie:tresses"
    for s in (-1, 1): B((s * .236, -.133, -.215), (.036, .034, .020), mat("#ff6f91", .6, 0), **H)
    g = "hair:queue"; cap(); B((0, .285, .455), (.095, .085, .085), c, **H); T([(0, .30, .46), (.01, .43, .40), (.02, .45, .22), (.0, .40, .06)], .085, c, radii=[.75, 1.15, 1.0, .25], **H)
    g = "tie:queue"; L([(.062, -.022), (.076, 0), (.062, .022)], mat("#4aa7b5", .6, 0), (0, .315, .455), rot=(-1.0, 0, 0), **H)
    g = "hair:boucles"; cap()
    for k in range(46):
        t = k / 45; z = .44 - .42 * t; a = k * 2.4; ry = 1 if z < .40 else .8; q = math.sqrt(max(.05, 1 - ((z - .30) / .34) ** 2)) * .315; x, y = q * math.cos(a), .07 + q * .92 * math.sin(a)
        if y < -.10 and z < .47: x = math.copysign(max(abs(x), .285), x); y = max(y, -.09)
        B((x, y, z), (.076, .074, .072), c, seg=20, **H)
    for x, z in ((-.19, .43), (-.10, .47), (0, .485), (.10, .47), (.19, .43)): B((x, -.185 + x * x * 1.6, z), .058, c, seg=20, **H)
    g = "hair:macarons"; cap()
    for s in (-1, 1): B((s * .215, .06, .560), (.118, .112, .108), c, **H); T([(s * .215 + .07 * math.cos(t), -.030 + abs(t - 3.1) * .010, .565 + .07 * math.sin(t)) for t in (0, 1.2, 2.4, 3.6, 4.8)], .017, c, **H)
    g = "hair:court"; cap()
    for k in range(9): a = math.radians(-8 + 196 * k / 8); B((.262 * math.cos(a), .05 + .235 * math.sin(a), .185), (.075, .075, .110), c, rot=(.25 * math.sin(a), -.25 * math.cos(a), 0), **H)
    for x, r in ((-.09, -.35), (.02, .1), (.11, .5)): B((x, .02, .590), (.055, .09, .040), c, rot=(-.3, r, 0), **H)
    # ---- Accessoires de devant ----
    def on(x, z, off): return (x, -math.sqrt(max(0, 1 - (x / .285) ** 2 - ((z - .26) / .265) ** 2)) * .27 - off, z)
    def branches(m):
        for s in (-1, 1): T([on(s * .175, .235, .030), (s * .262, -.120, .240), (s * .292, -.01, .235)], .009, m, **H)
        T([on(-.042, .236, .034), on(0, .246, .036), on(.042, .236, .034)], .010, m, **H)
    g = "acc:lunettes"; m = mat("#e4577f", .3, 0); branches(m)
    for s in (-1, 1): e = empty(on(s * .108, .222, .034), head); e.rotation_euler = (pi / 2 - .08, 0, s * .36); T([(.070 * math.cos(t * pi / 6), .070 * math.sin(t * pi / 6), 0) for t in range(12)], .0115, m, cyclic=True, on=e)
    def solaires(form, m, glass):
        branches(m)
        for s in (-1, 1):
            n = Vector((s * .36, -1, .06)); form(on(s * .108, .222, .030), .088, m, head, g, n, .014); form(on(s * .108, .222, .042), .066, glass, head, g, n, .010)
    g = "acc:coeurs"; solaires(heart, mat("#ec4f7c", .3, 0), mat("#ffb3cd", .12, 0, emit=.12))
    g = "acc:etoilees"; solaires(lambda p, r, *a: star(p, r * 1.18, *a), mat("#ffc02e", .3, 0), mat("#7fd0f2", .12, 0, emit=.12))
    g = "acc:echarpe"
    for k, cc in enumerate(("#ee6a63", "#ffd95a", "#64b6e6")): L([(.118, -.022), (.168, -.016), (.176, 0), (.168, .016), (.118, .022)], mat(cc, .95, .06, 40, bump=.4), (0, -.004, .352 - .024 * k), rot=(.05, 0, 0)).scale = (1, .92, 1)
    for k in range(6): X((.082, -.158 - .004 * k, .285 - .036 * k), (.072, .026, .037), mat(["#ee6a63", "#ffd95a", "#64b6e6"][k % 3], .95, .06, 40, bump=.4), .010, rot=(-.10, .06, 0))
    for q in range(4): T([(.058 + q * .017, -.182, .088), (.058 + q * .017, -.186, .055)], .006, "#ee6a63")
    g = "acc:collier"
    for k in range(17): a = pi + pi * k / 16; r = .118; B((r * 1.05 * math.cos(a), r * math.sin(a) - .012, .335 - .055 * math.sin(-a) ** 2), .0185, mat(["#fff3f6", "#f7b2cb", "#b79af0", "#8fd8f0"][k % 4], .18, 0), seg=16)
    star((0, -.162, .262), .036, "gold", body, g, (0, -1, .1))
    g = "acc:medaille"; r = mat("#3f72c4", .7, .03)
    for s in (-1, 1): T([(s * .095, -.03, .362), (s * .062, -.128, .305), (0, -.158, .215)], .014, r if s < 0 else mat("#e5533d", .7, .03))
    C((0, -.170, .180), .050, .050, .018, mat("#ffc62e", .25, 0, metal=.3), rot=(pi / 2, 0, 0), bevel=.006); star((0, -.180, .180), .030, "white", body, g)
    # ---- Dans le dos ----
    g = "acc:cape"; v, fa = [], []; m = mat("#33489a", .75, .08)
    for a in range(11):
        for b_ in range(9): t = b_ / 8; u = (a / 10 - .5) * 2; v.append((u * (.120 + .165 * t), .128 + .125 * t + .020 * math.cos(u * 10) * t - .075 * u * u * (1 - t * .5), .345 - .52 * t))
    for a in range(10):
        for b_ in range(8): p = a * 9 + b_; fa.append((p, p + 1, p + 10, p + 9))
    me = bpy.data.meshes.new("cq"); me.from_pydata(v, [], fa); me.update(); o = bpy.data.objects.new("cq", me); bpy.context.scene.collection.objects.link(o); put(o, m, body, g); [setattr(q, "use_smooth", True) for q in me.polygons]; d = o.modifiers.new("s", "SOLIDIFY"); d.thickness = .014; d = o.modifiers.new("u", "SUBSURF"); d.levels = d.render_levels = 1
    T([v[a * 9 + 8] for a in range(11)], .010, "gold"); L([(.082, .368), (.108, .356), (.112, .342), (.100, .336)], m); B((0, -.112, .345), .020, "gold")
    for k in range(15): u = ((k * 7) % 15 / 7 - 1) * .82; t = .12 + .76 * k / 15; star((u * (.120 + .165 * t), .150 + .125 * t + .020 * math.cos(u * 10) * t - .075 * u * u * (1 - t * .5), .345 - .52 * t), .024 - .005 * (k % 3), mat("#ffe27a", .4, 0, emit=.3), body, g, (0, 1, .15), .008)
    g = "acc:papillon"
    for s in (-1, 1):
        e = empty((s * .03, .140, .23), body); e.rotation_euler = (0, 0, s * -.35)
        for p, r, q, c1, c2 in (((s * .235, 0, .125), (.220, .014, .140), -s * .50, "#ff9a5c", "#ffd06a"), ((s * .185, .004, -.080), (.150, .014, .100), s * .50, "#f77fa8", "#ffc2d6")):
            B(p, r, mat(c1, .5, .05, emit=.05), rot=(0, q, 0), on=e); B((p[0], p[1] + .008, p[2]), (r[0] * .72, r[1], r[2] * .68), mat(c2, .5, .03, emit=.05), rot=(0, q, 0), on=e); B((p[0], p[1] - .008, p[2]), (r[0] * .72, r[1], r[2] * .68), mat(c2, .5, .03, emit=.05), rot=(0, q, 0), on=e)
            for w in (-1, 1): B((p[0] * 1.35, p[1] + w * .013, p[2] * 1.28), (.028, .010, .028), "white", on=e)
    g = "acc:sac"; m = mat("#b98556", .95, .08, 40, bump=.5); B((0, .200, .215), (.132, .092, .145), m); B((0, .275, .165), (.080, .035, .062), mat("#f0d3a6", .95, .04)); B((0, .235, .355), (.092, .070, .075), m)
    for s in (-1, 1): B((s * .072, .235, .425), (.034, .024, .034), m); B((s * .032, .300, .372), (.011, .008, .014), "dark", seg=12); T([(s * .070, .115, .345), (s * .088, .02, .372), (s * .098, -.100, .310), (s * .112, -.095, .20), (s * .125, .06, .13)], .017, mat("#8d5a38", .7, .05))
    B((0, .300, .345), (.034, .022, .025), mat("#f0d3a6", .95, .03)); B((0, .320, .352), (.012, .008, .010), "dark", seg=12)
    g = "acc:guitare"; m = mat("#e0a052", .35, .10, 5); e = empty((0, .165, .20), body); e.rotation_euler = (0, .62, 0)
    B((0, 0, -.075), (.115, .036, .105), m, on=e); B((0, 0, .035), (.088, .036, .080), m, on=e); C((0, .036, -.02), .036, .036, .010, "dark", rot=(pi / 2, 0, 0), bevel=.003, on=e); X((0, .012, .205), (.036, .024, .26), "wood2", .006, on=e); X((0, .012, .355), (.058, .026, .065), "wood2", .010, on=e); X((0, .040, -.105), (.070, .012, .016), "wood2", .004, on=e)
    for q in (-1, 0, 1): T([(q * .009, .046, -.10), (q * .009, .032, .33)], .0022, "white", on=e)
    for s in (-1, 1):
        for z in (.340, .370): B((s * .036, .012, z), .009, "white", on=e, seg=10)
