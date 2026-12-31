import threading,http.server,functools
from playwright.sync_api import sync_playwright
from PIL import Image
import importlib.util,ast
src=open('ic.py').read(); i=src.index('def icones'); j=src.index("if __name__"); from PIL import ImageDraw; exec(src[i:j])
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for g,c,ex in (('camelos',((3.4,2.6,-7.2),(-1.2,1.9,0)),'J.l.forEach((q,i)=>{q.z=i===2?1.5:-(i%3)*1.4});'),('balanca',((2.6,4.4,13.4),(0,2.4,0)),'J.baleia.position.set(-5.5,4.2,-22);J.baleia.rotation.set(0,0,.3);'),('pesca',((3.6,4.6,12.5),(-.4,.9,-3)),''),('travessia',((1.7,2.6,4.6),(-.7,2,-6)),'J.z=0;J.v=0;J.eu.position.set(.3,0,0);J.moises.visible=J.pmo.visible=true;J.onda.visible=false;J.itens.forEach(q=>{if(q.z>-3)q.m.visible=false});J.povo.forEach(p=>p.visible=false);')):
        x=b.new_page(viewport=dict(width=960,height=640)); x.goto(f'http://127.0.0.1:{srv.server_port}/{g}/index.html#teste'); x.wait_for_function('window.__v'); x.add_style_tag(content='#menu>*:not(#vmenu){display:none!important}#menu{padding:0!important;display:block!important}#vmenu{position:absolute!important;inset:0;border:0!important;border-radius:0!important;max-width:none!important;margin:0!important;width:100%!important;height:100%!important}'); x.wait_for_timeout(300)
        x.evaluate("([p,a])=>{const v=__v,J=v.J(),C=v.C,q=J.quadro;J.quadro=function(d,t){"+("J.zc=0;" if g=='camelos' else '')+(ex if g in('camelos','travessia') else '')+"q.call(this,d,t);"+ex+"C.p.set(...p);C.a.set(...a);C.pp.copy(C.p);C.aa.copy(C.a)}}",c); x.wait_for_timeout(2600 if g!='pesca' else 4500); x.screenshot(path=f'/tmp/f-{g}.png'); x.close()
    b.close()
