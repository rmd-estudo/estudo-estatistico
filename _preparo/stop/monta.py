j=open('/home/claude/rmd-jogos.github.io/davi/jogo.js').read(); m=open('/home/claude/vitrine/site/jogos.js').read(); cab=m[:m.index("// ------------------------------------------------------------------ painel")].split('\n',1)[1]
def corta(s,ini,fim): i=s.index(ini); return s[:i]+s[s.index(fim,i):]
cab=corta(cab,"function pernas4","function peixe("); cab=corta(cab,"function explode(p","const som = {")
k=j.index("let ceu = 'dia'"); f=j.index("\n",j.index("function ambiente(c) { const n",k))+1; cab=cab.replace("function ambiente(c) {",j[k:f],1).replace("Math.min(devicePixelRatio || 1, 2)","Math.min(devicePixelRatio || 1, 2)").replace("THREE.PCFShadowMap","THREE.PCFSoftShadowMap").replace("mapSize.set(1024, 1024)","mapSize.set(2048, 2048)").replace("left: -16, right: 16, top: 18, bottom: -18","left: -13, right: 13, top: 13, bottom: -13")
a=cab[cab.index("try { R = new"):cab.index("R.shadowMap.enabled")]
cab=cab.replace(a,"if (location.hash === '#semtela') R = { shadowMap: {}, setPixelRatio() {}, setSize() {}, render() {} }; else "+a)
mu='\n'.join(l for l in open('/home/claude/plat/mundo.js').read().split('\n') if not l.startswith(('const olha','const relampago')))

assert cab.count(', S = { on: true }')==1; cab=cab.replace(', S = { on: true }','')
s=open('jogo.js').read().replace('//CAB',cab).replace('//MUNDO',mu).replace('//TEMAS',open('temas.js').read()); open('site/jogo.js','w').write(s); open('site/index.html','w').write(open('index.html').read())
