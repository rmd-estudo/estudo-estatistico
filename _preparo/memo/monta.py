import os,json,re,hashlib,shutil,sys
sys.path.insert(0,'/home/claude/memo'); R='/home/claude/memo/src/'; S='/home/claude/memo/site'; P='/home/claude/naval/pub/'
m=open('/home/claude/vitrine/site/jogos.js').read(); cab=m[:m.index("// ------------------------------------------------------------------ painel")].replace("/* RMD: amostras jogáveis de cinco ideias de jogos em 3D. */","/* RMD: os seis jogos de memória em 3D (Pares da Bíblia, O Que Sumiu da Mesa, Feira da Vovó, Sinos da Igreja, Versículo na Memória, Caminho de Casa). */").replace("'./three.module","'../jogos/motor/three.module").replace("'./RoundedBox","'../jogos/motor/RoundedBox")
js=cab+open(R+'objetos.js').read()+open(R+'casca.js').read()+open(R+'mundo.js').read()+open(R+'jogos.js').read(); os.makedirs(S+'/memoria/voz',exist_ok=True); open(S+'/memoria/memoria.js','w').write(js); css=open(R+'estilo.css').read(); open(S+'/memoria/estilo.css','w').write(css)
if not os.path.exists(S+'/memoria/voz/lista.json'): open(S+'/memoria/voz/lista.json','w').write('{}')
if os.path.isdir('/home/claude/plat/site/jogos/motor') and not os.path.exists(S+'/jogos/motor'): shutil.copytree('/home/claude/plat/site/jogos/motor',S+'/jogos/motor')
D={'pares':('Pares da Bíblia','Pares da Bíblia','Vire as cartas e junte quem combina.','#2f7d6b'),'sumiu':('O Que Sumiu da Mesa?','O Que Sumiu?','Olhe os objetos e descubra qual sumiu.','#a8643c'),'feira':('Feira da Vovó','Feira da Vovó','Guarde a lista na memória e pegue tudo na feira.','#c9503c'),'sinos':('Sinos da Igreja','Sinos da Igreja','Escute os sinos e toque na mesma ordem.','#6a62c8'),'verso':('Versículo na Memória','Versículo','Aprenda versículos de cor, palavra por palavra.','#2f5fb8'),'caminho':('Caminho de Casa','Caminho de Casa','Lembre o caminho e leve o vovô para casa.','#4f9a3c')}
if __name__=='__main__':
  for id,(nome,curto,desc,cor) in D.items():
    d=f'{S}/{id}'; os.makedirs(d+'/icones',exist_ok=True)
    open(d+'/index.html','w').write(f'''<!DOCTYPE html>
<html lang="pt-BR" data-tema="claro">
<head>
<meta charset="utf-8">
<title>RMD {nome}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="{cor}">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{curto}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icones/icone-192.png">
<link rel="apple-touch-icon" href="icones/apple-180.png">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<script>try{{document.documentElement.dataset.tema=localStorage.getItem('rmd3d_tema')||'claro'}}catch{{}}</script>
<link rel="stylesheet" href="../memoria/estilo.css">
</head>
<body data-jogo="{id}">
<section class="tela" id="menu" hidden></section>
<section class="tela" id="ajuda" hidden></section>
<section class="tela" id="ajustes" hidden></section>
<section class="tela" id="turma" hidden></section>
<section class="tela" id="entrar" hidden></section>
<section class="tela" id="sala" hidden></section>
<section id="jogo" hidden>
  <div id="topo"><button class="red" id="sair" aria-label="Sair"></button><div><h2 id="nome"></h2><span id="passo"></span></div></div>
  <div id="cena"><canvas id="mundo" aria-label="{nome} em 3D"></canvas><div id="lista" hidden></div></div>
  <div id="painel"><button id="fala" aria-live="polite"><span></span></button><div id="botoes"></div></div>
</section>
<section id="placar" hidden><div class="cab"><button class="red" id="sairtv" aria-label="Sair"></button><h2 id="tvnome"></h2></div><div id="tvcena"></div><div id="tvlado"><div id="tvlista"></div><button class="bt" id="encerrar" hidden>Terminar a partida</button></div></section>
<section class="tela" id="fim" hidden><svg viewBox="0 0 120 110" aria-hidden="true"><path d="M60 6l16 33 36 5-26 26 6 36-32-17-32 17 6-36L8 44l36-5z" fill="#ffc94a" stroke="#b97f16" stroke-width="5" stroke-linejoin="round"/></svg><h2></h2><p class="p"></p><div id="fimlista"></div><button class="bt vai" id="denovo">Jogar de novo</button><button class="bt" id="sairfim"></button></section>
<p id="recado" role="alert" hidden></p>
<p id="erro" hidden>Este aparelho não conseguiu abrir o jogo em 3D. Tente em outro celular ou atualize o navegador.</p>
<script src="../jogos/motor/qrcode.js"></script>
<script type="module" src="../memoria/memoria.js"></script>
<script>
if ('serviceWorker' in navigator && location.protocol === 'https:') {{
  // versão nova: a página percebe sozinha (ao abrir, ao voltar para ela e a cada 5 minutos) e só recarrega fora da partida
  const sw = navigator.serviceWorker, tinha = !!sw.controller; let nova = false; const livre = () => !document.querySelector('#menu').hidden, troca = () => {{ if (nova && livre()) {{ nova = false; location.reload(); }} }};
  sw.register('sw.js', {{ updateViaCache: 'none' }}).then((r) => {{ const ve = () => r.update().catch(() => {{}}); ve(); setInterval(ve, 3e5); document.addEventListener('visibilitychange', () => {{ if (!document.hidden) ve(); }}); }}).catch(() => {{}});
  sw.addEventListener('controllerchange', () => {{ if (tinha) {{ nova = true; troca(); }} }}); setInterval(troca, 2000);
}}
</script>
</body>
</html>
''')
    ic=lambda n,t,x={}:dict(src=f'icones/{n}.png',sizes=t,type='image/png',**x)
    json.dump(dict(name='RMD '+nome,short_name=curto,id=f'/estudo-estatistico/{id}/',start_url='./index.html',scope='./',display='standalone',orientation='any',background_color='#f6e3c4',theme_color=cor,description=desc,icons=[ic('icone-192','192x192'),ic('icone-512','512x512'),ic('icone-mascaravel-512','512x512',dict(purpose='maskable'))]),open(d+'/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
    v=hashlib.md5(('atualiza1'+js+css).encode()).hexdigest()[:6]; sw=open(P+'sw.js').read().replace('Batalha Naval 3D',nome).replace('rmd-naval-1',f'rmd-{id}-{v}').replace('rmd-naval-',f'rmd-{id}-')
    sw=re.sub(r'const ARQ = .*',lambda _:'const ARQ = '+json.dumps(['./','index.html','capa.jpg','manifest.webmanifest','icones/icone-192.png','icones/icone-512.png','../memoria/memoria.js','../memoria/estilo.css','../memoria/voz/lista.json']+['../jogos/motor/'+x for x in ('three.module.min.js','three.core.min.js','RoundedBoxGeometry.js','qrcode.js','texto.woff2')])+';',sw); open(d+'/sw.js','w').write(sw)
