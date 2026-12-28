from PIL import Image,ImageChops,ImageDraw,ImageFilter
import numpy as np,random
op=lambda n:Image.open(n+'.png').convert('RGBA')
F={n:op(n) for n in['peoni','peoni-krem','anemon','putih']}
# bayangan lembut di tengah bunga supaya berisi
def dalam(m,k=.2):
    a=np.asarray(m).astype(float); h,w=a.shape[:2]; y,x=np.mgrid[:h,:w]; d=np.hypot((x-w*.46)/w,(y-h*.42)/h)*2
    a[...,:3]*=(1-k*np.clip(d,0,1)[...,None]**1.5); return Image.fromarray(a.clip(0,255).astype('uint8'))
F={n:dalam(m) for n,m in F.items()}
for n,m in F.items(): m.save('j-'+n+'.png')
r=random.Random(8)
def taruh(c,n,x,y,s):
    m=F[n].rotate(r.uniform(0,360),Image.BICUBIC).resize((int(s),int(s)),Image.LANCZOS); c.alpha_composite(m,(int(x-s/2),int(y-s/2))) if 0<=x-s/2 and 0<=y-s/2 and x+s/2<c.width and y+s/2<c.height else None
b=op('bingkai')
for s in(-1,1):
    x=1430+s*306
    ran=op('ranting')
    for g,dx in((-38,-40),(30,40),(0,0),(62,58),(-66,-58)):
        m=ran.resize((110,175)).rotate(g,Image.BICUBIC,expand=True); b.alpha_composite(m,(int(x+dx-m.width/2),int(370-m.height/2+abs(g)*.5)))
    for n,dx,dy,sz in [('peoni-krem',-46,30,86),('anemon',44,26,92),('putih',-8,-34,74),('peoni',0,22,112),('putih',62,-14,56),('anemon',-62,-12,60)]: taruh(b,n,x+dx,412+dy,sz)
    for i in range(56):
        xx=1430+s*r.uniform(400,1380); taruh(b,r.choice(['peoni','peoni-krem','putih','anemon']),xx,r.uniform(860,1540),r.uniform(46,104))
    for i in range(9): taruh(b,r.choice(['putih','peoni','peoni-krem']),x+s*r.uniform(18,70),760+i*90+r.uniform(-20,20),r.uniform(48,86))
b.save('j-bingkai.png')
p=op('paviliun')
for i in range(-10,11):
    import math
    a=i*8.4*math.pi/180; x=400+262*math.sin(a); y=760-318+34*math.cos(a)+10*abs(math.sin(i*1.05))
    taruh(p,['peoni','putih','peoni-krem','anemon'][i%4],x,y,30+10*(i%2))
for s in(-1,1):
    for i in range(9): taruh(p,['putih','peoni','peoni-krem'][i%3],400+s*(240+r.uniform(-10,14)),760-300+i*30,24+r.uniform(0,10))
    for i in range(12): taruh(p,r.choice(list(F)),400+s*r.uniform(262,350),760+r.uniform(-34,20),r.uniform(36,60))
p.save('j-paviliun.png')

import os
O='../../public/tema/floral-garden/'; os.makedirs(O,exist_ok=True)
def simpan(m,n,q=80,lebar=None):
    if lebar: m=m.resize((lebar,round(m.height*lebar/m.width)),Image.LANCZOS)
    m.save(O+n+'.webp',quality=q,method=6,alpha_quality=80)
l=op('latar').convert('RGB')
for m,n in((l,'latar'),(b,'gerbang')):
    simpan(m,n+'-lebar',72); simpan(m.crop((930,0,1930,1600)),n+'-sempit',76)
simpan(p,'paviliun',82); simpan(op('kolam'),'kolam'); simpan(op('pintu'),'pintu',82); simpan(op('pohon'),'pohon',70,420)
for n in F: simpan(F[n],n,82,240)
simpan(op('ranting'),'ranting',80,200)
