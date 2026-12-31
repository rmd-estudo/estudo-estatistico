import threading,http.server,functools
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
src=open('../plat/ic.py').read(); exec(src[src.index('def icones'):src.index("if __name__")])
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for n,w,h in (('i',1024,1024),('f',960,640)):
        x=b.new_page(viewport=dict(width=w,height=h)); x.goto(f'http://127.0.0.1:{srv.server_port}/index.html#teste'); x.wait_for_function('window.__s&&__s.P.tema'); x.evaluate('__s.pare(true)')
        if n=='f': x.click('#bjogar'); x.click('#quantas [data-v="4"]'); x.click('#fequipes .bt'); x.evaluate("()=>{const s=__s.S();Object.assign(s,{eq:s.eq.map((e,i)=>({...e,p:[3,5,4,2][i]})),fase:'roubo',letra:'P',tema:'Personagem da Bíblia',dur:5,vez:1});__s.ajusta(true)}")
        x.add_style_tag(content='.painel,#jogo,#aviso,.canto{display:none!important}#mundo{position:fixed;inset:0;width:100%!important;height:100%!important}'); x.wait_for_timeout(300)
        x.evaluate("""(n)=>{const s=__s;for(let i=0;i<40;i++){if(n==='i'){s.icone=1}s.volta(0);s.passo(1/30)}
          if(n==='i'){const P=s.P;P.placa.visible=false;P.povo.forEach(p=>p.visible=false);P.cg.rotation.set(.1,-.42,0);P.sino.position.set(1.75,5.75,.9);P.sino.scale.setScalar(1);P.sino.rotation.z=.45;P.bad.rotation.z=-.5;s.letra('S');s.cam.position.set(0,4.1,8.6);s.cam.lookAt(.25,3.75,0)}
          else{s.cam.position.set(1.6,5.1,16.2);s.cam.lookAt(0,4.9,0)} s.cam.updateMatrixWorld();s.R.render(s.cena,s.cam)}""",n); x.wait_for_timeout(100); x.screenshot(path=f'/tmp/{n}-stop.png'); x.close()
    b.close()
icones(Image.open('/tmp/i-stop.png').convert('RGB'),'site/icones/'); f=Image.open('/tmp/f-stop.png').convert('RGB'); f.save('stop-g.jpg',quality=84); f.resize((640,427),Image.LANCZOS).save('stop.jpg',quality=84)
