# Poses assises, couchées et au piano pour les vêtements récents, une image par couche : python repos.py SORTIE [couches]
# Mêmes réglages que rest.py, qui garde les premières tenues dans poses.webp.
import sys, os, re; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pathlib import Path
from lib import *
import girl, trousseau as T
out = sys.argv[1]; os.makedirs(out, exist_ok=True); reset(); G = girl.build()
names = ["outfit:" + s for s in T.OUTFITS] + ["hair:" + s for s in T.STYLES] + ["tie:tresses", "tie:queue"] + ["hat:" + s for s in T.HATS] + ["acc:" + s for s in T.FRONT + T.BACK]
if len(sys.argv) > 2: names = sys.argv[2].split(",")
for j in range(4):
    piano = j > 1; girl.pose(G, 0, 4 if piano else 0); body = G["body"]
    body.location = (0, 0, .026); body.rotation_euler.x = .07 if piano else -.04; G["head"].rotation_euler.x = .04 if piano else -.29
    for i in (0, 1):
        G["leg%d" % i].rotation_euler.x = -1.52; G["knee%d" % i].rotation_euler.x = 1.36
        G["arm%d" % i].rotation_euler.x = (-1.28 if i == j - 2 else -.92) if piano else -.55; G["fore%d" % i].rotation_euler.x = -.35 if piano else -.75
    if j == 1:
        girl.pose(G, 0, 0); body.location = (0, -.18, .586); body.rotation_euler.x = -1.31; G["head"].rotation_euler = (.035, 0, .17)
        for i in (0, 1): G["arm%d" % i].rotation_euler = (-.12, .36 if not i else -.36, 0)
    for n in names:
        kind = n.split(":")[0]
        if j == 1 and kind in ("hat", "acc") or j == 3 and kind != "outfit": continue
        f = f"{out}/{j}-{n.replace(':', '-')}.png"
        if not os.path.exists(f): girl.layer(n); shot(f, -.72, -1.3, 1.44, 1.92, 160, 12)
