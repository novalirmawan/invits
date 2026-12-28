from alat import *
def sv(n,w,h,b): open(n+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{DEFS}{b}</svg>')
r=random.Random(5)
def fl(n,b,S=440): sv(n,S,S,f'<g transform="translate({S/2} {S/2})" filter="url(#kelopak)">{b}</g>')
fl('peoni',mawar(r,195,PEONI)); fl('peoni-krem',mawar(r,195,KREM)); fl('anemon',anemon(r,195,ANE)); fl('putih',anemon(r,195,PUTIH,5))
sv('ranting',440,700,f'<g transform="translate(215 690) scale(.93)" filter="url(#kelopak)">{ranting(r,640,HIJAU,15,.3)}</g>')
