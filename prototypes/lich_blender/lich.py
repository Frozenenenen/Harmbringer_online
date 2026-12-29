"""Whole figure: sculpted parts plus dressed cloth. Saves lich_hoch.blend and pictures."""
import bpy,sys,os,time; D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D); import shot
from parts import *; from dress import dress
bpy.ops.wm.read_factory_settings(use_empty=True); shot.studio(); m=shot.pewter(); dark=shot.pewter(.115,.46,.52); t=time.time()
S=(-.42,-.26); HR=rot(5,0,-9); HS=.0128; HC=V(-.004,-.050,1.850)
skull_clay(.10).mesh('Kopf',m,(HR,HS,HC)); sk2=skull_clay(.13,.1,3); sk2.mesh('Stabschaedel',m,(rot(-6,0,-14),.0098,(S[0],S[1]-.004,2.03))); sk2.mesh('Bodenschaedel',m,(rot(-14,24,38),.0085,(.27,-.335,.112)))
sk2.mesh('Schnallenschaedel',m,(rot(-4),.00255,(0,-.131,1.112))); crown(m,HC+HR@V(0,.010,.066),.094,.108,HR); torso(m); belt(m); staff(m,*S); hand_staff(m,(*S,1.40),(-.36,-.215,1.39)); hand_open(m,(.20,-.22,1.21),(-.55,-.45,-.45),(-.1,-.75,.6),flip=-1); base(m); amulet(m); print('Teile',time.time()-t,flush=True)
dress(D,dark); print('Stoff',time.time()-t,flush=True); bpy.ops.wm.save_as_mainfile(filepath=os.path.join(D,'lich_hoch.blend'))
P=dict(a=dict(yaw=0),b=dict(yaw=35),c=dict(yaw=180),d=dict(look=(0,-.03,1.75),dist=2.6,yaw=-10),e=dict(look=(.0,-.2,1.25),dist=2.4,yaw=15),f=dict(look=(0,-.2,.25),dist=2.6,yaw=8,elev=20))
for k in (sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'abcdef'): shot.shot(os.path.join(D,f'l_{k}.jpg'),**P[k])
print('fertig',time.time()-t)
