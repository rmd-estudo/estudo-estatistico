import threading,http.server,functools
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='pub')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); x=b.new_page(viewport=dict(width=1024,height=1024)); x.goto(f'http://127.0.0.1:{srv.server_port}/index.html#teste'); x.wait_for_function('window.__naval'); x.add_style_tag(content='section{display:none!important}')
    x.evaluate("()=>{const C=__naval.C;C.modo='icone';C.tp.set(1.6,3.6,-4.6);C.ta.set(0,1.75,-13)}"); x.wait_for_timeout(9000); x.screenshot(path='/tmp/ic.png')
i=Image.open('/tmp/ic.png').convert('RGB'); D='pub/icones/'
for n,t in (('icone-192',192),('icone-512',512)):
    m=Image.new('L',(1024,1024),0); ImageDraw.Draw(m).rounded_rectangle((0,0,1023,1023),230,fill=255); o=i.convert('RGBA'); o.putalpha(m); o.resize((t,t),Image.LANCZOS).save(D+n+'.png')
i.resize((180,180),Image.LANCZOS).save(D+'apple-180.png'); i.resize((512,512),Image.LANCZOS).save(D+'icone-mascaravel-512.png')
