# Layout of the test scene in metres, Unreal axes (x right in the picture, y towards the camera, z up)
import json,sys,struct
import numpy as np
sys.path.insert(0,'/tmp/ue'); from conv import glb,normals,O
rng=np.random.default_rng(1371)
def noise(x,y,s,seed):
    r=np.random.default_rng(seed); g=r.random((64,64)); X=x/s+200;Y=y/s+200; i=np.floor(X).astype(int);j=np.floor(Y).astype(int);f=X-i;h=Y-j;f=f*f*(3-2*f);h=h*h*(3-2*h);G=lambda a,b:g[a%64,b%64]
    return (G(i,j)*(1-f)+G(i+1,j)*f)*(1-h)+(G(i,j+1)*(1-f)+G(i+1,j+1)*f)*h
H=[('m_b_longhouse_d_a',9,-10.5,0),('m_b_barn_d_a',-9.5,-19,18),('m_b_hut_d_a',22.5,-6,-62),('m_b_smithy_d_a',25,-21,-20),('m_b_chapel_d_a',-1,-40,10)]
def flat(x,y): 
    d=np.minimum(np.hypot(x-4,(y+2)*1.15)/19,9)
    for h in H: d=np.minimum(d,np.hypot(x-h[1],y-h[2])/11)
    return np.clip(1.6-d,0,1)
def z(x,y):
    x=np.asarray(x,float);y=np.asarray(y,float); big=(noise(x,y,22,1)-.4)*2.4+(noise(x,y,9,2)-.5)*.7+np.maximum(0,np.hypot(x,y)-45)*.05; f=flat(x,y)
    return big*(1-f)+(noise(x,y,2.6,3)-.5)*.16+(noise(x,y,.9,4)-.5)*.05
def yard(x,y):      # trodden earth
    d=np.hypot((x-6)/15,(y+2)/6.5); p=np.abs(y-1.2-np.sin(x*.12)*2.5)/2.2; p=np.where(x<6,p,9); return np.clip(1.5-np.minimum(d,p)*1.2+(noise(x,y,2,5)-.5)*.9,0,1)
a=np.concatenate([np.arange(-170,-40,5.),np.arange(-40,40,.35),np.arange(40,171,5.)]); X,Y=np.meshgrid(a,a,indexing='ij'); n=len(a); Z=z(X,Y)
w=yard(X,Y); mud=np.clip((noise(X,Y,3.1,6)-.62)*6,0,1)*w; grass=np.clip((noise(X,Y,7,7)-.55)*5,0,1)*(1-w)*.8
P=np.stack([X.ravel(),Z.ravel(),Y.ravel()],1); q=np.arange(n*n).reshape(n,n); A,B,C,D=q[:-1,:-1].ravel(),q[1:,:-1].ravel(),q[1:,1:].ravel(),q[:-1,1:].ravel(); I=np.concatenate([np.stack([A,D,B],1),np.stack([B,D,C],1)]); N=normals(P,I); print('up',N[:,1].min())
col=(np.stack([w,mud,grass,np.ones_like(w)],-1).reshape(-1,4)*255).astype('u1'); glb(O+'m_boden.glb',P,N,np.stack([X.ravel()/4,Y.ravel()/4],1),I,col)
# crossed flame quads, 1 m high, base at 0
p=[];u=[];i=[]
for k in range(3):
    t=k*np.pi/3; c,s=np.cos(t)*.5,np.sin(t)*.5; b=len(p); p+=[[-c,0,-s],[c,0,s],[c,1,s],[-c,1,-s]]; u+=[[0,1],[1,1],[1,0],[0,0]]; i+=[[b,b+1,b+2],[b,b+2,b+3]]
p=np.array(p,float);i=np.array(i); glb(O+'m_flamme.glb',p,normals(p,i),np.array(u,float),i)
T=[]   # single things: mesh,x,y,z,yaw,scale
def put(m,x,y,yaw=0,s=1,dz=0,**k): T.append(dict(m=m,p=[x,y,float(z(x,y))+dz],yaw=yaw,s=s,**k))
for h in H: put(h[0],h[1],h[2],h[3])
# figures: yaw is the direction they look at, 0 = +x
U=[('lich',-9.6,-1.2,8,1.2),('nekromant',-11.8,-3.6,10,1.08),('skelett_a',-3.2,.6,0,1),('skelett_b',-4.6,2.1,-6,1),('skelett_c',-4.3,-1.5,12,1),('skelett_d',-1.35,1.5,-8,1),('skelett_a',-6.3,.7,5,1),('skelett_b',-6.9,3.4,-12,1),('skelett_c',-7.6,2.0,0,1),('skelett_d',-1.7,-1.0,18,1),('ghul_a',-2.9,4.2,-10,1),('ghul_b',-.9,3.5,-22,1.02),('zombie_a',-5.6,-3.2,15,1),('zombie_b',-7.6,-4.4,10,1),('zombie_a',-9.4,3.9,-8,1),('leichenhund',-2.2,2.9,-14,1.1),('leichenhund',-4.9,4.9,-10,1.05),('todesritter',-2.6,-3.0,12,1.12),('bogner',-8.6,-6.0,14,1),('geist',-6.4,-6.4,8,1.05),('geist',-13.0,-6.2,10,1.1),('skelett_b',-13.6,.2,4,1),('skelett_c',-14.4,3.1,-5,1),('zombie_b',-15.2,-1.4,2,1)]
V=[('ritter',1.0,-.9,184,1.05),('stadtwache_a',1.55,1.5,176,1),('stadtwache_b',3.1,.4,182,1),('bauer_a',1.35,3.7,160,1),('bauer_c',.6,-3.1,188,1),('bauer_b',4.0,2.6,172,1),('armbrust',5.0,-1.6,180,1),('armbrust',5.6,3.9,172,1),('priester',6.6,.8,182,1.03),('moench',7.9,-1.0,186,1),('stadtwache_a',2.4,-2.2,186,1),('bauer_b',3.4,-4.3,196,1),('bauer_a',3.0,5.0,168,.98)]
for k,x,y,yaw,s in U+V: put('f_'+k,x,y,yaw+rng.uniform(-6,6),s*rng.uniform(.98,1.03),dz=.15 if k=='geist' else -.01,fig=1)
F=[];L=[]
def fire(x,y,h,w,cd,r,dz=0,n=1): 
    zz=float(z(x,y))+dz
    for k in range(n): F.append([x+rng.uniform(-1,1)*w*.35*(n>1),y+rng.uniform(-1,1)*w*.35*(n>1),zz,rng.uniform(0,180),w*rng.uniform(.75,1.1),h*rng.uniform(.65,1.1),float(rng.random()*9)])
    L.append([x,y,zz+h*.55,cd,r,1,.40,.11,max(4,w*22)])
put('m_k_lagerfeuer_a',8.3,2.6,20,2.0); fire(8.3,2.6,1.9,1.15,60,24,.15,4)
put('m_heuhaufen_a',-1.6,-7.3,30,1.25); fire(-1.6,-7.3,3.0,1.9,110,30,1.9,4)
for k in range(9): 
    b=k*.698; F.append([-1.6+1.05*np.cos(b),-7.3+1.05*np.sin(b),float(z(-1.6,-7.3))+rng.uniform(.5,1.5),rng.uniform(0,180),rng.uniform(.9,1.4),rng.uniform(1.2,2.3),float(rng.random()*9)])
put('m_karren_b',-3.9,-5.6,70,1)
for x,y in [(2.6,-5.4),(6.2,-4.6),(12.0,-4.7),(4.6,6.6),(13.5,3.5),(17.5,-4.5)]:
    T.append(dict(m='fackel',p=[x,y,float(z(x,y))],yaw=0,s=1)); fire(x,y,.62,.34,16,13,1.72,1)
put('m_brunnen_b',12.6,.6,25,1); put('m_k_faesser_a',14.2,-4.2,40,1); put('m_holzstapel_a',4.6,-5.6,4,1.2); put('m_k_karren2_a',15.5,6.5,-30,1); put('m_wegkreuz_a',-19,-3,120,1); put('m_findling_a',-12.5,6.8,20,1.1); put('m_findling_a',-16,-6.5,110,1.3)
for k in range(9): 
    if k not in (3,): put('m_zaun_a',-14+k*2.72,-9.2-.5*np.sin(k),rng.uniform(-6,6),1)
for k in range(8): put('m_zaun_a',8+k*2.72,8.6+.3*np.sin(k*1.3),rng.uniform(-5,5),1)
for m,x,y,s in [('eiche_a',-17,-14,1.15),('eiche_b',18.5,-15.5,1.2),('birke_a',-3.5,-13,1),('birke_b',-13.5,-11.5,1.05),('birke_c',29,1,1),('toteiche_a',-18.5,3.5,1),('eiche_a',1,-22,1.25),('birke_a',31,-12,1.1),('wacholder_a',-11.5,-8.0,1.1),('wacholder_b',-14.5,8.4,1.1),('wacholder_a',-10.2,10.2,1),('busch_a',15.8,-7.6,1.1),('busch_b',2.6,-7,.9)]: put('m_'+m,x,y,rng.uniform(0,360),s)
IN={}
def scatter(kinds,n,r0,r1,ok,s=(.7,1.25),tilt=6):
    a=rng.uniform(0,2*np.pi,n*3); r=np.sqrt(rng.uniform(r0**2,r1**2,n*3)); x=r*np.cos(a); y=r*np.sin(a); m=ok(x,y)
    for h in H: m&=np.hypot(x-h[1],y-h[2])>8.2
    x,y=x[m][:n],y[m][:n]; zz=z(x,y)
    for k in range(len(x)): IN.setdefault('m_'+kinds[rng.integers(len(kinds))],[]).append([round(float(v),3) for v in (x[k],y[k],zz[k]-.03,rng.uniform(0,360),rng.uniform(*s))])
w1=lambda x,y:yard(x,y)
scatter(['heidekraut_a','heidekraut_b'],9000,0,34,lambda x,y:(w1(x,y)<.25)&(noise(x,y,4,8)>.33),(.7,1.4)); scatter(['heidekraut_a','heidekraut_b'],7000,34,75,lambda x,y:noise(x,y,6,8)>.35,(1.2,2.2))
scatter(['gras_a','gras_b','totgras_a'],7000,0,32,lambda x,y:(w1(x,y)<.5)&(noise(x,y,3,9)>.4),(.5,1.2)); scatter(['gras_a','totgras_a'],900,0,18,lambda x,y:(w1(x,y)<.95)&(w1(x,y)>.4),(.3,.6))
scatter(['farn_a','ginster_a'],220,14,45,lambda x,y:w1(x,y)<.1); scatter(['wacholder_a','wacholder_b'],110,24,80,lambda x,y:(y<4)|(x<-20),(.8,1.6)); scatter(['birke_a','birke_b','birke_c','eiche_a','eiche_b'],170,42,110,lambda x,y:(y<-8)&(abs(x+1)>7),(.9,1.6)); scatter(['steine_a'],60,8,45,lambda x,y:w1(x,y)<.4,(.2,.7))
E=[]   # sparks
for x,y,h,n in [(8.3,2.6,5,70),(-1.6,-7.3,9,150)]:
    for k in range(n): t=rng.random()**1.4; E.append([x+rng.normal()*(.3+t*1.3)+t*1.2,y+rng.normal()*(.3+t*1.1),float(z(x,y))+.8+t*h,float(rng.uniform(.010,.026)*(1-t*.5))])
json.dump(dict(things=T,inst=IN,flames=F,lights=L,sparks=E),open(O+'layout.json','w')); print(len(T),{k:len(v) for k,v in IN.items()},len(F),len(P))
