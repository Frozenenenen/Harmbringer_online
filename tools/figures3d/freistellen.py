"""freistellen.py in_dir out_dir sheet_prefix : cuts coloured figures from white (at 1536 px, mask enlarged) and writes contact sheets.
STRENG="name name" in the environment: strict ground colour for figures in white clothes."""
import cv2, numpy as np, sys, os
def L_in(L,a):      # brightness of the figure a little further in
    k=cv2.erode(a,np.ones((15,15),np.uint8)).astype(np.float32); f=L.astype(np.float32)*k; b=lambda x:cv2.blur(x,(41,41)); return b(f)/(b(k)+1e-4)
def cut(im,streng=False):
    h,w=im.shape[:2]; lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.int16); L,ab=lab[...,0],np.abs(lab[...,1:]-128).max(2)
    f=im.astype(np.float32); grad=sum(cv2.magnitude(cv2.Sobel(f[...,c],3 if 0 else cv2.CV_32F,1,0),cv2.Sobel(f[...,c],cv2.CV_32F,0,1)) for c in range(3))/3
    c0=np.median(np.concatenate([lab[:20].reshape(-1,3),lab[:,:20].reshape(-1,3)]),0); dd=np.abs(lab-c0).max(2)
    if streng: grad=cv2.blur(grad,(3,3))
    bg=((dd<5)&(grad<9)).astype(np.uint8) if streng else ((L>196)&(ab<7)&(grad<26)).astype(np.uint8); bg=np.pad(bg,1,constant_values=1); n,l=cv2.connectedComponents(bg,connectivity=4); m=(l==l[0,0])[1:-1,1:-1]; l=l[1:-1,1:-1]; flat=((dd<4)&(grad<8)).astype(np.uint8); n,l,q,_=cv2.connectedComponentsWithStats(flat,connectivity=4)
    for i in np.where(q[1:,4]>(500 if not streng else 1500))[0]+1: m|=cv2.dilate((l==i).astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool)&(L>196)&(ab<9)
    a=cv2.morphologyEx((~m).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); n,l,s,_=cv2.connectedComponentsWithStats(a); a=(l==1+s[1:,4].argmax()).astype(np.uint8)
    inv,l2,s2,_=cv2.connectedComponentsWithStats(1-a)      # holes: keep only real ones (white ground)
    for i in range(1,inv):
        k=l2==i
        if not(k[0].any() or k[:,0].any()) and (s2[i,4]<400 or np.median(L[k])<244): a[k]=1
    # contact shadow under the feet: colourless greys at the very bottom
    low=np.zeros_like(a,bool); low[int(h*.90):]=True; sh=low&(a>0)&(ab<5)&(L>(205 if streng else 120))&(grad<(12 if streng else 60)); a2=a.copy(); a2[sh]=0; a2=cv2.morphologyEx(a2,cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
    n,l,s,_=cv2.connectedComponentsWithStats(a2); a2=np.isin(l,[i for i in range(1,n) if s[i,4]>900]).astype(np.uint8); 
    for _ in range(4 if streng else 14):      # white fringe and rest of the shadow: peel bright greys from the edge
        rim=(a2>0)&(cv2.erode(a2,np.ones((3,3),np.uint8))==0); k=rim&(L>150)&(ab<11)&(L>L_in(L,a2)+12); a2[k]=0
    return cv2.erode(a2,np.ones((3,3),np.uint8))
ST=set(os.environ.get('STRENG','').split())
def one(f,out):
    st=os.path.basename(f)[:-4] in ST
    im=cv2.imread(f); h,w=im.shape[:2]; k=1536/max(h,w)
    a=cut(cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA),st) if k<1 else cut(im,st)
    a=(cv2.GaussianBlur(cv2.resize(a*255,(w,h),interpolation=cv2.INTER_CUBIC),(0,0),1.2)>90).astype(np.uint8); cv2.imwrite(out,np.dstack([im,a*255])); return im,a
if __name__=='__main__':
    from multiprocessing import Pool
    d,o=sys.argv[1:3]; os.makedirs(o,exist_ok=True); L=sorted(os.listdir(d)); 
    with Pool(4) as p: R=p.starmap(one,[(d+'/'+f,o+'/'+f) for f in L],1)
    T=[]
    for f,(im,a) in zip(L,R):
        v=np.where(a[...,None]>0,im,np.array([200,60,200],np.uint8)).astype(np.uint8); k=min(500/v.shape[1],660/v.shape[0]); v=cv2.resize(v,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); t=np.full((660,500,3),60,np.uint8); t[:v.shape[0],:v.shape[1]]=v; cv2.putText(t,f[:-4],(4,650),0,.6,(255,255,255),1); T.append(t)
    while len(T)%9: T.append(np.zeros((660,500,3),np.uint8))
    for i in range(0,len(T),18): cv2.imwrite(sys.argv[3]+f'{i//18}.jpg',np.vstack([np.hstack(T[j:j+9]) for j in range(i,min(i+18,len(T)),9)]))
