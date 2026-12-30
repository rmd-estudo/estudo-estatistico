import threading,http.server,functools,sys
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
def serve(d):
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None}),directory=d)); threading.Thread(target=s.serve_forever,daemon=True).start(); return s.server_port
A=serve('site'); B=serve('/home/claude/estudo-estatistico')
CAM={'balanca':((0,4.4,14.5),(0,2.1,0)),'camelos':((3.6,3.6,-9),(0,2.0,0)),'davi':((2.6,5.6,-4.6),(0,4.0,-13)),'pesca':((-3.4,4.6,12),(0,.4,3.4)),'travessia':((1.6,3.2,-6.2),(0,1.9,0))}
FOTO={'balanca':((3,5,15.5),(0,2,0)),'camelos':((6.5,4.2,-10),(-.4,1.6,0)),'davi':((3.4,3.4,7),(-.4,2.8,-8)),'pesca':((0,10,12.5),(0,0,-.6)),'travessia':((.8,4.4,7),(0,1.7,-6))}
def icones(i,D):
    for n,t in (('icone-192',192),('icone-512',512)):
        m=Image.new('L',(1024,1024),0); ImageDraw.Draw(m).rounded_rectangle((0,0,1023,1023),230,fill=255); o=i.convert('RGBA'); o.putalpha(m); o.resize((t,t),Image.LANCZOS).save(D+n+'.png')
    i.convert('RGB').resize((180,180),Image.LANCZOS).save(D+'apple-180.png'); i.convert('RGB').resize((512,512),Image.LANCZOS).save(D+'icone-mascaravel-512.png')
if __name__=='__main__':
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for g in CAM:
        for nome,(w,h),c in (('i',(1024,1024),CAM[g]),('f',(960,640),FOTO[g])):
            x=b.new_page(viewport=dict(width=w,height=h)); x.goto(f'http://127.0.0.1:{A}/{g}/index.html#teste'); x.wait_for_function('window.__v'); x.add_style_tag(content='#casca{display:none!important}'); x.wait_for_timeout(2500)
            x.evaluate("""([p,a])=>{const v=__v,J=v.J(),C=v.C,q=J.quadro,d={camelos:()=>J.eu.m.position,travessia:()=>J.eu.position}[document.body.dataset.jogo]||(()=>({x:0,y:0,z:0}));if(J.escudo&&p[2]<0)J.escudo.visible=false;if(J.onda&&p[2]<0)J.onda.visible=false;if(J.l)J.l.forEach(c=>c.m.children.forEach(o=>{if(o.isSprite)o.visible=false}));J.quadro=function(dt,t){q.call(this,dt,t);const o=d();C.p.set(p[0]+o.x,p[1],p[2]+o.z);C.a.set(a[0]+o.x,a[1],a[2]+o.z);C.pp.copy(C.p);C.aa.copy(C.a)}}""",c); x.wait_for_timeout(2500); x.screenshot(path=f'/tmp/{nome}-{g}.png'); x.close()
        icones(Image.open(f'/tmp/i-{g}.png').convert('RGB'),f'site/{g}/icones/')
    for g in 'bingo leilao impostor cidade arca desenha verdade quemsou jerico naval'.split():
        x=b.new_page(viewport=dict(width=960,height=640)); x.goto(f'http://127.0.0.1:{B}/{g}/index.html#teste'); x.wait_for_timeout(5000 if g=='naval' else 2500); g=='naval' and x.add_style_tag(content='section{display:none!important}'); x.screenshot(path=f'/tmp/f-{g}.png'); x.close()
    x=b.new_page(viewport=dict(width=1024,height=1024)); x.set_content('''<body style="margin:0"><svg width="1024" height="1024" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="#ffd21f"/><g fill="#ffb800"><circle cx="110" cy="150" r="210"/><circle cx="930" cy="900" r="260"/></g><g stroke="#0b2a55" stroke-width="34" stroke-linejoin="round" stroke-linecap="round"><path d="M300 372h424c120 0 178 96 196 236 14 112-20 188-92 188-70 0-104-68-146-124H342c-42 56-76 124-146 124-72 0-106-76-92-188 18-140 76-236 196-236z" fill="#0b2a55" transform="translate(0 34)"/><path d="M300 340h424c120 0 178 96 196 236 14 112-20 188-92 188-70 0-104-68-146-124H342c-42 56-76 124-146 124-72 0-106-76-92-188 18-140 76-236 196-236z" fill="#ff4d3d"/><path d="M512 340V236q0-54 54-54h60" fill="none"/><path d="M262 440h62v52h52v62h-52v52h-62v-52h-52v-62h52z" fill="#fff" stroke-width="22"/><circle cx="700" cy="566" r="42" fill="#2f9bff" stroke-width="22"/><circle cx="786" cy="476" r="42" fill="#4fd65a" stroke-width="22"/></g><path d="M512 420l27 56 62 8-45 43 11 61-55-30-55 30 11-61-45-43 62-8z" fill="#ffe04a" stroke="#0b2a55" stroke-width="18" stroke-linejoin="round"/><path d="M250 380h230" stroke="#fff" stroke-width="22" stroke-linecap="round" opacity=".55"/></svg>'''); x.screenshot(path='/tmp/i-plat.png'); icones(Image.open('/tmp/i-plat.png').convert('RGB'),'site/jogos/icones/')
    for g in list(CAM)+['naval']: Image.open(f'/tmp/f-{g}.png').convert('RGB').resize((640,427),Image.LANCZOS).save(f'site/jogos/fotos/{g}.jpg',quality=84)
    for g in list(CAM)+['naval']: Image.open(f'/tmp/f-{g}.png').convert('RGB').save(f'site/jogos/fotos/{g}-g.jpg',quality=84)
    for g in 'bingo leilao impostor cidade arca desenha verdade quemsou jerico'.split(): (lambda w:Image.open(f'/tmp/f-{g}.png').convert('RGB').crop((480-w//2,66,480+w//2,66+w*2//3)).resize((640,427),Image.LANCZOS).save)({'impostor':860,'desenha':810}.get(g,740))(f'site/jogos/fotos/{g}.jpg',quality=86)
    b.close()
