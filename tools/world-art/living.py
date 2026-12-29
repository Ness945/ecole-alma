from studio import *
from math import sin,cos,pi
from PIL import Image
import json
B=ball; Q=box; C=cone; T=tube
folder=out/'living';folder.mkdir(exist_ok=True)
def hoop(x,y,z,r,t,c):
    T([(x+r*cos(a*pi/12),y+r*sin(a*pi/12),z) for a in range(24)],t,c,cyclic=True)
def make(k):
    if k=='easel':
        for s in (-1,1):
            Q((s*.305,0,.81),(.086,.093,1.66),'wood',.025,rot=(0,-s*.235,0))
        Q((0,.17,.698),(.083,.084,1.45),'wood2',.019,rot=(.25,0,0))
        Q((0,-.061,1.04),(1.05,.079,1.05),'light')
        Q((0,-.114,1.04),(.95,.051,.95),'creme2',.012)
        Q((0,-.157,.507),(1.19,.244,.079),'wood')
        for i,col in enumerate(('red','yellow','leaf','blue','violet')):B((-.39+i*.185,-.197,.567),(.068,.056,.031),col)
    if k=='cuisine':
        Q((0,0,.413),(1.57,.733,.813),'mint',.06)
        Q((0,0,.841),(1.66,.814,.082),'cream')
        Q((0,.33,1.11),(1.58,.106,.54),'light')
        Q((0,.281,1.391),(1.66,.267,.082),'wood')
        for i,col in enumerate(['pink','white','sky']):
            C((-.52+i*.27,.276,1.537),.098,.091,.214,col)
            C((-.52+i*.27,.276,1.668),.111,.111,.048,'wood2')
        Q((-.298,-.38,.359),(.796,.066,.519),'creme2')
        Q((-.298,-.422,.354),(.646,.033,.396),'#52677e')
        Q((-.298,-.487,.571),(.586,.078,.054),'gold')
        for x in (-.58,-.34,-.1):B((x,-.406,.72),(.073,.051,.073),'terracotta')
        Q((.464,-.373,.424),(.51,.067,.64),'#abdcca');B((.312,-.427,.601),.044,'wood')
        for x in (-.43,.34):C((x,-.061,.898),.256,.256,.034,'dark')
        C((-.43,-.061,1.019),.189,.216,.213,'terracotta')
        C((-.43,-.061,1.14),.231,.209,.048,'red')
        B((-.43,-.061,1.191),.047,'wood2')
        for s in [-1,1]:Q((-.43+s*.242,-.061,1.056),(.119,.081,.05),'wood2')
    if k=='scope':
        for a in (0,2.1,4.2):
            T([(.49*cos(a),.49*sin(a),.041),(0,0,.942)],.044,'wood')
            B((.49*cos(a),.49*sin(a),.041),.062,'blue2')
        B((0,0,.932),.139,'gold')
        for t,r,l,col in [(.06,.143,1.19,'blue2'),(.391,.193,.552,'blue'),(.634,.21,.115,'gold'),(.698,.179,.037,'sky'),(-.569,.078,.198,'wood2'),(-.23,.155,.05,'gold')]:
            C((t*.817,-t*.25,1.166+t*.522),r,r,l,col,rot=(0,1.02,-.297))
    if k=='swing':
        for d in (-1,1):
            for e in (-1,1):
                Q((d*.87,e*.27,1.01),(.119,.144,2.086),'wood',.039,rot=(e*.265,0,0))
                Q((d*.87,e*.49,.129),(.15,.168,.247),'blue2',.023,rot=(e*.265,0,0))
            Q((d*.87,0,.668),(.16,.836,.077),'light')
            B((d*1.07,0,2.033),.107,'gold')
        Q((0,0,2.029),(2.14,.167,.176),'wood2')
        for x in [-.44,.44]:B((x,0,1.977),.086,'gold')
    if k=='seat':
        Q((0,0,0),(.986,.437,.086),'terracotta',.036)
        for x in [-.44,.44]:B((x,0,.052),.056,'gold')
    if k=='jump':
        for i in range(8):
            a=i*pi/4;C((.711*cos(a),.711*sin(a),.164),.051,.045,.328,'blue2')
        C((0,0,.329),.812,.812,.062,'#445672',seg=64)
        hoop(0,0,.359,.795,.09,'mint');hoop(0,0,.364,.594,.016,'yellow')
        for i in range(12):
            a=i*pi/6;B((.796*cos(a),.796*sin(a),.427),(.065,.065,.028),'yellow')
    if k=='feeder':
        C((0,0,.082),.273,.213,.16,'wood2');C((0,0,.653),.082,.071,1.22,'wood')
        Q((0,0,1.115),(1.005,.701,.094),'light')
        for d in (-1,1):
            for e in (-1,1):Q((d*.373,e*.244,1.376),(.058,.058,.452),'cream')
            Q((d*.269,0,1.698),(.669,.818,.1),'terracotta',.03,rot=(0,d*.482,0))
            Q((d*.481,0,1.191),(.054,.667,.128),'wood')
        props.flower("marguerite",at=(.21,-.13,0))
    if k=='duvet':
        Q((0,-.294,.579),(1.041,1.055,.231),mat("#8fb8ee",.92,.1,18),.106)
        Q((0,.198,.625),(1.039,.181,.185),'creme2',.08)
        for x,y in [(-.32,.014),(.14,-.066),(.36,-.414),(-.116,-.344),(-.292,-.622),(.143,-.652)]:
            for i in range(5):B((x+.036*cos(i*1.257),y+.036*sin(i*1.257),.699),(.038,.019,.012),'white',rot=(0,0,i*1.257))
            B((x,y,.705),.021,'yellow')
    if k=='tank':
        for z in (.054,.722):Q((0,0,z),(1.128,.614,.099),'wood')
        Q((0,0,.394),(1.063,.542,.613),mat('sky',.1,.05,alpha=.27),.03)
        Q((0,.236,.361),(1.05,.05,.534),'blue')
        for x in (-.421,.397):T([(x,0,.075),(x-.035,0,.288),(x+.046,0,.481)],.033,'leaf3')
        for i in range(11):B((i*.094-.47,-.103,.106),(.073,.094,.051),'stone')
    if k in ('fin','coral'):
        B((.026,0,0),(.146,.075,.096),'gold' if k=='fin' else 'rose')
        for d in (-1,1):B((-.125,0,d*.035),(.064,.037,.041),'terracotta' if k=='fin' else 'pink',rot=(0,d*.635,0))
        B((.1,-.068,.036),.023,'dark');B((.096,-.085,.045),.009,'white')
    if k=='bird':
        B((0,0,.133),(.199,.127,.135),'#408ca7');B((.123,0,.256),.126,'sky')
        B((.181,-.096,.288),.026,'dark')
        B((.257,0,.249),(.069,.043,.027),'gold')
        B((-.042,-.11,.146),(.133,.041,.086),'blue2',rot=(0,.26,0))
        B((-.197,0,.176),(.115,.046,.048),'blue2',rot=(0,.488,0))
names='easel cuisine scope swing seat jump feeder duvet tank fin coral bird'.split()
for k in names:
    if (folder/(k+'.png')).exists():continue
    setup(k)
    if k not in ('duvet','seat','fin','coral','bird'):ground_catcher()
    make(k);shot(str(folder/(k+'.png')),-1.34,-2.14,3.55,3.14,160,20)
# Réutiliser la correction des ombres du jeu sans réécrire les anciennes planches.
from pathlib import Path
src=Path(__file__).with_name('pack.py').read_text(encoding="utf-8")
import numpy as np
exec(src[src.index('SHADOW ='):src.index('meta = {}')])
dest=Path(__file__).resolve().parents[2]/'frontend'
atlas=Image.new('RGBA',(1536,1500));x=y=row=0;data={}
for k in names:
    im=clean(Image.open(folder/(k+'.png')));b=im.getchannel("A").point(lambda v:255 if v>5 else 0).getbbox();im=im.crop(b)
    if x+im.width>1536:x=0;y+=row+2;row=0
    data[k]=[x,y,im.width,im.height,214-b[0],342-b[1]]
    atlas.paste(im,(x,y));x+=im.width+2;row=max(row,im.height)
assert y+row<=1500
atlas.crop((0,0,1536,y+row)).save(dest/'assets/world/living.webp',quality=92,method=5)
(dest/'js/living-atlas.js').write_text('export const LIVING='+json.dumps(data)+';\n')
