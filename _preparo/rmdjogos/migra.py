# monta o site rmd-jogos.github.io a partir do repositório atual (a plataforma vai para a raiz)
import shutil,os,re,json,glob,hashlib
O='/home/claude/estudo-estatistico/'; D='/home/claude/rmdjogos/site/'; U='https://rmd-jogos.github.io/'
G='arca balanca bingo camelos caminho cidade davi desenha feira impostor jerico jogos leilao memoria naval pares pesca quemsou sinos sumiu travessia verdade verso'.split()
shutil.rmtree(D,ignore_errors=True); os.makedirs(D)
for g in G: shutil.copytree(O+g,D+g)
for f in glob.glob(D+'*/manifest.webmanifest'):
    t=open(f).read(); open(f,'w').write(t.replace('/estudo-estatistico/','/'))
h=open(D+'jogos/index.html').read(); h=h.replace('https://rmd-estudo.github.io/estudo-estatistico/jogos/cartao.jpg',U+'jogos/cartao.jpg').replace('https://rmd-estudo.github.io/estudo-estatistico/jogos/',U)
h=h.replace('../${','${').replace('url(motor/','url(jogos/motor/').replace('"icones/','"jogos/icones/').replace('src="fotos/','src="jogos/fotos/').replace('`fotos/','`jogos/fotos/').replace('`../','`')
open(D+'index.html','w').write(h)
m=json.load(open(D+'jogos/manifest.webmanifest')); m['id']='/'; m['start_url']='./index.html'; m['scope']='./'
for i in m['icons']: i['src']='jogos/'+i['src']
json.dump(m,open(D+'manifest.webmanifest','w'),ensure_ascii=False,indent=1)
s=open(D+'jogos/sw.js').read(); s=re.sub(r'const ARQ = (.*);',lambda q:'const ARQ = '+json.dumps([a if a in('./','index.html','manifest.webmanifest') else 'jogos/'+a for a in json.loads(q.group(1))])+';',s); open(D+'sw.js','w').write(re.sub(r'rmd-jogos-[0-9a-f]{6}','rmd-jogos-'+hashlib.md5(h.encode()).hexdigest()[:6],s))
for f in ('index.html','sw.js','manifest.webmanifest'): os.remove(D+'jogos/'+f)
open(D+'jogos/index.html','w').write('<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><title>RMD Jogos</title><meta http-equiv="refresh" content="0;url=../"><a href="../">Abrir o RMD Jogos</a></html>\n')
open(D+'404.html','w').write('<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><title>RMD Jogos</title><meta http-equiv="refresh" content="0;url=/"><a href="/">Abrir o RMD Jogos</a></html>\n'); open(D+'.nojekyll','w').write('')
r=[]
for p,_,fs in os.walk(D):
    for f in fs:
        if f.endswith(('.js','.html','.css','.webmanifest')) and 'min.js' not in f and re.search('estudo-estatistico|rmd-estudo',open(p+'/'+f).read()): r.append(p+'/'+f)
print('restou endereço antigo em:',r)
