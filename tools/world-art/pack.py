# Assemble les rendus en planches WebP et écrit la table des découpes (frontend/js/world-atlas.js).
import sys, os, glob, json
import numpy as np
from PIL import Image
src, dst, js = sys.argv[1:4]; os.makedirs(dst, exist_ok=True)
SHADOW = (38, 44, 58)
def clean(im):
    # Le sol invisible laisse un voile : on l'enlève, et l'ombre portée devient douce et bleutée.
    a = np.asarray(im.convert("RGBA")).astype(float); lum = a[..., :3].max(-1); al = a[..., 3]; sh = (lum < 10) & (al < 250)
    # Une ombre qui atteint le bord de l'image s'y éteint, au lieu d'être coupée net.
    h, w = al.shape; yy, xx = np.mgrid[0:h, 0:w]; edge = np.clip((np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]) - 2) / (min(h, w) * .22), 0, 1)
    al2 = np.where(sh, np.clip((al - 30) / 225, 0, 1) * 255 * .52 * edge, al); a[..., 3] = al2
    for k in range(3): a[..., k] = np.where(sh, SHADOW[k], a[..., k])
    return Image.fromarray(a.astype("uint8"), "RGBA")
meta = {}
def props():
    L = []
    for f in sorted(glob.glob(src + "/p/*.png")):
        n = os.path.basename(f)[:-4]; ax, ay = map(float, open(f[:-4] + ".txt").read().split()); im = clean(Image.open(f)); b = im.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox(); im = im.crop(b); L.append((n, im, ax - b[0], ay - b[1]))
    L.sort(key=lambda t: -t[1].height); W = 1536; x = y = row = 0; pos = []
    for n, im, ax, ay in L:
        if x + im.width + 2 > W: x, y, row = 0, y + row + 2, 0
        pos.append((im, x, y)); meta[n] = [x, y, im.width, im.height, round(ax), round(ay)]; x += im.width + 2; row = max(row, im.height)
    S = Image.new("RGBA", (W, y + row)); [S.paste(i, (a, b)) for i, a, b in pos]; S.save(dst + "/objets.webp", quality=88, method=6, alpha_quality=90); print("objets", S.size)
def sheet(prefix, name, frames, dirs=8):
    f0 = Image.open(f"{src}/{prefix}_0_0.png"); w, h = f0.size; S = Image.new("RGBA", (w * frames, h * dirs))
    for d in range(dirs):
        for f in range(frames): S.paste(Image.open(f"{src}/{prefix}_{d}_{f}.png"), (f * w, d * h))
    S.save(f"{dst}/{name}.webp", quality=84, method=6, alpha_quality=88)
def girl():
    for f in sorted({os.path.basename(x).rsplit("_", 2)[0] for x in glob.glob(src + "/g/*.png")}): sheet("g/" + f, "alma-" + f, 1 if f == "blink" else 10)
def pals():
    for k in ("oeuf", "dragon", "licorne", "renard"):
        for L in ("body", "detail"): sheet(f"a/{k}-{L}", f"ami-{k}-{L}", 5)
def unspot(im):
    # Quelques éclats noirs entre deux surfaces confondues : on les remplit avec les couleurs voisines.
    a = np.asarray(im.convert("RGB")).astype(float); bad = a.max(-1) < 36
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): bad |= np.roll(bad, (dy, dx), (0, 1)) & (a.max(-1) < 90)
    for _ in range(14):
        if not bad.any(): break
        s = np.zeros_like(a); n = np.zeros(bad.shape)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): ok = np.roll(~bad, (dy, dx), (0, 1)); s += np.roll(a, (dy, dx), (0, 1)) * ok[..., None]; n += ok
        fill = bad & (n > 0); a[fill] = s[fill] / n[fill][:, None]; bad &= ~fill
    return Image.fromarray(a.astype("uint8"))
PATCH = (672, 544)
def places():
    if os.path.exists(src + "/b/door0.png"):   # porte fermée rendue à part, recollée dans le jardin (origine 4.2, .9 ; 160 px par unité)
        g = Image.open(src + "/b/garden.png").convert("RGB"); g.paste(Image.open(src + "/b/door0.png").convert("RGB"), PATCH); g.save(src + "/b/garden.png")
    for n in ("garden", "door1", "door2"): unspot(Image.open(f"{src}/b/{n}.png")).save(f"{dst}/{dict(garden='jardin', door1='porte-1', door2='porte-2')[n]}.webp", quality=86, method=6)
    for s in ("creme", "etoiles", "fleurs"): Image.open(f"{src}/b/room-{s}.png").save(f"{dst}/maison-{s}.webp", quality=86, method=6)
for w in (sys.argv[4].split(",") if len(sys.argv) > 4 and sys.argv[4] else [] if len(sys.argv) > 4 else ["props", "girl", "pals", "places"]): globals()[w]()
if meta: open(js, "w").write("// Écrit par tools/world-art/pack.py : [x, y, largeur, hauteur, point au sol x, point au sol y] dans assets/world/objets.webp.\nexport const ATLAS = " + json.dumps(meta, separators=(",", ":")).replace("],", "],\n") + ";\n")
