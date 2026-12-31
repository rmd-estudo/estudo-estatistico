import threading,http.server,functools
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
src=open('/home/claude/plat/ic.py').read(); i=src.index('def icones'); j=src.index("if __name__"); exec(src[i:j])
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
import os; os.makedirs('/tmp/icm',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for n,(w,h),pos,al,t in (('f',(960,640),(1.5,2.1,9.2),(-.1,1.45,3),2.3),('i',(1024,1024),(.35,1.95,7.1),(.2,1.72,4.2),1)):
        x=b.new_page(viewport=dict(width=w,height=h)); x.goto(f'http://127.0.0.1:{srv.server_port}/index.html#teste'); x.wait_for_function('window.__m'); x.add_style_tag(content='.painel{display:none!important}'); x.wait_for_timeout(600); x.evaluate("([p,a,t])=>{__m.pare(true);__m.cam.clearViewOffset();__m.C.p.set(...p);__m.C.a.set(...a);for(let i=0;i<30*t+60;i++)__m.passo(1/30)}",[pos,al,t]); x.wait_for_timeout(400); x.screenshot(path=f'/tmp/icm/{n}.png'); x.close()
    b.close()
os.makedirs('/tmp/icm/icones',exist_ok=True); icones(Image.open('/tmp/icm/i.png').convert('RGB'),'/tmp/icm/icones/')
