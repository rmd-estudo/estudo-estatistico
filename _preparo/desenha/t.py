import psycopg,json,random
db=psycopg.connect('host=/tmp/pgt port=5544 user=postgres',autocommit=True); q=lambda s,*a:db.execute(s,a).fetchone()[0]
def err(s,*a):
    try: q(s,*a); return 'PASSOU'
    except psycopg.Error as e: return e.diag.message_primary
J=lambda p,n:q('select _desenha_julga(%s,aceita) from desenha_lista where palavra=%s',p,n)
for p,n,r in [('arca de noé','Arca de Noé','certo'),('ARCA','Arca de Noé','certo'),('noé','Arca de Noé','errado'),('Davi e golas','Davi e Golias','certo'),('davi','Davi e Golias','quente'),('gigante do Davi','Davi e Golias','certo'),('zaquel','Zaqueu na árvore','certo'),('pão e peixe','Cinco pães e dois peixes','certo'),('pães','Cinco pães e dois peixes','quente'),('os leões de daniel','Daniel na cova dos leões','certo'),('sarsa ardente','A sarça ardente','certo'),('Jó e amigos','Jó e os seus três amigos','certo'),('José','Jó e os seus três amigos','errado'),('arca','A arca da aliança','quente'),('mesa de som','A equipe de som','certo'),('arco-iris','Arco-íris','certo')]:
    assert J(p,n)==r,(p,n,J(p,n))
# a própria palavra sempre tem de valer
for w,a in db.execute('select palavra,aceita from desenha_lista').fetchall(): assert q('select _desenha_julga(%s,%s)',w,a)=='certo',w
for cfg in [dict(publico=p,parte=t,qtd=n,tempo='60',palpite=m) for p,t,n,m in [('criancas','biblia','v1','escrever'),('jovens','at','v2','escolher'),('adultos','igreja','6','escrever'),('misto','tudo','10','escolher'),('criancas','igreja','10','escolher')]]:
    r=q('select desenha_criar(%s,%s::jsonb)','t',json.dumps(cfg)); c,h=r['codigo'],r['host']; T=[q('select desenha_entrar(%s,%s)',c,f'P{i}')['token'] for i in range(5)]; S=lambda t=None:q('select desenha_estado(%s,%s)',c,t); A=lambda t,k,v=None:q('select desenha_agir(%s,%s,%s)',t,k,v); C=lambda a:q('select desenha_comandar(%s,%s,%s)',c,h,a)
    C('comecar'); vez=[]; pal=[]; passou=0
    while True:
        s=S()
        if s['estado']=='fim': break
        assert s['estado']=='escolha' and s['total']>=s['rodada']; E=[S(t)['eu'] for t in T]; d=next(i for i,e in enumerate(E) if e['papel']=='desenha'); assert sum(e['papel']=='desenha' for e in E)==1 and len(E[d]['ops'])==2 and all('ops' not in e for i,e in enumerate(E) if i!=d)
        if not passou and s['rodada']==2: A(T[d],'passar'); passou=1; assert S()['rodada']==2; continue
        assert err('select desenha_agir(%s,%s,%s)',T[(d+1)%5],'escolher','0')=='JA_PASSOU'; A(T[d],'escolher','1'); vez.append(d); certa=E[d]['ops'][1]['palavra']; pal.append(certa); s=S(); assert certa not in json.dumps({k:v for k,v in s.items()},ensure_ascii=False); assert S(T[d])['eu']['palavra']==certa
        o=S(T[(d+1)%5]); assert 'palavra' not in o['eu']
        if cfg['palpite']=='escolher': assert certa in o['eu']['alt'] and len(set(o['eu']['alt']))==8
        for n in range(3): assert q('select desenha_tracar(%s,%s,%s,%s::jsonb)',T[d],s['rodada'],n,'[["t",0,1,[1,2,3,4]]]')
        assert err('select desenha_tracar(%s,%s,%s,%s::jsonb)',T[(d+1)%5],s['rodada'],9,'[]')=='JA_PASSOU'; assert len(q('select desenha_ver(%s,%s,%s)',c,s['rodada'],1))==2
        ant=[j['pontos'] for j in s['jogadores']]; g=[(d+k)%5 for k in(1,2,3)]
        errada=next(x for x in o['eu']['alt'] if x!=certa) if cfg['palpite']=='escolher' else 'elefante voador'
        assert A(T[g[0]],'palpite',errada)['r']=='errado'; assert err('select desenha_agir(%s,%s,%s)',T[g[0]],'palpite',certa)=='ESPERE'
        for t in (g[1],g[2]): assert A(T[t],'palpite',certa)['r']=='certo'
        assert err('select desenha_agir(%s,%s,%s)',T[d],'palpite',certa)=='JA_PASSOU'; s=S(); assert certa not in json.dumps(s,ensure_ascii=False) and len(s['acertos'])==2
        dif=[j['pontos']-a for j,a in zip(s['jogadores'],ant)]; assert dif[g[1]]==5 and dif[g[2]]==4 and dif[d]==2 and sum(dif)==11,dif
        C('avancar'); s=S(); assert s['resposta']['palavra']==certa; C('avancar')
    s=S(); print(cfg['publico'],cfg['parte'],cfg['qtd'],'desenhos',len(vez),'ordem',vez,'repetidas',len(pal)-len(set(pal)),'galeria',len(s['galeria'])); assert len(s['galeria'])==len(vez)
    C('zerar'); assert S()['estado']=='aberta' and q('select count(*) from desenha_tracos where sala=%s',c)==0
print(err('select desenha_agir(%s,%s,%s)','x','palpite','a'))
