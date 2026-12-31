# a família: 5 celulares de verdade no mesmo navegador, com um canal de mentira igual ao da internet (atraso de 90 ms)
import sys,threading,http.server,functools,json
from playwright.sync_api import sync_playwright
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='/home/claude/mae/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
CAN="""window.__env=0;window.__REDE=class{constructor(t){this.readyState=0;this.c=new BroadcastChannel(t);this.t=t;this.c.onmessage=e=>setTimeout(()=>this.onmessage&&this.onmessage({data:e.data}),90);setTimeout(()=>{this.readyState=1;this.onopen()},30)}send(d){const m=JSON.parse(d);if(m.event==='phx_join')setTimeout(()=>this.onmessage({data:JSON.stringify({topic:m.topic,event:'phx_reply',payload:{status:'ok',response:{}}})}),40);else if(m.event==='broadcast'){window.__env++;this.c.postMessage(d)}}close(){this.readyState=3;this.c.close();this.onclose&&this.onclose()}};"""
BOT="""()=>setInterval(()=>{const m=__m,G=m.G(),e=m.eu(),v=m.voa();if(!G||!e||G.fase!=='corre')return;if(e.papel==='mae'){if(!v&&G.pronta<=0&&Math.random()<.3){const f=m.gente().filter(q=>q.papel==='filho'&&q.est==='corre');if(f.length){const q=f[Math.floor(Math.random()*f.length)],p=q.g.position,d=Math.hypot(p.x,p.z-8);m.escolhe(d<6.5?'mao':d<10?'laco':'chinelo');G.pronta=.4;m.tiro({i:q.i,kit:G.kit,x:p.x,z:p.z})}}}
else if(e.papel==='filho'){m.dedo.id=1;m.dedo.x0=m.dedo.y0=0;m.dedo.x=Math.sin(G.t*1.3+e.i)*60;m.dedo.y=Math.cos(G.t*.9+e.i*2)*60;if(v&&v.f===e&&v.k>.72&&!v.jj){v.jj=1;if(Math.random()<.5)m.pula()}}
else{m.dedo.id=1;m.dedo.x0=m.dedo.y0=0;const a=v&&v.f?v.f:m.gente().find(q=>q.papel==='filho'),p=a.g.position,c=e.g.position;m.dedo.x=-(p.x*.75-c.x)*40;m.dedo.y=-(p.z*.75+2-c.z)*40}},90)"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']); c=b.new_context(viewport=dict(width=390,height=844)); c.add_init_script(CAN)
    E=[]
    def pg(q,h):
        x=c.new_page(); x.set_default_timeout(90000); x.on('pageerror',lambda e:E.append(str(e)+str(getattr(e,'stack',''))[:300])); x.add_init_script("Object.defineProperty(document,'hidden',{get:()=>false})"); x.goto(f'http://127.0.0.1:{srv.server_port}/index.html{q}{h}'); return x
    # #semtela: roda tudo menos o desenho, para caber cinco num computador só; o gancho de teste entra por aqui
    def entra(x,nome,papel,cria=False):
        if cria: x.click('#bfam')
        x.fill('#fnome',nome); x.click(f'#papeis [data-p={papel}]'); x.click('#criar' if cria else '#entrar')
    h=pg('','#semtela'); entra(h,'Pedro','filho',True); h.wait_for_selector('#sala:not([hidden])'); cod=h.inner_text('#codigo'); print('código',cod)
    ps=[h]
    for n,q in [('Dona Lúcia','mae'),('Seu Jorge','pai'),('Raquel','filha'),('Davi','filho')]:
        x=pg('?sala='+cod,'#semtela'); entra(x,n,q); x.wait_for_selector('#sala:not([hidden])'); ps.append(x)
    z=pg('?sala='+cod,'#semtela'); entra(z,'Outra','mae'); z.wait_for_function("document.querySelector('#ferro').textContent"); print('segunda mãe:',z.inner_text('#ferro')); z.close()
    z=pg('?sala=ZZZZ2','#semtela'); entra(z,'X','filho'); z.wait_for_function("document.querySelector('#ferro').textContent",timeout=20000); print('sala errada:',z.inner_text('#ferro')); z.close()
    h.wait_for_function("document.querySelectorAll('#quem span').length===5"); h.screenshot(path='/tmp/n-sala.png'); h.click('#iniciar')
    for x in ps: x.wait_for_selector('#jogo:not([hidden])',state='attached'); x.evaluate(BOT)
    h.wait_for_function("__m.G().fase==='corre'")
    res=[]
    for i in range(6): h.wait_for_timeout(2500); res.append([x.evaluate("__m.gente().map(f=>[+f.g.position.x.toFixed(1),+f.g.position.z.toFixed(1)])") for x in ps])
    import math
    print('diferença média de posição entre aparelhos (m):',round(sum(math.dist(r[0][i],r[k][i]) for r in res for k in range(1,5) for i in range(1,5))/(len(res)*16),2))
    h.wait_for_function("__m.G().fase!=='corre'"); h.wait_for_timeout(700); print('placar r1',[x.evaluate("__m.gente().map(f=>f.n)") for x in ps]); n1=[x.evaluate('__env') for x in ps]; print('mensagens na 1a rodada',n1)
    # Davi recarrega (perde o lugar para o computador) e Jorge some
    ps[2].close(); h.wait_for_function("__m.gente().find(f=>f.papel==='pai').dono==='pc'",timeout=40000); print('pai saiu: computador assumiu')
    vivos=[ps[0],ps[1],ps[3],ps[4]]
    for x in vivos: x.wait_for_selector('#fim:not([hidden])',timeout=200000)
    print([x.inner_text('#fim h2') for x in vivos]); print([x.inner_text('#quadro').replace('\n',' ') for x in vivos][0]); print('placares iguais',len(set(x.inner_text('#quadro') for x in vivos))==1)
    print('outra:',h.is_visible('#outra'),ps[1].is_visible('#outra'),ps[1].is_visible('#esperaFim')); h.click('#outra'); ps[1].wait_for_function("__m.G()&&__m.G().fase==='corre'"); print('de novo ok'); h.click('#sair'); ps[1].wait_for_selector('#menu:not([hidden])'); print('chefe saiu:',ps[1].inner_text('#aviso')); print('erros',E[:4]); b.close()
