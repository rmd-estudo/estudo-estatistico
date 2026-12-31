import hashlib,json,os,shutil,re
D='/home/claude/rmd-jogos.github.io/stop/'; os.makedirs(D+'icones',exist_ok=True); M='../jogos/motor/'
j=open('site/jogo.js').read()
for a in ('three.module.min.js','RoundedBoxGeometry.js'): assert f"'./{a}'" in j; j=j.replace(f"'./{a}'",f"'{M}{a}'")
h=open('site/index.html').read()
for a in ('titulo.woff2','texto.woff2'): h=h.replace(f'url({a})',f'url({M}{a})')
h=h.replace('src="qrcode.js"',f'src="{M}qrcode.js"')
v=hashlib.md5((j+h).encode()).hexdigest()[:6]; h=h.replace('src="jogo.js"',f'src="jogo.js?v={v}"')
open(D+'jogo.js','w').write(j); open(D+'index.html','w').write(h)
for f in os.listdir('site/icones'): shutil.copy('site/icones/'+f,D+'icones/'+f)
w=open('/home/claude/rmd-jogos.github.io/mae/sw.js').read(); w=re.sub('rmd-mae-[0-9a-f]+',f'rmd-stop-{v}',w).replace('rmd-mae-','rmd-stop-').replace('Mãe de Mão Certeira','Stop Relâmpago'); w=re.sub(r'"voz/[^"]*", ','',w); open(D+'sw.js','w').write(w)
m=json.load(open('/home/claude/rmd-jogos.github.io/mae/manifest.webmanifest')); m.update(name='RMD Stop Relâmpago',short_name='Stop Relâmpago',id='/stop/',background_color='#5b2a9c',theme_color='#5b2a9c',description='Sai a letra e o tema da Bíblia, e a equipe responde antes de o sino bater.'); json.dump(m,open(D+'manifest.webmanifest','w'),ensure_ascii=False,indent=1); print(v)
