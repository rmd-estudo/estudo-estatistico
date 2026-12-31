import json,threading,http.server,functools,sys,os,random
from playwright.sync_api import sync_playwright
R='/home/claude/rmd-jogos.github.io'; O='/tmp/b3'; os.makedirs(O,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=R)); PT=srv.server_port; threading.Thread(target=srv.serve_forever,daemon=True).start()
HD={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
modo,tam,passos=sys.argv[1],sys.argv[2],sys.argv[3].split(','); tema=sys.argv[4] if len(sys.argv)>4 else None
w,h=map(int,tam.split('x')); st=dict(s=[3,19,44,63,7,12],est='jogando',v=1,g=[])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport=dict(width=w,height=h),service_workers='block'); x=c.new_page(); x.set_default_timeout(180000); x.on('pageerror',lambda e:print('ERRO',e)); x.on('console',lambda m:m.type=='error' and 'net::' not in m.text and print('CONSOLE',m.text[:600]))
    ls=dict(bingo_cfg=dict(telaCheia=False,**({'tema':tema} if tema else {})),bingo_modo_visual=modo,bingo_host_lista=[dict(codigo='K7QPX',host='h',em=9e15)])
    c.add_init_script("window.__B3TESTE=1;const L=%s;for(const k in L)localStorage.setItem(k,JSON.stringify(L[k]));window.Audio=function(){return{pause(){},play(){return Promise.resolve()}}};window.confirm=()=>true;const rq=window.requestAnimationFrame;window.requestAnimationFrame=f=>window.__pare?0:rq(f);"%json.dumps(ls))
    def rt(r):
        u=r.request.url
        if 'supabase' in u:
            if 'estado' in u: v=dict(codigo='K7QPX',nome='Noite da família',padrao='linha',max=3,estado=st['est'],sorteados=st['s'],ganhadores=st['g'],versao=st['v'],modo=modo,jogadores=5,escolhidas=7,total_cartelas=40)
            elif 'jogadores' in u: v=[dict(nome=n,cartelas=k) for n,k in zip(['João','Maria','Ana','Davi','Raquel'],[2,1,1,3,0])]
            else: return r.abort()
            return r.fulfill(status=200,content_type='application/json',headers=HD,body=json.dumps(v))
        if 'qrcode' in u: return r.fulfill(status=200,content_type='application/javascript',body=open('/home/claude/video/node_modules/qrcodejs/qrcode.min.js').read())
        return r.continue_() if '127.0.0.1' in u else r.abort()
    x.route('**/*',rt)
    for ps in passos:
        if ps=='inicio': x.goto(f'http://127.0.0.1:{PT}/bingo/index.html')
        elif ps=='aberta': st['est']='aberta'; x.goto(f'http://127.0.0.1:{PT}/bingo/index.html#sala/K7QPX')
        elif ps=='sala': st['est']='jogando'; x.goto(f'http://127.0.0.1:{PT}/bingo/index.html#sala/K7QPX')
        if ps in('inicio','aberta','sala'):
            x.wait_for_function("window.CENA3&&document.documentElement.classList.contains('tres')"); x.evaluate("__pare=1"); x.wait_for_timeout(300); n=60
        elif ps.startswith('gira'): x.evaluate("CENA3.gira(false)"); n=int(ps[4:] or 40)
        elif ps.startswith('sai'): x.evaluate("CENA3.sai(52,[3,19,44,63,7,12,52])"); n=int(ps[3:] or 20)
        elif ps.startswith('festa'): x.evaluate("CENA3.festa()"); n=int(ps[5:] or 30)
        elif ps=='ganhou': st.update(est='pausa',v=2,g=[dict(nome='Ana',cartela=1,bolas=12)]); x.wait_for_selector('.ganhador'); n=25
        elif ps=='foto': x.evaluate("document.body.className='tela-palco';document.querySelector('#app').innerHTML='<div class=maquina style=\"position:fixed;inset:40px 40px 120px 60px;width:auto;height:auto\"></div>'"); n=60
        elif ps.startswith('mais'): n=int(ps[4:])
        x.evaluate("n=>{for(let i=0;i<n;i++){const R=CENA3._R,r=R.render;if(i<n-1)R.render=()=>{};CENA3._passo(1/30);R.render=r}}",n)
        x.wait_for_timeout(700); print(ps,x.evaluate("CENA3.estado()")); x.screenshot(path=f'{O}/{modo[:3]}-{w}-{ps}{"-"+tema if tema else ""}.png')
