import re,json,hashlib
t=''.join(open('/home/claude/tabu/src/'+f).read() for f in ('canaa.js','davi.js','ovelhas.js','arca.js','fim.js')); F=[]; add=lambda s:s not in F and F.append(s)
for a in re.findall(r"diz\('([^']+)'\)",t): add(a)
for a,b in re.findall(r"diz\([^;]*?\? '([^']+)' : '([^']+)'\)",t): add(a); add(b)
i=t.index('const EVC'); [add(x) for x in re.findall(r"\['[^']+', '([^']+)'",t[i:t.index('};',i)])]
for a in re.findall(r"const PLU = \[([^\]]+)\]",t): [add(f'Mais um casal de {x} na arca!') for x in re.findall(r"'([^']+)'",a)]
import itertools
par=re.findall(r"'(d[ao] [a-zà-ú]+)'\]",t[t.index('const ANI'):t.index('ENQ')]); [add(f'Sua vez! Procure o par {a}.') for a in par]; [add(f'Sua vez! Procure o par {a} ou {b}.') for a,b in itertools.permutations(par,2)]
for n in range(1,7): add(f'Você tirou {n}!'); add(f'Você tirou {n}! Toque na ovelha que vai andar.')
add('Você entrou na Terra Prometida!'); print(len(F)); FID={f:hashlib.md5(f.encode()).hexdigest()[:12] for f in F}
V=[]; 
for m in re.finditer(r"JOGOS\.(\w+), \{ id.*?frase: '([^']+)'.*?ajuda: \[(.*?)\] \}\)",t,re.S):
    L=[m[2]]+[re.sub('<[^>]+>','',x) for x in re.findall(r"'((?:[^'])+)'",m[3])]; V+= [(f'{m[1]}/v{k+1:02d}',x) for k,x in enumerate(L)]
print(len(V)); json.dump(FID,open('/home/claude/tabu/falas.json','w'),ensure_ascii=False,indent=0)
q=lambda s:"'"+s.replace("'","''")+"'"; open('/home/claude/tabu/falas.sql','w').write(',\n'.join([f"('tabuleiro/{i}',{q(f)},12)" for f,i in FID.items()]+[f"('{i}',{q(f)},13)" for i,f in V])); print(open('/home/claude/tabu/falas.sql').read())
