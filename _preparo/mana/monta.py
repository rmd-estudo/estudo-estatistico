import re,os,json,shutil,hashlib
m=open('/home/claude/vitrine/site/jogos.js').read(); cab=m[:m.index("// ------------------------------------------------------------------ painel")]
cab=cab.replace("/* RMD: amostras jogáveis de cinco ideias de jogos em 3D. */\n","").replace("'./three.module.min.js'","'../jogos/motor/three.module.min.js'").replace("'./RoundedBoxGeometry.js'","'../jogos/motor/RoundedBoxGeometry.js'")
assert "import * as THREE from '../jogos" in cab
cab=cab.replace("function ambiente(c) {","""let ceu = 'dia'; const CEUS = { dia: null, tarde: { alto: '#6a4bd0', baixo: '#ffc07a', sol: '#ffb070', m: .6, f: 1, h: .95 }, noite: { alto: '#0a1547', baixo: '#3f63c4', sol: '#c3d4ff', m: .85, f: .62, h: .72 } };
const tinge = (c) => { const n = CEUS[ceu], q = new THREE.Color(c); return !n ? q : ceu === 'noite' ? q.multiplyScalar(.42).lerp(new THREE.Color('#1b3a8c'), .25) : q.lerp(new THREE.Color('#ff9a6a'), .16); };
function ambiente(c) { const n = CEUS[ceu]; if (n) { const j = (a, b) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), n.m).getHexString(); const bx = j(c.baixo, n.baixo); c = { ...c, alto: j(c.alto, n.alto), baixo: bx, nevoa: c.nevoa && bx, sol: n.sol, f: (c.f || 2.1) * n.f, h: (c.h || 1.5) * n.h, chao: j(c.chao || '#8fb8ff', n.alto) }; if (ceu === 'noite') { const g = new THREE.BufferGeometry(), p = []; for (let i = 0; i < 260; i++) { const a = ale(0, 6.28), h = ale(.12, 1); p.push(Math.cos(a) * 190 * Math.sqrt(1 - h * h), h * 190, Math.sin(a) * 190 * Math.sqrt(1 - h * h) - 20); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const s = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 2.4, sizeAttenuation: false, fog: false })); s.onBeforeRender = () => s.position.copy(cam.position); s.frustumCulled = false; palco.add(s); } }
 """)
cab=cab.replace("a: { value: new THREE.Color(raso) }, b: { value: new THREE.Color(fundo) }, c: { value: new THREE.Color(espuma) }","a: { value: tinge(raso) }, b: { value: tinge(fundo) }, c: { value: tinge(espuma).lerp(new THREE.Color('#ffffff'), ceu === 'noite' ? .25 : 0) }")
assert 'tinge(raso)' in cab
casca=open('casca.js').read().replace("function relata(o)","let ultChips = 0; const chipsJa = () => { const n = performance.now(); if (n - ultChips > 200) { ultChips = n; chips(); } };\nfunction relata(o)")
css=open('estilo.css').read(); S='site'; shutil.rmtree(S+'/jogos/motor',ignore_errors=True); os.makedirs(S+'/jogos/motor')
P='/home/claude/naval/pub/'
for a in ('three.module.min.js','three.core.min.js','RoundedBoxGeometry.js','titulo.woff2','texto.woff2','qrcode.js'): shutil.copy(P+a,S+'/jogos/motor/'+a)
r=S+'/jogos/motor/RoundedBoxGeometry.js'; print(re.findall(r"from\s*'[^']+'",open(r).read()))
D={'mana':'Corra com o cesto e colha o pão do céu, sozinho ou com a turma.','balanca':'Equilibre os bichos na arca, sozinho ou com a turma.','camelos':'Corrida de camelos em 3D: toque rápido e chegue primeiro.','davi':'Gire a funda e acerte o gigante Golias, sozinho ou com a turma.','pesca':'Jogue a rede e encha o barco em um minuto.','travessia':'Corra entre as paredes de água e chegue ao outro lado.'}
for id,desc in D.items():
    j=open(f'jogos/{id}.js').read(); g=lambda k:re.search(k+r": '([^']+)'",j).group(1); nome,cor,fundo=g('nome'),g('cor'),g('fundo'); d=f'{S}/{id}'; os.makedirs(d+'/icones',exist_ok=True); os.makedirs(d+'/voz',exist_ok=True)
    top,resto=j.split('\n',1); js=top+'\n'+cab+casca+'\n'+open('mundo.js').read()+resto+'\ninicia(jogo);\n'; open(d+'/jogo.js','w').write(js)
    if not os.path.exists(d+'/voz/lista.json'): open(d+'/voz/lista.json','w').write('[]')
    open(d+'/index.html','w').write(f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>RMD {nome}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="{fundo}">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{nome}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icones/icone-192.png">
<link rel="apple-touch-icon" href="icones/apple-180.png">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>
{css}</style>
</head>
<body>
<canvas id="mundo" tabindex="0" aria-label="{nome} em 3D. No computador, use as setas e a barra de espaço."></canvas>
<div id="casca"></div>
<p id="erro" hidden>Este aparelho não conseguiu abrir o jogo em 3D. Tente em outro celular ou atualize o navegador.</p>
<script src="../jogos/motor/qrcode.js"></script>
<script type="module" src="jogo.js"></script>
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
    json.dump(dict(name='RMD '+nome,short_name=nome,id=f'/estudo-estatistico/{id}/',start_url='./index.html',scope='./',display='standalone',orientation='any',background_color=fundo,theme_color=fundo,description=desc,icons=[ic('icone-192','192x192'),ic('icone-512','512x512'),ic('icone-mascaravel-512','512x512',dict(purpose='maskable'))]),open(d+'/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
    v=hashlib.md5(('atualiza1'+js+css).encode()).hexdigest()[:6]; sw=open(P+'sw.js').read().replace('Batalha Naval 3D',nome).replace('rmd-naval-1',f'rmd-{id}-{v}').replace('rmd-naval-',f'rmd-{id}-')
    sw=re.sub(r'const ARQ = .*',lambda _:'const ARQ = '+json.dumps(['./','index.html','jogo.js','voz/lista.json','manifest.webmanifest','icones/icone-192.png','icones/icone-512.png']+['../jogos/motor/'+x for x in ('three.module.min.js','three.core.min.js','RoundedBoxGeometry.js','qrcode.js','titulo.woff2','texto.woff2')])+';',sw); open(d+'/sw.js','w').write(sw)
# plataforma
h=open('plataforma.html').read(); open(S+'/jogos/index.html','w').write(h); os.makedirs(S+'/jogos/icones',exist_ok=True); os.makedirs(S+'/jogos/fotos',exist_ok=True)
json.dump(dict(name='RMD Jogos',short_name='RMD Jogos',id='/estudo-estatistico/jogos/',start_url='./index.html',scope='./',display='standalone',orientation='any',background_color='#ffd21f',theme_color='#ffd21f',description='Todos os jogos da RMD num lugar só.',icons=[ic('icone-192','192x192'),ic('icone-512','512x512'),ic('icone-mascaravel-512','512x512',dict(purpose='maskable'))]),open(S+'/jogos/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
sw=open(P+'sw.js').read().replace('Batalha Naval 3D','Jogos').replace('rmd-naval-1','rmd-jogos-'+hashlib.md5(h.encode()).hexdigest()[:6]).replace('rmd-naval-','rmd-jogos-')
sw=re.sub(r'const ARQ = .*',lambda _:'const ARQ = '+json.dumps(['./','index.html','manifest.webmanifest','motor/titulo.woff2','motor/texto.woff2','icones/icone-192.png','icones/icone-512.png']+['fotos/'+x for x in sorted(os.listdir(S+'/jogos/fotos'))])+';',sw); open(S+'/jogos/sw.js','w').write(sw)
