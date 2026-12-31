# partida inteira: 1 aparelho que sorteia + 3 celulares, com as mesmas regras do banco (que não mudou)
import json,threading,http.server,functools,sys,os,random,time
from playwright.sync_api import sync_playwright
R='/home/claude/rmd-jogos.github.io'; O='/tmp/b3'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=R)); PT=srv.server_port; threading.Thread(target=srv.serve_forever,daemon=True).start()
modo,padrao,teste=sys.argv[1],sys.argv[2],sys.argv[3]; S={}
def cart():
    c=[random.sample(range(i*15+1,i*15+16),5) for i in range(5)]; l=[c[i%5][i//5] for i in range(25)]; l[12]=0; return l
def venceu(n,s,p):
    m=[x==0 or x in s for x in n]
    if p=='cheia': return all(m)
    L=[[r*5+c for c in range(5)] for r in range(5)]+[[r*5+c for r in range(5)] for c in range(5)]+[[0,6,12,18,24],[4,8,12,16,20]]
    return any(all(m[i] for i in l) for l in L)
class Er(Exception): pass
def rpc(n,a):
    if n=='bingo_criar': S.update(cod='K7QPX',nome=a['p_nome'],padrao=a['p_padrao'],max=a['p_max'],est='aberta',s=[],g=[],v=1,modo=a['p_modo'],j={},c={i:[cart(),None] for i in range(1,a['p_qtd']+1)}); return dict(codigo='K7QPX',host='h')
    if n=='bingo_estado': return dict(codigo=S['cod'],nome=S['nome'],padrao=S['padrao'],max=S['max'],estado=S['est'],sorteados=S['s'],ganhadores=S['g'],versao=S['v'],modo=S['modo'],jogadores=len(S['j']),escolhidas=sum(1 for c in S['c'].values() if c[1]),total_cartelas=len(S['c']))
    if n=='bingo_entrar': t='t%d'%len(S['j']); S['j'][t]=a['p_nome']; return dict(id=t,token=t,sala=S['cod'])
    if n=='bingo_cartelas': return [dict(num=k,numeros=c[0],minha=c[1]==a['p_token']) for k,c in S['c'].items() if c[1] in(None,a['p_token'])]
    if n=='bingo_escolher': S['c'][a['p_num']][1]=a['p_token'] if a['p_quero'] else None; S['v']+=1; return dict(minhas=1)
    if n=='bingo_jogadores': return [dict(nome=v,cartelas=sum(1 for c in S['c'].values() if c[1]==k)) for k,v in S['j'].items()]
    if n=='bingo_comandar':
        x=a['p_acao']; b=None
        if x=='comecar': S['est']='jogando'
        elif x=='sortear':
            if S['est']!='jogando': raise Er('NAO_ESTA_JOGANDO')
            r=[k for k in range(1,76) if k not in S['s']]
            if not r: raise Er('ACABARAM_AS_BOLAS')
            b=random.choice(r); S['s']=S['s']+[b]
        elif x=='continuar': S['est']='jogando'
        elif x=='encerrar': S['est']='fim'
        elif x=='nova_rodada': S.update(est='aberta',s=[],g=[],c={i:[cart(),None] for i in S['c']})
        S['v']+=1; return dict(ok=True,bola=b)
    if n=='bingo_gritar':
        if not venceu(S['c'][a['p_num']][0],S['s'],S['padrao']): return dict(valeu=False)
        S['est']='pausa'; S['g']=S['g']+[dict(nome=S['j'][a['p_token']],cartela=a['p_num'],bolas=len(S['s']))]; S['v']+=1; return dict(valeu=True)
E=[]; B3=[]
HD={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
def rt(r):
    u=r.request.url
    if '/rpc/' in u:
        try: return r.fulfill(status=200,content_type='application/json',headers=HD,body=json.dumps(rpc(u.split('/')[-1],json.loads(r.request.post_data))))
        except Er as e: return r.fulfill(status=400,content_type='application/json',headers=HD,body=json.dumps(dict(message=str(e))))
    if 'qrcode' in u: return r.fulfill(status=200,content_type='application/javascript',body=open('/home/claude/video/node_modules/qrcodejs/qrcode.min.js').read())
    if 'cena3d' in u or 'three' in u: B3.append((r.request.frame.page.viewport_size['width'],u.split('/')[-1]))
    return r.continue_() if '127.0.0.1' in u else r.abort()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']+(['--disable-gpu','--disable-3d-apis'] if teste=='semgl' else []))
    def pg(w,h,q='',extra=''):
        c=b.new_context(viewport=dict(width=w,height=h),service_workers='block'); x=c.new_page(); x.set_default_timeout(240000); x.on('pageerror',lambda e:E.append(str(e)[:300])); x.on('dialog',lambda d:d.accept())
        c.add_init_script(("window.__B3TESTE=1;" if teste=='sim' else '')+"if(!localStorage.bingo_cfg)localStorage.bingo_cfg='{\"telaCheia\":false}';window.__voz=[];window.Audio=function(u){window.__voz.push(u);const a={pause(){},play(){setTimeout(()=>a.onended&&a.onended(),900);return Promise.resolve()}};return a};"+extra); x.route('**/*',rt); x.goto(f'http://127.0.0.1:{PT}/bingo/index.html{q}'); return x
    h=pg(640,360) if teste!='nao' else pg(1280,720); h.click('[data-acao=irCriar]'); h.click(f'[data-m={modo}]'); h.click(f'[data-p={padrao}]'); h.click('#fCriar button[type=submit]'); h.wait_for_selector('.codigo-sala')
    ps=[]
    for i,n in enumerate(['Ana','Davi','Raquel']):
        x=pg(390,844,'?sala=K7QPX'); x.fill('[name=nome]',n); x.click('#fEntrar button'); x.wait_for_selector('.cartela'); x.click('.cartela:not(.escolhida)'); x.wait_for_selector('.cartela.escolhida')
        ps.append(x)
    x=ps[0]; h.wait_for_function("document.querySelectorAll('.jogador').length===3"); 
    if teste=='sim': h.wait_for_function("window.CENA3"); 
    h.wait_for_selector('[data-acao=comecar]:not([disabled])'); h.click('[data-acao=comecar]'); h.wait_for_selector('[data-acao=sortear]')
    for q in ps[1:]: q.wait_for_selector('.cartela-jogo'); q.click('.auto-sw')
    ps[0].wait_for_selector('.cartela-jogo'); t0=time.time(); nb=0; rel=False; auto=False
    while S['est']=='jogando' and nb<76:
        n0=len(S['s'])
        if not auto: h.wait_for_selector('[data-acao=sortear]:not([disabled])'); h.evaluate("document.querySelector('[data-acao=sortear]').click()")
        while len(S['s'])==n0: h.wait_for_timeout(100)
        h.wait_for_function("n=>document.querySelector('.cab-painel h3').textContent.startsWith(n+' de')",arg=n0+1); nb+=1
        if teste=='sim' and nb<4: print(h.evaluate("CENA3.estado()"),S['s'][-1])
        # Ana marca na mão
        ps[0].wait_for_function("n=>document.querySelector('.card .suave').textContent.startsWith(n+' de')",arg=n0+1); c=ps[0].query_selector('.c.saiu-agora'); c and c.evaluate('e=>e.click()')
        if nb==6: ps[0].screenshot(path=f'{O}/cel-{modo}.png'); ps[1].reload(); ps[1].wait_for_selector('.cartela-jogo')
        if nb==8: h.reload(); h.wait_for_selector('[data-acao=sortear]'); rel=True
        for q in ps:
            q.wait_for_function("n=>document.querySelector('.card .suave').textContent.startsWith(n+' de')",arg=n0+1); g=q.query_selector('[data-acao=gritar]:not([disabled])')
            if g: g.evaluate('e=>e.click()'); q.wait_for_selector('.ganhador'); q.screenshot(path=f'{O}/cel-{modo}-ganhou.png'); break
    h.wait_for_selector('.ganhador'); h.wait_for_timeout(1500); print('ganhou',S['g'],'bolas',nb,round(time.time()-t0),'s'); print(h.evaluate("window.CENA3?CENA3.estado():'sem 3D: desenho de sempre'")); h.screenshot(path=f'{O}/tv-{modo}-{teste}-ganhou.png')
    h.wait_for_timeout(6500); h.screenshot(path=f'{O}/tv-{modo}-{teste}-depois.png'); vz=h.evaluate("__voz"); print('vozes de número depois de recarregar',sum('/n' in v for v in vz),'bingo' in ' '.join(vz))
    h.evaluate("document.querySelector('[data-acao=continuar]').click()"); h.wait_for_selector('[data-acao=sortear]'); h.evaluate("document.querySelector('#auto').click()"); n0=len(S['s']); t=time.time()
    while len(S['s'])<n0+2 and time.time()-t<90: h.wait_for_timeout(300)
    print('sozinho',len(S['s'])-n0,round(time.time()-t),'s'); h.evaluate("document.querySelector('#auto').click()"); h.wait_for_timeout(5000)
    if S['est']=='jogando': rpc('bingo_comandar',dict(p_acao='encerrar'))
    h.wait_for_selector('[data-acao=novaRodada]'); h.evaluate("document.querySelector('[data-acao=novaRodada]').click()"); h.wait_for_selector('.codigo-sala'); ps[0].wait_for_selector('.cartela'); h.wait_for_timeout(1500); print('nova rodada ok',h.evaluate("window.CENA3?CENA3.estado().dentro:'-'"))
    print('celulares baixaram 3D?',[z for z in B3 if z[0]==390]); print('erros',E); b.close()
