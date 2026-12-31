import sys,threading,http.server,functools
from playwright.sync_api import sync_playwright
FAM={'plat':['camelos','balanca','davi','pesca','travessia'],'memo':['pares','sumiu','feira','sinos','verso','caminho'],'tabu':['canaa','dama','ovelhas','domino']}
fam=sys.argv[1]; tam=sys.argv[2].split(','); js=sys.argv[3].split(',') if len(sys.argv)>3 else FAM[fam]
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory=f'/home/claude/{fam}/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for g in js:
        for t in tam:
            w,h=map(int,t.split('x')); x=b.new_context(viewport=dict(width=w,height=h),service_workers='block').new_page(); x.set_default_timeout(90000); x.on('pageerror',lambda e:print('ERRO',g,str(e)[:300]))
            x.add_init_script("localStorage.setItem('rmd3d_%s_nivel','0')"%g); x.goto(f'http://127.0.0.1:{srv.server_port}/{g}/index.html#teste'); x.wait_for_function('window.__v'); x.wait_for_selector('#bsolo'); x.wait_for_timeout(800); x.click('#bsolo')
            if fam!='memo': x.click('#jogar')
            x.wait_for_timeout(9500); x.screenshot(path=f'/tmp/tc-{fam}-{g}-{w}.png'); print(g,t,x.evaluate("(()=>{const r=document.querySelector('#mundo').parentElement.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)})()")); x.context.close()
    b.close()
