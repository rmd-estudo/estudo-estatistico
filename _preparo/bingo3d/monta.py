B='/home/claude/rmd-jogos.github.io/bingo/'
j=open('/home/claude/rmd-jogos.github.io/davi/jogo.js').read()
m=open('/home/claude/vitrine/site/jogos.js').read(); cab=m[:m.index("// ------------------------------------------------------------------ painel")].split('\n',1)[1]
ex=lambda a,b: j[j.index(a):j.index(b,j.index(a))]
cab=cab.replace("'./three.module.min.js'","'../jogos/motor/three.module.min.js'").replace("'./RoundedBoxGeometry.js'","'../jogos/motor/RoundedBoxGeometry.js'")
a="const guarda = () => null, tela = $('#mundo'); let R;"; assert a in cab
cab=cab.replace(a,"const tela = document.createElement('canvas'); tela.id = 'mundo3'; tela.setAttribute('aria-hidden', 'true'); let R;")
a=cab[cab.index("try { R = new"):cab.index("R.shadowMap.enabled")]
cab=cab.replace(a,"R = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !window.__B3TESTE }); document.body.prepend(tela);\n").replace("Math.min(devicePixelRatio || 1, 2)","Math.min(devicePixelRatio || 1, 1.75)")
k=j.index("let ceu = 'dia'"); f=j.index("\n",j.index("function ambiente(c) { const n",k))+1; cab=cab.replace("function ambiente(c) {",j[k:f],1)
cab=cab.replace("a: { value: new THREE.Color(raso) }, b: { value: new THREE.Color(fundo) }, c: { value: new THREE.Color(espuma) }","a: { value: tinge(raso) }, b: { value: tinge(fundo) }, c: { value: tinge(espuma) }")
mu=open('/home/claude/plat/mundo.js').read()
tira=[l for l in mu.split('\n') if not l.startswith(('const olha','const relampago'))]; mu='\n'.join(tira)
# bichos, camelo e explosão não entram aqui
def corta(s,ini,fim): i=s.index(ini); return s[:i]+s[s.index(fim,i):]
cab=corta(cab,"function pernas4","function peixe("); cab=corta(cab,"function explode(p","const som = {") if "function explode(p" in cab else cab
open(B+'cena3d.js','w').write(open('cena.js').read().replace('//CABECA',cab).replace('//MUNDO',mu))
print(len(open(B+'cena3d.js').read()))
