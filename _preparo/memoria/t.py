import sys,threading,http.server,functools,time
from playwright.sync_api import sync_playwright
W,H=map(int,sys.argv[2].split('x')); T=sys.argv[3]
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
ROBO="""(erra)=>{const v=__v,cli=(o,y=0)=>{const p=v.cam.position.clone();o.getWorldPosition(p);p.y+=y;p.project(v.cam);document.querySelector('#mundo').dispatchEvent(new PointerEvent('pointerdown',{clientX:(p.x+1)/2*innerWidth,clientY:(1-p.y)/2*innerHeight}))},bt=t=>{const b=[...document.querySelectorAll('#botoes button')].find(b=>b.textContent===t&&!b.disabled);if(b)b.click();return !!b};let err=erra;window.__log=new Set();setInterval(()=>{const J=v.J();if(!J||v.fim())return;__log.add(document.querySelector('#fala').textContent);const id=document.body.dataset.jogo,e=err>0&&Math.random()<.5;
if(id==='pares'){if(J.trava)return;const l=J.cartas.filter(c=>!c.ok&&!c.al);if(e){err--;return cli(l[0])}if(J.ab.length)cli(l.find(c=>c.c.k===J.ab[0].c.k));else cli(l[0])}
if(id==='sumiu'){if(bt('Já olhei'))return;if(J.some&&document.querySelector('#botoes button')){if(e){err--;const b=[...document.querySelectorAll('#botoes button')].find(b=>b.textContent!==J.some.nm&&!b.disabled);b&&b.click()}else bt(J.some.nm)}}
if(id==='feira'){if(bt('Já guardei'))return;if(J.pode){if(e){err--;cli(J.cx.find(c=>!J.quer.includes(c.nm)),.2)}else cli(J.cx.find(c=>c.nm===J.falta[0]),.2)}}
if(id==='sinos'&&J.pode){if(e){err--;cli(J.g[(J.seq[J.i]+1)%4],-1.2)}else cli(J.g[J.seq[J.i]],-1.2)}
if(id==='verso'){if(bt('Já li'))return;const a=J.vz&&J.vz[0];if(a&&document.querySelector('#botoes button')){const w=a.w.replace(/[.,;]/g,'');if(e){err--;const b=[...document.querySelectorAll('#botoes button')].find(b=>b.textContent!==w&&!b.disabled);b&&b.click()}else bt(w)}}
if(id==='caminho'&&J.pode&&J.i<J.lin.length&&!v.voa()){const l=J.lin[J.i];if(e){err--;cli(l.cs[1-l.certo],.9)}else cli(l.cs[l.certo],.9)}
},350)}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); 
    for g in sys.argv[1].split(','):
        E=[]; x=b.new_page(viewport=dict(width=W,height=H)); x.set_default_timeout(200000); x.on('pageerror',lambda e:E.append(str(e)[:300])); x.on('console',lambda m:m.type=='error' and E.append(m.text[:200])); x.goto(f'http://127.0.0.1:{srv.server_port}/index.html#teste'); x.wait_for_selector('.pronto'); x.click(f'[data-j={g}]'); x.wait_for_timeout(2500); x.screenshot(path=f'/tmp/q-{T}-{g}-1.png'); x.evaluate('__v.vel(1.6)'); x.evaluate(ROBO,2); x.wait_for_timeout(5000); x.screenshot(path=f'/tmp/q-{T}-{g}-2.png')
        x.wait_for_timeout(9000); x.screenshot(path=f'/tmp/q-{T}-{g}-3.png'); t=time.time()
        try: x.wait_for_selector('#fim:not([hidden])'); print(g,x.inner_text('#fim h2'),'|',x.inner_text('#fim p'),round(time.time()-t+14),'s',E)
        except Exception: print(g,'NAO ACABOU',E,x.evaluate('[...__log]')[-6:])
        x.close()
    b.close()
