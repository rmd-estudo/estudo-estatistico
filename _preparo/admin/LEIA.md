# Painel do administrador (no ar desde 31/12/2026: rmd-jogos.github.io/admin/)
- Banco: migração jogos_controle_administrador (beta-cloud), tabelas e funções ctl_*. Site: jogos/controle.js (contador, uma linha em cada jogo) e admin/.
- Jogo novo: inserir em public.ctl_jogos (estado 'teste' até ele ligar no painel), pôr em J no index.html com a marca 'novo' e a linha do controle.js na página do jogo.
- Esqueceu a senha: gravar nova ativacao (sha256 de uma chave) e a senha inicial em ctl_config e mandar o link admin/#ativar=<chave>. Não guardar a chave aqui.
