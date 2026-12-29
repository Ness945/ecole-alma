# Même traitement des ombres que la planche d'origine
import sys,os,shutil
from pathlib import Path
from PIL import Image
src=Path(sys.argv[1]).absolute()
front=Path(__file__).resolve().parents[2]/"frontend"
dest=front/"assets/world"
if "land" in sys.argv:
    for name in ['grand-jardin','grande-creme','grande-etoiles','grande-fleurs','ile-grove','ile-lagoon','ile-frost','ile-sky']:
        f=src/(name+'.png')
        if f.exists():Image.open(f).save(dest/(name+'.webp'),quality=89,method=4)
if "objects" in sys.argv:
    stage=src/"atlas";props=stage/"p";props.mkdir(exist_ok=True,parents=True)
    for f in src.glob('*.txt'):
        shutil.copy(f,props);shutil.copy(f.with_suffix('.png'),props)
    assert len(list(props.glob('*.png')))==51
    js=front/"js/extra-atlas.js"
    sys.argv=['pack.py',str(stage),str(stage),str(js),'props']
    import pack
    shutil.copy(stage/'objets.webp',dest/'collection.webp')
    js.write_text(js.read_text(encoding="utf-8").replace("objets.webp","collection.webp"),encoding="utf-8")

