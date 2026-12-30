# Emballe la grande penderie : python emballe.py RENDUS [planches|poses|vignettes|trouvailles|murs]…
# RENDUS/g : couches d'Alma (girl.py) ; RENDUS/r : poses assises et couchées (repos.py) ; RENDUS/pa : parures (parure.py) ; RENDUS/o : objets et murs (trouvailles.py).
import sys, os, glob, json
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__)); dst = here + "/../../frontend/assets/world/"; js = here + "/../../frontend/js/"
W, H, PW, PH = 208, 284, 224, 196
def save(im, name, q=84): im.save(dst + name + ".webp", quality=q, method=5, alpha_quality=88); print(name, im.size, os.path.getsize(dst + name + ".webp") // 1024, "Ko", flush=True)
def write(name, note, table):
    lines = [f"export const {k} = " + json.dumps(v, separators=(",", ":")).replace("],", "],\n") + ";" for k, v in table.items()]
    open(js + name, "w").write("// Écrit par tools/world-art/emballe.py : " + note + "\n" + "\n".join(lines) + "\n")
def couches(): return sorted({os.path.basename(x).rsplit("_", 2)[0] for x in glob.glob(src + "/g/*.png")})
def planches():
    for n in couches():
        if len(glob.glob(f"{src}/g/{n}_?_?.png")) < 80 or os.path.exists(dst + f"alma-{n}.webp") and "refaire" not in sys.argv: continue   # rendu inachevé, ou déjà emballé
        S = Image.new("RGBA", (W * 10, H * 8))
        for d in range(8):
            for f in range(10): S.paste(Image.open(f"{src}/g/{n}_{d}_{f}.png"), (f * W, d * H))
        save(S, "alma-" + n)
def poses():
    for n in couches():
        S = Image.new("RGBA", (230, 307 * 4))
        for j in range(4):
            f = f"{src}/r/{j}-{n}.png"
            if os.path.exists(f): S.paste(Image.open(f), (0, 307 * j))
            elif j == 3 and os.path.exists(f"{src}/r/2-{n}.png"): S.paste(Image.open(f"{src}/r/2-{n}.png"), (0, 307 * j))
        save(S, "pose-" + n, 88)
def vignettes():
    # Une seule petite image pour tout le tiroir : la première case de chaque couche, et les accessoires du dos vus de derrière.
    cells = []
    for f in sorted(glob.glob(dst + "alma-*.webp")):
        n = os.path.basename(f)[5:-5]
        if n == "blink": continue
        S = Image.open(f).convert("RGBA"); cells.append((n, S.crop((0, 0, W, H))))
        if n in ("acc-cape", "acc-papillon", "acc-sac", "acc-guitare"): cells.append(("dos-" + n[4:], S.crop((0, 4 * H, W, 5 * H))))
    cols = 9; A = Image.new("RGBA", (W * cols, H * -(-len(cells) // cols))); alma = {}
    for i, (n, im) in enumerate(cells): alma[n] = [i % cols * W, i // cols * H]; A.paste(im, tuple(alma[n]))
    save(A, "vignettes", 88); B = Image.new("RGBA", (PW * 8, PH * 4)); par = {}
    for r, k in enumerate(("oeuf", "dragon", "licorne", "renard")):
        for c, f in enumerate(sorted(glob.glob(dst + f"par-{k}-*.webp"))):
            n = os.path.basename(f)[4:-5]; par[n] = [c * PW, r * PH]; B.paste(Image.open(f).convert("RGBA").crop((PW * 3, PH * 8, PW * 4, PH * 9)), tuple(par[n]))
    save(B, "parures", 88); write("vignettes-atlas.js", "coin haut gauche de chaque case dans assets/world/vignettes.webp (208 × 284) et parures.webp (224 × 196).", dict(ALMA=alma, PARURES=par))
def trouvailles():
    code = open(here + "/pack.py").read(); ns = {"np": np, "Image": Image, "SHADOW": (38, 44, 58)}; exec(code[code.index("def clean"):code.index("meta = {}")], ns); L = []
    for f in sorted(glob.glob(src + "/o/b/*.txt")):
        n = os.path.basename(f)[:-4]; ax, ay, k = map(float, open(f).read().split()); im = ns["clean"](Image.open(f[:-4] + ".png")); b = im.getchannel("A").point(lambda v: 255 if v > 5 else 0).getbbox(); L.append((n, im.crop(b), ax - b[0], ay - b[1], k))
    L.sort(key=lambda t: -t[1].height); w = 2040; x = y = row = 0; pos, meta = [], {}
    for n, im, ax, ay, k in L:
        if x + im.width + 2 > w: x, y, row = 0, y + row + 2, 0
        pos.append((im, x, y)); meta[n] = [x, y, im.width, im.height, round(ax), round(ay)] + ([round(k, 4)] if k != 1 else []); x += im.width + 2; row = max(row, im.height)
    S = Image.new("RGBA", (w, y + row)); [S.paste(i, (a, b)) for i, a, b in pos]; save(S, "trouvailles", 88)
    write("trouvailles-atlas.js", "[x, y, largeur, hauteur, point au sol x, point au sol y, échelle] dans assets/world/trouvailles.webp.", dict(FINDS=meta))
def murs():
    for f in sorted(glob.glob(src + "/o/maison-*.png") + glob.glob(src + "/o/grande-*.png")): save(Image.open(f).convert("RGBA"), os.path.basename(f)[:-4], 86)
for w_ in sys.argv[2:]:
    if w_ != "refaire": globals()[w_]()
