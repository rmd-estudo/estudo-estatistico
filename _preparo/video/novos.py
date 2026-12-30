import json,base64,re,glob,threading,http.server,functools
from playwright.sync_api import sync_playwright
R='/home/claude/estudo-estatistico/'
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=R)); srv.RequestHandlerClass.keywords
threading.Thread(target=srv.serve_forever,daemon=True).start()
sv={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for g in ['verdade','quemsou','jerico']:
        for o,(W,H) in dict(pe=(540,960),deitado=(960,540)).items():
            x=b.new_context(viewport=dict(width=W,height=H),device_scale_factor=2,service_workers='block').new_page(); x.goto(f'http://127.0.0.1:{srv.server_port}/{g}/'); x.wait_for_function('window.CENA'); x.wait_for_timeout(700)
            sv[g]=x.evaluate("CENA.desenho"); x.evaluate("document.querySelectorAll('body>*:not(#cena)').forEach(e=>e.style.display='none');document.body.style.minHeight='100vh'"); x.wait_for_timeout(200); x.screenshot(path=f'telas/fundo-{g}-{o}.png')
import shutil
for g in ('quemsou','jerico'): shutil.copy(R+g+'/icones/icone-512.png',f'telas/simbolo-{g}.png'); sv[g]=f'<img src="telas/simbolo-{g}.png" style="width:78%;margin:4% 11%;border-radius:22%;display:block">'
s=open('jogo-atual.js').read(); s=s.split('\n/*novos*/')[0]
open('jogo-atual.js','w').write(s+'\n/*novos*/'+f'\nObject.assign(window.SVG,{json.dumps(sv,ensure_ascii=False)});')
F=open('fontes.css').read().split('\n/*novos*/')[0]+'\n/*novos*/\n'
for g,n,w,a in [('verdade','Shrikhand',400,'shrikhand-latin-400'),('verdade','Outfit',500,'outfit-latin-500'),('verdade','Outfit',800,'outfit-latin-800'),('quemsou','Bowlby One',400,'bowlby-one-latin-400'),('quemsou','Rubik',500,'rubik-latin-500'),('quemsou','Rubik',700,'rubik-latin-700'),('jerico','Press Start 2P',400,'press-start-2p-latin-400'),('jerico','VT323',400,'vt323-latin-400')]:
    F+=f'@font-face{{font-family:"{n}";font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(f"{R}{g}/fontes/{a}-normal.woff2","rb").read()).decode()}) format("woff2")}}\n'
open('fontes.css','w').write(F)
import shutil
for g in sv: shutil.copy(R+g+'/icones/icone-192.png',f'icones/{g}.png')
T=json.load(open('falas.json')); A=T['A02']
for q in json.load(open('/home/claude/tres/falas.json')):
    g,i=q['id'].split('/')
    if i[0]=='v': T[dict(verdade='V',quemsou='Q',jerico='J')[g]+i[1:]]=dict(fala=round(len(q['texto'])/15.5,2),texto=q['texto'],estimada=True)
for l in 'VQJ': T[l+'02']=dict(A)
json.dump(T,open('falas.json','w'),ensure_ascii=False,indent=0)
import os
for l in 'VQJ': shutil.copy('voz/A02.wav',f'voz/{l}02.wav')
r=open('roteiro.js').read()
if ' verdade: {' not in r:
    k=r.index(' desenha: {'); r=r[:k]+open('/tmp/rot.txt').read()+r[k:]; open('roteiro.js','w').write(r)
c=open('cena.html').read()
c=c.split('/* novos */')[0]+('/* novos */\n'+open('/tmp/novo.css').read()+'\n</style><div id="q">'+c.split('</style><div id="q">')[1] if '/* novos */' in c else '') if '/* novos */' in c else c.replace('</style><div id="q">','/* novos */\n'+open('/tmp/novo.css').read()+'\n</style><div id="q">',1)
if 'fundo-img' not in c:
    c=c.replace('desenha:SVG.desenhaFundo,','desenha:SVG.desenhaFundo,...Object.fromEntries(["verdade","quemsou","jerico"].map(j=>[j,`<img class=fundo-img src="telas/fundo-${j}-${P?"pe":"deitado"}.png">`])),',1)
open('cena.html','w').write(c)
f=open('fazer.py').read()
if "'V'" not in f: open('fazer.py','w').write(f.replace("desenha='D')","desenha='D',verdade='V',quemsou='Q',jerico='J')"))
f=open('som.py').read()
if 'verdade=' not in f: open('som.py','w').write(f.replace('AC=dict(','AC=dict(verdade=(118,[[62,66,69],[67,71,74],[69,73,76],[62,66,69]]),quemsou=(96,[[57,60,64],[62,65,69],[64,68,71],[57,60,64]]),jerico=(126,[[57,60,64],[65,69,72],[60,64,67],[67,71,74]]),'))
