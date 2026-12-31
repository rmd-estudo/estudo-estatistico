# 30/12/2026: os jogos mudaram para https://rmd-jogos.github.io/ (repositório rmd-jogos/rmd-jogos.github.io, clone /home/claude/rmd-jogos.github.io)
- PUBLICAR VOZES, VÍDEOS E ATUALIZAÇÕES SÓ LÁ. Em rmd-estudo/estudo-estatistico as pastas dos jogos têm um index.html que só leva para o endereço novo: não copiar jogos para lá.
- A plataforma é o index.html da raiz (não jogos/index.html); jogos/ guarda motor, fotos, ícones e o cartão. Manifestos com id "/<jogo>/". Mudou algo num jogo: subir o CACHE do sw.js dele.
- plat/monta.py e memo/monta.py geram para site/; ao publicar, trocar "/estudo-estatistico/" por "/" nos manifestos. migra.py foi só para a mudança (não rodar de novo: a origem agora é o desvio).
