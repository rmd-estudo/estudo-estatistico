import psycopg,json,random
from collections import Counter
db=psycopg.connect('host=/tmp/pgt port=5544 user=postgres',autocommit=True); q=lambda s,*a:db.execute(s,a).fetchone()[0]
def err(s,*a):
    try: q(s,*a); return 'PASSOU'
    except psycopg.Error as e: return e.diag.message_primary
def sala(g,cfg,n=5):
    r=q(f'select {g}_criar(%s,%s::jsonb)','t',json.dumps(cfg)); c,h=r['codigo'],r['host']; T=[q(f'select {g}_entrar(%s,%s)',c,f'P{i}')['token'] for i in range(n)]
    return c,T,(lambda t=None:q(f'select {g}_estado(%s,%s)',c,t)),(lambda t,k,v=None:q(f'select {g}_agir(%s,%s,%s)',t,k,v)),(lambda a:q(f'select {g}_comandar(%s,%s,%s)',c,h,a)),(lambda t,k,v=None:err(f'select {g}_agir(%s,%s,%s)',t,k,v))
for cfg in [dict(publico='criancas',parte='nt',qtd='15'),dict(publico='misto',qtd='20'),dict(publico='adultos',parte='at',qtd='10')]:
    c,T,S,A,C,E=sala('verdade',cfg); C('comecar'); pts=[0]*5; seq=[0]*5; ids=[]; vs=[]
    while S()['estado']!='fim':
        s=S(T[0]); assert 'verdade' not in s['pergunta'] and 'ref' not in s['pergunta'] and 'r' not in s['jogadores'][0]; i=s['pergunta']['id']; ids.append(i); v=q('select verdade from verdade_frases where id=%s',i); vs.append(v)
        R=[random.choice('vi-') if k else ('v' if v else 'i') for k in range(5)]
        for t,r in zip(T,R):
            if r!='-': A(t,'responder',r)
        assert E(T[0],'responder','x')=='VOTO'; C('avancar'); assert E(T[0],'responder','v')=='JA_PASSOU'; s=S()
        for k,r in enumerate(R):
            ok=r==('v' if v else 'i'); seq[k]=seq[k]+1 if ok else 0; pts[k]+=(10+(5 if seq[k]%3==0 else 0)) if ok else 0; assert s['jogadores'][k]['pontos']==pts[k]
        C('avancar')
    print('verdade',cfg,len(ids),'rep',len(ids)-len(set(ids)),Counter(vs),max(len(x) for x in ''.join('v' if v else 'i' for v in vs).replace('vi','v i').replace('iv','i v').split())); C('zerar'); assert S()['estado']=='aberta'
for cfg in [dict(publico='criancas',qtd='10'),dict(publico='misto',qtd='8')]:
    c,T,S,A,C,E=sala('quemsou',cfg); C('comecar'); ids=[]; tot=[0]*5
    while S()['estado']!='fim':
        s=S(T[0]); i=s['pid']; ids.append(i); cert=q('select nome from quemsou_pessoas where id=%s',i); op=s['opcoes']; assert cert in op and len(set(op))==6 and len(s['pistas'])==1 and s['resposta'] is None and s['vale']==50
        er=[o for o in op if o!=cert]; assert A(T[0],'palpite',er[0])['certo'] is False; assert E(T[0],'palpite',cert)=='PROXIMA_PISTA'; assert A(T[1],'palpite',cert)['certo']; assert E(T[1],'palpite',cert)=='JA_PASSOU'; tot[1]+=50
        assert S(T[0])['eu']['erradas']==[er[0]] and S(T[0])['eu']['tentou']; C('avancar'); assert not S(T[0])['eu']['tentou'] and S()['n']==2; A(T[0],'palpite',cert); tot[0]+=40
        for k in range(3): C('avancar')
        assert S()['n']==5; A(T[2],'palpite',cert); tot[2]+=10; C('avancar'); s=S(); assert s['estado']=='revelacao' and s['resposta']['nome']==cert and len(s['pistas'])==5; assert [j['pontos'] for j in s['jogadores']]==tot; C('avancar')
    print('quemsou',cfg,len(ids),'rep',len(ids)-len(set(ids)))
for cfg,acc,g in [(dict(muro='normal'),1,40),(dict(muro='normal'),.6,40),(dict(muro='facil',publico='criancas'),.6,40),(dict(muro='dificil'),1,40),(dict(muro='dificil'),.6,40),(dict(muro='normal'),1,3)]:
    c,T,S,A,C,E=sala('jerico',cfg); C('comecar'); n=0
    while S()['estado']!='fim':
        s=S(T[0])
        if s['estado']=='volta':
            assert 'certa' not in s['verso']; ce,=db.execute('select certa from jerico_versos where id=%s',(s['verso']['id'],)).fetchone(); assert len(set(s['verso']['opcoes']))==3
            for k,t in enumerate(T): A(t,'responder',ce if k<acc*5 else next(o for o in s['verso']['opcoes'] if o!=ce))
            C('avancar'); assert S()['verso']['certa']==ce and S()['forca']>=5
        elif s['estado']=='grito': assert s['rodada']==7; antes=s['forca']; [A(t,'gritar',str(g)) for t in T]; n+=0
        else: n+=1
        C('avancar')
    s=S(); print('jerico',cfg,'acerto',acc,'toques',g,'antes do grito',antes,'fim',s['forca'],'venceu',s['venceu'])
