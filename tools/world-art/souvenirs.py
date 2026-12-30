from studio import *
from treasures import pet,others,more,star
from PIL import Image
setup('souvenirs')
for i,(draw,k,col) in enumerate([(pet,'panda','rose'),(others,'boat','blue'),(pet,'owl','leaf'),(more,'snowman','sky'),(more,'rocket','violet')]):
    x=1+i*2
    before=set(bpy.context.scene.objects)
    draw(k)
    group=empty((x,0,.199))
    for obj in set(bpy.context.scene.objects)-before:
        if obj!=group and not obj.parent:obj.parent=group
    group.scale=(.81,)*3 if i in (0,2) else (.61,)*3
    cone((x,0,.098),.57,.54,.19,'wood2')
    cone((x,0,.178),.542,.54,.055,'gold')
    cone((x,0,.219),.498,.491,.058,col)
    star(x,-.56,.122,.103,'yellow',True)
save('souvenirs',(0,-1.56,10,2),160,16)
dest=Path(__file__).resolve().parents[2]/'frontend/assets/world/souvenirs.webp'
Image.open(out/'souvenirs.png').save(dest,quality=95,method=5)

