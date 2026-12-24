"""Cut a pewter miniature picture out of its white background (figure stays, background and soft shadow go).
Usage: python tools/cut_pewter.py <in.jpg> <out.png> [solid]
"solid" skips the search for enclosed gaps, for figures with large bright areas (Blanker Hans, Fleischriese).
"""
import cv2,numpy as np,sys
def cut(im,nh=False,lo=200,step=3):
    g=im.min(2); h,w=g.shape
    sp=im.max(2).astype(int)-g
    block=((g<lo)|(sp>18)).astype(np.uint8)
    m=np.pad(block,1,constant_values=1).copy()
    def fill(x,y): cv2.floodFill(g.copy(),m,(x,y),0,step,step,4|cv2.FLOODFILL_MASK_ONLY|(2<<8))
    for x in range(0,w,8):
        for y in (0,h-1):
            if m[y+1,x+1]==0: fill(x,y)
    for y in range(0,h,8):
        for x in (0,w-1):
            if m[y+1,x+1]==0: fill(x,y)
    n,lab,st,_=cv2.connectedComponentsWithStats(((g>228)&(m[1:-1,1:-1]==0)).astype(np.uint8),connectivity=4)
    for i in range(1,n):
        low=_[i][1]>.62*h
        if st[i,4]<150 or nh or g[lab==i].std()>(10 if low else 5) or np.median(g[lab==i])<(232 if low else 236): continue
        ys,xs=np.where(lab==i); fill(int(xs[len(xs)//2]),int(ys[len(xs)//2])); m[1:-1,1:-1][lab==i]=2
    a=(m[1:-1,1:-1]!=2).astype(np.uint8)
    # drop loose crumbs
    n,lab,st,_=cv2.connectedComponentsWithStats(a,connectivity=8)
    if n>1:
        big=st[1:,4].max()
        for i in range(1,n):
            if st[i,4]<big*.01: a[lab==i]=0
    return a
if __name__=='__main__':
    im=cv2.imread(sys.argv[1]); a=cut(im,'solid' in sys.argv[3:])
    cv2.imwrite(sys.argv[2],np.dstack([im,a*255]))
