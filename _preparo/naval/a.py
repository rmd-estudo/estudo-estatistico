# arrumar com o dedo, sozinho até atirar, tempo esgotado e voltar para a sala
src=open('/home/claude/naval/m.py').read(); i=src.index("    s=lambda x,n:")
import sys; sys.argv=['m.py','duelo','2','nao','dia','c']
src=src[:i]+'''    x=pg(390,844); ev=x.evaluate; x.click('#bsolo'); x.click('#jogar'); x.wait_for_function("__naval.G.fase==='arruma'"); x.wait_for_timeout(3500)
    xy=lambda i,z=7:ev("([i,z])=>{const n=__naval,v=n.pos(i,z).setY(.45).project(n.cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}",[i,z]); nav=lambda:ev("__naval.LM.f.nav")
    def ok(n):
        d={c:k for k,q in enumerate(n) for c in q}; return len(d)==12 and sorted(map(len,n))==[2,3,3,4] and all(d.get(v,k)==k for c,k in d.items() for v in ([c-1] if c%8 else [])+([c+1] if c%8<7 else [])+[c-8,c+8] if v in d)
    gir=mov=0
    for r in range(14):
        a=nav(); k=r%4; p1=xy(a[k][0]); x.mouse.move(*p1); x.mouse.down(); 
        if r%2: q=xy(random.randrange(64)); x.mouse.move(*q,steps=4)
        if r==1: x.wait_for_timeout(400); x.screenshot(path='/tmp/m-c-arrasta.png')
        x.mouse.up(); x.wait_for_timeout(120); b2=nav(); assert ok(b2),b2; gir+=(not r%2 and b2!=a); mov+=(r%2 and b2!=a)
        if r%5==4: x.click('#misturar')
    print('giros',gir,'mudanças',mov); x.click('#pronto'); x.wait_for_function("__naval.G.fase==='minha'"); x.wait_for_timeout(2500); ag=ev("[...Array(64).keys()].find(i=>!__naval.LI.f.nav.flat().includes(i))"); x.mouse.click(*xy(ag,-7)); x.wait_for_function("__naval.G.eu.tiros.size>0"); x.wait_for_function("__naval.G.fase==='minha'"); print('sozinho ok'); x.click('#sair'); x.wait_for_selector('#menu:not([hidden])')
    x.click('#bajuda'); x.wait_for_timeout(300); x.screenshot(path='/tmp/m-c-ajuda.png'); x.click('#ajuda header button'); x.click('#bsolo'); x.wait_for_timeout(300); x.screenshot(path='/tmp/m-c-solo.png'); x.click('#solo header button')
    x.click('#bamigos'); x.click('[data-m=duelo]'); x.fill('#nome','<b>Zé'); x.click('#fcriar button'); x.wait_for_selector('.convite strong'); cod=x.inner_text('.convite strong').strip()
    y=pg(390,844); y.click('#bamigos'); y.click('#bcodigo'); y.fill('#codigo','ZZZZZ'); y.fill('#nome2','Lia'); y.click('#fentrar button'); y.wait_for_selector('#recado:not([hidden])'); print(y.inner_text('#recado')); y.fill('#codigo',cod.lower()); y.click('#fentrar button'); y.wait_for_selector('.convite strong'); x.wait_for_selector('#iniciar:not([disabled])'); print('nomes',x.inner_text('#sala ul')); x.click('#iniciar')
    for z in (x,y): z.wait_for_function("__naval.G.fase==='arruma'")
    x.click('#pronto'); y.reload(); y.wait_for_function('window.__naval'); y.evaluate('__naval.vel(3)'); y.wait_for_timeout(500); print('botão',y.inner_text('#voltar')); y.click('#voltar'); y.wait_for_function("__naval.G.fase==='arruma'"); db.execute("update jogos_salas set fase_fim=now()+interval '4s' where codigo=%s",[cod]); y.wait_for_function("['minha','assiste'].includes(__naval.G.fase)"); print('tempo da frota ok')
    for q in range(8):
        db.execute("update jogos_salas set fase_fim=now()-interval '3s' where codigo=%s and estado='batalha'",[cod]); n=db.execute("select dados->>'n' from jogos_salas where codigo=%s",[cod]).fetchone()[0]
        for _ in range(200):
            if db.execute("select dados->>'n' from jogos_salas where codigo=%s",[cod]).fetchone()[0]!=n: break
            x.wait_for_timeout(100)
        if db.execute("select estado from jogos_salas where codigo=%s",[cod]).fetchone()[0]=='fim': break
    x.wait_for_selector('#fim:not([hidden])'); print('abandono encerra',q,x.inner_text('#fim p')); x.click('#trocar'); x.wait_for_selector('#menu:not([hidden])'); print('erros',E,REC); b.close()
'''
exec(compile(src,'a','exec'))
