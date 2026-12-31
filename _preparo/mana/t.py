import sys,json,threading,http.server,functools,random,time,psycopg
from playwright.sync_api import sync_playwright
G=sys.argv[1]; NP=int(sys.argv[2]); TV=sys.argv[3]=='tv'; CEU=sys.argv[4]; T=G+'-'+sys.argv[5]; W,H=1280,720; DIM=tuple(map(int,sys.argv[6].split('x'))) if len(sys.argv)>6 else (390,844)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='/home/claude/plat/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
db=psycopg.connect('host=/tmp/pgt port=5544 user=postgres dbname=postgres',autocommit=True); E=[]; REC=[]
def rota(r):
    n=r.request.url.split('/')[-1]; a=json.loads(r.request.post_data)
    try:
        ks=list(a); v=db.execute('select public.'+n+'('+','.join(k+' => %s' for k in ks)+')',[json.dumps(a[k]) if isinstance(a[k],(dict,list)) else a[k] for k in ks]).fetchone()[0]; r.fulfill(status=200,content_type='application/json',body=json.dumps(v))
    except psycopg.Error as e: m=e.diag.message_primary; REC.append(n+':'+m); r.fulfill(status=400,content_type='application/json',body=json.dumps(dict(message=m)))
# robô que joga dentro da página
ROBO="""()=>{const v=__v; const ev=(x,y)=>({clientX:x,clientY:y}); setInterval(()=>{const J=v.J(),X=v.X(); if(!J||X.demo||X.tv||v.fim())return; const id=document.body.dataset.jogo;
 const px=(x,y,z)=>{const p=v.cam.position.clone().set(x,y,z).project(v.cam);const b=document.querySelector('#mundo').getBoundingClientRect();return ev((p.x+1)/2*b.width+b.left,(1-p.y)/2*b.height+b.top)};
 if(id==='camelos'){J.bate()}
 if(id==='pesca'&&J.pausa<=0){const l=J.peixes.filter(p=>!p.preso&&p.t!=='bota');const p=l[Math.floor(Math.random()*l.length)];J.toque(px(p.x,0,p.z),'baixo')}
 if(id==='mana'){const e=J.gt[0],l=J.its.filter(i=>!i.podre&&!i.fora).map(i=>[i,Math.hypot(i.x-e.x,i.z-e.z),i.t==='ave'?0:Math.max(0,(i.y-2)/(i.v||5))]).filter(a=>a[2]<1.4).sort((a,b)=>a[1]+Math.max(0,a[1]/6-a[2])*4-b[1]-Math.max(0,b[1]/6-b[2])*4)[0];if(l)J.toque(px(l[0].x,0,l[0].z),'baixo')}
 if(id==='davi'){if(!J.carga&&J.pode())J.toque(px(J.x,4.7,-13),'baixo');else if(J.carga){J.toque(px(J.x,4.7,-13),'move');if(J.forca>.64&&J.forca<.84&&J.esc<.3)J.toque(px(J.x,4.7,-13),'cima')}}
 if(id==='travessia'){const p=J.itens.filter(i=>i.t!=='pao'&&i.z<J.z&&i.z>J.z-11);if(p.some(i=>i.f===J.faixa)){const l=[0,-1,1].find(f=>!p.some(i=>i.f===f));if(l!==undefined)J.lado(Math.sign(l-J.faixa));}}
 if(id==='balanca'&&J.segura&&(X.solo||J.minha)&&!J.bichos.some(b=>!b.chao&&!b.cai)){const t=J.bichos.reduce((a,b)=>a+b.p*b.x,0),w={Elefante:5,Leão:3,Girafa:3,Ovelha:2,Porco:2,Macaco:1,Pinguim:1}[J.tipo];const x=Math.max(-3.6,Math.min(3.6,-t/w))+(X.solo?0:(Math.random()-.5)*3);J.toque(px(x,6,0),'baixo');J.toque(px(x,6,0),'cima')}
},60)}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    def pg(w,h,q=''):
        c=b.new_context(viewport=dict(width=w,height=h),service_workers='block'); x=c.new_page(); x.set_default_timeout(90000); x.on('pageerror',lambda e:E.append(str(e)[:300]+str(getattr(e,'stack',''))[:300])); x.on('console',lambda m:m.type=='error' and E.append(m.text[:200])); x.route('**/rest/v1/rpc/*',rota); x.add_init_script(f"localStorage.setItem('rmd3d_{G}_ceu','{CEU}')"); x.goto(f'http://127.0.0.1:{srv.server_port}/{G}/index.html{q}#teste'); x.wait_for_function('window.__v'); x.evaluate(ROBO); return x
    s=lambda x,n:x.screenshot(path=f'/tmp/p-{T}-{n}.png')
    if NP==0:
        x=pg(*DIM); x.wait_for_timeout(2500); s(x,'menu'); x.click('#bsolo'); x.wait_for_timeout(300); s(x,'solo'); x.click('#jogar'); x.wait_for_timeout(9000); s(x,'jogo'); x.wait_for_selector('#fim:not([hidden])',timeout=170000); x.wait_for_timeout(800); s(x,'fim'); print(G,x.inner_text('#fim h2'),'|',x.inner_text('#fim p'),x.evaluate('__v.info().calls')); x.click('#denovo'); x.wait_for_timeout(1500); assert not x.evaluate('__v.fim()'); x.click('#sair'); x.click('#bajuda'); x.wait_for_timeout(300); s(x,'ajuda')
    else:
        ho=pg(W,H) if TV else pg(390,844); ho.click('#bturma'); ho.wait_for_timeout(300); s(ho,'criar'); ps=[]
        if TV: ho.click('#soutv')
        else: ho.fill('#nome1','João'); ho.click('#fcriar button'); ps=[ho]
        ho.wait_for_selector('.convite strong'); cod=ho.inner_text('.convite strong').strip()
        for n in ['João','Maria','Ana Clara','Davi','Raquel'][len(ps):NP]:
            x=pg(390,844,'?sala='+cod); x.fill('#nome2',n); x.click('#fentrar button'); x.wait_for_selector('.convite strong'); ps.append(x)
        ho.wait_for_selector('#iniciar:not([disabled])'); ho.wait_for_timeout(1500); s(ho,'sala'); ho.click('#iniciar'); st=lambda:db.execute("select estado,rodada,dados from jogos_salas where codigo=%s",[cod]).fetchone()
        ps[0].wait_for_timeout(2500); s(ps[0],'conta'); t=time.time(); k=0
        while time.time()-t<240 and st()[0]!='fim':
            ps[0].wait_for_timeout(4000); k+=1
            if k in (2,5): s(ho,f'meio{k}'); s(ps[-1],f'meio{k}-cel')
        print(G,'estado',st()[0],round(time.time()-t),'s'); al=list(dict.fromkeys(ps+[ho]))
        for x in al: x.wait_for_selector('#fim:not([hidden])')
        ho.wait_for_timeout(600); s(ho,'fim'); s(ps[-1],'fim-cel'); print([x.inner_text('#fim h2')+'|'+x.inner_text('#lista').replace('\n',' ') for x in al]); ho.click('#denovo'); [x.wait_for_function("__v.Q().est.rodada===2&&!__v.fim()") for x in al]; print('de novo ok'); ps[-1].evaluate("document.querySelector('#sair').click();document.querySelector('#sair').click()"); ps[-1].wait_for_selector('#menu:not([hidden])'); print('saiu ok')
    print('erros',list(dict.fromkeys(E))[:5],'recusas',REC[:6]); b.close()
