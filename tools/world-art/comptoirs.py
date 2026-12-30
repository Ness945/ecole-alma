from studio import *
from treasures import Q,B,C,around,ring,star
from PIL import Image
from math import pi
dest=Path(__file__).resolve().parents[2]/'frontend/assets/world'
def finish(name,box,ppu):
    save(name,box,ppu,14)
    Image.open(out/(name+'.png')).convert('RGB').save(dest/(name+'.webp'),quality=92,method=5)
setup('boutiques')
for i,c in enumerate(['lilac','terra2','leaf','rose','blue','gold','pink']):
    x=3+i*6
    Q((x,1.22,1),(6.1,.2,6),'cream')
    Q((x,-.75,.34),(6.1,3,.68),c)
    Q((x,-.75,.7),(6.1,2.1,.14),'light')
    for u in [-2.49,-1.7,-.91,.91,1.7,2.49]:
        Q((x+u,.81,1.215),(.76,.44,.74),c)
        Q((x+u,.756,1.22),(.676,.46,.66),'wood2')
        for d in [-.135,.135]:
            C((x+u+d,.473,1.098),.106,.102,.246,['mint','pink','yellow','sky'][int((u+3)*5+d*4)%4])
            C((x+u+d,.473,1.235),.115,.115,.049,'white')
    fur=['cream','light','#e9a659','white','#b07b59','#9783c5','#f2af97'][i]
    B((x,0,.91),(.45,.3,.5),c)
    for d in [-1,1]:
        B((x+d*.427,0,1.662),(.182,.157,.312 if i%3==0 else .189),fur,rot=(0,.35*d,0))
        B((x+d*.427,-.092,1.678),(.113,.087,.23 if i%3==0 else .106),'pink')
        B((x+.41*d,-.38,.912),.136,fur)
    B((x,0,1.387),(.545,.437,.479),fur)
    for d in [-1,1]:
        B((x+d*.192,-.418,1.486),(.047,.031,.067),'dark')
        B((x+d*.192-.013,-.446,1.511),.016,'white')
        B((x+d*.322,-.37,1.391),(.07,.026,.046),'pink')
    B((x,-.426,1.337),(.16,.06,.098),'creme2')
    B((x,-.51,1.386),(.056,.026,.037),'dark')
    if i in (3,6):
        C((x,0,1.818),.337,.335,.167,'white')
        for d in [-1,0,1]:B((x+d*.208,0,1.964),.195,'white')
    else:star(x+.308,-.3,1.746,.14,'yellow',True)
    for a in [-1.76,1.76]:
        u=x+a
        Q((u,-.716,.814),(1.96,.877,.122),'cream')
        for k,m in enumerate(['pink','sky','gold']):
            v=u+(k-1)*.579
            if i==0:
                C((v,-.69,.99),.283,.19,.246,m)
                C((v,-.69,.905),.323,.323,.061,m)
                B((v,-.69,1.132),.078,'white')
            if i==1:
                B((v,-.69,1.09),.217,m)
                ring(v,-.69,1.09,.212,.025,'cream')
                ring(v,-.69,1.16,.19,.019,'cream')
            if i==2:
                C((v,-.69,1),.124,.175,.273,'terracotta')
                for t,r,_ in around(5,.104):B((v+t,-.69+r,1.18),.097,m)
                B((v,-.69,1.255),.083,'cream')
            if i==3:
                B((v,-.69,1.036),(.216,.407,.156),'#d58942',rot=(0,0,.25))
                for d in [-1,0,1]:Q((v,-.69+d*.129,1.183),(.198,.03,.025),'cream',.01)
            if i==4:
                Q((v,-.69,1.114),(.468,.453,.479),m,.055)
                star(v,-.928,1.114,.159,'white',True)
            if i==5:
                C((v,-.69,.937),.194,.197,.093,'wood')
                C((v,-.69,1.11),.046,.048,.314,'wood')
                C((v,-.69,1.307),.246,.155,.278,m)
            if i==6:
                C((v,-.69,1.052),.07,.157,.375,'light')
                B((v,-.69,1.278),.204,m)
                B((v,-.69,1.462),.067,'red')
finish('comptoirs',(0,-1.95,42,2.52),126)
for snow in [True,False]:
    setup('chantier')
    Q((10,0,-.116),(30,14,.218),'#d6eeff' if snow else '#ffdc92')
    for k in range(8):
        x=k*2.7+1.35
        color=['red','blue','violet'][max(0,k-5)]
        if snow:
            if k>=1:B((x,0,.36),(.526,.51,.408),'white')
            if k>=2:B((x,0,.867),.389,'white')
            if k>=3:B((x,0,1.345),.311,'white')
            if k>=4:
                for d in [-1,1]:B((x+.119*d,-.261,1.429),.039,'dark')
                C((x,-.404,1.357),.068,.011,.259,'terracotta',rot=(pi/2,0,0))
                for j in range(2):B((x,-.383,.811+j*.154),.037,'dark')
            if k>=5:
                C((x,0,1.61),.336,.335,.067,color)
                C((x,0,1.75),.202,.221,.28,color)
                ring(x,0,1.683,.209,.029,'yellow')
                ring(x,0,1.129,.298,.059,color)
        else:
            m=mat('#ebba68',.9,.27,12,bump=.56)
            if k>=1:Q((x,0,.285),(1.18,.87,.57),m,.07)
            if k>=2:
                for u,v,h in [(0,.1,1.083)]+[(u,v,.729) for u in (-.512,.512) for v in (-.365,.365)]:
                    C((x+u,v,h/2),.221,.186,h,m)
                    if k>=3:
                        for a,b,t in around(7,.15):Q((x+u+a,v+b,h+.031),(.096,.096,.134),m,.016,rot=(0,0,t))
            if k>=4:B((x,-.443,.175),(.156,.026,.23),'wood2')
            if k>=5:
                C((x,.1,1.332),.019,.019,.535,'wood')
                Q((x+.14,.1,1.531),(.266,.051,.157),color)
        for j in range(9):
            u,v=random.uniform(-1.28,1.28),random.uniform(-1,1)
            if abs(u)>.83:B((x+u,v,.02),(.066,.065,.044),'white' if snow else 'cream')
    finish('neige' if snow else 'sable',(0,-1.86,21.6,2.52),160)

