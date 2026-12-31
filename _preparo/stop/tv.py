import threading,http.server,functools,random
from playwright.sync_api import sync_playwright
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='/home/claude/stop/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
FALSA="""window.__REDE=class{constructor(t){this.readyState=0;this.c=new BroadcastChannel(t);this.c.onmessage=e=>this.onmessage&&this.onmessage({data:e.data});setTimeout(()=>{this.readyState=1;this.onopen()},50)}send(s){const m=JSON.parse(s);if(m.event==='phx_join')setTimeout(()=>this.onmessage({data:JSON.stringify({event:'phx_reply',topic:m.topic,payload:{status:'ok'}})}),50);else if(m.event==='broadcast')this.c.postMessage(s)}close(){this.readyState=3;this.c.close();this.onclose&&this.onclose()}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    cx=b.new_context(viewport=dict(width=1280,height=720)); cx.add_init_script(FALSA); E=[]
    def pg(u,w,h):
        x=cx.new_page(); x.set_viewport_size(dict(width=w,height=h)); x.on('pageerror',lambda e:E.append(str(e)+getattr(e,'stack','')[:300])); x.goto(f'http://127.0.0.1:{srv.server_port}/index.html{u}#teste'); x.wait_for_function('window.__s&&__s.P.tema'); return x
    tv=pg('',1280,720); tv.click('#btv'); tv.wait_for_timeout(1500); tv.screenshot(path='/tmp/tv-1.png'); cod=tv.inner_text('#ecod')
    c=pg('?tv='+cod,390,844); c.wait_for_timeout(1500); print('ligado',c.inner_text('#aviso') , c.is_visible('#equipes')); tv.wait_for_timeout(1000); print('pronto na tv',tv.is_visible('#epronto'))
    c.click('#quantas [data-v="4"]'); c.click('#meta [data-v="5"]'); c.click('#fequipes .bt'); est=lambda x:x.evaluate("(({n,fase,eq,letra,tema,vez})=>JSON.stringify([n,fase,eq.map(e=>e.p),letra,tema,vez]))(__s.S())")
    ok=lambda q:(tv.wait_for_timeout(700),print(q,'IGUAL' if est(tv)==est(c) else ('DIF',est(tv),est(c)),round(tv.evaluate('__s.resta()')-c.evaluate('__s.resta()'),2)))
    c.wait_for_timeout(2500); ok('começo'); tv.screenshot(path='/tmp/tv-2.png'); c.screenshot(path='/tmp/tv-2c.png'); c.click('#sortear'); c.wait_for_timeout(4500); ok('vale'); tv.screenshot(path='/tmp/tv-3.png'); c.screenshot(path='/tmp/tv-3c.png')
    c.click('#errado'); ok('roubo'); c.click('#roubos .bt >> nth=1'); ok('roubou'); c.click('#desfaz'); ok('desfaz'); c.click('#roubos .cinza'); ok('ninguem')
    tv.reload(); tv.wait_for_function('window.__s&&__s.P.tema'); tv.click('#btv'); tv.wait_for_timeout(2500); ok('tv voltou')
    c.reload(); c.wait_for_function('window.__s&&__s.P.tema'); c.wait_for_timeout(500); c.click('#equipes [data-volta]'); c.click('#continuar'); ok('juiz voltou')
    for i in range(40):
        if c.evaluate('__s.S().fase')=='fim': break
        c.click('#sortear'); c.wait_for_selector('#certo:not([hidden])'); c.click('#certo')
    c.wait_for_timeout(3000); ok('fim'); tv.screenshot(path='/tmp/tv-4.png'); print(est(c)); c.click('#novo'); ok('de novo'); c.click('#sair'); c.click('#sair'); tv.wait_for_timeout(1500); print('tv espera',tv.is_visible('#espera')); print('erros',E); b.close()
