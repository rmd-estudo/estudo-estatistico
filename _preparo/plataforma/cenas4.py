import sys; G0=sys.argv[1]; D0=sys.argv[2] if len(sys.argv)>2 else '390x844'
P={'camelos':[('',900),('',1700),('',6000),("J.eu.z=89;J.l.forEach((c,i)=>{if(c!==J.eu)c.z=80+i})",900),('',900)],'balanca':[('',2500),("['Elefante','Leão','Ovelha','Girafa','Porco','Ovelha','Leão','Porco'].forEach((n,i)=>J.coloca(n,(i%2?1:-1)*(1+i*.3),i));J.n=8",3500),("['Ovelha','Porco','Ovelha','Porco','Macaco','Macaco'].forEach((n,i)=>J.coloca(n,(i%2?1:-1)*(1+i*.4),i));J.bt=0",2200),('J.ang=.3;J.vel=1.6',900),('',900)],'pesca':[('',1500),('',6500),("__v.X().t0-=38000",1500),("__v.X().t0-=13000",7500)],'travessia':[('',900),('',1700),('',5500),("J.z=-J.meta+6;J.prox=J.meta;J.zc=0",1600),('',1300),('',900)]}
sys.argv=['x',G0,'0','nao','dia','c',D0]
src=open('t.py').read(); i=src.index("    if NP==0:"); src=src[:i]+"""    x=pg(*DIM); x.wait_for_timeout(1500); x.click('#bsolo'); x.click('#jogar')
    for k,(js,ms) in enumerate(P[G0]):
        if js: x.evaluate('()=>{const J=__v.J();'+js+'}')
        x.wait_for_timeout(ms); x.screenshot(path=f'/tmp/q-{G0}-{DIM[0]}-{k}.png')
    print(G0,x.evaluate('__v.info().calls'),E[:2]); b.close()
"""
exec(compile(src,'c','exec'))
