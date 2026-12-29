from treasures import *
for name,c in [('lagoon','#ffe2ed'),('sky','gold'),('grove','#ff9618'),('frost','sky')]:
    setup(name)
    if name=='sky':star(0,0,.32,.334,mat('yellow',.23,.03,emit=.29,metal=.28),True)
    elif name=='lagoon':B((0,0,.255),.237,mat(c,.14,.01,metal=.24))
    else:
        C((0,0,.19),.008,.215,.334,mat(c,.1,.02,metal=.19),seg=6)
        C((0,0,.447),.215,.077,.187,mat(c,.15,.03,emit=.13),seg=6)
    save('gem-'+name,(-.5,-.75,1,1),160,16)
    (out/('gem-'+name+'.txt')).write_text('80 120')
