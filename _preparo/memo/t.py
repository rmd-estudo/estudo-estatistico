import sys,json,threading,http.server,functools,time,psycopg
from playwright.sync_api import sync_playwright
# t.py jogos LxA tag [grupo n tv|nao] [nivel] [erros]
JS=sys.argv[1].split(','); W,H=map(int,sys.argv[2].split('x')); T=sys.argv[3]; NP=int(sys.argv[4]) if len(sys.argv)>4 else 0; TV=len(sys.argv)>5 and sys.argv[5]=='tv'; NV=sys.argv[6] if len(sys.argv)>6 else '1'; ER=int(sys.argv[7]) if len(sys.argv)>7 else 2; TEMA=sys.argv[8] if len(sys.argv)>8 else 'claro'
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='/home/claude/memo/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
db=psycopg.connect('host=/tmp/pgt port=5544 user=postgres dbname=postgres',autocommit=True); E=[]; REC=[]; FR=set()
def rota(r):
    n=r.request.url.split('/')[-1]; a=json.loads(r.request.post_data)
    try:
        ks=list(a); v=db.execute('select public.'+n+'('+','.join(k+' => %s' for k in ks)+')',[json.dumps(a[k]) if isinstance(a[k],(dict,list)) else a[k] for k in ks]).fetchone()[0]; r.fulfill(status=200,content_type='application/json',body=json.dumps(v))
    except psycopg.Error as e: m=e.diag.message_primary; REC.append(n+':'+m); r.fulfill(status=400,content_type='application/json',body=json.dumps(dict(message=m)))
ROBO="""(erra)=>{const v=__v,tela=document.querySelector('#mundo'),cli=(o,y=0)=>{const p=v.cam.position.clone();o.getWorldPosition(p);p.y+=y;p.project(v.cam);const b=tela.getBoundingClientRect();if(Math.abs(p.x)>1||Math.abs(p.y)>1)(window.__fora||=[]).push(document.body.dataset.jogo+p.x.toFixed(2)+','+p.y.toFixed(2));tela.dispatchEvent(new PointerEvent('pointerdown',{clientX:(p.x+1)/2*b.width+b.left,clientY:(1-p.y)/2*b.height+b.top}))},bt=t=>{const b=[...document.querySelectorAll('#botoes button')].find(b=>b.textContent===t&&!b.disabled);if(b)b.click();return !!b},norm=w=>w.replace(/[.,;:!?]/g,'').toLowerCase();let err=erra;
setInterval(()=>{if(window.__para)return;const J=v.J(),X=v.X();if(!J||!X||X.demo||X.ajuda||document.querySelector('#jogo').hidden)return;const id=document.body.dataset.jogo,e=err>0&&Math.random()<.4;for(const q of ['#fala span','#painel'])if(document.querySelector(q).scrollHeight>document.querySelector('#fala').clientHeight+(q==='#painel'?999:0))(window.__fora||=[]).push('texto:'+document.querySelector(q).textContent);
if(bt('Já olhei')||bt('Já guardei')||bt('Já li'))return;
if(id==='sumiu'){const b=[...document.querySelectorAll('#botoes button')].filter(b=>!b.disabled);if(!b.length||!J.fora||!J.fora.length)return;const n=J.fora.map(o=>o.nm),m=b.find(q=>e?!n.includes(q.textContent):n.includes(q.textContent));if(e)err--;m&&m.click();return}
if(id==='verso'){const a=J.vz&&J.vz[0],b=[...document.querySelectorAll('#botoes button')].filter(b=>!b.disabled);if(!a||!b.length)return;const m=b.find(q=>(norm(q.textContent)===norm(a.w))!==e);if(e)err--;m&&m.click();return}
if(!v.livre())return;
if(id==='pares'){const l=J.cartas.filter(c=>!c.ok&&!c.al);if(e){err--;return cli(l[0])}cli(J.ab.length?l.find(c=>c.c.k===J.ab[0].c.k):l[0])}
if(id==='feira'){if(e){err--;cli(J.cx.find(c=>!J.quer.includes(c.nm)),.2)}else cli(J.cx.find(c=>c.nm===J.falta[0]),.2)}
if(id==='sinos'){if(e){err--;cli(J.g[(J.seq[J.i]+1)%4],-1.2)}else cli(J.g[J.seq[J.i]],-1.2)}
if(id==='caminho'&&!v.voa()){const l=J.lin[J.i];if(e){err--;cli(l.cs[1-l.certo],.9)}else cli(l.cs[l.certo],.9)}
},300)}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    def pg(g,w,h,q=''):
        c=b.new_context(viewport=dict(width=w,height=h),service_workers='block'); x=c.new_page(); x.set_default_timeout(240000); x.on('pageerror',lambda e:E.append(g+str(e)[:200]+str(getattr(e,'stack',''))[:250])); x.on('console',lambda m:m.type=='error' and 'icones' not in m.location.get('url','') and 'capa' not in m.location.get('url','') and E.append(m.text[:120]+m.location.get('url','')[-40:])); x.route('**/rest/v1/rpc/*',rota); x.add_init_script(f"localStorage.setItem('rmdmemo_{g}_nivel','{NV}');localStorage.setItem('rmd3d_tema','{TEMA}')"); x.goto(f'http://127.0.0.1:{srv.server_port}/{g}/index.html{q}#teste'); x.wait_for_selector('.pronto'); x.evaluate(ROBO,ER); return x
    for g in JS:
        s=lambda x,n:x.screenshot(path=f'/tmp/w-{T}-{g}-{n}.png'); t=time.time()
        if not NP:
            x=pg(g,W,H); s(x,'menu'); x.evaluate('window.__para=1'); x.click('#bsolo'); x.wait_for_timeout(300); x.evaluate('window.__para=1'); x.wait_for_timeout(3300); s(x,'0'); x.evaluate('window.__para=0'); x.wait_for_timeout(1200); s(x,'1'); x.evaluate('__v.vel(1.8)'); x.wait_for_timeout(6500); s(x,'2'); x.wait_for_timeout(6000); s(x,'3')
            try: x.wait_for_selector('#fim:not([hidden])'); s(x,'fim'); print(g,x.inner_text('#fim h2'),'|',x.inner_text('#fim .p'),'nivel',x.evaluate(f"localStorage.getItem('rmdmemo_{g}_nivel')"),round(time.time()-t),'s fora',x.evaluate('[...new Set(window.__fora||[])].slice(0,5)'))
            except Exception as e: s(x,'preso'); print(g,'PRESO',x.inner_text('#jogo'),E[-3:])
            x.click('#denovo'); x.wait_for_timeout(800); FR|=set(x.evaluate('[...__v.frases]')); x.context.close()
        else:
            ho=pg(g,1280,720) if TV else pg(g,390,844); ho.click('#bturma'); ho.wait_for_timeout(200); s(ho,'turma'); ps=[]
            if TV: ho.click('#soutv')
            else: ho.fill('#nome1','João'); ho.click('#fcriar button'); ps=[ho]
            ho.wait_for_selector('.convite strong'); cod=ho.inner_text('.convite strong').strip()
            for n in ['Vovó Rute','Maria','Ana Clara'][len(ps):NP]: x=pg(g,390,844,'?sala='+cod); x.fill('#nome2',n); x.click('#fentrar button'); x.wait_for_selector('.convite strong'); ps.append(x)
            ho.wait_for_selector('#iniciar:not([disabled])'); ho.wait_for_timeout(1500); s(ho,'sala'); [x.evaluate('__v.vel(1.8)') for x in ps]; ho.click('#iniciar'); ho.wait_for_timeout(16000); s(ho,'meio'); al=list(dict.fromkeys(ps+[ho]))
            for x in al: x.wait_for_selector('#fim:not([hidden])')
            s(ho,'fim'); s(ps[-1],'fim-cel'); print(g,[x.inner_text('#fim h2')+'|'+x.inner_text('#fimlista').replace('\n',' ') for x in al],round(time.time()-t),'s'); ho.click('#denovo'); [x.wait_for_function('__v.Q().est.rodada===2&&__v.X()') for x in al]; ps[0].reload(); ps[0].click('#voltar') if ps[0].is_visible('#voltar') else None; ps[0].wait_for_function('__v.X()&&__v.X().grupo'); print('de novo e recarregar ok'); [x.context.close() for x in al]
    print('erros',list(dict.fromkeys(E))[:6],'recusas',REC[:5]); json.dump(sorted(FR),open(f'/tmp/fr-{T}-{JS[0]}.json','w'),ensure_ascii=False); b.close()
