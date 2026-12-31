import re,json,glob,unicodedata,hashlib
t=open('src/jogos.js').read()+open('src/casca.js').read(); F=[]
add=lambda s:s not in F and F.append(s)
def bloco(n): i=t.index(n); return t[i:t.index('];',i)]
for a in re.findall(r"diz\('([^']+)'(?=\))",t): add(a)
for a in re.findall(r"\? '([^']+)' : '([^']+)'\)",t): [add(x) for x in a if len(x)>8 and x[-1] in '.!?…' and 'etapa' not in x]
for a in re.findall(r"diz\([^;]*?, \[([^\]]*)\]",t): [add(x) for x in re.findall(r"'([^']+)'",a) if len(x)>1]
for a in re.findall(r"ajuda: \[([^\]]*)\]",t): [add(x) for x in re.findall(r"'([^']+)'",a)]
for a in re.findall(r"parabens: '([^']+)'",t): add(a)
for c in ['vermelho','amarelo','verde','azul']: add(f'Quase! Era o {c}.')
for a,b in re.findall(r"\['([^']+)', '([^']+)', PES",t): add(a+'.'); add(b+'.')
for n in ('const MESA','const FEIRA'): [add(x+'.') for x in re.findall(r"'([^']+)'",bloco(n))]
for m in re.findall(r"'([^']+)': \(g\) =>",t): add(('Passa pelo ' if m in('poço','jardim') else 'Passa pela ')+m+'.')
for r,v in re.findall(r"\['([^']+)', '([^']+)'\]",bloco('const VERS')): add(v); add(r+'.')
F=[f for f in F if f not in('Sair da sala','Voltar ao começo') and 'https' not in f]
slug=lambda s:re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',s).encode('ascii','ignore').decode().lower()).strip('-')[:28].strip('-')+'-'+hashlib.md5(s.encode()).hexdigest()[:4]
usadas=set(sum([json.load(open(f)) for f in glob.glob('/tmp/fr-*.json')],[])); print(len(F),'faltam',sorted(usadas-set(F)))
json.dump({f:slug(f) for f in F},open('falas.json','w'),ensure_ascii=False,indent=0); q=lambda s:"'"+s.replace("'","''")+"'"
open('falas.sql','w').write(',\n'.join(f'({q(slug(f))},{q(f)})' for f in F)); print(open('falas.sql').read())
