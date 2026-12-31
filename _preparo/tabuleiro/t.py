import sys,threading,http.server,functools,time
from playwright.sync_api import sync_playwright
from PIL import Image
W,H=map(int,sys.argv[2].split('x')); T=sys.argv[3]
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
ROBO="""()=>{const v=__v,tela=document.querySelector('#mundo'),cli=(o,y=0)=>{const p=v.cam.position.clone();o.getWorldPosition(p);p.y+=y;p.project(v.cam);const b=tela.getBoundingClientRect();if(Math.abs(p.x)>1||Math.abs(p.y)>1)(window.__fora||=[]).push('toque');tela.dispatchEvent(new PointerEvent('pointerdown',{clientX:(p.x+1)/2*b.width+b.left,clientY:(1-p.y)/2*b.height+b.top}))};window.__log=[];setInterval(()=>{const J=v.J();if(!J||v.fim())return;const f=document.querySelector('#fala');if(__log[__log.length-1]!==f.textContent)__log.push(f.textContent);if(f.scrollHeight>f.clientHeight+1)(window.__fora||=[]).push(f.textContent);const id=document.body.dataset.jogo,b=[...document.querySelectorAll('#botoes button')];
if(id==='dama'){if(v.ocupado()||J.s<0)return;if(J.sel===null)cli(J.casas[J.l[Math.floor(Math.random()*J.l.length)].de],.1);else cli(J.casas[J.l.find(x=>x.de===J.sel).para],.1);return}
if(id==='ludo'&&J.pode){cli(J.pode[J.pode.length-1].m,.4);return}
if(id==='domino'&&!b.length){const p=document.querySelector('.pedra.ok');p&&p.click();return}
if(b.length)b[0].click()},260)}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for g in sys.argv[1].split(','):
        E=[]; x=b.new_page(viewport=dict(width=W,height=H)); x.set_default_timeout(230000); x.on('pageerror',lambda e:E.append(str(e)[:200]+str(getattr(e,'stack',''))[:300])); x.on('console',lambda m:m.type=='error' and 'jpg' not in m.location.get('url','') and E.append(m.text[:200])); x.goto(f'http://127.0.0.1:{srv.server_port}/index.html#teste'); x.wait_for_selector('.pronto'); x.click(f'[data-j={g}]'); x.wait_for_timeout(2600); s=lambda n:x.screenshot(path=f'/tmp/b-{T}-{g}-{n}.png'); s(1); x.evaluate(f'__v.vel({5 if g=="ludo" else 2.5})'); x.evaluate(ROBO); x.wait_for_timeout(9000); s(2); x.wait_for_timeout(12000); s(3); t=time.time()
        try: x.wait_for_selector('#fim:not([hidden])'); s('fim'); print(g,x.inner_text('#fim h2'),'|',x.inner_text('#fim p'),round(time.time()-t+21),'s',E,'jogo',round(x.evaluate('__v.T.value')),'fora',x.evaluate('[...new Set(window.__fora||[])]'))
        except Exception: s('preso'); print(g,'NAO ACABOU',E,x.evaluate('__log.slice(-6)'))
        x.close()
    b.close()
