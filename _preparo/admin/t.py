import json,threading,http.server,functools,psycopg,re
from playwright.sync_api import sync_playwright
R='/home/claude/rmd-jogos.github.io'; K=open('chave.txt').read()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory=R)); threading.Thread(target=srv.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{srv.server_port}/'
db=psycopg.connect('host=/tmp/pgt port=5544 user=postgres dbname=postgres',autocommit=True); E=[]; db.execute('delete from ctl_tentativas')
def rota(r):
    n=r.request.url.split('/')[-1]; a=json.loads(r.request.post_data)
    try:
        ks=list(a); f=lambda k,v: (json.dumps(v) if isinstance(v,dict) else v); v=db.execute('select to_jsonb(public.'+n+'('+','.join(k+' => %s'+('::uuid' if k in('p_id','p_aparelho') else '::text[]' if k in('p_jogos',) else '') for k in ks)+'))',[f(k,a[k]) for k in ks]).fetchone()[0]; r.fulfill(status=200,content_type='application/json',body=json.dumps(v))
    except psycopg.Error as e: r.fulfill(status=400,content_type='application/json',body=json.dumps(dict(message=e.diag.message_primary)))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding'])
    def ctx(w=390,h=844):
        c=b.new_context(viewport=dict(width=w,height=h),service_workers='block',has_touch=True,is_mobile=w<500); c.add_init_script("window.__ctlTeste=1"); c.route('**/rest/v1/rpc/*',rota); return c
    def pg(c,u):
        x=c.new_page(); x.on('pageerror',lambda e:E.append(u+' '+str(e)[:200])); x.goto(U+u); x.wait_for_timeout(1500); return x
    def conta(j): return db.execute("select coalesce(sum(abriu),0),coalesce(sum(jogou),0),coalesce(sum(seg),0) from ctl_uso where jogo=%s",[j]).fetchone()
    A=ctx(); x=pg(A,''); print('plataforma: jogos',x.locator('.grade a').count(),'stop some',x.locator('a[href="stop/"]').count()==0); x.screenshot(path='/tmp/c-plat.png'); x.close()
    def joga(j,passos):
        x=pg(A,j+'/')
        for s in passos:
            try: x.locator(s).first.click(timeout=4000)
            except Exception as e: print('   passo',j,s,'falhou')
            x.wait_for_timeout(700)
        x.wait_for_timeout(11500); print(j,'jogo/fim',x.evaluate("['#jogo','#fim','#placar'].map(s=>{const e=document.querySelector(s);return e?!e.hidden:null})"),x.evaluate('document.body.dataset.fase||""')); x.close(); print('   conta',conta(j))
    joga('mana',['#bsolo','#jogar']); joga('naval',['#bsolo','#jogar','text=/Começar|Pronto/']); joga('pares',['#menu button']); joga('dama',['#menu button']); joga('stop',['#bjogar','#fequipes .bt.verm'])
    joga('mae',['#bsoz']) ; 
    x=pg(A,'arca/'); x.wait_for_timeout(500); print('arca texto',x.inner_text('#app')[:80].replace('\n',' ')); x.close()
    # administrador
    adm=ctx(); a=pg(adm,'admin/'); a.fill('#senha','1234'); a.click('#lb'); a.wait_for_timeout(500); print('sem link:',a.inner_text('#le')); a.close(); a=pg(adm,'admin/#ativar='+K); a.screenshot(path='/tmp/c-login.png'); a.fill('#senha','1234'); a.click('#lb'); a.wait_for_timeout(700); print(a.inner_text('#lt')); a.fill('#n1','abc'); a.fill('#n2','abc'); a.click('#lb'); a.wait_for_timeout(400); print('fraca:',a.inner_text('#le')); a.fill('#n1','igreja-viva-7'); a.fill('#n2','igreja-viva-7'); a.click('#lb'); a.wait_for_timeout(1200); a.screenshot(path='/tmp/c-painel.png',full_page=True)
    a.click('[data-t=enviar]'); a.fill('#enome','Irmã Maria'); a.click('#oque [data-v=alguns]'); a.locator('#ejogos input[value=mana]').check(); a.screenshot(path='/tmp/c-enviar.png'); a.click('#fenv .bt'); a.wait_for_timeout(700); l1=a.inner_text('#pronto .lk'); a.screenshot(path='/tmp/c-link.png')
    a.click('#oque [data-v=todos]'); a.fill('#enome','Grupo de Jovens'); a.click('#emax [data-v="0"]'); a.click('#fenv .bt'); a.wait_for_timeout(700); l2=a.inner_text('#pronto .lk'); print(l1.replace(U,''),l2.replace(U,''))
    M=ctx(); m=pg(M,l1.replace(U,'')); print('maria url',m.url.replace(U,''),'liberada',m.locator('[role=alertdialog]').count()==0); m2=pg(M,''); print('maria vê',m2.locator('.grade a').count(),'jogo'); m2.screenshot(path='/tmp/c-maria.png'); m3=pg(M,'davi/'); print('maria no davi:',m3.inner_text('[role=alertdialog]').replace('\n',' ')); m3.screenshot(path='/tmp/c-neg.png')
    V=ctx(1280,720); v=pg(V,''); a.click('[data-t=jogos]'); a.wait_for_timeout(300); a.screenshot(path='/tmp/c-jogos.png'); a.click('#modo [data-v=liberados]'); a.wait_for_timeout(300); print('pede sim:',a.inner_text('#av')); a.click('#modo [data-v=liberados]'); a.wait_for_timeout(600)
    v.reload(); v.wait_for_timeout(1500); print('visitante fechado:',v.inner_text('[role=alertdialog]').replace('\n',' ')); s=pg(V,'mana/?sala=ABCDE'); print('convidado de sala entra',s.locator('[role=alertdialog]').count()==0); s.close(); v.reload(); v.wait_for_timeout(1500); print('mas a plataforma continua fechada',v.locator('[role=alertdialog]').count()==1)
    a.locator('#jogos input[value=stop]').check(); a.wait_for_timeout(500); g=pg(ctx(),l2.replace(U,'')); print('jovens vê',g.locator('.grade a').count()); aa=pg(adm,''); print('administrador vê',aa.locator('.grade a').count(),'aviso',aa.locator('[role=alertdialog]').count()); aa.close()
    a.click('[data-t=pessoas]'); a.wait_for_timeout(900); a.screenshot(path='/tmp/c-pessoas.png'); a.click('#lista button:has-text("Maria")'); a.wait_for_timeout(300); a.screenshot(path='/tmp/c-maria2.png'); a.click('#pb'); a.wait_for_timeout(500); m2.reload(); m2.wait_for_timeout(1500); print('maria bloqueada:',m2.inner_text('[role=alertdialog]').replace('\n',' '))
    a.click('#lista button:has-text("Visitante")'); a.wait_for_timeout(300); a.fill('#pn','João da TV'); a.click('#pq [data-v=alguns]'); a.locator('#pj input[value=davi]').check(); a.locator('#pj input[value=pesca]').check(); a.click('#ps'); a.wait_for_timeout(500); print('lista:',a.inner_text('#lista').replace('\n',' | ')[:420])
    a.click('[data-t=jogos]'); a.click('#modo [data-v=aberta]'); a.wait_for_timeout(500); a.click('#baj'); a.fill('#inome','Jogos da Igreja'); a.click('#fnome .bt'); a.click('#tema [data-v=escuro]'); a.screenshot(path='/tmp/c-aj.png'); a.keyboard.press('Escape'); a.click('[data-t=painel]'); a.wait_for_timeout(700); a.screenshot(path='/tmp/c-escuro.png')
    a.set_viewport_size(dict(width=1280,height=800)); a.click('#baj'); a.click('#tema [data-v=claro]'); a.keyboard.press('Escape'); a.wait_for_timeout(300); a.screenshot(path='/tmp/c-pc.png'); a.reload(); a.wait_for_timeout(1200); print('continua dentro',a.is_visible('#t-painel')); print('erros',E); b.close()
