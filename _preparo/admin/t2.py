exec(open('t.py').read().split("with sync_playwright() as p:")[0])
import time
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding'])
    c=b.new_context(viewport=dict(width=390,height=844),service_workers='block'); c.add_init_script("window.__ctlTeste=1")
    fase={'v':'aberta'}
    def r2(r):
        n=r.request.url.split('/')[-1]
        if n.startswith('ctl_'): return rota(r)
        if n in('bingo_estado','leilao_estado'): return r.fulfill(status=200,content_type='application/json',body=json.dumps(dict(estado=fase['v'],codigo='ABCDE',jogadores=[],sorteadas=[],ganhadores=[],versao=1)))
        return rota(r)
    c.route('**/rest/v1/rpc/*',r2); conta=lambda j: db.execute("select coalesce(sum(abriu),0),coalesce(sum(jogou),0),coalesce(sum(seg),0) from ctl_uso where jogo=%s",[j]).fetchone()
    def pg(u): x=c.new_page(); x.on('pageerror',lambda e:E.append(u+' '+str(e)[:150])); x.goto(U+u); x.wait_for_timeout(2500); return x
    def vis(x): return x.evaluate("['#menu','#jogo','#fim','#placar'].map(s=>{const e=document.querySelector(s);return e?!e.hidden:null})")
    for g in ('pares','caminho'):
        a0=conta(g); x=pg(g+'/'); x.click('#bsolo'); x.wait_for_timeout(12500); print(g,vis(x),a0,conta(g)); x.close()
    for g in ('dama','canaa','ovelhas','domino'):
        a0=conta(g); x=pg(g+'/'); x.click('#bsolo'); x.wait_for_timeout(400); 
        if x.locator('#solo .vai').count(): x.locator('#solo .vai').first.click()
        x.wait_for_timeout(13000); print(g,vis(x),a0,conta(g)); x.close()
    a0=conta('mae'); x=pg('mae/'); x.click('#bsoz'); [x.fill(f'#n{i}',q) for i,q in enumerate(['Lúcia','','Davi'])]; x.locator('.soueu').first.click(); x.click('#fsoz .bt'); x.wait_for_timeout(13000); print('mae',vis(x),a0,conta('mae')); x.close()
    # sala com fase no banco (arca): menu, espera, jogo
    a0=conta('arca'); x=pg('arca/'); x.evaluate("document.body.dataset.fase='aberta'"); x.wait_for_timeout(9500); a1=conta('arca'); x.evaluate("document.body.dataset.fase='pergunta'"); x.wait_for_timeout(12000); print('arca espera',a1,'jogo',conta('arca')); x.close()
    for g in ('bingo','leilao'):
        fase['v']='aberta'; x=pg(g+'/'); q=f"fetch('https://cxzzutbijljjteapowuv.supabase.co/rest/v1/rpc/{g}_estado',{{method:'POST',body:'{{}}'}}).then(r=>r.json()).then(j=>j.estado)"; print(g,x.evaluate(q)); x.wait_for_timeout(9000); a1=conta(g); fase['v']='jogando'; x.evaluate(q); x.wait_for_timeout(11500); a2=conta(g); fase['v']='fim'; x.evaluate(q); x.wait_for_timeout(3000); fase['v']='jogando'; x.evaluate(q); x.wait_for_timeout(11500); print('  espera',a1,'jogo',a2,'segunda partida',conta(g)); x.close()
    # bloqueio no meio da partida e volta; sem internet o jogo segue
    x=pg('pesca/'); x.click('#bsolo'); x.click('#jogar'); c.unroute('**/rest/v1/rpc/*'); c.route('**/rest/v1/rpc/*',lambda r:r.abort()); y=pg('davi/'); print('sem internet abre',y.locator('[role=alertdialog]').count()==0); z=pg(''); print('plataforma sem internet',z.locator('.grade a').count())
    print('erros',E); b.close()
