m=open('/home/claude/vitrine/site/jogos.js').read(); cab=m[:m.index("// ------------------------------------------------------------------ painel")].replace("cinco ideias de jogos em 3D","quatro jogos de tabuleiro em 3D")
open('site/jogos.js','w').write(cab+open('/home/claude/memo/src/objetos.js').read()+open('casca.js').read()+open('dama.js').read()+open('jogos.js').read())
