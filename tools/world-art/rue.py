# python tools/world-art/rue.py dossier-temporaire
from studio import *
from PIL import Image
from math import sin, cos, pi
scene=setup('rue')
scene.render.film_transparent=False
Q,B,C=box,ball,cone
R=random.Random(44)
Q((13,-5,-.21),(32,24,.4),'grass')
Q((13,-6.8,-.091),(28,6,.18),'#e9bf88')
for j in range(9):
    for i in range(27):
        Q((i+.5*(j%2),-4.2-j*.62,-.064),(.988,.608,.15),R.choice(['#f8d7a7','#f4cfa0','#f9dcad','#f4d2a3']),.055)
def tree(x,y,h):
    C((x,-y,h*.4),.15,.095,h*.8,'wood2')
    for dx,dz,r,c in [(0,0,.81,'leaf'),(-.42,.24,.63,'leaf3'),(.44,.16,.58,'leaf'),(0,.68,.61,'grass')]:
        B((x+dx,-y,h+dz),r,c,seg=20)
    for i in range(6):
        B((x+R.uniform(-.6,.6),-y-.68,h+R.uniform(-.29,.62)),.095,'red',seg=12)
for i in range(19):tree(i*1.52, .25, R.uniform(1.6,2.4))
for x in [.45,25.55]:
    for y in [4.6,7.8]:tree(x,y,1.58)
for i in range(50):
    x=R.random()*26
    B((x,-10.65,.21),(.68,.77,R.uniform(.42,.78)),R.choice(['leaf','leaf3','grass2']),seg=16)
    B((x,-10.1,.42),.1,R.choice(['yellow','pink','white']),seg=12)
def sign(i,x):
    def b(u,v,r,c,a=0):B((x+u,-4.24,2.5+v),r,c,rot=(0,a,0))
    def q(u,v,w,h,c,a=0):Q((x+u,-4.24,2.5+v),(w,.18,h),c,.045,rot=(0,a,0))
    if i==0:
        q(0,0,.47,.54,'rose')
        for d in (-1,1):q(.27*d,.12,.25,.23,'rose',.46*d)
        b(0,.245,.09,'cream')
    if i==1:
        b(0,-.08,(.22,.12,.16),'wood2')
        for j in range(4):b(.29*cos(.35+j*.81),.24*sin(.35+j*.81)+.04,.087,'wood2')
    if i==2:
        for j in range(5):b(.21*sin(j*1.257),.21*cos(j*1.257),.155,'pink')
        b(0,0,.166,'yellow')
    if i==3:
        b(0,0,(.46,.162,.196),'#dd8435',-.32)
        for k in (-1,0,1):Q((x+k*.184,-4.39,2.53+k*.057),(.05,.024,.159),'cream',.015,rot=(0,.35,0))
    if i==4:
        for k in [-1,1]:b(k*.214,.189,.123,'wood')
        b(0,0,.282,'light')
        B((x,-4.49,2.414),(.14,.08,.096),'cream')
        for k in [-1,1]:B((x+k*.105,-4.492,2.56),.034,'dark')
        B((x,-4.573,2.47),.038,'dark')
    if i==5:
        q(0,0,.48,.5,'blue')
        for k in [-1,1]:q(.235*k,-.085,.14,.28,'blue2')
        Q((x,-4.36,2.42),(.42,.14,.14),'sky')
    if i==6:
        C((x,-4.24,2.41),.09,.22,.46,'wood',seg=6)
        b(0,.15,.211,'pink')
        b(.04,.31,.08,'red')
colors=['violet','terracotta','leaf2','rose','blue','gold','pink']
for i,c in enumerate(colors):
    x=2.65+i*3.45
    wall=['lilac','cream','mint','#ffdb95','sky','#ffc995','cream'][i]
    Q((x,-3,1.19),(3.19,2.29,2.38),wall,.105)
    Q((x,-3,.16),(3.27,2.32,.29),'wood')
    Q((x,-3,2.41),(3.4,2.64,.21),c,.1)
    for side in (-1,1):
        for k in range(10):
            Q((x-1.511+k*.336,-3+side*.65,2.74),(.355,1.62,.21),c,.089,rot=(-side*.52,0,0))
    Q((x,-3,3.16),(3.41,.29,.26),c,.105)
    Q((x+.94,-2.62,3.02),(.4,.42,.89),'terracotta')
    Q((x+.94,-2.62,3.47),(.52,.56,.14),'terra2')
    for side in (-1,1):
        u=x+side*.993
        Q((u,-4.15,1.05),(.924,.119,1.166),'creme2')
        Q((u,-4.223,1.05),(.784,.056,.991),'#5f92a4')
        Q((u,-4.26,1.16),(.05,.045,.78),'cream')
        Q((u,-4.27,1.202),(.8,.05,.06),'cream')
        Q((u,-4.31,.514),(1,.31,.14),'wood')
        for k in range(3):
            a=u-.26+.26*k
            B((a,-4.316,.69),(.126,.116,.14+.045*(k%2)),['red','yellow','mint'][(k+i)%3])
        Q((x+side*1.516,-4.12,1.12),(.119,.167,2.24),'cream')
    Q((x,-4.178,.86),(.978,.169,1.71),'creme2')
    Q((x,-4.256,.804),(.808,.123,1.61),c)
    Q((x,-4.326,1.086),(.56,.064,.652),'sky')
    B((x+.266,-4.36,.63),.064,'gold')
    Q((x,-4.469,.048),(1.08,.614,.082),'cream')
    for k in range(11):
        u=x+(k-5)*.286
        m=c if k%2==0 else 'creme2'
        Q((u,-4.427,1.996),(.29,.804,.108),m,.04,rot=(.375,0,0))
        B((u,-4.797,1.824),(.147,.075,.137),m)
    B((x,-4.114,2.54),(.708,.117,.62),'wood2')
    B((x,-4.159,2.54),(.65,.117,.565),'creme2')
    sign(i,x)
    for d in [-1,1]:
        a=x+1.23*d
        C((a,-4.582,.21),.156,.233,.42,'terracotta')
        B((a,-4.582,.545),.244,'leaf')
        for j in range(3):B((a+.15*cos(j*2.1),-4.72,.59+.121*sin(j*2.1)),.079,['yellow','white','pink'][j])
for x in [1.01,4.375,7.825,11.275,14.725,18.175,21.625,24.99]:
    C((x,-9.27,.768),.069,.05,1.54,'#36555a')
    C((x,-9.27,.125),.162,.125,.25,'#36555a')
    B((x,-9.27,1.627),.226,'#ffec93')
    C((x,-9.27,1.87),.287,.03,.19,'#36555a')
save('rue',(0,-2.5,26,10.3),120,16)
dest=Path(__file__).resolve().parents[2]/'frontend/assets/world/rue.webp'
Image.open(out/'rue.png').convert('RGB').save(dest,quality=93,method=5)

