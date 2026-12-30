import sys,os
s=open('/tmp/jt.py').read(); i=s.index("    D=f'/home")
cab=s[:i].replace("G=sys.argv[1]; N=int(sys.argv[2])","G=sys.argv[1]; N=int(sys.argv[2]); TEMA=sys.argv[3]; W,HH=map(int,sys.argv[4].split('x')); OPS=[x.split('=') for x in sys.argv[5:]]; VID=os.environ.get('VID')").replace('import json','import os,json',1)
cab=cab.replace('SP="','SP="localStorage.setItem(\'rmd_"+G+"_cfg\',JSON.stringify({tema:\'"+TEMA+"\'}));')
if os.environ.get('VID'):
    cab=cab.replace("viewport=dict(width=w,height=h),","viewport=dict(width=w,height=h),device_scale_factor=2 if w<500 else 1.5,reduced_motion='reduce',").replace("else r.abort())","else (r.fulfill(body=QR,content_type='text/javascript') if 'qrcode' in r.request.url else r.abort()))").replace('with sync_playwright','QR=open("/home/claude/video/node_modules/qrcodejs/qrcode.min.js").read()+";(()=>{const Q=window.QRCode;window.QRCode=function(e,o){o.text=\\"https://rmd-estudo.github.io/estudo-estatistico/"+G+"/\\";return new Q(e,o)};window.QRCode.CorrectLevel=Q.CorrectLevel})()"\nwith sync_playwright')
corpo='''    CH=800 if VID else 844; D=f'/home/claude/video/telas/{G}-' if VID else f'/home/claude/teste/{G}-{TEMA}-'; tv=pg(W,HH); tv.screenshot(path=D+'inicio.png',full_page=True); tv.click('[data-h="#criar"]')
    for a,b2 in OPS: tv.click(f'#op-{a} [data-p="{b2}"]')
    tv.screenshot(path=D+'criar.png',full_page=True); tv.click('[type=submit]'); tv.wait_for_selector('.codigo-sala'); cod=tv.inner_text('.codigo-sala').strip(); tv.wait_for_timeout(400); tv.screenshot(path=D+'lobby0.png'); cel=[]
    for n in ['João','Maria','Ana','Davi','Raquel','Pedro','Lucas','Ester','Noemi','Tiago'][:N]:
        c=pg(390,CH,'?sala='+cod); c.fill('[name=nome]',n); c.click('[type=submit]'); c.wait_for_selector('.faixa.ok'); cel.append(c)
    tv.wait_for_timeout(1500); tv.screenshot(path=D+'tv-espera.png'); cel[0].screenshot(path=D+'cel-espera.png'); tv.click('[data-c=comecar]')
    st=lambda: db.execute('select estado,rodada,dados from jogos_salas where codigo=%s',[cod]).fetchone(); vis={}; cont={}; sobra={}
    def foto(k,c2=0):
        if cont.get(k,0)>=2: return
        cont[k]=cont.get(k,0)+1; tv.wait_for_timeout(500); tv.screenshot(path=D+f'tv-{k}{cont[k]}.png'); cel[c2].screenshot(path=D+f'cel-{k}{cont[k]}.png'); cel[-1].screenshot(path=D+f'celu-{k}{cont[k]}.png'); sobra[k]=tv.evaluate("[document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth]")+cel[0].evaluate("[document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth]")
    esp=lambda f:(tv.wait_for_function("f=>document.body.dataset.fase===f",arg=f,timeout=40000),[c.wait_for_function("f=>document.body.dataset.fase===f",arg=f,timeout=9000) for c in cel])
    for passo in range(80):
        e,r,d=st(); esp(e)
        if e=='fim': tv.wait_for_timeout(1500); foto('fim'); break
        if G=='verdade':
            v=db.execute('select verdade from verdade_frases where id=%s',[d['id']]).fetchone()[0]
            if e=='pergunta':
                if VID and r==1: cel[2].wait_for_timeout(500); cel[2].screenshot(path=D+'cel-antes1.png'); cel[2].click('.mi'); cel[2].wait_for_timeout(500); cel[2].screenshot(path=D+'cel-antes2.png'); cel[2].click('.mv'); cel[2].wait_for_timeout(500); cel[2].screenshot(path=D+'cel-antes3.png')
                for k,c in enumerate(cel): c.click('.mv' if v==(k==0 or (k+r)%3!=0) else '.mi')
                tv.wait_for_timeout(1400); foto('pergunta'); esp('resposta'); tv.wait_for_timeout(900); foto('resposta',1)
            else: tv.click('[data-c=avancar]')
        elif G=='quemsou':
            nome=db.execute('select nome from quemsou_pessoas where id=%s',[d['id']]).fetchone()[0]
            if e=='pista':
                n=d['n']
                if VID and n==1 and r==1: cel[2].wait_for_timeout(500); cel[2].screenshot(path=D+'cel-antes1.png'); D and tv.screenshot(path=D+'tv-antes1.png')
                for k,c in enumerate(cel):
                    c.wait_for_function("n=>document.querySelectorAll('[data-pista]').length&&document.querySelector('[data-pista]').dataset.pista==n||document.querySelector('.ja')",arg=str(n),timeout=9000)
                    if c.locator('.ja').count(): continue
                    certo=(k+r)%5+1<=n; q=c.locator('.op-nome:not([disabled])'); alvo=q.filter(has_text=nome) if certo else q.filter(has_not_text=nome)
                    alvo.first.click(timeout=4000)
                tv.wait_for_timeout(1300); foto(f'pista{n}',2)
                for _ in range(60):
                    tv.wait_for_timeout(400); e2,_r,d2=st()
                    if e2!='pista' or d2['n']!=n: break
            else: tv.wait_for_timeout(900); foto('revelacao',1); tv.click('[data-c=avancar]')
        else:
            if e=='volta':
                ce=db.execute('select certa from jerico_versos where id=%s',[d['id']]).fetchone()[0]
                if VID and r==1: cel[0].wait_for_timeout(500); cel[0].screenshot(path=D+'cel-antes1.png'); tv.screenshot(path=D+'tv-antes1.png')
                for k,c in enumerate(cel):
                    if (k+r)%5: c.locator('.op').get_by_text(ce,exact=True).click()
                    else: c.locator('.op').filter(has_not_text=ce).first.click()
                tv.wait_for_timeout(1300); foto('volta'); esp('golpe'); tv.wait_for_timeout(1500); foto('golpe'+('7' if r==7 else ''),1)
            elif e=='golpe': tv.click('[data-c=avancar]')
            elif e=='grito':
                for z in range(int(os.environ.get('GRITOS','45'))): [c.locator('.gritar').dispatch_event('pointerdown') for c in cel]
                foto('grito'); print('toques',[x[0] for x in db.execute("select extra->>'g' from jogos_jogadores where sala=%s",[cod]).fetchall()]); esp('fim')
    print('sobra',sobra); print('voz',tv.evaluate('LOG')); print('recusas',ER); print('pontos',db.execute('select nome,pontos from jogos_jogadores where sala=%s order by criado_em',[cod]).fetchall(),st()[2].get('forca'),st()[2].get('venceu')); print('voz cel',sum(len(c.evaluate('LOG')) for c in cel)); b.close()
print('erros',errs)
'''
exec(cab+corpo)
