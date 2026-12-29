import bpy,sys,os,time; D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D); from cloth import *
bpy.ops.wm.read_factory_settings(use_empty=True); t=time.time(); body(); floor(); R={}
def keep(n,G,closed): R[n]=G; collider(grid_obj(n+'_fest',G[::2,::2],closed),.008); np.savez(os.path.join(D,'stoff2.npz'),**R); print(n,round(time.time()-t),'s',flush=True)
keep('rock',robe(),True); keep('aermel_r',sleeve(ARM_R,'AermelR',.40),True); keep('aermel_l',sleeve(ARM_L,'AermelL',.42),True); keep('mantel',cloak(),False)
