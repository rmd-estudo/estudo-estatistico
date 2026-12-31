import sys,threading,http.server,functools,json
from playwright.sync_api import sync_playwright
w,h=map(int,sys.argv[1].split('x')); T=sys.argv[2]; papeis=sys.argv[3].split(',')
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='/home/claude/mae/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for pp in papeis:
        x=b.new_context(viewport=dict(width=w,height=h)).new_page(); x.set_default_timeout(120000); x.on('pageerror',lambda e:print('ERRO',e,getattr(e,'stack','')[:500])); x.on('console',lambda m:m.type=='error' and print('C',m.text[:300]))
        x.goto(f'http://127.0.0.1:{srv.server_port}/index.html#teste'); x.wait_for_function('window.__m'); x.evaluate('__m.pare(true)')
        st=lambda s:x.evaluate("n=>{const R=0;for(let i=0;i<n;i++)__m.passo(1/30)}",max(1,int(s*30)))
        k=[0]
        def f(nome): k[0]+=1; x.wait_for_timeout(200); x.screenshot(path=f'/tmp/n-{T}-{pp}-{k[0]:02d}-{nome}.png')
        st(.6); f('menu'); x.click('#bsoz')
        for i,q in enumerate(['Dona Lúcia','Seu Jorge','Davi','Raquel','Pedro']): x.fill(f'#n{i}',q)
        x.click(f'.linha:nth-child({dict(mae=1,pai=2,filho=3)[pp]}) .soueu'); st(.1); f('nomes'); x.click('#fsoz .bt'); st(2.2); f('arte'); st(1); f('brava'); st(1.6); f('corre')
        # robô simples para cada papel
        x.evaluate("""pp=>{window.__bot=()=>{const m=__m,G=m.G(),e=m.eu(),v=m.voa();if(!G||G.fase!=='corre')return;if(pp==='mae'){if(!v&&G.pronta<=0&&Math.random()<.04){const f=m.gente().filter(q=>q.papel==='filho'&&(q.est==='corre'||q.est==='careta'));if(f.length){const q=f[Math.floor(Math.random()*f.length)],p=q.g.position,d=p.distanceTo({x:0,y:0,z:8});m.escolhe(d<6.5?'mao':d<10?'laco':'chinelo');m.tiro({i:q.i,kit:G.kit,x:p.x,z:p.z})}}}
        else if(pp==='filho'){m.dedo.id=1;m.dedo.x0=m.dedo.y0=0;const t=performance.now()/900;m.dedo.x=Math.sin(G.t*1.3)*60;m.dedo.y=Math.cos(G.t*.9)*60;if(v&&v.f===e&&v.k>.72&&!v.jj){v.jj=1;if(Math.random()<.6)m.pula()}}
        else{m.dedo.id=1;m.dedo.x0=m.dedo.y0=0;const a=v&&v.f?v.f:m.gente().find(q=>q.papel==='filho'),p=a.g.position,c=e.g.position,tx=p.x*.75,tz=p.z*.75+2;m.dedo.x=-(tx-c.x)*40;m.dedo.y=-(tz-c.z)*40}};const P=__m.passo;window.__roda=n=>{for(let i=0;i<n;i++){__bot();P(1/30)}}}""",pp)
        vistos=set(); r=0
        while True:
            x.evaluate('__roda(4)'); r+=4; s=x.evaluate("()=>{const G=__m.G(),v=__m.voa();return [G.fase,G.rodada,v?v.kit:'',__m.gente().map(f=>f.est),v?v.k:0,document.querySelector('#fala').textContent,document.querySelector('#balao').hidden]}")
            for nome,c in dict(voo=s[2]=='chinelo' and .45<s[4]<.8, laco=s[2]=='laco' and s[4]>.5, mao=s[2]=='mao' and s[4]>.4, pego='pego' in s[3] and not s[6], defesa='defende' in s[3], castigo='castigo' in s[3]).items():
                if c and nome not in vistos and k[0]<15: vistos.add(nome); f(nome)
            if s[0]=='final' or r>30*(12 if len(sys.argv)>4 else 200): break
        s[0]=='final' or x.evaluate('__m.final()'); st(3); f('abraco'); st(2); f('fim'); print(pp,round(r/30),'s',sorted(vistos),x.inner_text('#fim h2'),'|',x.inner_text('#quadro').replace('\n',' ')); x.close()
    b.close()
