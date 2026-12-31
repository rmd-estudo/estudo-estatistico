import sys,threading,http.server,functools
from playwright.sync_api import sync_playwright
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='/home/claude/stop/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for d in sys.argv[1].split(','):
        w,h=map(int,d.split('x')); n=int(sys.argv[2]); x=b.new_context(viewport=dict(width=w,height=h)).new_page(); x.set_default_timeout(60000); x.on('pageerror',lambda e:print('ERRO',e,getattr(e,'stack','')[:400])); x.on('console',lambda m:m.type=='error' and print('C',m.text[:200]))
        x.goto(f'http://127.0.0.1:{srv.server_port}/index.html#teste'); x.wait_for_function('window.__s&&__s.P.tema'); x.evaluate('__s.pare(true)'); st=lambda s:x.evaluate("n=>{const r=__s.R.render;__s.R.render=()=>{};for(let i=0;i<n;i++){if(i===n-1)__s.R.render=r;__s.volta(1/30);__s.passo(1/30)}}",int(s*30)); f=lambda q:(x.wait_for_timeout(150),x.screenshot(path=f'/tmp/s-{w}-{q}.png'))
        st(2); f('1menu'); x.click('#bjogar'); x.click(f'#quantas [data-v="{n}"]'); st(.5); f('2equipes'); x.click('#fequipes .bt'); st(2.5); f('3pronto'); x.click('#sortear'); st(1); f('4gira'); st(4); f('5vale'); x.click('#exemplos'); x.click('#certo'); st(.8); f('6certo'); st(2); x.click('#sortear'); st(8); x.click('#exemplos'); st(5.5); f('7aperto'); st(3.5); print(x.inner_text('#seg')); x.click('#errado'); st(1.5); f('8roubo'); x.click('#roubos .bt'); st(3)
        for i in range(60):
            if x.evaluate("__s.S().fase")=='fim': break
            x.click('#sortear'); st(3); x.click('#certo'); st(1.6)
        st(4); f('9fim'); print(d,x.evaluate("JSON.stringify([__s.S().eq,__s.info().calls,__s.info().triangles])")); x.close()
    b.close()
