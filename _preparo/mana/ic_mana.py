import threading,http.server,functools
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
src=open('ic.py').read(); exec(src[src.index('def icones'):src.index("if __name__")])
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
CSS='#menu>*:not(#vmenu),#recado{display:none!important}#menu{padding:0!important;display:block!important}#vmenu{position:absolute!important;inset:0;border:0!important;border-radius:0!important;max-width:none!important;margin:0!important;width:100%!important;height:100%!important}'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for n,w,h,c,ex in (('i',1024,1024,((0,3.1,5.2),(0,2.25,0)),"J.gt.slice(1).forEach(q=>q.m.visible=false);J.povo.forEach(q=>q.visible=false);J.its.forEach((i,k)=>{if(i.t!=='mana'){i.m.visible=false;return}const a=[[-1.35,3.7,.3],[1.3,4,0],[-.95,2.1,.9],[1.5,2.5,.4]][k];i.m.visible=!!a;i.s.visible=false;if(a){i.m.position.set(...a);i.p.rotation.set(.9,k,.3)}});const e=J.gt[0];e.m.position.set(0,0,0);e.p.rotation.y=0;e.b.cheio=11;"),('f',960,640,((2.6,4.6,9.4),(-.2,2.3,-2.6)),"J.gt.forEach((q,k)=>{q.m.position.set([0,-2.7,2.9][k],0,[2.4,.2,-.6][k]);q.p.rotation.y=[.3,.5,-.5][k];q.b.cheio=11;anda(q.p,[1,2.2,4][k],.9)});")):
        x=b.new_page(viewport=dict(width=w,height=h)); x.goto(f'http://127.0.0.1:{srv.server_port}/mana/index.html#teste'); x.wait_for_function('window.__v'); x.add_style_tag(content=CSS); x.wait_for_timeout(2500)
        x.evaluate("([p,a])=>{const v=__v,J=v.J(),C=v.C,q=J.quadro,anda=()=>{};J.quadro=function(d,t){q.call(this,d,t);"+ex+"C.p.set(...p);C.a.set(...a);C.pp.copy(C.p);C.aa.copy(C.a)}}",c); x.wait_for_timeout(3500); x.screenshot(path=f'/tmp/{n}-mana.png'); x.close()
    b.close()
icones(Image.open('/tmp/i-mana.png').convert('RGB'),'site/mana/icones/')
f=Image.open('/tmp/f-mana.png').convert('RGB'); f.save('site/jogos/fotos/mana-g.jpg',quality=84); f.resize((640,427),Image.LANCZOS).save('site/jogos/fotos/mana.jpg',quality=84)
