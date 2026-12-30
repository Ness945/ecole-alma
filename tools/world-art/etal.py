from studio import *
from PIL import Image
from math import cos,sin,pi
Q,B,C=box,ball,cone
setup('etal')
for j,col in enumerate(['gold','blue','rose']):
    x=j*2+1
    B((x,0,.49),(.55,.32,.38),col)
    for k in (-1,1):
        B((x-.53,0,.49+k*.12),(.23,.13,.115),col,rot=(0,-k*.68,0))
    B((x,-.29,.49),(.197,.068,.107),'yellow',rot=(0,-.52,0))
    B((x+.313,-.24,.629),.104,'white')
    B((x+.337,-.315,.648),.059,'dark')
    B((x+.46,-.162,.418),.047,'pink')
for j,col in enumerate(['red','leaf3']):
    x=7+j*2
    for d in (-1,1):B((x+d*.134,0,.47),(.363,.404,.41),col)
    Q((x,0,.92),(.076,.072,.336),'wood2',rot=(0,.26,0))
    B((x+.218,0,1.046),(.203,.089,.104),'leaf2',rot=(0,-.39,0))
B((11,0,.467),(.74,.298,.25),'#d78a3e',rot=(0,-.45,0))
for i in [-1,0,1]:B((11+.213*i,-.133,.656+i*.103),(.065,.127,.089),'cream',rot=(0,.35,0))
C((13,0,.31),.226,.39,.62,'pink',seg=14)
for i in range(3):B((13,0,.65+i*.106),(.453-.101*i,.453-.101*i,.164),'creme2')
B((13,0,1.013),.124,'red')
C((15,0,.342),.41,.4,.684,'gold')
C((15,0,.7),.399,.399,.15,'cream')
Q((15,-.391,.376),(.5,.094,.36),'white')
B((15,-.472,.395),.111,'terracotta')
for i,col in enumerate(['gold','pink','lilac']):
    x=17+i*2
    for j in range(6):B((x+.294*cos(j*pi/3),0,.57+.294*sin(j*pi/3)),.206,col)
    B((x,-.116,.57),.22,'cream')
save('etal',(0,-1.36,22,2),128,14)
dest=Path(__file__).resolve().parents[2]/'frontend/assets/world/etal.webp'
Image.open(out/'etal.png').save(dest,quality=95,method=5)

