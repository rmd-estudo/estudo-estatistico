m=open('/home/claude/vitrine/site/jogos.js').read(); cab=m[:m.index("// ------------------------------------------------------------------ painel")].replace("cinco ideias de jogos em 3D","quatro jogos de tabuleiro em 3D")
r=lambda f:open(f).read()
import os
open('site/jogos.js','w').write(cab+r('/home/claude/memo/src/objetos.js')+r('casca.js')+r('mundo.js')+r('dama.js')+''.join(r(f) for f in ['canaa.js','davi.js','ovelhas.js','arca.js'] if os.path.exists(f))+r('fim.js'))
