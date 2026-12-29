from studio import *
import girl
from PIL import Image
scene=setup("rest")
G=girl.build()
names=['skin','face','eyes','blink']+['outfit:'+s for s in girl.OUTFITS]+['hair:'+s for s in girl.STYLES]+['tie:chignon','tie:couettes']+['hat:'+s for s in girl.HATS]
folder=out/'poses';folder.mkdir(exist_ok=True)
for j in range(4):
    piano=j>1
    girl.pose(G,0,4 if piano else 0)
    body=G["body"]
    body.location=(0,0,.026)
    body.rotation_euler.x=.07 if piano else -.04
    G["head"].rotation_euler.x=.04 if piano else -.29
    for i in [0,1]:
        G["leg%d"%i].rotation_euler.x=-1.52
        G["knee%d"%i].rotation_euler.x=1.36
        G["arm%d"%i].rotation_euler.x=(-1.28 if (i==j-2) else -.92) if piano else -.55
        G["fore%d"%i].rotation_euler.x=-.35 if piano else -.75
    if j==1:
        girl.pose(G,0,0)
        body.location=(0,-.18,.586)
        body.rotation_euler.x=-1.31
        G["head"].rotation_euler=(.035,0,.17)
        for i in [0,1]:
            G["arm%d"%i].rotation_euler=(-.12,.36 if not i else -.36,0)
    for n in names:
        if j==1 and (n=='eyes' or n.startswith('hat')):continue
        if piano and (n in ['face','eyes','blink'] or j==3 and not n.startswith('outfit') and n!='skin'):continue
        girl.layer(n)
        f=folder/(str(j)+'-'+n.replace(':','-')+'.png')
        if not f.exists():shot(str(f),-.72,-1.3,1.44,1.92,160,12)
atlas=Image.new("RGBA",(230*len(names),307*4))
for j in range(4):
    for i,n in enumerate(names):
        f=folder/(str(j)+'-'+n.replace(':','-')+'.png')
        if not f.exists() and j==3:f=folder/('2-'+n.replace(':','-')+'.png')
        if f.exists():atlas.paste(Image.open(f),(230*i,307*j))
atlas.save(Path(__file__).resolve().parents[2]/'frontend/assets/world/poses.webp',quality=93,method=5)
print('atlas poses OK',flush=True)
