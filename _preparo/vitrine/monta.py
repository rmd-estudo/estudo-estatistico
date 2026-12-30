import re
n=open('/home/claude/naval/pub/jogo.js').read(); m=open('molde.js').read()
a=n.index("const MAX = "); b=n.index("const aneis = "); part=n[a:b].replace("const ale = (a, b) => a + Math.random() * (b - a), de = (l) => l[Math.floor(Math.random() * l.length)];\n","")
c=n.index("function explode("); d=n.index("function chua("); part+=n[c:d].replace("anel(p, '#fff3a0', 2.4 * f, .45); treme(.32 * f);","treme(.2 * f);").replace("V(p.x, .5, p.z)","V(p.x, p.y, p.z)").replace("ale(.5, 1), p.z","p.y + ale(0, .5), p.z").replace("V(p.x, .6, p.z)","V(p.x, p.y, p.z)")
e=n.index("const som = {")+len("const som = "); f=n.index("const vibra ="); s=n[e:f].rstrip().rstrip(';').replace("guarda('som') !== '0'","true")
assert 'const ale' not in part
open('site/jogos.js','w').write(m.replace('/*PART*/',part).replace('/*SOM*/',s))
