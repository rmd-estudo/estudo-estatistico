cd /home/claude && python3 telacheia/aplica.py && (cd plat && python3 monta.py >/dev/null; cd ../memo && python3 monta.py >/dev/null; cd ../tabu && python3 monta.py >/dev/null)
for f in plat/site/davi/jogo.js memo/site/memoria/memoria.js tabu/site/tabuleiro/tabuleiro.js; do cp $f /home/claude/telacheia/c.mjs; node --check /home/claude/telacheia/c.mjs || echo RUIM $f; done
