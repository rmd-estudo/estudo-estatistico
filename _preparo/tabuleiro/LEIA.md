# Jogos de tabuleiro (canaa, dama, ovelhas, domino): publicados em 31/12/2026 em rmd-jogos.github.io
- monta.py junta src/ + cabeçalho da vitrine + objetos do memo em site/tabuleiro/tabuleiro.js; copiar site/{canaa,dama,ovelhas,domino,tabuleiro} para o repositório novo. t.py joga sozinho/em grupo; ic.py faz ícones e fotos.
- Banco: funções tabu_* (tabu.sql, teste.sql). A sala guarda só a lista de jogadas; cada aparelho repete com a mesma semente.
- VOZES (a partir de 2/1/2027): fila public.jogos_falas, ordem 12 (id tabuleiro/<md5 de 12 letras>) -> tabuleiro/voz/<md5>.mp3 e tabuleiro/voz/lista.json = {"texto exato": "<md5>.mp3"}. Mudar o CACHE dos quatro sw.js. Ordem 13 = narração do "Como se joga" (canaa/v01...).
