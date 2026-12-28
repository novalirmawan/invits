from alat import *
def sv(n,w,h,b,extra=''): open(n+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{DEFS}{extra}{b}</svg>')
W,H=2400,1600
r=random.Random(11)
# ---------- latar
def hill(y,amp,seed,col,o=1):
    q=random.Random(seed); ph=[q.random()*6 for _ in range(3)]
    pts=[(x,y-amp*(math.sin(x/310+ph[0])+.5*math.sin(x/140+ph[1])+.25*math.sin(x/60+ph[2]))) for x in range(-280,W+300,20)]
    return f'<path d="M-280 {H}L'+'L'.join(f'{x} {v:.0f}' for x,v in pts)+f'L{W+280} {H}Z" fill="{col}" opacity="{o}"/>'
grad='''<linearGradient id="langit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e9dc"/><stop offset=".35" stop-color="#f8efe3"/><stop offset=".62" stop-color="#f8e2cf"/></linearGradient>
<linearGradient id="rumput" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3d8b6"/><stop offset="1" stop-color="#a9b58a"/></linearGradient>'''
b=f'<rect x="-240" width="{W+480}" height="{H}" fill="url(#langit)"/>'
for x,y,rx,ry,c,o in [(500,330,420,70,'#fffaf3',.9),(1250,180,520,60,'#fffaf3',.8),(1900,420,460,80,'#fffaf3',.85),(1050,560,420,60,'#f4d3bd',.5),(1650,650,520,55,'#f3cdb5',.45),(420,640,420,60,'#dfe3dc',.7),(2100,160,300,50,'#dbe2e2',.6)]:
    b+=f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{c}" opacity="{o}" filter="url(#kabur)"/>'
b+='<g filter="url(#air)">'+hill(935,46,1,'#d9d3c2',.75)+hill(985,34,2,'#c3c9ab',.8)+'</g>'
open('langit.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="2860" height="1600" viewBox="-230 0 2860 1600">{DEFS}{grad}{b}</svg>'); b=''
def cypress(x,y,h,cols,seed):
    q=random.Random(seed); o=[]
    for i in range(int(h*1.5)):
        t=q.random()**.8; w=h*.115*math.sin(min(1,t*1.25+.06)*math.pi*.62)*(1.15 if t<.5 else 1)
        w=h*.12*(1-(1-t))**.0*math.sin((1-t)**.75*math.pi*.92+.1)
        dx=q.uniform(-1,1)*w; px=x+dx; py=y-t*h
        k=0 if dx>w*.3 else 1 if dx>-w*.3 else 2
        o.append(f'<path d="M0 0C4 -7 3 -17 0 -25C-4 -17 -4 -7 0 0Z" transform="translate({px:.0f} {py:.0f}) rotate({dx/w*24:.0f}) scale({h/380:.2f})" fill="{cols[k if q.random()<.8 else 1]}"/>')
    return ''.join(o)
muda=('#8f9c72','#a5b088','#bcc4a0'); tua=('#6f7d54','#84926a','#9ba880'); karat=('#a8684a','#bd8160','#d09c7c')
for x in range(-200,W+240,95):
    if abs(x-1200)>170: b+=cypress(x+r.uniform(-25,25),1035,r.uniform(110,200),muda,x)
b+=f'<path d="M-260 1035Q500 1000 1200 1015T2660 1035V{H}H-260Z" fill="url(#rumput)" filter="url(#tangan)"/>'
for i in range(1050):
    x=r.uniform(-230,W+230); y=1040+560*r.random()**.8; s=(y-960)/300
    b+=f'<path d="M{x:.0f} {y:.0f}q{-3*s:.1f} {-12*s:.1f} {-8*s:.1f} {-17*s:.1f}M{x:.0f} {y:.0f}q{2*s:.1f} {-14*s:.1f} {5*s:.1f} {-21*s:.1f}" stroke="#7f8d62" stroke-opacity=".45" stroke-width="1.6" fill="none"/>'
# jalan setapak melingkari kolam
b+=f'<g filter="url(#tangan)"><path d="M1010 1290C880 1330 800 1420 760 1610H1640C1600 1420 1520 1330 1390 1290Z" fill="#f4e6d3" stroke="{T2}" stroke-width="3"/>'
for i in range(150):
    y=1300+300*r.random(); hw=190+(y-1290)*.8; x=1200+r.uniform(-1,1)*hw; b+=f'<path d="M{x:.0f} {y:.0f}h{r.uniform(12,34):.0f}" stroke="{T2}" stroke-opacity=".5" stroke-width="2"/>'
b+='</g>'
for s in(-1,1):
    for d,h,y,c in [(345,430,1230,tua),(470,350,1190,muda),(600,520,1260,karat),(760,420,1215,tua),(930,600,1290,muda),(1090,480,1240,karat),(1240,460,1220,tua),(1370,560,1270,muda)]:
        b+=f'<ellipse cx="{1200+s*d}" cy="{y+4}" rx="{h*.16:.0f}" ry="{h*.03:.0f}" fill="#5d6b45" opacity=".35"/>'
        b+=cypress(1200+s*d,y,h,c,int(d*s+9999))
    for i in range(11):
        x=1200+s*(300+i*115+r.uniform(-20,20)); y=1290+r.uniform(-10,60)+i*9
        b+=daunan(r,x,y,80,48,120,['#6f7d54','#84926a','#9ba880','#b4be97'],(12,26))
open('tanah.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="2860" height="1600" viewBox="-230 0 2860 1600">{DEFS}{grad}{b}</svg>')
# ---------- paviliun (titik nol di 400,760)
g='''<linearGradient id="kubah" x1="0" x2="1"><stop offset="0" stop-color="#e9cdb6"/><stop offset=".35" stop-color="#fdf5ea"/><stop offset=".65" stop-color="#f6e4d1"/><stop offset="1" stop-color="#d3a789"/></linearGradient>
<linearGradient id="tiang" x1="0" x2="1"><stop offset="0" stop-color="#ecd5c0"/><stop offset=".4" stop-color="#fffaf2"/><stop offset="1" stop-color="#d9b397"/></linearGradient>
<linearGradient id="dalam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9876a" stop-opacity=".5"/><stop offset=".6" stop-color="#e9c8ac" stop-opacity=".22"/></linearGradient>
<radialGradient id="kolam"><stop offset="0" stop-color="#dfe9e4"/><stop offset=".7" stop-color="#b9cdc6"/><stop offset="1" stop-color="#93aca4"/></radialGradient>'''
def tiang(x,y0,y1,w,o=1):
    s=f'<g opacity="{o}"><rect x="{x-w/2}" y="{y1}" width="{w}" height="{y0-y1}" fill="url(#tiang)" stroke="{T}" stroke-width="2.4"/>'
    for k in(-.28,-.08,.14,.3): s+=L(x+w*k,y0-14,x+w*k,y1+22,1.3,T,.55)
    s+=f'<rect x="{x-w*.8}" y="{y0-14}" width="{w*1.6}" height="16" rx="3" fill="#f6e4d1" stroke="{T}" stroke-width="2.4"/><rect x="{x-w*.78}" y="{y1}" width="{w*1.56}" height="11" rx="3" fill="#fdf5ea" stroke="{T}" stroke-width="2.4"/><rect x="{x-w*.62}" y="{y1+11}" width="{w*1.24}" height="9" rx="3" fill="#f0d9c3" stroke="{T}" stroke-width="2"/></g>'
    return s
b='<g transform="translate(400 760)" filter="url(#tangan)">'
for i,(rx,y) in enumerate([(318,0),(292,-20),(266,-40)]):
    b+=f'<path d="M{-rx} {y-20}V{y}A{rx} {rx*.13} 0 0 0 {rx} {y}V{y-20}Z" fill="#ecd3bd" stroke="{T}" stroke-width="2.6"/>'+E(0,y-20,rx,rx*.13,'#fbf0e2',T,2.6)
b+='<path d="M-222 -345H222V-66A240 30 0 0 1 -222 -66Z" fill="url(#dalam)"/>'
for x in(-150,-52,52,150): b+=tiang(x,-84,-338,15,.8)
# tempat lilin gantung
b+=L(0,-345,0,-262,2)+P('M-46 -246Q0 -206 46 -246M-30 -250Q0 -226 30 -250','none',T,2.4)+E(0,-256,9,9,'#d9b36c')
for x in(-46,-30,0,30,46): b+=f'<path d="M{x} -250v-13" stroke="{T}" stroke-width="5"/><ellipse cx="{x}" cy="-270" rx="4" ry="8" fill="#e8b45a"/>'
# pagar pendek
for s in(-1,1):
    b+=f'<path d="M{s*222} -126L{s*112} -112" stroke="{T}" stroke-width="9"/><path d="M{s*222} -126L{s*112} -112" stroke="#fbf0e2" stroke-width="5"/>'
    for i in range(7):
        x=s*(212-i*15); y=-124+i*2; b+=f'<path d="M{x} {y}q-7 14 0 24q6 9 0 {20+i*2}" stroke="{T}" stroke-width="3" fill="none"/><path d="M{x+3} {y}q7 14 0 24q-6 9 0 {20+i*2}" stroke="{T}" stroke-width="2" fill="none"/>'
# tirai
for s in(-1,1):
    b+=f'<path d="M{s*212} -338C{s*150} -320 {s*118} -270 {s*196} -190C{s*188} -150 {s*176} -110 {s*170} -74H{s*216}Z" fill="#fffaf2" stroke="{T2}" stroke-width="2.2"/>'
    for k in range(5): b+=f'<path d="M{s*(208-k*9)} -332C{s*(170-k*8)} -300 {s*(150-k*3)} -250 {s*198} -190Q{s*(205-k*6)} -140 {s*(212-k*9)} -76" stroke="{T2}" stroke-opacity=".6" stroke-width="1.6" fill="none"/>'
    b+=E(s*197,-190,9,6,'#c9a05a',T,2)
for x in(-228,-108,108,228): b+=tiang(x,-60 if abs(x)>200 else -48,-338,24)
# lingkar atas
b+=f'<path d="M-262 -372V-338A262 34 0 0 0 262 -338V-372Z" fill="#f6e4d1" stroke="{T}" stroke-width="2.6"/>'+E(0,-372,262,30,'#fdf5ea',T,2.6)
for i in range(-9,10):
    a=i*9.2*math.pi/180; x=262*math.sin(a); y=-354+33*math.cos(a)
    b+=f'<path d="M{x-9*math.cos(a):.0f} {y-12:.0f}Q{x:.0f} {y+12:.0f} {x+9*math.cos(a):.0f} {y-12:.0f}" stroke="{T}" stroke-width="2" fill="none"/><circle cx="{x:.0f}" cy="{y+3:.0f}" r="2.6" fill="#c9a05a"/>'
# kubah
b+=f'<path d="M-244 -378C-240 -500 -128 -588 -44 -604H44C128 -588 240 -500 244 -378A244 27 0 0 1 -244 -378Z" fill="url(#kubah)" stroke="{T}" stroke-width="3"/>'
for i in range(-5,6):
    k=math.sin(i*15*math.pi/180); b+=f'<path d="M{44*k:.0f} -604C{128*k:.0f} -588 {240*k:.0f} -500 {244*k:.0f} {-378+27*math.sqrt(1-k*k):.0f}" stroke="{T}" stroke-width="2.2" fill="none"/>'
    for j in range(1,14): 
        t=j/14; 
        if k>0.15 and j%2: b+=f'<path d="M{(60+t*175)*k:.0f} {-590+t*205:.0f}l{16*k:.0f} 13" stroke="{T}" stroke-opacity=".5" stroke-width="1.6"/>'
for y,rx in [(-440,236),(-500,200),(-555,140)]: b+=f'<path d="M{-rx} {y}A{rx} {rx*.12:.0f} 0 0 0 {rx} {y}" stroke="{T}" stroke-width="1.8" fill="none"/>'
b+=E(0,-606,50,9,'#f6e4d1',T,2.4)+f'<rect x="-32" y="-650" width="64" height="44" fill="#fbf0e2" stroke="{T}" stroke-width="2.4"/>'
for x in(-20,-7,7,20): b+=L(x,-646,x,-610,2)
b+=P('M-44 -650H44Q34 -690 0 -702Q-34 -690 -44 -650Z','#edcfb7',T,2.6)+L(0,-702,0,-744,3.4)+E(0,-712,7,7,'#c9a05a')+E(0,-730,4,5,'#c9a05a')
b+='</g>'
sv('paviliun',800,820,b,g)
# ---------- kolam
b=f'<g transform="translate(360 110)" filter="url(#tangan)"><path d="M-340 0V16A340 84 0 0 0 340 16V0Z" fill="#dfc1a8" stroke="{T}" stroke-width="2.6"/>'+E(0,0,340,84,'#fbf0e2',T,2.6)+E(0,2,306,70,'url(#kolam)',T,2.2)
for i in range(-10,11): 
    a=i*8.6*math.pi/180; b+=L(306*math.sin(a),2+70*math.cos(a),340*math.sin(a),84*math.cos(a),1.8)
b+='<path d="M-150 -36C-60 -10 60 -10 150 -36C110 -52 -110 -52 -150 -36Z" fill="#f4dcc6" opacity=".6"/>'
for x,y,s in [(-190,22,1),(-120,40,.8),(170,30,1.05),(232,8,.75),(-240,-4,.7),(95,48,.7)]:
    b+=f'<g transform="translate({x} {y}) scale({s})"><path d="M0 0L32 -7A34 12 0 1 0 28 8Z" fill="#7f8d62" stroke="#5d6b45" stroke-width="1.6"/>'+(''.join(f'<path d="M0 -4Q{k*8} -22 {k*13} -26Q{k*3+4} -12 0 -4Z" fill="#fbe9dc" stroke="{T2}" stroke-width="1.3"/>' for k in(-2,-1,0,1,2)) if s>.76 else '')+'</g>'
for x,y,w in [(-60,10,60),(40,-16,80),(20,26,50),(150,-4,40),(-150,-10,46)]: b+=f'<path d="M{x-w/2} {y}q{w/4} 5 {w/2} 0t{w/2} 0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".8"/>'
sv('kolam',720,220,b+'</g>',g)
# ---------- pohon tepi
q=random.Random(3); b=f'<g filter="url(#tangan)"><path d="M150 1500C170 1250 120 1000 180 760C200 640 160 520 190 380" stroke="#94694f" stroke-width="30" fill="none"/><path d="M165 900C220 800 300 760 340 680M175 1020C90 900 60 860 20 800M185 620C240 520 290 480 320 400" stroke="#94694f" stroke-width="13" fill="none"/></g>'
for cx,cy,rx,ry,n in [(120,300,250,230,620),(330,420,190,150,420),(60,620,230,190,520),(330,700,180,120,340),(130,130,190,130,320)]:
    b+=daunan(q,cx,cy,rx,ry,n,['#a4674a','#b87f5f','#cf9d7e','#e0b99c'],(18,34))
for i in range(26):
    x=q.uniform(20,470); y=q.uniform(480,800); n=q.randint(7,15)
    for j in range(n): b+=f'<path d="M0 0C6 -9 17 -8 24 0C17 8 6 8 0 0Z" transform="translate({x+math.sin(j*.7+i)*5:.0f} {y+j*15:.0f}) rotate({50 if j%2 else 130}) scale(.95)" fill="{["#a4674a","#cf9d7e","#b87f5f"][j%3]}"/>'
sv('pohon',560,1500,b)

# ---------- gumpalan daun untuk dinding dan hutan
W1={'tua':['#4d5b39','#5f6d47','#74825a','#8b9870'],'muda':['#74825a','#8b9870','#a5b088','#bcc4a0'],'karat':['#a4674a','#b87f5f','#cf9d7e','#e0b99c'],'merah':['#cda28f','#dcb7a5','#e8cdbd','#f3e2d5'],'jauh':['#b9bf9f','#c6cbb0','#d2d6bf','#dfe1cf'],'jauhkarat':['#d8b49c','#e0c1ab','#e8cfbc','#efdccc']}
for n,c in W1.items():
    for k in range(3):
        q=random.Random(k*7+len(n)); sv(f'g-{n}{k}',320,320,daunan(q,160,160,128,118,300,c,(18,36)))
# sulur bunga yang menjuntai dari atas
q=random.Random(5); b=''
for i in range(34):
    x=20+i*26+q.uniform(-8,8); n=int(9+13*abs(math.sin(i*.55+.4))+q.random()*5)
    for j in range(n):
        y=30+j*19; w=(1-j/n)*17+5; 
        if i%3==1:
            for k in range(4): b+=f'<ellipse cx="{x+q.uniform(-w,w):.0f}" cy="{y+q.uniform(-6,6):.0f}" rx="{8-j/n*3:.1f}" ry="{6-j/n*2:.1f}" fill="{q.choice(["#e9c3b1","#dda48e","#f5e3d2","#c98570"])}" stroke="#a9715a" stroke-opacity=".4"/>'
        else:
            for g in(35,145): b+=f'<path d="M0 0C6 -9 17 -8 24 0C17 8 6 8 0 0Z" transform="translate({x+math.sin(j*.5+i)*6:.0f} {y:.0f}) rotate({g+q.uniform(-12,12):.0f}) scale({1.15-j/n*.5:.2f})" fill="{q.choice(HIJAU)}"/>'
sv('sulur',920,520,b)
