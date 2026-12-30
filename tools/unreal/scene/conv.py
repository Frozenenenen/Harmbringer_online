import json,base64,struct,io,os,sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
R='/home/claude/harmbringer_online/data/'; O='/tmp/ue/out/'
def normals(P,I):
    f=P[I]; n=np.cross(f[:,1]-f[:,0],f[:,2]-f[:,0]); N=np.zeros_like(P)
    key=np.round(P*2000).astype(np.int64); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); S=np.zeros((inv.max()+1,3))
    for k in range(3): np.add.at(S,inv[I[:,k]],n)
    N=S[inv]; return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
def glb(path,P,N,U,I,C=None):
    P=P.astype('<f4');N=N.astype('<f4');U=U.astype('<f4');I=I.astype('<u4').ravel(); parts=[P.tobytes(),N.tobytes(),U.tobytes(),I.tobytes()]
    acc=[dict(bufferView=0,componentType=5126,count=len(P),type='VEC3',min=P.min(0).tolist(),max=P.max(0).tolist()),dict(bufferView=1,componentType=5126,count=len(P),type='VEC3'),dict(bufferView=2,componentType=5126,count=len(P),type='VEC2'),dict(bufferView=3,componentType=5125,count=len(I),type='SCALAR')]
    at=dict(POSITION=0,NORMAL=1,TEXCOORD_0=2)
    if C is not None: parts.append(C.astype('u1').tobytes()); acc.append(dict(bufferView=4,componentType=5121,normalized=True,count=len(P),type='VEC4')); at['COLOR_0']=4
    bv=[];b=b''
    for p in parts: bv.append(dict(buffer=0,byteOffset=len(b),byteLength=len(p))); b+=p; b+=b'\0'*(-len(b)%4)
    n=os.path.basename(path)[:-4]
    j=json.dumps(dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name=n)],meshes=[dict(name=n,primitives=[dict(attributes=at,indices=3,material=0)])],materials=[dict(name='M_'+n)],accessors=acc,bufferViews=bv,buffers=[dict(byteLength=len(b))])).encode(); j+=b' '*(-len(j)%4)
    open(path,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(b))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(b),0x004E4942)+b)
def bump(im,s=2.2):
    g=np.asarray(im.convert('L'),float)/255; g=gaussian_filter(g,.8); gy,gx=np.gradient(g); n=np.dstack([-gx*s*4,-gy*s*4,np.ones_like(g)]); n/=np.linalg.norm(n,axis=2,keepdims=True)      # DirectX: green down
    return Image.fromarray(((n*.5+.5)*255).astype('u1'))
def pic(b): return Image.open(io.BytesIO(base64.b64decode(b)))
def model(k,h=None):
    s=open(R+f'models/{k}.js').read(); d=json.loads(s[s.index('(')+1:s.rindex(')')]); f=lambda n,t:np.frombuffer(base64.b64decode(d[n]),t)
    P=f('pos','<i2').reshape(-1,3)/32767; N=f('nor','i1').reshape(-1,3)/127; U=f('uv','<u2').reshape(-1,2)/65535; I=f('idx','<u2').reshape(-1,3)
    H=P[:,1].max(); P=P*(h/H if h else d.get('m') or 1); im=pic(d['tex'].split(',')[1]); glb(O+f'm_{k}.glb',P,N,U,I)
    im.save(O+f't_{k}.png'); 
    if not d.get('leaf'): bump(im.resize((im.width*2,im.height*2),Image.LANCZOS)).save(O+f'n_{k}.png'); im.convert('RGB').resize((im.width*2,im.height*2),Image.LANCZOS).save(O+f't_{k}.png')
    print(k,'leaf' if d.get('leaf') else '',P.min(0).round(2),P.max(0).round(2),len(I)); return bool(d.get('leaf'))
def figure(k,rec=None):
    d=json.load(open(f'/tmp/ue/fig/{k}.json')); ps=[]
    o=max(d['out'],key=lambda o:o['n']); f=lambda n,t:np.frombuffer(base64.b64decode(o[n]),t)
    P=f('pos','<f4').reshape(-1,3)*1.8; I=f('idx','<u4').reshape(-1,3); P=P-[0,P[:,1].min(),0]; glb(O+f'f_{k}.glb',P,normals(P,I),f('uv','<f4').reshape(-1,2),I,f('col','u1').reshape(-1,4))
    t=k.rsplit('_',1)[0] if k[-2]=='_' else k
    if not os.path.exists(O+f't_{t}.png'):
        im=pic(o['map']).convert('RGB')
        if rec:      # strong blue of the template -> colour of the faction
            a=np.asarray(im).astype(float); h=np.asarray(im.convert('HSV')).astype(float); m=np.clip((1-abs(h[...,0]-155)/28)*2,0,1)*np.clip((h[...,1]-70)/50,0,1); l=a.max(2,keepdims=True)/255; a=a*(1-m[...,None])+np.array(rec)*l*m[...,None]*1.3; im=Image.fromarray(np.clip(a,0,255).astype('u1'))
        im.save(O+f't_{t}.png'); pic(o['normal']).convert('RGB').save(O+f'n_{t}.png')
    print(k,P.min(0).round(2),P.max(0).round(2),len(I),pic(o['map']).size,[round(c,2) for c in o['color']],o['rough'])
if __name__=='__main__':
    H=dict(birke_a=9,birke_b=8,birke_c=10,eiche_a=12,eiche_b=11,toteiche_a=9,wacholder_a=3,wacholder_b=2.4,heidekraut_a=.45,heidekraut_b=.5,gras_a=.45,gras_b=.5,totgras_a=.5,farn_a=.7,ginster_a=1.5,busch_a=1.5,busch_b=1.4,k_flechtzaun_a=1.2,zaun_a=1.1,brunnen_b=2.6,karren_b=1.7,heuhaufen_a=2.4,holzstapel_a=1.3,k_lagerfeuer_a=.7,steine_a=.6,findling_a=1.4,k_faesser_a=1.1,wegkreuz_a=2.6,stumpf_a=.6,k_karren2_a=1.6)
    leaf={}
    for k in ['b_longhouse_d_a','b_barn_d_a','b_hut_d_a','b_smithy_d_a','b_chapel_d_a']+list(H):
        if not os.path.exists(R+f'models/{k}.js'): c=[x[:-3] for x in sorted(os.listdir(R+'models')) if x.startswith(k[:-1])]; print('fehlt',k,c); 
        else: leaf[k]=model(k,H.get(k))
    red=[150,34,26]
    for f in sorted(os.listdir('/tmp/ue/fig')): k=f[:-5]; figure(k,red if k.startswith(('stadtwache','armbrust','ritter','bauer')) else None)
    json.dump(leaf,open(O+'leaf.json','w'))
