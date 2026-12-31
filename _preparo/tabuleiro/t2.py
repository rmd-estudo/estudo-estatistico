import sys,json,threading,http.server,functools,time,psycopg
from playwright.sync_api import sync_playwright
# t.py jogos LxA tag [n tv|nao] [nivel] ; menus: t.py jogos LxA tag menu
JS=sys.argv[1].split(','); W,H=map(int,sys.argv[2].split('x')); T=sys.argv[3]; A4=sys.argv[4] if len(sys.argv)>4 else '0'; NP=int(A4) if A4.isdigit() else 0; TV=len(sys.argv)>5 and sys.argv[5]=='tv'; NV=sys.argv[6] if len(sys.argv)>6 else '1'
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='/home/claude/tabu/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
db=psycopg.connect('host=/tmp/pgt port=5544 user=postgres dbname=postgres',autocommit=True); E=[]; REC=[]
def rota(r):
    n=r.request.url.split('/')[-1]; a=json.loads(r.request.post_data)
    try:
        ks=list(a); v=db.execute('select public.'+n+'('+','.join(k+' => %s' for k in ks)+')',[json.dumps(a[k]) if isinstance(a[k],(dict,list)) else a[k] for k in ks]).fetchone()[0]; r.fulfill(status=200,content_type='application/json',body=json.dumps(v))
    except psycopg.Error as e: m=e.diag.message_primary; REC.append(n+':'+m); r.fulfill(status=400,content_type='application/json',body=json.dumps(dict(message=m)))
ROBO="""()=>{const v=__v,tela=document.querySelector('#mundo'),cli=(o,y=0)=>{const p=v.cam.position.clone();o.getWorldPosition(p);p.y+=y;p.project(v.cam);const b=tela.getBoundingClientRect();if(Math.abs(p.x)>1||Math.abs(p.y)>1)(window.__fora||=[]).push('toque');tela.dispatchEvent(new PointerEvent('pointerdown',{clientX:(p.x+1)/2*b.width+b.left,clientY:(1-p.y)/2*b.height+b.top}))};setInterval(()=>{const J=v.J();if(!J||document.querySelector('#jogo').hidden)return;const f=document.querySelector('#fala');if(f.scrollHeight>f.clientHeight+1)(window.__fora||=[]).push(f.textContent);for(const b of document.querySelectorAll('#botoes button'))if(b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+2)(window.__fora||=[]).push('bt:'+b.textContent);if(!v.minha()||window.__para)return;const id=document.body.dataset.jogo,b=[...document.querySelectorAll('#botoes button')];
if(id==='dama'){if(J.sel===null)cli(J.casas[J.l[Math.floor(Math.random()*J.l.length)].de],.1);else cli(J.casas[J.l.find(x=>x.de===J.sel).para],.1);return}
if(id==='ovelhas'&&J.pode){cli(J.pode[J.pode.length-1].m,.4);return}
if(id==='domino'&&!b.length){const p=document.querySelector('.pedra.ok');p&&p.click();return}
if(b.length)b[0].click()},240)}"""
CHAVE={'canaa':"J.g.map(j=>j.c)",'dama':"J.b.join('')",'ovelhas':"J.o.map(o=>o.c)",'domino':"[J.h.map(l=>l.join('/')),J.casais,J.p.length]"}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    def pg(g,w,h,q=''):
        c=b.new_context(viewport=dict(width=w,height=h),service_workers='block'); x=c.new_page(); x.set_default_timeout(480000); x.on('pageerror',lambda e:E.append(g+str(e)[:200]+str(getattr(e,'stack',''))[:250])); x.on('console',lambda m:m.type=='error' and 'icones' not in m.location.get('url','') and E.append(m.text[:120]+m.location.get('url','')[-40:])); x.route('**/rest/v1/rpc/*',rota); x.add_init_script(f"localStorage.setItem('rmd3d_{g}_nivel','{NV}')"); x.goto(f'http://127.0.0.1:{srv.server_port}/{g}/index.html{q}#teste'); x.wait_for_selector('.pronto'); x.evaluate(ROBO); return x
    for g in JS:
        s=lambda x,n:x.screenshot(path=f'/tmp/k-{T}-{g}-{n}.png'); t=time.time()
        if A4=='menu':
            x=pg(g,W,H); x.wait_for_timeout(5000); s(x,'menu'); x.click('#bsolo'); s(x,'solo'); x.click('#solo [data-ir]'); x.click('#bajuda'); s(x,'ajuda'); print(g,[x.evaluate("q=>{const e=document.querySelector(q);return e.scrollHeight-e.clientHeight}",'#ajuda')]); x.click('#ajuda [data-ir]'); x.click('#bturma'); s(x,'turma'); x.context.close(); continue
        if not NP:
            x=pg(g,W,H); x.click('#bsolo'); x.click('#jogar'); x.evaluate(f'__v.vel({4 if g=="ovelhas" else 2.5})'); x.wait_for_timeout(9000); s(x,'2'); x.wait_for_timeout(9000); s(x,'3')
            try: x.wait_for_selector('#fim:not([hidden])'); s(x,'fim'); print(g,'|',x.inner_text('#fim h2'),'|',x.inner_text('#fim p'),round(time.time()-t),'s fora',x.evaluate('[...new Set(window.__fora||[])].slice(0,5)'),flush=True)
            except Exception: s(x,'preso'); print(g,'PRESO',x.inner_text('#jogo'),E[-3:])
            x.click('#denovo'); x.wait_for_timeout(700); x.context.close()
        else:
            ho=pg(g,1280,720) if TV else pg(g,390,844); ho.click('#bturma'); ps=[]
            if TV: ho.click('#soutv')
            else: ho.fill('#nome1','João'); ho.click('#fcriar button'); ps=[ho]
            ho.wait_for_selector('.convite strong'); cod=ho.inner_text('.convite strong').strip()
            for n in ['Rute','Maria','Ana Clara','Zé'][len(ps):NP]: x=pg(g,390,844,'?sala='+cod); x.fill('#nome2',n); x.click('#fentrar button'); x.wait_for_selector('.convite strong'); ps.append(x)
            ho.wait_for_selector('#iniciar:not([disabled])'); al=list(dict.fromkeys(ps+[ho])); [x.evaluate(f'__v.vel({5 if g=="ovelhas" else 3})') for x in al]; ho.click('#iniciar'); ho.wait_for_timeout(22000); s(ho,'meio'); s(ps[-1],'cel')
            # recarrega um celular no meio: tem que alcançar os outros
            ps[-1].reload(); ps[-1].wait_for_selector('.pronto'); ps[-1].evaluate(ROBO); ps[-1].evaluate('__v.vel(3)'); ps[-1].wait_for_function('__v.X().grupo&&(__v.espera()||__v.fim())'); print(g,'recarregou no meio, jogadas',ps[-1].evaluate('__v.X().total'),flush=True)
            while not all(x.is_visible('#fim') for x in al):
                x0=time.time()
                while time.time()-x0<25: al[0].wait_for_timeout(200)
                print(round(time.time()-t),[x.evaluate('[__v.X().total,__v.X().fila.length,__v.espera()?__v.espera().i:-1,__v.fim(),JSON.stringify(__v.J().o.map(o=>o.c))]') for x in al],E[:2],flush=True)
            k=[json.dumps(x.evaluate('(()=>{const J=__v.J();return '+CHAVE[g]+'})()')) for x in al]; s(ho,'fim'); s(ps[-1],'fim-cel'); print(g,'IGUAIS' if len(set(k))==1 else 'DIFERENTES '+str(k),[x.inner_text('#fim h2')+'|'+x.inner_text('#lista').replace('\n',' ') for x in al],round(time.time()-t),'s fora',[x.evaluate('[...new Set(window.__fora||[])].slice(0,4)') for x in al],flush=True)
            # de novo, e uma pessoa sai: a partida segue
            ho.click('#denovo'); [x.wait_for_function('__v.Q().rodada===2') for x in al]; q=ps[-1]; q.evaluate("document.querySelector('#sair').click();document.querySelector('#sair').click()"); q.wait_for_selector('#menu:not([hidden])'); n0=ps[0].evaluate('__v.X().total'); ps[0].wait_for_function('n=>__v.X().total>n+5',arg=n0); print('saiu e continuou ok',flush=True); [x.context.close() for x in al]
    print('erros',list(dict.fromkeys(E))[:6],'recusas',list(dict.fromkeys(REC))[:5]); b.close()
