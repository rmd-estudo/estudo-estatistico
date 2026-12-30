import sys,io
sys.path.insert(0,'/home/claude/desenha'); from esbocos import E
s=open('/tmp/jt.py').read(); i=s.index("    D=f'/home")
cab=s[:i].replace("c=b.new_context(viewport=dict(width=w,height=h),","c=b.new_context(viewport=dict(width=w,height=h),device_scale_factor=2 if w<500 else 1.5,reduced_motion='reduce',").replace("else r.abort())","else (r.fulfill(body=QR,content_type='text/javascript') if 'qrcode' in r.request.url else r.abort()))").replace('with sync_playwright','QR=open("/home/claude/video/node_modules/qrcodejs/qrcode.min.js").read()+";(()=>{const Q=window.QRCode;window.QRCode=function(e,o){o.text=\\"https://rmd-estudo.github.io/estudo-estatistico/desenha/\\";return new Q(e,o)};window.QRCode.CorrectLevel=Q.CorrectLevel})()"\nwith sync_playwright').replace("G=sys.argv[1]; N=int(sys.argv[2])","G='desenha'; N=int(sys.argv[1]); TEMA=sys.argv[2]; W,HH=map(int,sys.argv[3].split('x')); MODO=sys.argv[4]")
cab=cab.replace('SP="','SP="localStorage.setItem(\'rmd_desenha_cfg\',JSON.stringify({tema:\'"+TEMA+"\'}));').replace("if k=='p_config' else '') for k in ks","if k in('p_config','p_ops') else '') for k in ks").replace("json.dumps(a[k]) if k=='p_config'","json.dumps(a[k]) if k in('p_config','p_ops')")
corpo='''    from PIL import Image,ImageChops; import base64
    D='/home/claude/video/telas/desenha-'; tv=pg(W,HH); tv.screenshot(path=D+'inicio.png',full_page=True); tv.click('[data-h="#criar"]'); tv.click(f'#op-palpite [data-p="{MODO}"]'); tv.click('#op-qtd [data-p="6"]'); tv.click('#op-tempo [data-p="60"]'); tv.screenshot(path=D+'criar.png',full_page=True); tv.click('[type=submit]'); tv.wait_for_selector('.codigo-sala'); cod=tv.inner_text('.codigo-sala').strip(); cel=[]; tv.wait_for_timeout(500); tv.screenshot(path=D+'lobby0.png')
    for n in ['João','Maria','Ana','Davi','Raquel','Pedro','Lucas','Ester'][:N]:
        c=pg(390,800,'?sala='+cod); c.fill('[name=nome]',n); c.click('[type=submit]'); c.wait_for_selector('.faixa.ok'); cel.append(c)
    [db.execute('select desenha_entrar(%s,%s)',[cod,n]) for n in ('Lucas','Ester')]
    tv.wait_for_timeout(1500); tv.screenshot(path=D+'tv-espera.png'); cel[0].screenshot(path=D+'cel-espera.png'); tv.click('[data-c=comecar]'); nomes=list(E)
    img=lambda x,sel:Image.open(io.BytesIO(base64.b64decode(x.evaluate("s=>document.querySelector(s).toDataURL().split(',')[1]",sel)))).convert('L')
    for r in range(1,(1 if MODO=='escolher' else 6)+1):
        tv.wait_for_function("document.body.dataset.fase==='escolha'",timeout=20000); d=r-1; a=cel[d]; a.wait_for_selector('.escolhas'); tv.wait_for_timeout(700)
        if r==1: tv.screenshot(path=D+'tv-escolha.png'); a.screenshot(path=D+'cel-escolha.png'); cel[1].wait_for_timeout(600); cel[1].screenshot(path=D+'cel-olhe.png')
        es=E[nomes[(r-1)%len(nomes)]]; db.execute("update jogos_salas set dados=jsonb_set(dados,'{ops,0}',to_jsonb((select id from desenha_lista where palavra=%s))) where codigo=%s",[nomes[(r-1)%len(nomes)],cod]); a.wait_for_timeout(1400); a.click('.escolhas .nota >> nth=0'); a.wait_for_selector('.minha'); a.wait_for_timeout(900); b0=a.locator('.minha').bounding_box(); X=lambda p:(b0['x']+p['x']*b0['width']/1000,b0['y']+p['y']*b0['height']/1000)
        pal=a.inner_text('.tarefa h1')
        for k,(c0,e0,path) in enumerate(es):
            a.click(f'[data-giz="{c0}"]'); a.click(f'[data-esp="{e0}"]')
            for sub in ['M'+z for z in path.split('M')[1:]]:
                pts=a.evaluate("d=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);const L=p.getTotalLength(),n=Math.max(1,Math.round(L/38));return Array.from({length:n+1},(_,i)=>{const q=p.getPointAtLength(L*i/n);return {x:Math.min(999,q.x+Math.random()*5),y:Math.min(999,q.y+Math.random()*5)}})}",sub)
                a.mouse.move(*X(pts[0])); a.mouse.down(); [a.mouse.move(*X(p)) for p in pts[1:]]; a.mouse.up()
            if k==2 and r==2: a.click('[data-op=u]'); a.click('[data-op=u]'); a.click('[data-op=l]'); a.click('[data-op=u]')
            if k==1 and r==3: a.reload(); a.wait_for_selector('.minha'); a.wait_for_timeout(1200); b0=a.locator('.minha').bounding_box()
            if k==1 and r==1: a.screenshot(path=D+'cel-inicio-desenho.png')
            if k==3 and r==1: tv.wait_for_timeout(300); tv.screenshot(path=D+'tv-riscando.png')
        out=[c for j,c in enumerate(cel) if j!=d]
        if MODO=='escrever':
            g=['barco','submarino','Davi','um peixe','sereia'][:max(1,len(out)-1)]
            for c,t in zip(out,g): c.wait_for_selector('#fPalpite'); c.fill('[name=p]',t); c.press('[name=p]','Enter')
        else: out[0].wait_for_selector('.alternativas'); out[0].locator('.alternativas .btn').filter(has_not_text=pal).first.click()
        tv.wait_for_timeout(1500)
        if r==1: out[0].screenshot(path=D+('cel-alt.png' if MODO=='escolher' else 'cel-palpite.png')); (out[3].screenshot(path=D+'cel-quente.png') if MODO=='escrever' else 0)
        A,B=img(a,'.minha'),img(tv,'.papel canvas'); h=ImageChops.difference(A,B).histogram(); print('desenho',r,pal,'pixels diferentes celular x TV:',sum(h[40:]),'pretos',sum(A.histogram()[:200]))
        if r==1: a.screenshot(path=D+'cel-desenho.png')
        falta=out if r!=2 else out[1:2]
        for c in falta:
            c.wait_for_timeout(1100 if MODO=='escrever' else 200)
            if MODO=='escrever': c.fill('[name=p]',pal); c.press('[name=p]','Enter')
            else:
                q=c.locator('.alternativas .btn').filter(has_text=pal).first; q.click(timeout=9000)
            if r==1 and c is out[1]: tv.wait_for_timeout(1600); tv.screenshot(path=D+'tv-desenho.png'); c.screenshot(path=D+'cel-acertou.png')
        tv.wait_for_timeout(1500); tv.click('[data-c=avancar]')
        tv.wait_for_function("document.body.dataset.fase==='resposta'",timeout=20000); tv.wait_for_timeout(1800); print('  resposta sobra',tv.evaluate("[document.documentElement.scrollHeight-innerHeight,document.documentElement.scrollWidth-innerWidth]"))
        if r<3: tv.screenshot(path=D+f'tv-resposta{r}.png'); out[0].wait_for_timeout(400); out[0].screenshot(path=D+f'cel-resposta{r}.png')
        if r==2: a.screenshot(path=D+'cel-resposta-artista.png')
        tv.click('[data-c=avancar]')
    if MODO=='escolher': cel[2].screenshot(path=D+'x.png'); b.close(); sys.exit()
    tv.wait_for_function("document.body.dataset.fase==='fim'"); tv.wait_for_timeout(5500); tv.screenshot(path=D+'tv-fim.png',full_page=W<900); cel[0].screenshot(path=D+'cel-fim.png'); print('quadros',tv.locator('.quadrinho canvas').count(),'sobra fim',tv.evaluate("document.documentElement.scrollHeight-innerHeight"))
    print('voz',tv.evaluate('LOG')); print('recusas',ER); print('pontos',db.execute('select nome,pontos from jogos_jogadores where sala=%s order by criado_em',[cod]).fetchall()); b.close()
print('erros',errs)
'''
exec(cab+corpo)
