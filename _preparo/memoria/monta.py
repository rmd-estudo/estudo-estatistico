m=open('/home/claude/vitrine/site/jogos.js').read(); cab=m[:m.index("// ------------------------------------------------------------------ painel")].replace("amostras jogáveis de cinco ideias de jogos em 3D","amostras jogáveis de seis jogos de memória em 3D")
open('site/jogos.js','w').write(cab+open('molde.js').read())
