import re,os,json,shutil,hashlib
os.chdir('/home/claude/tabu'); S='site'; r=lambda f:open('src/'+f).read()
m=open('/home/claude/vitrine/site/jogos.js').read(); cab=m[:m.index("// ------------------------------------------------------------------ painel")].replace("/* RMD: amostras jogáveis de cinco ideias de jogos em 3D. */","/* RMD: os quatro jogos de tabuleiro em 3D (Rumo a Canaã, Dama no Vale de Elá, Ovelhas do Bom Pastor, Dominó da Arca). */").replace("'./three.module","'../jogos/motor/three.module").replace("'./RoundedBox","'../jogos/motor/RoundedBox").replace("if (!this.on || !this.ctx)","if (!this.on || this.mudo || !this.ctx)")
assert cab.count('this.mudo')==2 and '../jogos/motor/Rounded' in cab
js=cab+open('/home/claude/memo/src/objetos.js').read()+''.join(r(f) for f in ('base.js','casca.js','mundo.js','dama.js','canaa.js','davi.js','ovelhas.js','arca.js','fim.js'))
js=js.replace("function limpaPalco","function limpaPalco"); os.makedirs(S+'/tabuleiro/voz',exist_ok=True); open(S+'/tabuleiro/tabuleiro.js','w').write(js); css=r('estilo.css'); open(S+'/tabuleiro/estilo.css','w').write(css)
if not os.path.exists(S+'/tabuleiro/voz/lista.json'): open(S+'/tabuleiro/voz/lista.json','w').write('{}')
if not os.path.exists(S+'/jogos/motor'): shutil.copytree('/home/claude/rmd-jogos.github.io/jogos/motor',S+'/jogos/motor')
MEMO=open('/home/claude/rmd-jogos.github.io/pares/index.html').read(); SWJS=MEMO[MEMO.rindex('<script>'):]; SW=open('/home/claude/rmd-jogos.github.io/pares/sw.js').read()
D={'canaa':('Rumo a Canaã','Rumo a Canaã','Caminhe do Egito à Terra Prometida em 3D, sozinho ou com a turma.','#c2632a'),'dama':('Dama no Vale de Elá','Vale de Elá','Israel contra os filisteus num jogo de dama em 3D.','#2f7a4a'),'ovelhas':('Ovelhas do Bom Pastor','Bom Pastor','Leve as ovelhas até o Bom Pastor e cuidado com o lobo.','#3f9ad8'),'domino':('Dominó da Arca','Dominó da Arca','Junte os casais de bichos e encha a arca de Noé.','#1a5fa8')}
for id,(nome,curto,desc,cor) in D.items():
    d=f'{S}/{id}'; os.makedirs(d+'/icones',exist_ok=True)
    open(d+'/index.html','w').write(f'''<!DOCTYPE html>
<html lang="pt-BR" data-tema="claro">
<head>
<meta charset="utf-8">
<title>RMD {nome}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="{cor}">
<meta property="og:title" content="{nome}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="https://rmd-jogos.github.io/jogos/fotos/{id}-g.jpg">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{curto}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icones/icone-192.png">
<link rel="apple-touch-icon" href="icones/apple-180.png">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<script>try{{document.documentElement.dataset.tema=localStorage.getItem('rmd3d_tema')||'claro'}}catch{{}}</script>
<link rel="stylesheet" href="../tabuleiro/estilo.css">
</head>
<body data-jogo="{id}">
<canvas id="mundo" aria-label="{nome} em 3D"></canvas>
<div id="casca"></div>
<p id="erro" hidden>Este aparelho não conseguiu abrir o jogo em 3D. Tente em outro celular ou atualize o navegador.</p>
<script src="../jogos/motor/qrcode.js"></script>
<script type="module" src="../tabuleiro/tabuleiro.js"></script>
'''+SWJS)
    ic=lambda n,t,x={}:dict(src=f'icones/{n}.png',sizes=t,type='image/png',**x)
    json.dump(dict(name='RMD '+nome,short_name=curto,id=f'/{id}/',start_url='./index.html',scope='./',display='standalone',orientation='any',background_color=cor,theme_color=cor,description=desc,icons=[ic('icone-192','192x192'),ic('icone-512','512x512'),ic('icone-mascaravel-512','512x512',dict(purpose='maskable'))]),open(d+'/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
    v=hashlib.md5((js+css).encode()).hexdigest()[:6]; sw=SW.replace('Pares da Bíblia',nome); sw=re.sub(r'const CACHE = .*',f'const CACHE = "rmd-{id}-{v}";',sw).replace('rmd-pares-',f'rmd-{id}-')
    sw=re.sub(r'const ARQ = .*',lambda _:'const ARQ = '+json.dumps(['./','index.html','manifest.webmanifest','icones/icone-192.png','icones/icone-512.png','../tabuleiro/tabuleiro.js','../tabuleiro/estilo.css','../tabuleiro/voz/lista.json']+['../jogos/motor/'+x for x in ('three.module.min.js','three.core.min.js','RoundedBoxGeometry.js','qrcode.js','titulo.woff2','texto.woff2')])+';',sw); open(d+'/sw.js','w').write(sw)
