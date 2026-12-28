import math,random
T='#8a4f3a'; T2='#b98468'
def P(d,fill='none',s=T,w=2,o=1,extra=''): return f'<path d="{d}" fill="{fill}" stroke="{s}" stroke-width="{w}" opacity="{o}" {extra}/>'
def L(x1,y1,x2,y2,w=2,s=T,o=1): return f'<path d="M{x1:.1f} {y1:.1f}L{x2:.1f} {y2:.1f}" stroke="{s}" stroke-width="{w}" opacity="{o}" fill="none"/>'
def E(cx,cy,rx,ry,fill='none',s=T,w=2,o=1): return f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{fill}" stroke="{s}" stroke-width="{w}" opacity="{o}"/>'
DEFS='''<defs>
<filter id="tangan" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
<filter id="air" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="4" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.4 1.9" result="m"/><feComposite in="d" in2="m" operator="arithmetic" k1=".55" k2=".55" result="c"/><feGaussianBlur stdDeviation="1.1"/></filter>
<filter id="kabur"><feGaussianBlur stdDeviation="26"/></filter>
<filter id="kelopak" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9"/></filter>
</defs>'''
def daunan(r,cx,cy,rx,ry,n,cols,size=(10,22),lines=True,fall=None):
    """Gumpalan daun: banyak daun kecil, yang atas lebih terang."""
    o=[]
    pts=[]
    for _ in range(n):
        a=r.random()*2*math.pi; q=math.sqrt(r.random()); pts.append((cx+rx*q*math.cos(a),cy+ry*q*math.sin(a)))
    pts.sort(key=lambda p:-((p[1]-cy)/ry)*.7-r.random()*.6)
    for i,(x,y) in enumerate(pts):
        s=r.uniform(*size); g=r.uniform(0,360) if fall is None else fall+r.uniform(-35,35)
        k=min(len(cols)-1,max(0,int((i/len(pts))*len(cols)+r.uniform(-.7,.7))))
        o.append(f'<g transform="translate({x:.0f} {y:.0f}) rotate({g:.0f}) scale({s/20:.2f})"><path d="M0 0C6 -9 17 -8 24 0C17 8 6 8 0 0Z" fill="{cols[k]}"/>'+('<path d="M2 0H20" stroke="#fff" stroke-opacity=".28" stroke-width="1"/>' if lines and s>13 else '')+'</g>')
    return ''.join(o)
def mawar(r,R,c):
    """Peoni: kelopak berlapis dari luar ke dalam. c = (tepi, tengah, dalam, garis)"""
    o=[]
    for lay in range(7):
        q=1-lay*.135; n=max(4,9-lay); off=r.random()*6
        for i in range(n):
            a=off+i*2*math.pi/n+r.uniform(-.12,.12); rr=R*q
            w=rr*r.uniform(.56,.72); d=rr*.98
            x=math.degrees(a)
            col=c[0] if lay<2 else c[1] if lay<4 else c[2]
            e=r.uniform(.88,1.04)
            o.append(f'<g transform="rotate({x:.0f})"><path d="M{d*.12:.0f} 0C{d*.2:.0f} {-w*.9:.0f} {d*.72*e:.0f} {-w*1.02:.0f} {d*.96*e:.0f} {-w*.38:.0f}Q{d*.9*e:.0f} {-w*.12:.0f} {d*1.0*e:.0f} {w*.1:.0f}C{d*.94*e:.0f} {w*.7:.0f} {d*.4:.0f} {w*.95:.0f} {d*.12:.0f} 0Z" fill="{col}" stroke="{c[3]}" stroke-opacity=".5" stroke-width="{R/75:.2f}"/>'
              +''.join(f'<path d="M{d*.3:.0f} {w*k*.3:.0f}Q{d*.6:.0f} {w*k*.62:.0f} {d*.84:.0f} {w*k*.55:.0f}" stroke="{c[3]}" stroke-opacity=".2" stroke-width="{R/110:.2f}" fill="none"/>' for k in(-1,-.4,.3,.9))+'</g>')
    return ''.join(o)
def anemon(r,R,c,n=6):
    o=[]
    for lay in range(2):
        for i in range(n):
            a=(i+lay*.5)*360/n+r.uniform(-6,6); d=R*(1-lay*.14)*r.uniform(.94,1.04); w=d*.52
            o.append(f'<g transform="rotate({a:.0f})"><path d="M0 0C{d*.2:.0f} {-w*.9:.0f} {d*.75:.0f} {-w*1.1:.0f} {d*.97:.0f} {-w*.35:.0f}Q{d*.92:.0f} 0 {d:.0f} {w*.25:.0f}C{d*.8:.0f} {w*1.05:.0f} {d*.2:.0f} {w*.9:.0f} 0 0Z" fill="{c[lay]}" stroke="{c[2]}" stroke-opacity=".5" stroke-width="{R/80:.2f}"/>'
              +''.join(f'<path d="M{d*.2:.0f} {w*k*.15:.0f}Q{d*.5:.0f} {w*k*.5:.0f} {d*r.uniform(.6,.85):.0f} {w*k*.5:.0f}" stroke="{c[2]}" stroke-opacity=".3" stroke-width="{R/110:.2f}" fill="none"/>' for k in(-1.2,-.6,0,.6,1.2))+'</g>')
    for i in range(34):
        a=r.random()*6.28; q=R*r.uniform(.17,.3)
        o.append(f'<path d="M0 0L{q*math.cos(a):.1f} {q*math.sin(a):.1f}" stroke="{c[3]}" stroke-width="{R/90:.2f}"/><circle cx="{q*math.cos(a):.1f}" cy="{q*math.sin(a):.1f}" r="{R/34:.2f}" fill="{c[3]}"/>')
    o.append(f'<circle r="{R*.12:.1f}" fill="{c[4]}"/>')
    return ''.join(o)
def ranting(r,Lh,cols,n=11,wide=.34):
    o=[f'<path d="M0 0Q{Lh*.12:.0f} {-Lh*.5:.0f} {-Lh*.04:.0f} {-Lh:.0f}" fill="none" stroke="{cols[0]}" stroke-width="{Lh/110:.1f}"/>']
    for i in range(n):
        t=.12+.88*i/(n-1); x=2*(1-t)*t*Lh*.12-t*t*Lh*.04; y=-(2*(1-t)*t*.5+t*t)*Lh
        g=-90+(0 if i==n-1 else (55 if i%2 else -55)+r.uniform(-9,9)); s=Lh*wide*(1.1-t*.55)
        o.append(f'<g transform="translate({x:.0f} {y:.0f}) rotate({g:.0f})"><path d="M0 0C{s*.25:.0f} {-s*.3:.0f} {s*.7:.0f} {-s*.27:.0f} {s:.0f} 0C{s*.7:.0f} {s*.2:.0f} {s*.25:.0f} {s*.24:.0f} 0 0Z" fill="{cols[1+i%(len(cols)-1)]}"/><path d="M0 0H{s*.9:.0f}" stroke="{cols[0]}" stroke-opacity=".5" stroke-width="{Lh/260:.1f}"/></g>')
    return ''.join(o)
PEONI=('#e9c3b1','#dda48e','#c98570','#7f4433'); KREM=('#fbf3e8','#f5e3d2','#e8c5a8','#a9714f'); 
ANE=('#cf7a50','#dd9468','#7d3b22','#4a2b20','#6d7a4d'); PUTIH=('#fffaf2','#f7ecdf','#b08a6a','#b8935a','#8b9a63')
HIJAU=('#5d6b45','#7f8d62','#9aa77c','#6d7b52'); 
