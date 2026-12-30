"""cut2.py out_dir in.png... : cut coloured figures from white: flood from the border over smooth, colourless, bright ground; soft edge; preview"""
import cv2,numpy as np,sys,os
def L_in(L,a):      # brightness of the figure a little further in
    k=cv2.erode(a,np.ones((15,15),np.uint8)).astype(np.float32); f=L.astype(np.float32)*k; b=lambda x:cv2.blur(x,(41,41)); return b(f)/(b(k)+1e-4)
def cut(im):
    h,w=im.shape[:2]; lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.int16); L,ab=lab[...,0],np.abs(lab[...,1:]-128).max(2)
    f=im.astype(np.float32); grad=sum(cv2.magnitude(cv2.Sobel(f[...,c],3 if 0 else cv2.CV_32F,1,0),cv2.Sobel(f[...,c],cv2.CV_32F,0,1)) for c in range(3))/3
    bg=((L>196)&(ab<7)&(grad<26)).astype(np.uint8); bg=np.pad(bg,1,constant_values=1); n,l=cv2.connectedComponents(bg,connectivity=4); m=(l==l[0,0])[1:-1,1:-1]
    a=cv2.morphologyEx((~m).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); n,l,s,_=cv2.connectedComponentsWithStats(a); a=(l==1+s[1:,4].argmax()).astype(np.uint8)
    inv,l2,s2,_=cv2.connectedComponentsWithStats(1-a)      # holes: keep only real ones (white ground)
    for i in range(1,inv):
        k=l2==i
        if not(k[0].any() or k[:,0].any()) and (s2[i,4]<400 or np.median(L[k])<244): a[k]=1
    # contact shadow under the feet: colourless greys at the very bottom
    low=np.zeros_like(a,bool); low[int(h*.90):]=True; sh=low&(a>0)&(ab<5)&(L>120)&(grad<60); a2=a.copy(); a2[sh]=0; a2=cv2.morphologyEx(a2,cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
    n,l,s,_=cv2.connectedComponentsWithStats(a2); a2=np.isin(l,[i for i in range(1,n) if s[i,4]>900]).astype(np.uint8); 
    for _ in range(14):      # white fringe and rest of the shadow: peel bright greys from the edge
        rim=(a2>0)&(cv2.erode(a2,np.ones((3,3),np.uint8))==0); k=rim&(L>150)&(ab<11)&(L>L_in(L,a2)+12); a2[k]=0
    return cv2.erode(a2,np.ones((3,3),np.uint8))
o=sys.argv[1]; os.makedirs(o,exist_ok=True); P=[]
for f in sys.argv[2:]:
    im=cv2.imread(f); a=cut(im); cv2.imwrite(os.path.join(o,'f3_'+os.path.basename(f)),np.dstack([im,a*255])); P.append(cv2.resize(np.where(a[...,None]>0,im,np.array([200,60,200],np.uint8)).astype(np.uint8),(450,600) if im.shape[0]>im.shape[1] else (450,338),interpolation=cv2.INTER_AREA))
H=max(p.shape[0] for p in P); cv2.imwrite('cut.jpg',np.hstack([cv2.copyMakeBorder(p,0,H-p.shape[0],0,0,cv2.BORDER_CONSTANT) for p in P]))
