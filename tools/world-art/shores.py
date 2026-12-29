from treasures import *
def at(fun,x,y,s=1,z=0,a=0):
    before=set(bpy.data.objects);fun()
    root=empty((x,-y,z));root.scale=(s,s,s);root.rotation_euler.z=a
    for ob in set(bpy.data.objects)-before:
        if ob!=root and ob.parent is None and ob.location.z>-100:ob.parent=root
def land(k):
    scene=setup(k);scene.view_settings.exposure={'frost':-.54,'sky':-.45,'grove':-.16,'lagoon':-.28}[k];R=random.Random(k);u=R.uniform;pick=R.choice
    beach=k=='lagoon';snow=k=='frost';sky=k=='sky';forest=k=='grove'
    surface,edge,water={'lagoon':('#ffdb98','#df9850','#43c6c7'),'sky':('#ffe2ec','#de97cc','#938bdc'),'grove':('#98c84e','#997040','#49a6a0'),'frost':('#e2f5ff','#9ed2ec','#67accd')}[k]
    Q((8,-6,-1.45),(50,40,2),mat(water,.42,.3,.7,bump=.18),0)
    for i in range(310):
        x=u(-1,17);y=u(-5,13)
        if .3<x<15.7 and 1<y<11:continue
        B((x,-y,-.452),(u(.04,.31),.027,.012),mat('#fff6fa' if sky else '#b3eee8',.22,.13),seg=12)
    if sky:
        for i in range(135):B((u(-1,17),-u(-5,13),-.81),(u(.45,1.52),u(.52,1.1),u(.38,.95)),pick(['#efd7ff','#fce0fb','#d5d9ff']),seg=22)
    for j in range(3):
        m=.22*j
        pts=[(.25+m,-1.13-m),(1.4,-.54-m),(4,-.68-m),(6,-.38-m),(9,-.73-m),(13,-.45-m),(15.1,-.75-m),(15.9-m,-1.7),(15.79-m,-4),(16.1-m,-6),(15.73-m,-8),(15.9-m,-10.7),(15-m,-11.72+m),(12,-11.89+m),(9,-11.63+m),(6,-12.1+m),(2,-11.74+m),(.2+m,-11.43+m),(.0+m,-8.16),(.23+m,-5)]
        flat(pts,-.61+j*.17,.27,[mat('white',.27,.1),mat(edge,.79,.13,4),mat(surface,.93,.14,1.8,bump=.27)][j],.115)
    if forest:
        for i in range(15):
            x=i*1.17
            at(props.arbre,x,u(-1.6,.01),u(.79,1.18),-.48,u(-.6,.6)) if i%3==0 else foliage((x,0,.49),(1.3,1.1,1.34),props.leaves("leaf","leaf2","leaf3"),290,.24,R)
    if snow:
        for i in range(16):
            x=u(-1,17);z=u(1.7,4.2);y=u(1.4,4.6)
            C((x,y,z/2-.49),z*.7,.07,z,pick(['#849bb9','#9eb6d6','#b6c8ed']),seg=8,bevel=.13)
            C((x,y,z*.81-.48),z*.3,.044,z*.4,'white',seg=8,bevel=.09)
    if beach:
        for x,y in [(2,-2.5),(10,-2.2),(15,-1.2)]:
            B((x,-y,-.48),(1.34,.73,.22),'cream')
            at(palm,x,y,.8,-.3)
    if sky:
        for j,c in enumerate(['rose','#ffa75b','yellow','mint','sky','lilac']):
            r=3.48-.184*j;T([(8+r*cos(i*pi/26),1,-.29+r*sin(i*pi/26)) for i in range(27)],.124,c)
    for i in range(35):
        x=i*.49
        B((x,-1.36,u(-.09,.05)),(.54,.44,u(.13,.41)),pick(['leaf2','leaf','leaf3'] if forest else ['white',surface,edge]),seg=20)
    for i in range(12):
        x=.84+1.28*i
        if sky:
            for j in range(5): B((x+u(-.45,.45),-1.09,u(.04,.43)),(.55,.53,u(.4,.8)),'white')
            if i%3==0:star(x,-1.41,1.31,.29,lit('gold'),True)
        elif snow:at(pine,x,1.1,u(.73,1.38)) if i not in (2,9) else at(lambda:cottage('cabin'),x,1.28,1.15)
        elif forest:
            if i in (2,10):at(lambda:cottage('mushome'),x,1.31,1.19)
            elif i%2:at(props.champignons,x,1.42,u(.72,1.22))
            else:at(props.massif,x,1.29,.69)
        elif i%3==0:at(palm,x,1.38,u(1,1.37))
        elif i==5:at(lambda:cottage('beacon'),x,1.17,1.23)
    for i in range(65):
        x=pick([u(.16,.88),u(15.15,15.87)]);y=u(1.53,11.38)
        B((x,-y,.018),(u(.19,.42),u(.25,.55),u(.15,.43)),pick(['leaf','leaf2','leaf3'] if forest else ['white',surface,'#f8b8cd'] if sky else ['stone','stone2','cream'] if beach else ['white','sky']),seg=18)
        if i%9==0 and snow:at(pine,x,y,.72)
        if i%6==0 and forest:at(props.champignons,x,y,.92)
    for i in range(17):
        x=8+1.12*sin(i*.36)
        C((x,-(10.73-i*.54),.018+.009*(i%2)),.36,.34,.047,mat(pick(['#f8e4c4','#f2dabc'] if beach or forest else ['white',edge]),.88,.12,6),rot=(0,0,i),seg=8,bevel=.019).scale.y=.69
    for i in range(550):
        x=u(1,15);y=u(1.9,10.96);s=u(.016,.054)
        if abs(x-8-1.12*sin((10.73-y)/.54*.36))<.44:continue
        if i%16==0 and forest:props.flower(pick(['marguerite','coquelicot','bleuet']),at=(x,-y,0),s=.42)
        elif i%18==0 and (sky or beach):star(x,-y,.009,u(.048,.106),pick(['cream','white','pink','gold']))
        elif i%18==0 and snow:
            for j in range(3):C((x+j*.067,-y,.067),.049,.021,u(.099,.222),'sky',seg=6)
        else:B((x,-y,.003),(s*1.64,s,s*.45),pick([surface,edge,'cream' if beach or forest else 'white']),seg=10)
    save('ile-'+k,(0,-2.5,16,10.3),126,16)
for k in sys.argv[2:]:land(k)

