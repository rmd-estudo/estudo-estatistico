import threading,http.server,functools,sys
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
def icones(i,D):
    for n,t in (('icone-192',192),('icone-512',512)):
        m=Image.new('L',(1024,1024),0); ImageDraw.Draw(m).rounded_rectangle((0,0,1023,1023),230,fill=255); o=i.convert('RGBA'); o.putalpha(m); o.resize((t,t),Image.LANCZOS).save(D+n+'.png')
    i.resize((180,180),Image.LANCZOS).save(D+'apple-180.png'); i.resize((512,512),Image.LANCZOS).save(D+'icone-mascaravel-512.png')
PREP={'pares':"J.cartas.forEach(c=>{c.al=0});const a=J.cartas.find(c=>c.c.t==='Davi'),b=J.cartas.find(c=>c.c.t==='Arca');J.cartas.forEach((c,i)=>{c.al=[1,2,3,5,7,8,10].includes(i)?1:0})",'sumiu':'','feira':'','sinos':"J.g[1].osc=1.2;J.g[1].s.rotation.z=.3",'verso':'','caminho':''}
# (posição, alvo) do ícone
CAM={'pares':((0,4.6,2.7),(0,.45,.05)),'sumiu':((0,5.4,6.2),(0,.6,0)),'feira':((.2,3.4,9.6),(-.7,1.5,1.5)),'sinos':((0,2.2,6.6),(0,2.15,0)),'verso':((0,.3,7.4),(0,-.1,0)),'caminho':((1.4,2.8,4.4),(-.1,1.3,-3.4))}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for g in (sys.argv[1].split(',') if len(sys.argv)>1 else PREP):
        for k,(w,h) in (('capa',(960,640)),('ic',(1024,1024))):
            x=b.new_page(viewport=dict(width=w,height=h)); x.goto(f'http://127.0.0.1:{srv.server_port}/{g}/index.html#teste'); x.wait_for_selector('.pronto'); x.add_style_tag(content='.tela{display:none!important}#jogo{display:block!important}#topo,#painel{display:none!important}#cena{position:absolute!important;inset:0}'); x.evaluate("document.querySelector('#jogo').hidden=false"); x.wait_for_timeout(300)
            sem={'pares':4,'sumiu':11,'feira':3,'sinos':5,'verso':1,'caminho':8}[g]; x.evaluate("([s,n])=>{__v.comeca({demo:true,semente:s,nivel:n})}",[sem,{'pares':4,'sumiu':3,'feira':1,'sinos':1,'verso':1,'caminho':1}[g] if k=='capa' else {'pares':1,'sumiu':1,'feira':1,'sinos':1,'verso':1,'caminho':1}[g]])
            if k=='ic' and g=='sinos': x.evaluate("()=>{const J=__v.J();[0,2,3].forEach(i=>J.g[i].visible=false);J.port.visible=false;J.g[1].position.set(0,3.6,1);J.v=true;J.largura=()=>{}}")
            if k=='ic' and g=='pares': x.evaluate("()=>{const J=__v.J();J.cartas.forEach((c,i)=>{const d=c.c.t;c.visible=false});const a=J.cartas.find(c=>c.c.q===0&&c.c.k<7),b=J.cartas.find(c=>c.c.q===1&&c.c.k===a.c.k);[a,b].forEach((c,i)=>{c.visible=true;c.position.set(i?1.05:-1.05,.06,0);c.al=1})}")
            x.wait_for_timeout(1800); x.evaluate("g=>{const J=__v.J();"+PREP[g].replace('const a','const a_').split(';')[-1]*(k=='capa')+"}",g)
            if k=='ic': x.evaluate("""([p,a])=>{const v=__v,J=v.J(),q=J.quadro;J.quadro=function(d,t){q.call(this,d,t);v.C.p.set(...p);v.C.a.set(...a);v.C.pp.copy(v.C.p);v.C.aa.copy(v.C.a)}}""",CAM[g])
            x.wait_for_timeout(1500); x.screenshot(path=f'/tmp/{k}-{g}.png'); x.close()
        Image.open(f'/tmp/capa-{g}.png').convert('RGB').save(f'site/{g}/capa.jpg',quality=85); icones(Image.open(f'/tmp/ic-{g}.png').convert('RGB'),f'site/{g}/icones/')
    b.close()
