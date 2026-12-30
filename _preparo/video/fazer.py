import json,sys,subprocess,os,functools,threading,http.server
from playwright.sync_api import sync_playwright
T=json.load(open('falas.json')); LET=dict(leilao='L',impostor='I',cidade='C',arca='A',desenha='D',verdade='V',quemsou='Q',jerico='J'); LET={k:v for k,v in LET.items() if k in os.environ.get('JG','leilao,impostor,cidade').split(',')}; FPS=30
def cenas(g):
    r=[];ini=0
    for i in range(10):
        k=f'{LET[g]}{i+1:02d}'; f=T[k]; dur=round((f['fala']+(.85 if i<9 else 2.6))*FPS)/FPS; r.append(dict(jogo=g,i=i,n=10,ini=ini,dur=dur,fala=f['fala'],texto=f['texto'],id=k)); ini+=dur
    for x in r: x['total']=ini
    return r
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
def pagina(p,W,H):
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); x=b.new_page(viewport=dict(width=W,height=H)); x.on('pageerror',lambda e:print('ERRO',e)); x.goto(f'http://127.0.0.1:{srv.server_port}/cena.html'); return b,x
TAM=dict(pe=(1080,1920),deitado=(1920,1080))
if __name__=='__main__' and sys.argv[1]=='prova':
    from PIL import Image; import io
    with sync_playwright() as p:
        for o,(W,H) in TAM.items():
            b,x=pagina(p,W,H)
            for g in LET:
                im=[]
                for c in cenas(g):
                    x.evaluate('o=>monta(o)',{**c,'W':W,'H':H}); x.evaluate('t=>vai(t)',.3+c['fala']*.93); im.append(Image.open(io.BytesIO(x.screenshot(type='jpeg',quality=92))).resize((W//3,H//3)))
                S=Image.new('RGB',(5*(W//3+8),2*(H//3+8)),'gray')
                for k,m in enumerate(im): S.paste(m,((k%5)*(W//3+8),(k//5)*(H//3+8)))
                S.save(f'prova-{g}-{o}.png')
            b.close()
elif __name__=='__main__':
    o,k,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); W,H=TAM[o]; os.makedirs('cenas',exist_ok=True)
    tudo=[c for g in LET for c in cenas(g)][k::n]
    with sync_playwright() as p:
        b,x=pagina(p,W,H)
        for c in tudo:
            f=f"cenas/{c['id']}-{o}.mp4"
            if os.path.exists(f): continue
            x.evaluate('o=>monta(o)',{**c,'W':W,'H':H})
            ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','-g','60','-threads','2',f[:-4]+'.tmp.mp4'],stdin=subprocess.PIPE)
            for q in range(round(c['dur']*FPS)): x.evaluate('t=>vai(t)',q/FPS); ff.stdin.write(x.screenshot(type='jpeg',quality=92))
            ff.stdin.close()
            if ff.wait()==0: os.rename(f[:-4]+'.tmp.mp4',f); print(f,flush=True)
        b.close()
