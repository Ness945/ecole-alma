from studio import *
from math import sin,cos,pi
tau=2*pi
B=ball; C=cone; Q=box; T=tube
lit=lambda c:mat(c,.24,.02,emit=.5)
def ring(x,y,z,r,t,c,rot=(0,0,0)):
    return T([(x+r*cos(i*tau/16),y+r*sin(i*tau/16),z) for i in range(16)],t,c,cyclic=True)
def around(n,r):
    for i in range(n):
        a=i*tau/n;yield r*cos(a),r*sin(a),a
def face(y,z,s=1):
    for d in (-1,1):
        x=.124*d*s
        B((x,y,z),(.041*s,.026*s,.053*s),mat("#392434",.2,0))
        B((x-.013*s,y-.024*s,z+.022*s),.013*s,lit('white'))
        B((x*1.5,y+.022*s,z-.062*s),(.047*s,.018*s,.024*s),'pink')
    T([(-.045*s,y-.02*s,z-.047*s),(0,y-.023*s,z-.072*s),(.045*s,y-.02*s,z-.047*s)],.009*s,'dark')
def star(x,y,z,r,col,up=False):
    a=flat([((r if i%2==0 else .52*r)*cos(pi/2+i*pi/5),(r if i%2==0 else .52*r)*sin(pi/2+i*pi/5)) for i in range(10)],0,.1*r*2,col,.03)
    a.location=(x,y,z);a.rotation_euler.x=1.28 if up else 0
def pet(k):
    col={'cat':'#a18ae3','panda':'white','bear':'white','penguin':'#44678b','duck':'yellow','owl':'#b47547','bee':'yellow'}[k]
    dark='#40334b' if k=='panda' else col
    bird=k in ('duck','owl','penguin')
    B((0,0,.33),(.32,.276,.34),col);B((0,-.116,.31),(.26,.205,.26),'cream')
    for d in (-1,1):
        B((.18*d,-.15,.095),(.139,.175,.094),'gold' if bird else dark)
        B((.304*d,-.085,.325),(.113,.14,.196),dark,rot=(.3,-.48*d,0))
        if k in ('bear','panda'):
            B((d*.295,.01,.95),(.14,.085,.139),dark);B((d*.295,-.055,.95),(.08,.03,.075),'pink')
        if k in ('cat','owl'):
            C((d*.245,0,.977),.16,.025,.278,col,rot=(.04,d*.3,0),seg=12)
            B((d*.259,-.087,.985),(.061,.035,.092),'pink',rot=(0,.32*d,0))
        if k=='bee':
            B((d*.33,.12,.56),(.22,.064,.30),'sky',rot=(0,.8*d,0))
            T([(d*.16,.01,.92),(d*.185,.01,1.1),(d*.24,.01,1.16)],.016,'dark');B((d*.24,.01,1.16),.046,'dark')
    B((0,0,.758),(.401,.338,.338),col)
    if k in ('penguin','owl','panda'):
        for d in (-1,1):B((d*.144,-.26,.777),(.15,.102,.164),'#564b63' if k=='panda' else 'white',rot=(0,.32*d,0))
    y=-.361 if k in ('penguin','owl','panda') else -.316
    face(y,.826,1.14)
    if bird:B((0,-.357,.735),(.102,.102,.054),'#ff912b')
    elif k!='bee':B((0,-.365,.77),(.043,.024,.029),'dark')
    if k=='bee':
        for z in (.22,.42):ring(0,0,z,.297,.044,'dark')
    else:
        ring(0,0,.526,.272,.048,'rose' if k!='duck' else 'blue')
        for d in (-1,1):B((d*.07,-.31,.538),(.079,.045,.055),'rose',rot=(0,d*.25,0))
        B((0,-.352,.54),.039,'gold')
    if k=='cat':T([(.2,.07,.17),(.51,.04,.16),(.57,.03,.38),(.51,.02,.43)],.062,col);B((.51,.02,.43),.063,'white')
    if k=='duck':B((0,.03,1.09),(.046,.08,.102),'yellow',rot=(0,.4,0))
def pine():
    C((0,0,.27),.13,.089,.54,'wood')
    for i in range(3):
        z=.71+i*.32;r=.60-.119*i
        C((0,0,z),r,.022,.85,'#328373',bevel=.075)
        C((0,0,z+.118),r*.817,.012,.697,'#f1faff',bevel=.063)
        for x,y,a in around(11,r*.69): B((x,y,z-.162),(.105,.095,.075),'white',seg=14)
def palm():
    for i in range(10):C((.11*sin(i*.36),0,.085+i*.156),.107,.145,.2,'#ac6742',rot=(0,.22*cos(i*.36),0))
    for i in range(11):
        a=i*2.4;rot=empty((0,0,1.58));rot.rotation_euler.z=a
        h=.19+.12*(i%3)
        T([(0,0,0),(.38,0,h),(.88,0,h-.3)],.026,'leaf2',parent=rot)
        for j in range(8):
            t=(j+.5)/8
            for d in (-1,1):
                B((t*.84,.081*d,h*sin(t*pi)-.11*t),(.195,.08,.028),['#509c48','leaf3','leaf'][i%3],rot=(0,t*1.7-.58,d*.63),parent=rot,seg=16)
    for x,y,a in around(4,.158):B((x,y,1.496),.145,'wood2')
def cottage(k):
    if k=='igloo':
        B((0,0,.04),(.78,.69,.74),'#deefff')
        for j in range(5):
            r=.76*cos(.13+j*.26)
            for x,y,a in around(16,r):
                Q((x,y,.11+.136*j),(.1,r*.39,.148),'white' if int(a*3+j)%3 else '#e4f6ff',.021,rot=(0,.14+j*.24,a+j*.19))
        for i in range(9):
            a=pi*i/8;Q((.273*cos(a),-.681,.068+.276*sin(a)),(.156,.341,.118),'sky',.025,rot=(0,-a,0))
        B((0,-.79,.084),(.207,.036,.223),'blue2');return
    if k=='cabin':
        for i in range(7):Q((0,0,.075+i*.145),(1.39+i%2*.08,1.06,.153),'wood' if i%2 else '#cd8850',.043)
        for d in (-1,1):
            for z,c in [(1.26,'terracotta'),(1.37,'white')]:Q((d*.397,0,z),(1.02,1.34,.145),c,.054,rot=(0,d*.6,0))
        Q((.42,.22,1.54),(.24,.23,.69),'terra2');Q((.42,.22,1.9),(.3,.3,.1),'white')
        Q((0,-.55,.395),(.355,.09,.79),'blue2',.04)
        for d in (-1,1):
            Q((d*.448,-.557,.593),(.32,.075,.36),lit('yellow'))
            for w,h in ((.035,.417),(.372,.035)):Q((d*.448,-.605,.59),(w,.045,h),'white')
            Q((d*.448,-.61,.39),(.41,.14,.062),'white')
        B((.114,-.602,.36),.035,'gold');return
    if k=='beacon':
        for i in range(5): C((0,0,.15+i*.298),.39-i*.031,.36-i*.031,.3,'white' if i%2 else 'red')
        C((0,0,1.51),.405,.405,.095,'blue2');C((0,0,1.73),.244,.244,.36,lit('yellow'))
        for x,y,a in around(8,.248):C((x,y,1.73),.023,.023,.37,'blue2')
        C((0,0,1.988),.357,.042,.24,'red');B((0,0,2.14),.054,'gold')
        for i in range(2):B((0,-.34+i*.063,.45+i*.605),(.088,.032,.105),'blue2')
        return
    mushroom=k=='mushome'
    C((0,0,.49),.493,.35,.98,'cream' if not k=='tower' else '#eca2bf')
    if mushroom:
        B((0,0,1),(.792,.737,.506),'red')
        for x,y,a in around(9,.552):B((x,y,1.338),(.108,.105,.068),'white',rot=(0,.66,a))
        B((0,0,1.49),(.13,.13,.04),'white')
    else:
        C((0,0,1.355),.606,.034,.93,'violet' if k=='tower' else 'terra2')
        B((0,0,1.84),.078,'gold')
    Q((0,-.451,.234),(.244,.085,.443),'wood2',.045);B((0,-.445,.432),(.12,.046,.128),'wood2')
    B((.069,-.505,.224),.031,'gold')
    for d in (-1,1):
        B((d*.27,-.32,.596),(.123,.078,.125),'wood');B((d*.281,-.353,.605),(.095,.078,.095),lit('yellow'))
        props.flower('marguerite',at=(d*.41,-.36,0),s=.59)
    if k=='mill':
        for i in range(4):
            a=.57+i*pi/2
            Q((.37*sin(a),-.642,1.115+.37*cos(a)),(.137,.061,.74),'light',.021,rot=(0,a,0))
            Q((.479*sin(a),-.68,1.115+.479*cos(a)),(.11,.03,.472),'white',.012,rot=(0,a,0))
        B((0,-.665,1.115),.106,'gold')
def build(k):
    if k in ['cat','panda','bear','duck','owl','penguin','bee']:pet(k)
    elif k in ['igloo','cabin','tower','beacon','mill','mushome']:cottage(k)
    elif k=='fir':pine()
    elif k=='palm':palm()
    else:others(k)
def render(keys):
    for k in keys:
        scene=setup(k);ground_catcher()
        build(k)
        save(k,(-1.32,-2.14,3.15,3.05),160,19)
        (out/(k+'.txt')).write_text('211.2 342.4')
if __name__=='__main__' and sys.argv[2]=='first':render('cat panda bear duck owl penguin bee igloo cabin tower beacon mill mushome fir palm'.split())
def others(k):
    if k=='shell':
        for i in range(-4,5):
            a=i*.282;B((.214*sin(a),.214*cos(a)-.13,.088),(.063,.233,.087),'#ffb294' if i%2 else '#ffdbbf',rot=(.14,0,-a))
        B((0,-.18,.181),.115,mat('#fff6ef',.19,.02,metal=.12))
    elif k=='starfish':
        star(0,0,.013,.446,'#fc764e')
        for x,y,a in around(5,.26):B((-y,x,.109),.027,'cream')
        B((0,0,.102),(.172,.172,.07),'#ff9569')
    elif k=='buoy':
        ring(0,0,.134,.366,.138,'red')
        for j in range(4):
            a=j*pi/2;T([(.366*cos(a+i*.11),.366*sin(a+i*.11),.134) for i in range(-2,3)],.141,'white')
        ring(0,0,.136,.514,.017,'cream')
    elif k=='boat':
        B((0,0,.188),(.674,.311,.209),'red')
        B((0,0,.261),(.69,.324,.136),'white')
        B((0,0,.336),(.625,.263,.077),'light')
        C((0,0,.879),.032,.023,1.1,'wood2')
        for d,c in ((1,'yellow'),(-1,'sky')):
            obj=flat([(d*.055,.476),(d*.569,.476),(d*.055,1.247 if d<0 else 1.058)],0,.049,c,.023);obj.rotation_euler.x=pi/2
        Q((.105,0,1.378),(.223,.037,.134),'rose',.024)
        for x in (-.263,0,.263):B((x,-.309,.27),.052,'blue2')
    elif k=='umbrella':
        C((0,0,.049),.25,.214,.094,'white');C((0,0,.694),.041,.039,1.39,'wood')
        for i in range(12):
            a=i*pi/6;c='terracotta' if i%2 else 'creme2'
            ob=flat([(0,0),(.84,-.228),(.88,0),(.84,.228)],0,.061,c,.022);ob.rotation_euler=(0,.411,a);ob.location.z=1.44
            B((.76*cos(a),.76*sin(a),1.142),(.088,.219,.1),c,rot=(0,0,a))
        B((0,0,1.52),.082,'gold')
    elif k=='castle':
        m=mat('#ebba68',.9,.27,12,bump=.56)
        Q((0,0,.285),(1.11,.837,.57),m,.07)
        for x,y,h in [(0,.1,1.083)]+[(x,y,.729) for x in (-.492,.492) for y in (-.365,.365)]:
            C((x,y,h/2),.221,.186,h,m)
            for a,b,t in around(7,.15):Q((x+a,y+b,h+.031),(.096,.096,.134),m,.016,rot=(0,0,t))
        B((0,-.425,.175),(.156,.026,.23),'wood2');C((0,.1,1.332),.019,.019,.535,'wood');Q((.14,.1,1.531),(.266,.051,.157),'red')
    elif k in ('chest','gift'):
        gift=k=='gift';a='rose' if gift else 'wood2';b='pink' if gift else 'wood'
        Q((0,0,.247),(.919,.632,.494),a,.047);Q((0,0,.553),(.977,.664,.185),b,.05)
        if gift:
            Q((0,0,.323),(.141,.677,.669),'yellow');Q((0,0,.323),(.984,.124,.669),'yellow')
            for d in (-1,1):B((d*.127,0,.73),(.16,.078,.073),'gold',rot=(0,-d*.494,0))
            B((0,0,.706),.094,'yellow')
        else:
            B((0,0,.591),(.47,.33,.222),b)
            for d in (-1,1):Q((d*.315,0,.36),(.074,.676,.737),'gold')
            Q((0,-.346,.451),(.186,.054,.21),'yellow');B((0,-.38,.47),.043,'dark')
    elif k in ('acorn','berry','pumpkin'):
        pumpkin=k=='pumpkin'
        if pumpkin:
            for x,y,a in around(9,.197):B((x,y,.341),(.279,.172,.33),'#f68627',rot=(0,0,a))
            for d in (-1,1):B((d*.135,-.421,.419),(.06,.046,.069),lit('yellow'))
            T([(-.15,-.422,.28),(0,-.464,.218),(.15,-.426,.28)],.022,lit('gold'))
        elif k=='acorn':
            B((0,0,.314),(.266,.266,.319),'wood');B((0,0,.53),(.315,.315,.17),'wood2')
            for x,y,a in around(16,.269):B((x,y,.548),.054,'wood')
            face(-.248,.323,.86)
        else:
            lathe([(.014,.054),(.15,.077),(.46,.395),(.417,.676),(.25,.758),(.014,.74)],'red')
            for j in range(3):
                for x,y,a in around(11,.252+j*.07):B((x,y,.22+j*.148),(.013,.013,.026),'yellow')
            for x,y,a in around(6,.165):B((x,y,.74),(.184,.07,.029),'leaf2',rot=(0,.2,a))
        C((0,0,.776),.054,.031,.236,'leaf2' if k=='berry' else 'wood2',rot=(0,.3,0))
    elif k=='snail':
        B((0,0,.121),(.497,.176,.129),'yellow');B((-.111,.015,.382),(.301,.237,.309),'blue')
        T([(-.111+.007*i*cos(i*.391),-.216,.395+.007*i*sin(i*.391)) for i in range(36)],.024,'sky')
        B((.33,0,.32),(.151,.167,.224),'yellow')
        for x in (.238,.418):C((x,0,.569),.02,.022,.237,'gold');B((x,0,.685),.085,'white');B((x,-.07,.711),.039,'dark')
    elif k=='hive':
        for i in range(7):
            r=.315+.19*sin((i+1)*pi/8);C((0,0,.085+i*.132),r,r-.012,.167,'#e79526' if i%2 else 'gold',bevel=.067)
        B((0,-.474,.374),(.137,.052,.152),'wood2');props.flower('marguerite',at=(.238,-.43,0))
    elif k=='tent':
        for d in (-1,1):
            Q((d*.414,0,.53),(1.341,1.13,.069),'#ea784c',.033,rot=(0,d*.894,0))
            T([(d*.83,-.588,.02),(-d*.104,-.589,1.191)],.042,'light')
        ob=flat([(-.78,0),(.78,0),(0,1.01)],0,.022,'yellow');ob.rotation_euler.x=pi/2;ob.location.y=-.54
        ob=flat([(-.35,0),(.35,0),(0,.728)],0,.022,'wood2');ob.rotation_euler.x=pi/2;ob.location.y=-.58
    elif k=='fire':
        for x,y,a in around(10,.47):B((x,y,.084),(.12,.144,.093),'stone2')
        for i in range(5):C((0,0,.19),.086,.086,.847,'wood2',rot=(0,1.58,i*.63))
        for x,y,a in around(6,.156):B((x,y,.444),(.127,.128,.31),lit('#ff7122'),rot=(0,.31,a))
        B((0,0,.519),(.143,.15,.41),lit('yellow'))
    elif k=='oak':
        C((0,0,.54),.167,.109,1.08,'wood')
        foliage((0,0,1.419),(.818,.754,.78),props.leaves('leaf','leaf3','leaf2'),750,.145,random.Random(12))
        for x,y,a in around(12,.81):B((x,y,1.439),.109,'red')
        for x,y,a in around(8,.587):B((x,y,1.987),.113,'red')
    else:more(k)
if __name__=='__main__' and sys.argv[2]=='second':render('shell starfish buoy boat umbrella castle chest acorn berry pumpkin snail hive tent fire oak gift'.split())
def more(k):
    if k=='snowman':
        B((0,0,.395),(.48,.45,.418),'white');B((0,0,.989),.364,'white')
        ring(0,0,.739,.306,.075,'red');Q((.171,-.357,.617),(.127,.079,.394),'red',.028,rot=(0,-.331,0))
        face(-.333,1.067);C((0,-.444,.991),.069,.008,.287,'terracotta',rot=(pi/2,0,0))
        for i in range(2):B((0,-.445,.315+i*.212),.041,'dark')
        C((0,0,1.307),.356,.357,.057,'blue2');C((0,0,1.463),.201,.225,.296,'blue2');ring(0,0,1.383,.204,.03,'gold')
    elif k=='ice':
        for i in range(-2,3):
            C((i*.19,0,.465),.148,.168,.96-abs(i)*.163,lit('sky' if i%2 else '#66cedf'),rot=(0,i*.173,0),seg=6)
            C((i*.265,0,1.031-abs(i)*.077),.168,.008,.217,lit('white'),rot=(0,i*.173,0),seg=6)
    elif k=='sled':
        for y in (-.269,.269):
            T([(-.584,y,.055),(.553,y,.055),(.701,y,.17),(.63,y,.281),(.534,y,.248)],.046,'red')
            for x in (-.444,.385):Q((x,y,.191),(.078,.079,.28),'blue')
        for i in range(5):Q((-.064,i*.139-.28,.324),(1.132,.125,.076),'light' if i%2 else 'wood')
    elif k=='moon':
        pts=[(.419*cos(a),.419*sin(a)) for a in [1.01+i*.21 for i in range(21)]]
        pts += [(.169+.363*cos(a),.363*sin(a)) for a in [4.78-i*.158 for i in range(21)]]
        ob=flat(pts,0,.16,lit('yellow'),.035);ob.rotation_euler.x=1.28;ob.location.z=.473
        star(.191,-.062,.598,.14,'pink',True);B((0,0,.078),(.351,.191,.081),'lilac')
    elif k=='cloud':
        for i in range(-2,3):B((i*.174,0,.194+.032*(2-abs(i))),(.218,.23,.186+.094*(2-abs(i))),'white')
        face(-.221,.367,1.09)
    elif k=='planet':
        B((0,0,.432),.397,mat('#9872dc',.32,.27,2))
        for z,r,c in [(.42,.398,'pink'),(.477,.394,'cream'),(.58,.373,'lilac'),(.28,.366,'sky')]:ring(0,0,z,r,.021,c)
        T([(.589*cos(i*tau/24),.589*sin(i*tau/24),.432+.191*cos(i*tau/24)) for i in range(24)],.053,'yellow',cyclic=True)
    elif k=='rocket':
        lathe([(.01,.17),(.282,.221),(.41,.718),(.35,1.053),(.178,1.394),(.018,1.592)],'white')
        C((0,0,1.345),.283,.014,.525,'red')
        for x,y,a in around(3,.374):B((x,y,.293),(.14,.079,.356),'red',rot=(0,-.466,a))
        for y,r,c in [(-.358,.195,'blue2'),(-.384,.151,'sky')]:B((0,y,.846),(r,.065,r),c)
        B((-.045,-.444,.913),.035,'white');ring(0,0,.341,.325,.043,'blue')
    elif k=='rainbow':
        for j,c in enumerate(['rose','terracotta','yellow','mint','sky','violet']):
            r=.766-.09*j;T([(r*cos(i*pi/20),0,.111+r*sin(i*pi/20)) for i in range(21)],.052,c)
        for d in (-1,1):
            for i in range(3):B((d*(.326+i*.187),-.054,.118),(.18,.176,.208 if i==1 else .141),'white')
    elif k=='balloon':
        for j in range(12):
            a=j*pi/6;B((.333*cos(a),.333*sin(a),1.389),(.327,.182,.721),['red','cream','gold','sky'][j%4],rot=(0,.062,a))
        B((0,0,1.401),(.435,.429,.716),'red')
        for d in (-1,1):
            for t in (-1,1):T([(.183*d,.142*t,.336),(.333*d,.201*t,.951)],.019,'wood2')
        Q((0,0,.17),(.442,.35,.348),'wood',.066);Q((0,0,.325),(.483,.39,.078),'light')
    elif k=='ufo':
        for x,y,a in around(3,.348):B((x,y,.133),.102,'blue2')
        B((0,0,.345),(.734,.695,.242),'violet');B((0,0,.567),(.434,.432,.341),mat('sky',.17,.01))
        for x,y,a in around(12,.661):B((x,y,.442),.072,lit('yellow'))
        B((-.155,-.28,.756),(.098,.044,.052),'white')
    elif k=='cactus':
        C((0,0,.181),.192,.264,.362,'terracotta');ring(0,0,.349,.26,.038,'cream')
        B((0,0,.589),(.155,.146,.414),'leaf')
        for d in (-1,1):
            T([(0,0,.561),(.22*d,0,.583),(.288*d,0,.829+d*.074)],.078,'leaf2')
            B((.288*d,0,.829+d*.074),.078,'leaf2')
        props.flower('rose',stem=False,at=(0,0,.664),s=.776)
    elif k=='cake':
        C((0,0,.054),.423,.423,.059,'sky')
        for i,c in enumerate(['cream','rose','cream','pink']):C((0,0,.125+i*.074),.339,.339,.082,c)
        for x,y,a in around(10,.269):B((x,y,.408),.062,'white');B((x,y,.464),.041,'red')
        C((0,0,.494),.029,.029,.242,'blue');B((0,0,.666),(.04,.04,.074),lit('yellow'))
    elif k=='piano':
        Q((0,.086,.525),(1.324,.478,1.05),'#754637',.06);Q((0,-.082,.679),(1.377,.606,.129),'wood')
        for i in range(16):
            x=-.6+i*.08;Q((x,-.285,.758),(.075,.214,.047),'white',.008)
            if i%7 not in (2,6):Q((x+.039,-.235,.789),(.046,.124,.058),'dark',.006)
        for d in (-1,1):Q((d*.58,-.288,.314),(.085,.085,.628),'wood2')
        Q((0,0,1.053),(1.369,.503,.072),'light')
    elif k=='radio':
        Q((0,0,.29),(.748,.337,.54),'mint',.079)
        T([(-.203,0,.529),(-.176,0,.656),(.176,0,.656),(.203,0,.529)],.028,'gold')
        for r,y,c in [(.186,-.154,'cream'),(.146,-.179,'blue2'),(.091,-.204,'blue')]:B((-.151,y,.28),(r,.039,r),c)
        Q((.186,-.169,.388),(.221,.063,.087),'cream')
        for x in (.12,.257):B((x,-.191,.206),.058,'gold')
    elif k=='fish':
        for z in (.054,.722):Q((0,0,z),(1.128,.614,.099),'wood')
        Q((0,0,.394),(1.063,.542,.613),mat('sky',.1,.05,alpha=.27),.03)
        Q((0,.236,.361),(1.05,.05,.534),'blue')
        for x in (-.421,.397):T([(x,0,.075),(x-.035,0,.288),(x+.046,0,.481)],.033,'leaf3')
        B((.05,-.09,.391),(.21,.089,.129),'gold');B((.158,-.164,.448),.026,'dark')
        for d in (-1,1):B((-.161,-.089,.394+d*.041),(.093,.043,.053),'terracotta',rot=(0,d*.6,0))
        for i in range(11):B((i*.094-.47,-.103,.106),(.073,.094,.051),'stone')
    elif k=='desk':
        Q((0,0,.622),(1.74,.839,.101),'light',.043)
        for d in (-1,1):
            for e in (-1,1):Q((d*.719,e*.299,.293),(.102,.102,.592),'mint')
            Q((d*.396,-.128,.499),(.774,.538,.16),'mint');B((d*.397,-.409,.502),.042,'gold')
    else: raise ValueError(k)
if __name__=='__main__' and sys.argv[2]=='last':render('snowman ice sled moon cloud planet rocket rainbow balloon ufo cactus cake piano radio fish desk'.split())
