import sys,json,threading,http.server,functools,random,psycopg
from playwright.sync_api import sync_playwright
MODO,NP,TV,CEU,T=sys.argv[1],int(sys.argv[2]),sys.argv[3]=='tv',sys.argv[4],sys.argv[5]; W,H=map(int,(sys.argv[6] if len(sys.argv)>6 else '1280x720').split('x'))
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='/home/claude/naval/pub')); threading.Thread(target=srv.serve_forever,daemon=True).start()
db=psycopg.connect('host=/tmp/pgt port=5544 user=postgres dbname=postgres',autocommit=True); E=[]; REC=[]
def rota(r):
    n=r.request.url.split('/')[-1]; a=json.loads(r.request.post_data)
    try:
        ks=list(a); q='select public.'+n+'('+','.join(k+' => %s' for k in ks)+')'; v=db.execute(q,[json.dumps(a[k]) if isinstance(a[k],(dict,list)) else a[k] for k in ks]).fetchone()[0]; r.fulfill(status=200,content_type='application/json',body=json.dumps(v))
    except psycopg.Error as e: m=e.diag.message_primary; REC.append(n+':'+m); r.fulfill(status=400,content_type='application/json',body=json.dumps(dict(message=m)))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    def pg(w,h,q=''):
        c=b.new_context(viewport=dict(width=w,height=h),service_workers='block'); x=c.new_page(); x.set_default_timeout(120000); x.on('pageerror',lambda e:E.append(str(e)[:400])); x.on('console',lambda m:m.type=='error' and E.append(m.text[:200])); x.route('**/rest/v1/rpc/*',rota); x.add_init_script(f"localStorage.setItem('naval3d_ceu','{CEU}')"); x.goto(f'http://127.0.0.1:{srv.server_port}/index.html{q}#teste'); x.wait_for_function('window.__naval'); x.evaluate('__naval.vel(3)'); return x
    s=lambda x,n:x.screenshot(path=f'/tmp/m-{T}-{n}.png'); tv=pg(W,H) if TV else pg(390,844); s(tv,'menu'); tv.click('#bamigos'); tv.wait_for_timeout(300); s(tv,'amigos'); tv.click(f'[data-m={MODO}]'); ps=[]
    if TV: tv.click('#soutv')
    else: tv.fill('#nome','João'); s(tv,'criar'); tv.click('#fcriar button'); ps.append(tv)
    tv.wait_for_selector('.convite strong'); cod=tv.inner_text('.convite strong').strip()
    for n in ['João','Maria','Ana Clara','Davi','Raquel','Pedro'][len(ps):NP]:
        x=pg(390,844,'?sala='+cod); x.fill('#nome2',n); x.click('#fentrar button'); x.wait_for_selector('.convite strong'); ps.append(x)
    tv.wait_for_selector('#iniciar:not([disabled])'); tv.wait_for_timeout(1500); s(tv,'sala'); s(ps[-1],'sala-cel'); tv.click('#iniciar')
    for x in ps: x.wait_for_function("__naval.G.fase==='arruma'"); 
    ps[0].wait_for_timeout(2500); s(ps[0],'arruma'); s(tv,'arruma-tv')
    for x in ps:
        if x.evaluate("__naval.G.fase")=='arruma': x.evaluate("document.querySelector('#pronto').click()")
    st=lambda:db.execute("select estado,dados,(select jsonb_object_agg(id,nome) from jogos_jogadores where sala=codigo) from jogos_salas where codigo=%s",[cod]).fetchone(); vistos=set(); jog=0; idp={}
    for x in ps: idp[x.evaluate("__naval.S().est.eu.id")]=x
    while jog<140:
        e,d,_=st()
        if e=='fim': break
        x=idp[d['mira'][d['vez']]]; x.wait_for_function("n=>{const s=__naval.S();return __naval.G.fase==='minha'&&s.est.n===n&&!s.fila.length}",arg=d['n']); 
        if jog in(0,6): x.wait_for_timeout(700); s(x,f'vez{jog}'); s(tv,f'vez{jog}-tv'); s([q for q in ps if q is not x][0],f'vez{jog}-outro')
        al=x.evaluate("__naval.LI.id"); f=d['frotas'][al]; nav=[c for n in f['nav'] for c in n if c not in f['tiros']]; ag=[c for c in range(64) if c not in f['tiros'] and c not in nav]
        i=random.choice(nav) if (random.random()<.7 or not ag) else random.choice(ag)
        if jog==2 or (jog%9==5): 
            pd='#golfinho' if jog==2 else '#rajada'
            if x.is_enabled(pd): x.click(pd)
        ok=False
        for tent in range(8):
            if x.evaluate("__naval.G.fase")=='minha':
                xy=x.evaluate("i=>{const n=__naval,v=n.pos(i,-7).setY(.45).project(n.cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}",i); x.mouse.click(*xy)
            for _ in range(24):
                if st()[1]['n']!=d['n']: ok=True; break
                x.wait_for_timeout(60)
            if ok: break
        if not ok: print('NAO ATIROU',x.evaluate("[__naval.G.fase,document.querySelector('#fala').textContent]"),i); s(x,'preso'); break
        if jog in (0,4): tv.wait_for_timeout(1300); s(tv,f'tiro{jog}-tv'); s([q for q in ps if q is not x][0],f'tiro{jog}-outro')
        jog+=1
    print(MODO,'jogadas',jog,st()[0])
    for x in list(dict.fromkeys(ps+[tv])):
        try: x.wait_for_selector('#fim:not([hidden])',timeout=120000)
        except Exception: print('SEM FIM',x.evaluate("(()=>{const s=__naval.S();return JSON.stringify([__naval.G.fase,s.tocando,s.fila,s.chave,s.rodada,s.est.estado,s.est.rodada,document.querySelector('#fala').textContent])})()"),E); s(x,'preso'); sys.exit()
    s(tv,'fim'); s(ps[-1],'fim-cel'); print([x.inner_text('#fim h2')+' | '+x.inner_text('#fim p') for x in ps]); 
    # telas iguais ao servidor
    d=st()[1]; print('iguais',all(x.evaluate("d=>Object.entries(d).every(([k,f])=>{const q=__naval.S().F[k];return q.tiros.size===f.tiros.length&&f.tiros.every(i=>q.tiros.has(i))})",d['frotas']) for x in set(ps+[tv])))
    tv.click('#denovo'); [x.wait_for_function("__naval.G.fase==='arruma'") for x in ps]; print('de novo ok'); print('erros',E[:6],'recusas',REC[:8]); b.close()
