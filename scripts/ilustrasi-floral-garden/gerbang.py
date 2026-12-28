from alat import *
def sv(n,w,h,b,extra=''): open(n+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{DEFS}{extra}{b}</svg>')
B='#5c3a2b'; BL='#8d6149'; EM='#c39a56'
def spiral(x,y,R,sx=1,sy=1,turn=2.1,w=7):
    p=[]
    for i in range(46):
        t=i/45; a=t*turn*2*math.pi; q=R*(1-t)**.85; p.append((x+sx*(q*math.cos(a)-R),y+sy*q*math.sin(a)))
    d='M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b in p)
    return f'<path d="{d}" stroke="{B}" stroke-width="{w}" fill="none"/><path d="{d}" stroke="{BL}" stroke-width="{w*.3:.1f}" fill="none"/><circle cx="{p[-1][0]:.0f}" cy="{p[-1][1]:.0f}" r="{w*.9:.0f}" fill="{EM}"/>'
def besi(d,w=10): return f'<path d="{d}" stroke="{B}" stroke-width="{w}" fill="none"/><path d="{d}" stroke="{BL}" stroke-width="{w*.28:.1f}" fill="none"/>'
# daun pintu kiri: 260 x 1060, engsel di kiri. Puncak naik ke tengah.
def top(x): return 190-150*math.sin(x/250*math.pi/2)**1.6
b='<g transform="translate(5 30)" filter="url(#tangan)">'
xs=[34,66,98,130,162,194,226]
for x in xs:
    y=top(x)-22; b+=besi(f'M{x} 1040V{y:.0f}',8)+f'<path d="M{x} {y-34:.0f}C{x+11} {y-14:.0f} {x+7} {y:.0f} {x} {y+4:.0f}C{x-7} {y:.0f} {x-11} {y-14:.0f} {x} {y-34:.0f}Z" fill="{EM}" stroke="{B}" stroke-width="2"/>'
for i in range(3):
    pass
b+=besi('M6 1048V180',15)+besi('M246 1048V34',15)
b+=besi('M4 '+f'{top(0):.0f}L'+'L'.join(f'{x} {top(x):.0f}' for x in range(8,250,8)),13)
b+=besi('M4 '+f'{top(0)+66:.0f}L'+'L'.join(f'{x} {top(x)+66:.0f}' for x in range(8,250,8)),9)
for x in range(20,240,32): b+=f'<circle cx="{x-2}" cy="{top(x)+33:.0f}" r="13" fill="none" stroke="{B}" stroke-width="6"/>'
b+=besi('M4 1044H250',15)+besi('M4 660H250',12)+besi('M4 790H250',12)
for sx,x in((1,122),(-1,130)): b+=spiral(x,725,28,sx,1,1.7,7)+spiral(x+sx*(-58),725,28,sx,-1,1.7,7)
b+=besi('M126 670L150 725L126 780L102 725Z',7)+f'<circle cx="126" cy="725" r="9" fill="{EM}"/>'
# hiasan bawah
for sx in(1,-1): b+=spiral(126+sx*-6,960,46,sx,1,1.8,7)+spiral(126+sx*-6,860,36,sx,-1,1.8,7)
b+=f'<circle cx="126" cy="910" r="11" fill="{EM}" stroke="{B}" stroke-width="2"/>'
b+=f'<circle cx="232" cy="725" r="15" fill="{EM}" stroke="{B}" stroke-width="3"/>'
sv('pintu',260,1090,b+'</g>')
# bingkai 2400x1600, tengah x=1200. pintu 948..1452, y 480..1540
g='''<linearGradient id="batu" x1="0" x2="1"><stop offset="0" stop-color="#e6cbb4"/><stop offset=".4" stop-color="#fbf1e4"/><stop offset="1" stop-color="#d2ab8f"/></linearGradient>'''
r=random.Random(21); b=''
HJ=['#5f6d47','#74825a','#8b9870','#a5b088','#bcc4a0']
for s in(-1,1):
    b+=f'<rect x="{-240 if s<0 else 1530}" y="860" width="1110" height="740" fill="#66744d"/>'
    for i in range(15):
        b+=daunan(r,1200+s*(360+i*78),870+r.uniform(-20,20)+(i>7)*-60,90,70,190,HJ,(16,30))
        b+=daunan(r,1200+s*(360+i*78),1090,90,190,330,HJ[:4],(16,32)); b+=daunan(r,1200+s*(360+i*78),1420,90,210,330,HJ[:3],(18,34))
b+='<g filter="url(#tangan)">'
for s in(-1,1):
    x=1200+s*306
    b+=f'<rect x="{x-46}" y="620" width="92" height="930" fill="url(#batu)" stroke="{T}" stroke-width="3"/><rect x="{x-29}" y="700" width="58" height="760" fill="none" stroke="{T}" stroke-width="2"/><rect x="{x-22}" y="708" width="44" height="744" fill="none" stroke="{T2}" stroke-width="1.6"/>'
    for i in range(60):
        yy=720+i*12.2; b+=f'<path d="M{x+4+r.uniform(-3,3):.0f} {yy:.0f}l{16} {9}" stroke="{T}" stroke-opacity=".35" stroke-width="1.6"/>'
    b+=f'<path d="M{x} 760C{x+18} 800 {x-18} 840 {x} 880S{x+18} 960 {x} 1000" stroke="{T}" stroke-width="2" fill="none"/>'
    for y,w,h in [(1540,130,40),(1512,114,28),(604,116,20),(584,132,20),(566,108,18)]: b+=f'<rect x="{x-w/2}" y="{y}" width="{w}" height="{h}" rx="4" fill="url(#batu)" stroke="{T}" stroke-width="3"/>'
    # jambangan
    b+=f'<path d="M{x-16} 566Q{x} 540 {x-8} 528H{x+8}Q{x} 540 {x+16} 566Z" fill="#f3dfca" stroke="{T}" stroke-width="2.6"/><path d="M{x-54} 462Q{x-50} 526 {x} 530Q{x+50} 526 {x+54} 462Z" fill="url(#batu)" stroke="{T}" stroke-width="3"/><rect x="{x-60}" y="450" width="120" height="14" rx="6" fill="#fbf1e4" stroke="{T}" stroke-width="2.6"/>'
    for k in range(-3,4): b+=f'<path d="M{x+k*14} 468Q{x+k*13} 510 {x+k*4} 528" stroke="{T}" stroke-width="1.8" fill="none"/>'
# lengkung atas
for ry,w in((250,14),(186,9)):
    d=f'M{1200-262} 600'+'L'+'L'.join(f'{1200-262*math.cos(t/40*math.pi):.0f} {600-(ry+70)*math.sin(t/40*math.pi)**.8:.0f}' for t in range(1,41)); b+=besi(d,w)
for t in range(3,38,3):
    if 16<t<24: continue
    a=t/40*math.pi; b+=besi(f'M{1200-262*math.cos(a):.0f} {600-256*math.sin(a)**.8:.0f}L{1200-262*math.cos(a):.0f} {600-320*math.sin(a)**.8:.0f}',6)
for s in(-1,1): b+=spiral(1200-s*8,250,44,s,-1,1.8,8)+spiral(1200-s*96,262,26,s,1,1.6,6)
b+='</g>'
b+=f'<g filter="url(#tangan)" transform="translate(1200 306) scale(3.1) translate(-24 -22)"><circle cx="24" cy="21" r="27" fill="#f8efe3" stroke="{B}" stroke-width="3.4"/><circle cx="24" cy="21" r="23.5" fill="none" stroke="{EM}" stroke-width="1"/><path d="M24 38C10 28 6 21 8 14C11 6 21 7 24 15C27 7 37 6 40 14C42 21 38 28 24 38Z" fill="none" stroke="{EM}" stroke-width="2.6"/></g>'
open('bingkai.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="2860" height="1600" viewBox="-230 0 2860 1600">{DEFS}{g}{b}</svg>')
