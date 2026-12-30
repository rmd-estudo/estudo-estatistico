import threading,http.server,functools
from playwright.sync_api import sync_playwright
from PIL import Image
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for g in 'pares sumiu feira sinos verso caminho'.split():
        x=b.new_page(viewport=dict(width=960,height=720)); x.goto(f'http://127.0.0.1:{srv.server_port}/index.html#teste'); x.wait_for_selector('.pronto'); x.click(f'[data-j={g}]'); x.add_style_tag(content='#jogo{display:none!important}'); x.wait_for_timeout(1200)
        x.evaluate("""g=>{const v=__v,J=v.J(),q=J.quadro;if(g==='pares')J.cartas.forEach((c,i)=>{if([1,2,4,7,9,10].includes(i))c.al=1});if(g==='feira')J.vai();const z={pares:.8,sumiu:.8,feira:.82,sinos:.86,verso:.72,caminho:.8}[g];J.quadro=function(dt,t){q.call(this,dt,t);C(z)};function C(z){}}""",g); x.wait_for_timeout(3500); x.screenshot(path=f'/tmp/k-{g}.png'); Image.open(f'/tmp/k-{g}.png').convert('RGB').crop((80,60,880,660)).resize((720,540),Image.LANCZOS).save(f'site/{g}.jpg',quality=85); x.close()
    x=b.new_page(viewport=dict(width=390,height=844)); x.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); x.wait_for_timeout(1200); x.screenshot(path='/tmp/m1.png'); x.evaluate('scrollTo(0,1500)'); x.wait_for_timeout(400); x.screenshot(path='/tmp/m2.png'); b.close()
