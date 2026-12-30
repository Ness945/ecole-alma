# Assemble l'image de « Mon aventure du jour » à partir des images déjà rendues : python aventure.py
# Une seule petite image : la page s'ouvre sans charger le village ni la maison.
import os, re, json
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); W = here + "/../../frontend/assets/world/"; J = here + "/../../frontend/js/"
S = 200
SRC = {"bourg": "bourg-atlas.js", "objets": "world-atlas.js", "collection": "extra-atlas.js", "living": "living-atlas.js", "trouvailles": "trouvailles-atlas.js"}
boxes = {}
for sheet, f in SRC.items():
    t = open(J + f).read()
    for m in re.finditer(r'"?([a-z_0-9]+)"?:\s*\[([\d., -]+)\]', t): boxes.setdefault((sheet, m.group(1)), [float(x) for x in m.group(2).split(",")])
WHO = ["luna", "mila", "nino", "gaston", "rose", "basile"]
OBJ = [("collection", "cake"), ("bourg", "boite"), ("bourg", "vitrine_grande"), ("bourg", "ardoise"), ("bourg", "recettes"), ("bourg", "tableau"), ("bourg", "cadeaux"), ("bourg", "fleuriste"), ("bourg", "musique"), ("bourg", "panneau"),
       ("trouvailles", "petit_train"), ("trouvailles", "coucou"), ("trouvailles", "boite_musique"), ("trouvailles", "brouette"), ("trouvailles", "globe"), ("trouvailles", "tipi"), ("trouvailles", "peluche_lapin"), ("trouvailles", "peluche_dino"), ("trouvailles", "glaces"), ("trouvailles", "puits"),
       ("collection", "chest"), ("collection", "balloon"), ("collection", "piano"), ("collection", "boat"), ("collection", "fire"), ("collection", "panda"), ("collection", "beacon"), ("collection", "rocket"), ("collection", "cabin"), ("collection", "hive"), ("collection", "gift"), ("collection", "castle"), ("collection", "tent")]
sheets = {}
def sheet(n):
    if n not in sheets: sheets[n] = Image.open(W + n + ".webp").convert("RGBA")
    return sheets[n]
def fit(im, pad=8):
    # Les ombres au sol sont retirées : ici, l’objet est posé sur une pastille.
    im.putalpha(im.getchannel("A").point(lambda v: max(0, min(255, round((v - 130) * 2.04)))))
    im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 60 else 0).getbbox()); k = (S - 2 * pad) / max(im.size)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS); out = Image.new("RGBA", (S, S)); out.alpha_composite(im, ((S - im.width) // 2, S - pad - im.height)); return out
cells = []
for n in WHO: cells.append((n, fit(sheet("hab-" + n).crop((0, 0, 176, 178)))))
for s, n, *_ in OBJ:
    if (s, n) not in boxes: print("absent", s, n); continue
    x, y, w, h = [int(v) for v in boxes[(s, n)][:4]]; cells.append((n, fit(sheet(s).crop((x, y, x + w, y + h)))))
cols = 8; A = Image.new("RGBA", (S * cols, S * -(-len(cells) // cols)))
for i, (n, im) in enumerate(cells): A.paste(im, (i % cols * S, i // cols * S))
A.save(W + "aventure.webp", quality=86, method=6, alpha_quality=90)
open(J + "aventure-atlas.js", "w").write("// Écrit par tools/world-art/aventure.py : place de chaque image dans assets/world/aventure.webp (cases de 200).\nexport const SIDE = 200, COLS = %d, ROWS = %d;\nexport const PLACE = %s;\n" % (cols, -(-len(cells) // cols), json.dumps({n: i for i, (n, _) in enumerate(cells)}, separators=(",", ":"))))
print(A.size, os.path.getsize(W + "aventure.webp") // 1024, "Ko")
B = Image.new("RGB", A.size, (246, 238, 255)); B.paste(A, (0, 0), A); B.save("/tmp/av.png")
