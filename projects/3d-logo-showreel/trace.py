import numpy as np, json, sys
sys.setrecursionlimit(100000)
from PIL import Image
def contours(path, scale):
    im=Image.open(path).split()[-1]
    im=im.resize((int(im.width*scale),int(im.height*scale)),Image.LANCZOS)
    a=np.pad(np.asarray(im,dtype=float)/255.0,2)
    H,W=a.shape; lv=.5
    segs={}
    def ip(p,q,vp,vq): t=(lv-vp)/(vq-vp) if vq!=vp else .5; return (p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t)
    edges=[]
    for y in range(H-1):
        r0=a[y]; r1=a[y+1]
        for x in range(W-1):
            tl,tr,br,bl=r0[x],r0[x+1],r1[x+1],r1[x]
            c=(tl>lv)*8+(tr>lv)*4+(br>lv)*2+(bl>lv)
            if c==0 or c==15: continue
            T=('T',x,y); R=('R',x,y); B=('B',x,y); L=('L',x,y)
            pt={T:ip((x,y),(x+1,y),tl,tr),R:ip((x+1,y),(x+1,y+1),tr,br),B:ip((x,y+1),(x+1,y+1),bl,br),L:ip((x,y),(x,y+1),tl,bl)}
            key=lambda e:(('H',e[1],e[2]) if e[0]=='T' else ('H',e[1],e[2]+1) if e[0]=='B' else ('V',e[1],e[2]) if e[0]=='L' else ('V',e[1]+1,e[2]))
            tab={1:[(L,B)],2:[(B,R)],3:[(L,R)],4:[(R,T)],5:[(L,T),(R,B)],6:[(B,T)],7:[(L,T)],8:[(T,L)],9:[(T,B)],10:[(T,R),(B,L)],11:[(T,R)],12:[(R,L)],13:[(R,B)],14:[(B,L)]}
            for p,q in tab[c]: edges.append((key(p),key(q),pt[p],pt[q]))
    nxt={}; P={}
    for kp,kq,pp,pq in edges: nxt[kp]=kq; P[kp]=pp; P[kq]=pq
    loops=[]; seen=set()
    for s in nxt:
        if s in seen: continue
        loop=[]; k=s
        while k not in seen and k in nxt: seen.add(k); loop.append(P[k]); k=nxt[k]
        if len(loop)>8: loops.append(loop)
    return loops,(W,H)
def rdp(pts,eps):
    pts=np.array(pts)
    def r(a,b):
        if b<=a+1: return [a]
        p,q=pts[a],pts[b]; d=q-p; n=np.hypot(*d)+1e-9
        v=pts[a+1:b]-p; dist=np.abs(d[0]*v[:,1]-d[1]*v[:,0])/n; i=np.argmax(dist)
        if dist[i]>eps: return r(a,a+1+i)+r(a+1+i,b)
        return [a]
    idx=r(0,len(pts)-1)+[len(pts)-1]
    return pts[idx].tolist()
def area(l): l=np.array(l); return 0.5*np.sum(l[:,0]*np.roll(l[:,1],-1)-np.roll(l[:,0],-1)*l[:,1])
out={}
for name,path,sc in [('mark','mark.png',0.6),('word','wordmark.png',0.45)]:
    loops,(W,H)=contours(path,sc)
    def rdpc(l,eps):
        arr=np.array(l); k=int(np.argmax(np.hypot(*(arr-arr[0]).T)))
        return rdp(l[:k+1],eps)[:-1]+rdp(l[k:]+[l[0]],eps)[:-1]
    def smooth(l,k):
        a=np.array(l); n=len(a); out=np.zeros_like(a)
        for d in range(-k,k+1): out+=np.roll(a,d,axis=0)
        return (out/(2*k+1)).tolist()
    loops=[rdpc(smooth(l,3 if name=='mark' else 1),0.3) for l in loops]
    out[name]={'w':W,'h':H,'loops':[[[round(x,2),round(y,2)] for x,y in l] for l in loops],'areas':[round(area(l),1) for l in loops]}
    print(name,W,H,len(loops),[len(l) for l in loops],out[name]['areas'])
json.dump(out,open('shapes.json','w'))
