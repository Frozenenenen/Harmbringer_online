"""Figures from smoothly melted shapes (signed distances) plus sharp-edged gear; colour and soft shadow per vertex."""
import json, struct
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
V=lambda *a: np.array(a,float)
class Body:
    def __init__(s,step=.014,lo=(-.75,-.02,-.55),hi=(.75,2.15,.65)):
        s.h=step; s.lo=V(*lo); n=np.ceil((V(*hi)-s.lo)/step).astype(int)+1; s.n=n
        s.D=np.full(n,9.,np.float32); s.C=np.zeros((*n,3),np.float32); s.B=np.full(n,9.,np.float32); s.X=[s.lo[i]+np.arange(n[i])*step for i in range(3)]
    def _add(s,a,b,fn,col,k,cut=False,col2=None):
        m=k*1.5+.05; i0=np.clip(((np.minimum(a,b)-m-s.lo)/s.h).astype(int),0,s.n-1); i1=np.clip(((np.maximum(a,b)+m-s.lo)/s.h).astype(int)+2,1,s.n); S=tuple(slice(p,q) for p,q in zip(i0,i1))
        P=np.stack(np.meshgrid(*[s.X[i][S[i]] for i in range(3)],indexing='ij'),-1); d=fn(P).astype(np.float32); D=s.D[S]
        if cut:
            h=np.clip(.5-.5*(D+d)/k,0,1) if k else (-d>D)*1.; s.D[S]=(D*(1-h)-d*h+k*h*(1-h)) if k else np.maximum(D,-d)
            if col is not None: w=d<.012; s.C[S][w]=col
            return
        if k: h=np.clip(.5+.5*(D-d)/k,0,1); s.D[S]=D*(1-h)+d*h-k*h*(1-h)
        else: s.D[S]=np.minimum(D,d)
        w=d<s.B[S]; s.B[S]=np.where(w,d,s.B[S]); c=np.broadcast_to(np.array(col(P) if callable(col) else col,np.float32),(*d.shape,3)); s.C[S]=np.where(w[...,None],c,s.C[S])
    def cap(s,a,b,r1,r2,col,k=.02,cut=False):
        a,b=V(*a),V(*b); u=b-a; L=u@u+1e-9
        def f(P): t=np.clip(((P-a)@u)/L,0,1); return np.linalg.norm(P-a-t[...,None]*u,axis=-1)-(r1+(r2-r1)*t)
        r=max(r1,r2); s._add(np.minimum(a,b)-r,np.maximum(a,b)+r,f,col,k,cut)
    def ell(s,c,r,col,k=.02,cut=False,rot=None,fold=None):
        c,r=V(*c),V(*r); R=np.eye(3) if rot is None else rot
        def f(P):
            q=(P-c)@R; a=np.linalg.norm(q/r,axis=-1); b=np.linalg.norm(q/r**2,axis=-1)+1e-9; d=a*(a-1)/b
            return d if fold is None else d+fold(P)
        m=r.max(); s._add(c-m,c+m,f,col,k,cut)
    def box(s,c,r,rd,col,k=.02,cut=False,rot=None):
        c,r=V(*c),V(*r); R=np.eye(3) if rot is None else rot
        def f(P): q=np.abs((P-c)@R)-r; return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-rd
        m=np.linalg.norm(r)+rd; s._add(c-m,c+m,f,col,k,cut)
    def skirt(s,y0,y1,r0,r1,col,k=.01,n=9,amp=.014,cx=0,cz=0,sq=.8,th=.016,open_=0,seed=0):
        """Cloth hanging from y1 (radii r1) down to y0 (radii r0), with folds."""
        def f(P):
            x,y,z=P[...,0]-cx,P[...,1],(P[...,2]-cz)/sq; t=np.clip((y1-y)/(y1-y0),0,1); a=np.arctan2(z,x); r=r1+(r0-r1)*t**.8+amp*t*(np.sin(a*n+seed)+.5*np.sin(a*(n*2-3)+seed*2)); q=np.hypot(x,z)
            d=np.abs(q-r)*.8-th; yy=np.maximum(y0+.02*np.sin(a*5+seed)-y,y-y1); return np.maximum(d,yy)
        R=max(r0,r1)+.05; s._add(V(cx-R,y0-.03,cz-R),V(cx+R,y1,cz+R),f,col,k)
    def ao(s,P,N):
        o=np.zeros(len(P)); w=0
        for i,dd in enumerate((.02,.045,.09,.16)):
            d=map_coordinates(s.D,((P+N*dd-s.lo)/s.h).T,order=1,mode='nearest'); k=.75**i; o+=k*np.clip((dd-d)/dd,0,1); w+=k
        return 1-.75*o/w
    def mesh(s,grime=.12,seed=1):
        v,f,n,_=marching_cubes(s.D,0,spacing=(s.h,)*3); v+=s.lo; f=f[:,::-1] if False else f
        q=np.clip(((v-s.lo)/s.h).round().astype(int),0,s.n-1); G=np.stack(np.gradient(s.D,s.h),-1); nn=np.stack([map_coordinates(G[...,i],((v-s.lo)/s.h).T,order=1,mode='nearest') for i in range(3)],-1); nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
        c=s.C[q[:,0],q[:,1],q[:,2]]*(1+np.random.default_rng(seed).normal(0,.012,(len(v),1))); a=s.ao(v,nn)[:,None]; up=np.clip(nn[:,1:2],0,1); c=c*a*(1+.10*up); c*=1-grime*np.clip(1-v[:,1:2]/.35,0,1)*1.6
        e=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); 
        if (e*nn[f[:,0]]).sum()<0: f=f[:,::-1]
        return v,nn,c,f
class Gear:
    """Sharp-edged parts: flat faces with their own normals."""
    def __init__(s): s.v,s.n,s.c,s.f=[],[],[],[]
    def poly(s,P,col,out=None):
        P=[np.array(p,float) for p in P]; n=np.cross(P[1]-P[0],P[2]-P[0]); n/=np.linalg.norm(n)+1e-12
        if out is not None and n@np.array(out)<0: P=P[::-1]; n=-n
        i=len(s.v); s.v+=P; s.n+=[n]*len(P); s.c+=[np.array(col,float)]*len(P); s.f+=[(i,i+k,i+k+1) for k in range(1,len(P)-1)]
    def lathe(s,o,ax,prof,col,n=14,smooth=True,ridge=0):
        """prof: (along, radius) from base to tip."""
        ax=np.array(ax,float); ax/=np.linalg.norm(ax); t=np.cross(ax,[0,0,1] if abs(ax[2])<.9 else [1,0,0]); t/=np.linalg.norm(t); b=np.cross(ax,t); o=np.array(o,float)
        for (a0,r0),(a1,r1),cc in zip(prof,prof[1:],col if isinstance(col,list) else [col]*99):
            for k in range(n):
                q=[2*np.pi*(k+d)/n for d in (0,1)]; D=[np.cos(w)*t+np.sin(w)*b for w in q]; P=[o+ax*a0+D[0]*r0,o+ax*a0+D[1]*r0,o+ax*a1+D[1]*r1,o+ax*a1+D[0]*r1]; m=(D[0]+D[1])/2*(1 if abs(r1-r0)<abs(a1-a0)*9 else .1)+ax*(r0-r1)/(abs(a1-a0)+1e-6)*.7*np.sign(a1-a0+1e-9)
                if min(r0,r1)<1e-4: P=[p for i,p in enumerate(P) if not (r0<1e-4 and i==1) and not (r1<1e-4 and i==3)]
                i=len(s.v); s.poly(P,cc,m)
                if smooth:
                    for j in range(i,len(s.v)):
                        d=s.v[j]-o; d=d-ax*(d@ax); L=np.linalg.norm(d); d=d/L if L>1e-6 else m*0; sl=(r0-r1)/(abs(a1-a0)+1e-6); w=d*1+ax*sl; s.n[j]=w/(np.linalg.norm(w)+1e-9)
    def bar(s,a,b,r,col,n=6,r2=None): L=np.linalg.norm(np.array(b)-np.array(a)); s.lathe(a,np.array(b)-np.array(a),[(0,0),(1e-4,r),(L,r if r2 is None else r2),(L+1e-4,0)],col,n)
    def blade(s,a,d,side,L,w,t,col,tip=.12):
        a,d,side=map(lambda q:np.array(q,float),(a,d,side)); d/=np.linalg.norm(d); side-=d*(side@d); side/=np.linalg.norm(side); n=np.cross(d,side); W=lambda y,k:a+d*y+side*k
        for o in (-1,1):
            for q in (-1,1): c=np.array(col)*(1.12 if q>0 else .88); s.poly([W(0,0)+n*o*t,W(0,q*w),W(L-tip,q*w*.7),W(L-tip,0)+n*o*t*.7],c,n*o+side*q*.3); s.poly([W(L-tip,q*w*.7),W(L,0),W(L-tip,0)+n*o*t*.7],c,n*o+side*q*.3)
    def mesh(s): return np.array(s.v),np.array(s.n),np.array(s.c),np.array(s.f)
def glb(path,parts,height=None):
    v,n,c,f=[],[],[],[]; k=0
    for a,b,d,e in parts: v.append(a);n.append(b);c.append(d);f.append(e+k);k+=len(a)
    v,n,c,f=map(np.concatenate,(v,n,c,f)); c=np.clip(c/255,0,1)**2.2; P=[v.astype('<f4').tobytes(),n.astype('<f4').tobytes(),np.c_[(c*65535).astype('<u2'),np.full(len(c),65535,'<u2')].astype('<u2').tobytes(),f.astype('<u4').tobytes()]; off=np.r_[0,np.cumsum([len(p) for p in P])]
    j={"asset":{"version":"2.0"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"mesh":0}],"meshes":[{"primitives":[{"attributes":{"POSITION":0,"NORMAL":1,"COLOR_0":2},"indices":3,"material":0}]}],"materials":[{"pbrMetallicRoughness":{"metallicFactor":0,"roughnessFactor":.72}}],
     "accessors":[{"bufferView":0,"componentType":5126,"count":len(v),"type":"VEC3","min":v.min(0).tolist(),"max":v.max(0).tolist()},{"bufferView":1,"componentType":5126,"count":len(v),"type":"VEC3"},{"bufferView":2,"componentType":5123,"normalized":True,"count":len(v),"type":"VEC4"},{"bufferView":3,"componentType":5125,"count":int(f.size),"type":"SCALAR"}],
     "bufferViews":[{"buffer":0,"byteOffset":int(off[i]),"byteLength":len(p)} for i,p in enumerate(P)],"buffers":[{"byteLength":int(off[-1])}]}
    t=json.dumps(j).encode(); t+=b' '*(-len(t)%4); b=b''.join(P); open(path,'wb').write(struct.pack('<III',0x46546C67,2,28+len(t)+len(b))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(b),0x4E4942)+b); print(path,len(f),'Dreiecke',(28+len(t)+len(b))//1024,'KB')
def rot(ax,deg):
    a=np.radians(deg); c,s=np.cos(a),np.sin(a); return {'x':np.array([[1,0,0],[0,c,-s],[0,s,c]]),'y':np.array([[c,0,s],[0,1,0],[-s,0,c]]),'z':np.array([[c,-s,0],[s,c,0],[0,0,1]])}[ax]
