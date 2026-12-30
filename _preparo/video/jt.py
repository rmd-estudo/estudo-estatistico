import json,threading,http.server,functools,sys,re,psycopg
from playwright.sync_api import sync_playwright
G=sys.argv[1]; N=int(sys.argv[2]); ROOT='/home/claude/estudo-estatistico'
db=psycopg.connect('host=/tmp/pgt port=5544 user=postgres',autocommit=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT)); PT=srv.server_port; threading.Thread(target=srv.serve_forever,daemon=True).start()
HD={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
def api(r):
    if r.request.method=='OPTIONS': return r.fulfill(status=200,headers=HD)
    f=r.request.url.split('/rpc/')[1]; a=r.request.post_data_json; ks=list(a)
    try:
        v=db.execute(f"select public.{f}("+','.join(f'{k}=>%s'+('::jsonb' if k=='p_config' else '') for k in ks)+")",[json.dumps(a[k]) if k=='p_config' else a[k] for k in ks]).fetchone()[0]
        r.fulfill(status=200,content_type='application/json',body=json.dumps(v),headers=HD)
    except psycopg.Error as e: ER.append(f+':'+e.diag.message_primary); r.fulfill(status=400,content_type='application/json',body=json.dumps(dict(message=e.diag.message_primary)),headers=HD)
ER=[]; errs=[]
SP="window.LOG=[];const oa=window.Audio;window.Audio=function(u){const a={pause(){},play(){LOG.push(u.replace('voz/','').replace('.mp3',''));setTimeout(()=>a.onended&&a.onended(),700);return Promise.resolve()}};return a};window.confirm=()=>true;"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); U=f'http://127.0.0.1:{PT}/{G}/index.html'
    def pg(w,h,q=''):
        c=b.new_context(viewport=dict(width=w,height=h),service_workers='block'); c.add_init_script(SP); x=c.new_page(); x.on('pageerror',lambda e:errs.append(str(e)))
        x.route('**/*',lambda r: api(r) if 'supabase.co' in r.request.url else (r.continue_() if '127.0.0.1' in r.request.url else r.abort())); x.goto(U+q); return x
    D=f'/home/claude/teste/{G}-'; tv=pg(1280,720); tv.screenshot(path=D+'inicio.png'); tv.click('[data-h="#criar"]'); tv.screenshot(path=D+'criar.png',full_page=True); tv.click('[type=submit]'); tv.wait_for_selector('.codigo-sala'); cod=tv.inner_text('.codigo-sala').strip()
    cel=[]
    for n in ['João','Maria','Ana','Davi','Raquel','Pedro','Lucas','Ester'][:N]:
        c=pg(390,844,'?sala='+cod); c.fill('[name=nome]',n); c.click('[type=submit]'); cel.append(c)
    tv.wait_for_selector('[data-c=comecar]:not([disabled])'); tv.click('[data-c=comecar]')
    vistas=[]; shots={}; sobra={}; rod=0
    for passo in range(260):
        tv.wait_for_timeout(700); st=db.execute('select estado,rodada,dados,versao from jogos_salas where codigo=%s',[cod]).fetchone(); k=f'{st[0]}{st[1]}'
        if tv.evaluate("document.querySelector('.simb.pulsa')?1:0"): shots.setdefault('suspense',tv.screenshot(path=D+'suspense.png')); continue
        if tv.evaluate("document.body.dataset.fase")!=st[0]: continue
        if not vistas or vistas[-1]!=k:
            vistas.append(k); tv.wait_for_timeout(600)
            if st[0] not in shots:
                shots[st[0]]=1; tv.screenshot(path=D+'tv-'+st[0]+'.png'); sobra[st[0]]=tv.evaluate("document.documentElement.scrollHeight-innerHeight")
                try: cel[0].wait_for_function("f=>document.body.dataset.fase===f",arg=st[0],timeout=9000)
                except Exception: pass
                cel[0].screenshot(path=D+'cel-'+st[0]+'.png')
                if cel[0].locator('.segredo').count():
                    cel[0].evaluate("document.querySelector('.segredo').classList.add('aberto')"); cel[0].screenshot(path=D+'cel-aberto-'+st[0]+'.png'); cel[0].evaluate("document.querySelector('.segredo').classList.remove('aberto')")
        imp=db.execute("select id::text from jogos_jogadores where sala=%s and papel='impostor'",[cod]).fetchone() if G=='impostor' and st[0]=='votacao' else None
        for i,c in enumerate(cel):
            if c.evaluate("document.body.dataset.fase")!=st[0]: continue
            q=c.locator('#corpo [data-acao=agir]:not([disabled])')
            if imp and c.locator(f'[data-v="{imp[0]}"]').count(): q=c.locator(f'[data-v="{imp[0]}"]')
            done=0; done=c.locator('#corpo [data-acao=agir].rosa[aria-pressed=true]').count()
            if q.count() and not done:
                try: q.nth((i+st[1])%min(q.count(),3)).click(timeout=1500)
                except Exception: pass
        if st[0] in('dicas','debate','amanhecer','dia','julgamento'):
            if tv.locator('[data-c=avancar]:not([disabled])').count(): tv.locator('[data-c=avancar]').click()
        if st[0]=='resultado':
            rod+=1; tv.click('[data-c=comecar]' if rod<3 else '[data-c=encerrar]')
        if st[0]=='fim': break
    print('fases',vistas); print('voz',tv.evaluate('LOG')); print('sobra tv',sobra); print('recusas',sorted(set(ER))); print('voz no celular',sum(len(c.evaluate('LOG')) for c in cel)); tv.wait_for_timeout(5000); tv.screenshot(path=D+'tv-fim.png'); b.close()
print('erros',errs)
