import math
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

G={n:[op(f'g-{n}{k}') for k in range(3)] for n in['tua','muda','karat','merah','jauh','jauhkarat']}
def gumpal(c,n,x,y,s):
    m=r.choice(G[n]).rotate(r.choice([0,90,180,270])).resize((int(s),int(s)),Image.LANCZOS)
    tempel(c,m,x-s/2,y-s/2)
def tempel(c,m,x,y):
    x,y=int(x),int(y); l,t=max(0,-x),max(0,-y)
    if x>=c.width or y>=c.height or l>=m.width or t>=m.height: return
    q=m.crop((l,t,min(m.width,c.width-x),min(m.height,c.height-y)))
    if q.width>0 and q.height>0: c.alpha_composite(q,(x+l,y+t))
def bunga(c,n,x,y,s): tempel(c,F[n].rotate(r.uniform(0,360),Image.BICUBIC).resize((int(s),int(s)),Image.LANCZOS),x-s/2,y-s/2)
RAN=op('ranting')
def tangkai(c,x,y,h,g):
    m=RAN.resize((int(h*.63),int(h)),Image.LANCZOS).rotate(g,Image.BICUBIC,expand=True); tempel(c,m,x-m.width/2,y-m.height/2)
CX=1430
def dinding(lebar,atas,bahu,bawah,warna,isi,alas,jarak,ukuran,jalan=True):
    """Dinding daun setinggi layar dengan lubang lengkung di tengah."""
    c=Image.new('RGBA',(2860,1600),(0,0,0,0)); d=ImageDraw.Draw(c)
    d.rectangle((0,0,2860,1600),fill=alas)
    m=26; e=(0,0,0,0)
    d.ellipse((CX-lebar-m,atas-m,CX+lebar+m,2*bahu-atas+m),fill=e); d.rectangle((CX-lebar-m,bahu,CX+lebar+m,bawah),fill=e)
    def dalam_lubang(x,y,p):
        if y>bawah: return False
        if y>bahu: return abs(x-CX)<lebar+p
        return ((x-CX)/(lebar+p))**2+((y-bahu)/(bahu-atas+p))**2<1
    pts=[(x+r.uniform(-30,30),y+r.uniform(-30,30)) for y in range(-20,1640,86) for x in range(-20,2900,96)]; r.shuffle(pts)
    for x,y in pts:
        s=r.uniform(190,290)
        if y>bawah-130 and abs(x-CX)<lebar+s*.3: continue
        if not dalam_lubang(x,y,s*.36): gumpal(c,r.choice(warna),x,y,s)
    # tepi lubang dirapatkan supaya tidak ada bidang polos
    for i in range(90):
        a=math.pi*i/89; z=r.uniform(100,150); u=lebar+z*.42; v=bahu-atas+z*.42; gumpal(c,r.choice(warna),CX-u*math.cos(a),bahu-v*math.sin(a),z)
    for y in range(int(bahu),int(bawah),34):
        for sd in(-1,1): z=r.uniform(100,150); gumpal(c,r.choice(warna),CX+sd*(lebar+z*.42),y,z)
    if jalan:   # jalan setapak dari ambang lubang ke bawah
        q=Image.new('L',(2860,1600)); k=(1600-1024)/(bawah-1024); h=lebar*.86
        ImageDraw.Draw(q).polygon([(CX-h,bawah-3),(CX+h,bawah-3),(CX+h*k,1600),(CX-h*k,1600)],fill=255)
        t=Image.new('RGBA',(2860,1600),'#f1e0cb'); td=ImageDraw.Draw(t)
        for _ in range(170):
            y=bawah+(1600-bawah)*r.random(); x=CX+r.uniform(-1,1)*h*k; w=r.uniform(14,46); td.line((x,y,x+w,y),fill='#cfab90',width=3)
        for _ in range(60): 
            y=bawah+(1600-bawah)*r.random(); x=CX+r.uniform(-1,1)*h*k; w=r.uniform(6,12); td.ellipse((x,y,x+w*1.6,y+w),fill=r.choice(['#e3b09c','#f7e6d8','#d98e6a']))
        c.paste(t,(0,0),q)
        for s in(-1,1):
            for i in range(int((1600-bawah)/26)):
                y=bawah+i*26; x=CX+s*h*(y-1024)/(bawah-1024); z=70+90*(y-bawah)/(1600-bawah)
                gumpal(c,r.choice(warna),x+s*z*.55,y,z*1.5)
                if i%2==0: bunga(c,r.choice(isi),x+s*z*.35,y,z*.62)
    # untaian bunga di tepi lubang
    ed=[]
    for y in range(int(bawah),int(bahu),-int(jarak)): ed+=[(CX-lebar-12,y,90),(CX+lebar+12,y,-90)]
    n=int(math.pi*(lebar+bahu-atas)/2/jarak)
    for i in range(n+1):
        a=math.pi*i/n; ed.append((CX-(lebar+12)*math.cos(a),bahu-(bahu-atas+12)*math.sin(a),90-180*i/n))
    r.shuffle(ed)
    for x,y,g in ed:
        if r.random()<.75: tangkai(c,x+r.uniform(-20,20),y+r.uniform(-20,20),ukuran*1.9,g+r.choice([-1,1])*r.uniform(35,80))
    for x,y,g in ed:
        for _ in range(2): bunga(c,r.choice(isi),x+r.uniform(-1,1)*ukuran*.5,y+r.uniform(-1,1)*ukuran*.5,ukuran*r.uniform(.6,1.25))
    # bunga tersebar, makin jauh makin jarang
    for _ in range(170):
        x,y=r.uniform(0,2860),r.uniform(0,1560)
        if not dalam_lubang(x,y,60) and not(jalan and y>bawah and abs(x-CX)<lebar*2.6): bunga(c,r.choice(isi),x,y,r.uniform(44,112))
    return c
def samar(m,warna,k):   # kabut tipis supaya lapisan belakang terasa jauh
    a=m.getchannel('A'); o=Image.blend(m.convert('RGB'),Image.new('RGB',m.size,warna),k).convert('RGBA'); o.putalpha(a); return o
# latar: langit, hutan jauh, lalu taman
l=op('langit')
def hutan(x0,puncak,warna,s0,k):
    t=Image.new('RGBA',(2860,1600),(0,0,0,0))
    for y in range(1080,int(puncak),-64):
        w=(1-((1080-y)/(1080-puncak))**2.2)*s0
        for _ in range(int(w/38)+1): gumpal(t,warna,x0+r.uniform(-w,w),y+r.uniform(-24,24),r.uniform(150,240))
    l.alpha_composite(samar(t,'#f6e6d6',k))
for x,pu,w in [(70,60,'jauh'),(620,150,'jauhkarat'),(1010,330,'jauh'),(1890,300,'jauhkarat'),(2230,120,'jauh'),(2760,60,'jauhkarat'),(1270,560,'jauh'),(1610,520,'jauh')]: hutan(x,pu,w,250,.34)
for x,pu,w in [(330,40,'karat'),(850,220,'jauh'),(2030,200,'jauh'),(2520,40,'muda'),(-20,180,'muda'),(2880,260,'karat')]: hutan(x,pu,w,230,.42)
l.alpha_composite(op('tanah')); l=l.convert('RGB')
dg=dinding(262,284,600,1600,['tua','tua','muda'],['peoni','peoni-krem','putih','anemon'],'#5a6843',60,74,jalan=False)
dg.alpha_composite(b); d2=ImageDraw.Draw(dg); 
for i in range(-9,10): bunga(dg,r.choice(['peoni','putih','peoni-krem','anemon']),CX+math.sin(i*.155)*300,600-(338)*math.cos(i*.155),r.uniform(54,96)) if abs(i)>1 else None
b=dg
A=samar(dinding(168,650,860,1290,['muda','muda','tua'],['peoni','peoni-krem','putih','anemon'],'#7c8a61',44,58),'#fbeedd',.1)
B2=samar(dinding(108,790,920,1190,['merah','merah','merah','muda'],['putih','peoni-krem','peoni'],'#d3ab97',32,44),'#fbeedd',.16)
for m,n,q1,lb in((l,'latar',72,2400),(b,'gerbang',62,2200),(A,'lorong-satu',58,2000),(B2,'lorong-dua',55,1800)):
    simpan(m,n+'-lebar',q1,lb); simpan(m.crop((930,0,1930,1600)),n+'-sempit',q1,900 if n!='latar' else None)
simpan(op('sulur'),'sulur',60,620)
simpan(p,'paviliun',82); simpan(op('kolam'),'kolam'); simpan(op('pintu'),'pintu',82); simpan(op('pohon'),'pohon',70,420)
for n in F: simpan(F[n],n,82,240)
simpan(op('ranting'),'ranting',80,200)

o=Image.new('RGB',(1880,1010),'red')
def lihat(*L):
    c=l.convert('RGBA')
    for m in L: c.alpha_composite(m)
    return c.convert('RGB')
for i,m in enumerate([lihat(),lihat(B2),lihat(B2,A),lihat(B2,A,b)]):
    o.paste(m.crop((1060,0,1800,1600)).resize((370,800)),(i*375,0)); 
o.paste(lihat(B2,A,b).resize((380,212)),(1500,0)); o.paste(lihat().resize((380,212)),(1500,216)); o.paste(lihat(A).resize((380,212)),(1500,432)); o.paste(lihat(B2).resize((380,212)),(1500,648)); o.save('LIHAT.png')
