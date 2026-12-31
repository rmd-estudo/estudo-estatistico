import threading,http.server,functools
from playwright.sync_api import sync_playwright
from PIL import Image
import importlib.util,ast
src=open('ic.py').read(); i=src.index('def icones'); j=src.index("if __name__"); from PIL import ImageDraw; exec(src[i:j])
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for n,(w,h),c,ex in (('f',(960,640),((-1.9,3.1,6.6),(-.2,2.9,-8)),''),('i',(1024,1024),((-2.1,2.5,4.9),(-.25,2.5,-3)),"J.gol.position.set(1.5,0,-6);J.gol.rotation.y=-.25;J.plateia.forEach(p=>p.visible=false);J.davi.position.set(-1.35,0,.9);J.davi.rotation.y=.5;J.funda.rotation.y=1.2;J.davi.userData.bracos[1].rotation.x=-2.8;")):
        x=b.new_page(viewport=dict(width=w,height=h)); x.goto(f'http://127.0.0.1:{srv.server_port}/davi/index.html#teste'); x.wait_for_function('window.__v'); x.add_style_tag(content='#menu>*:not(#vmenu){display:none!important}#menu{padding:0!important;display:block!important}#vmenu{position:absolute!important;inset:0;border:0!important;border-radius:0!important;max-width:none!important;margin:0!important;width:100%!important;height:100%!important}'); x.wait_for_timeout(1500)
        x.evaluate("([p,a])=>{const v=__v,J=v.J(),C=v.C,q=J.quadro;J.quadro=function(d,t){q.call(this,d,t);"+ex+"C.p.set(...p);C.a.set(...a);C.pp.copy(C.p);C.aa.copy(C.a)}}",c); x.wait_for_timeout(1800); x.screenshot(path=f'/tmp/{n}-davi.png'); x.close()
    b.close()
icones(Image.open('/tmp/i-davi.png').convert('RGB'),'site/davi/icones/')
