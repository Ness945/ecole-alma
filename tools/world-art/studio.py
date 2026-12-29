import sys,os,math,random
from lib import *
import lib,props,places
from pathlib import Path
out=Path(sys.argv[1]).absolute()
out.mkdir(exist_ok=True,parents=True)
def setup(seed):
    scene=reset(); lib._m.clear();random.seed(seed);props.R.seed(5);places.R.seed(11)
    pref=bpy.context.preferences.addons['cycles'].preferences
    try:
        pref.compute_device_type='CUDA';pref.get_devices()
        for d in pref.devices:d.use=d.type=='CUDA'
        if any(d.use for d in pref.devices): scene.cycles.device='GPU'
    except Exception as e: print(e)
    print('DEVICE',scene.cycles.device,flush=True)
    return scene
def save(name,box,ppu=120,n=16):
    shot(str(out/(name+'.png')),*box,ppu,n)
    print('DONE',name,flush=True)
if __name__=="__main__":
    for kind in sys.argv[2:]:
        import wide
        scene=setup(kind)
        if kind=='garden':
            scene.render.film_transparent=False
            wide.SLABS.extend([(9.5,12.05+i*.66,.45) for i in range(1,7)]+[(11.9+i*.69,7.2+.22*i+.4*math.sin(i*.65),.37) for i in range(12)])
            wide.garden(None)
            save('grand-jardin',(0,-2.5,22,12.9),135,20)
        else:
            wide.room(kind)
            save('grande-'+kind,(-.6,-2.45,15.2,6.75),145,18)
