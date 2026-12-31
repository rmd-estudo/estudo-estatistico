import threading,http.server,functools,sys
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory='site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
def icones(i,D):
    for n,t in (('icone-192',192),('icone-512',512)):
        m=Image.new('L',(1024,1024),0); ImageDraw.Draw(m).rounded_rectangle((0,0,1023,1023),230,fill=255); o=i.convert('RGBA'); o.putalpha(m); o.resize((t,t),Image.LANCZOS).save(D+n+'.png')
    i.resize((180,180),Image.LANCZOS).save(D+'apple-180.png'); i.resize((512,512),Image.LANCZOS).save(D+'icone-mascaravel-512.png')
FIX="const fixa=(p,a)=>{const v=__v,q=Object.getPrototypeOf(J).quadro||J.quadro;J.quadro=function(d,t){J.__q.call(this,d,t);v.C.p.set(...p);v.C.a.set(...a);v.C.pp.copy(v.C.p);v.C.aa.copy(v.C.a);window.__d&&window.__d(this,t)}};J.__q=J.quadro;"
MAR="J.aberto=1;J.peixes.forEach(p=>p.visible=true);J.voo=0;J.casa=5;"
CENA={('canaa','capa'):MAR+"const j=J.g[0];j.c=6;j.m.position.copy(J.lugar(j,6));J.g[1].m.position.copy(J.lugar(J.g[1],8));J.g[1].m.rotation.y=Math.PI;J.alvo=j.m;J.close='mar';fixa([1.4,5.6,4.4],[.3,.2,-7]);",
('canaa','ic'):MAR+"J.g.forEach(j=>j.m.visible=false);J.coluna.visible=false;J.close='mar';window.__d=(J,t)=>{J.moises.position.set(0,.05,-3.1);J.moises.rotation.y=0;J.coluna.visible=false};fixa([.5,1.7,1.9],[.05,1.55,-4]);",
('dama','capa'):"J.giro=0;J.close={x:0,y:0,z:0};J.b.fill(0);Object.values(J.pc).forEach(q=>q.parent.remove(q));J.pc={};[[44,2],[35,-1],[33,-1],[17,-1],[46,1],[42,1],[26,-2],[53,1],[51,1],[12,-1],[14,-1],[39,-1],[60,1],[55,1]].forEach(([i,v])=>{J.b[i]=v;J.pc[i]=J.peca(v,i)});fixa([3.6,3,5.4],[-.3,.5,.2]);",
('dama','ic'):"J.giro=0;J.b.fill(0);Object.values(J.pc).forEach(q=>q.parent.remove(q));J.pc={};[[45,2],[27,-2]].forEach(([i,v])=>{J.b[i]=v;J.pc[i]=J.peca(v,i)});J.pc[45].rotation.y=Math.PI*.93;J.pc[27].rotation.y=.1;fixa([1.15,1.55,4.6],[.6,.78,.6]);",
('ovelhas','capa'):"J.volta=0;const o=J.o[0];o.c=56;o.m.position.copy(J.lugar(o));J.abraco=1;J.close='monte';fixa([2.4,5.4,7.2],[-.1,3,0]);",
('ovelhas','ic'):"J.volta=0;const o=J.o[0];o.c=56;J.close='monte';J.abraco=1;J.raios.visible=false;window.__d=(J,t)=>{const m=J.o[0].m;m.position.set(.95,J.pastor.position.y-.12,1.15);m.rotation.y=-1.15;m.scale.setScalar(1.05);J.pastor.position.x=-.25};fixa([.3,4.5,4.9],[.22,3.72,0]);",
('domino','capa'):"J.volta=0;const P=(a,b,s)=>J.poe([a,b],s);P(1,1,0);P(1,2,1);P(2,3,1);P(1,6,-1);P(6,5,-1);J.close=null;setTimeout(()=>J.casal(2,J.ped[0].position.clone().setY(.4)),900);fixa([0,5.4,5.6],[0,.6,-4.4]);",
('domino','ic'):"J.volta=0;J.noe.visible=false;window.__d=(J,t)=>{J.noe.visible=false};J.poe([1,2],0);J.ped[0].visible=false;const M=J.ped[0].children;window.__d=(J,t)=>{J.noe.visible=false;const q=J.ped[0];q.visible=true;q.rotation.set(.75,0,0);q.position.set(0,1.25,-4.3);q.scale.setScalar(1.75)};fixa([0,4.3,.9],[0,2,-10.6]);"}
ESP={('domino','capa'):2300,('domino','ic'):400}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for g in (sys.argv[1].split(',') if len(sys.argv)>1 else ['canaa','dama','ovelhas','domino']):
        for k,(w,h) in (('capa',(960,640)),('ic',(1024,1024))):
            x=b.new_page(viewport=dict(width=w,height=h)); x.on('pageerror',lambda e:print(g,k,e)); x.goto(f'http://127.0.0.1:{srv.server_port}/{g}/index.html#teste'); x.wait_for_selector('.pronto'); x.add_style_tag(content='.tela,#topo,#pontos,#pe{display:none!important}#jogo{display:block!important}#vjogo{position:absolute!important;inset:0;border:0!important}'); x.evaluate("()=>{__v.abre('jogo');__v.parte('tv',{gente:[0,1,2].slice(0,document.body.dataset.jogo==='dama'?2:3).map(i=>({nome:'',id:i,cor:['#f0483a','#2f7be8','#ff9a1f'][i]})),semente:5})}")
            if g=='canaa': x.wait_for_function("()=>__v.J().voo===0",timeout=60000)
            x.evaluate("()=>{const J=__v.J();"+FIX+CENA[(g,k)]+"}"); x.wait_for_timeout(ESP.get((g,k),1500)); x.screenshot(path=f'/tmp/{k}-{g}.png'); x.close()
        i=Image.open(f'/tmp/capa-{g}.png').convert('RGB'); import os; os.makedirs('site/jogos/fotos',exist_ok=True); i.save(f'site/jogos/fotos/{g}-g.jpg',quality=84); i.resize((640,427),Image.LANCZOS).save(f'site/jogos/fotos/{g}.jpg',quality=84); icones(Image.open(f'/tmp/ic-{g}.png').convert('RGB'),f'site/{g}/icones/')
    b.close()
