/* RMD Impostor — todos recebem a mesma palavra, menos o impostor. Versão bíblica por padrão. 30/12/2026. */
window.JOGO = (function () {
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const joga = (e) => e.jogadores.filter((j) => j.joga), prontos = (e) => joga(e).filter((j) => j.feito).length;
  const chips = (e, R) => `<div class="pilulas centro">${joga(e).map((j) => `<span class="pilula" ${j.feito ? 'aria-pressed="true"' : ""}>${R.esc(j.nome)}${j.feito ? " ✔" : ""}</span>`).join("")}</div>`;
  const tema = (e, R) => `<span class="selo-tema">Tema: ${R.esc(e.tema)}</span>`;
  return {
    id: "impostor", versao: 1, nome: "RMD Impostor", nomeCurto: "Impostor", titulo: 'Quem é o <em>Impostor</em>?', frase: "Descubra quem está fingindo", minimo: 3,
    resumo: "Todo mundo recebe a mesma palavra no celular, menos uma pessoa. Dê a sua dica, desconfie de todos e descubra quem está fingindo.",
    regras: ["Cada um vê a palavra escondida no próprio celular. O impostor só sabe o tema.", "Na sua vez, diga em voz alta uma dica curta sobre a palavra.", "Conversem e votem no celular em quem parece estar fingindo.", "Se pegarem o impostor, ele ainda pode tentar adivinhar a palavra.", "Turma certa ganha 2 pontos, e 3 para quem votou certo. Impostor que escapa ganha 3."],
    opcoes: [
      { id: "tema", nome: "Assunto das palavras", padrao: "Tudo da Bíblia", ops: [["Tudo da Bíblia", "Bíblia e igreja (tudo)"], ["Personagens da Bíblia", "Personagens da Bíblia"], ["Histórias da Bíblia", "Histórias da Bíblia"], ["Lugares da Bíblia", "Lugares da Bíblia"], ["Coisas da Bíblia", "Coisas da Bíblia"], ["Vida na igreja", "Vida na igreja"], ["Misturado", "Assuntos gerais"]] },
      { id: "nivel", nome: "Quem vai jogar", padrao: "2", ops: [["1", "Crianças (palavras fáceis)"], ["2", "Jovens, adolescentes e adultos"]] },
      { id: "impostores", nome: "Quantos impostores", padrao: "1", ops: [["1", "1 impostor"], ["2", "2 impostores"]], nota: "Com 2 impostores, precisa de 6 pessoas ou mais." },
      { id: "voltas", nome: "Quantas dicas cada pessoa dá", padrao: "2", ops: [["1", "1 dica"], ["2", "2 dicas"]] },
      { id: "debate", nome: "Tempo de conversa", padrao: "90", ops: [["60", "1 minuto"], ["90", "1 min e meio"], ["120", "2 minutos"]] }],
    resumoSala: (e) => `${e.config.tema === "Misturado" ? "Assuntos gerais" : e.config.tema} · ${e.config.nivel === 1 ? "crianças" : "jovens e adultos"} · mínimo de 3 pessoas`,
    desenho: () => '<svg class="caixa-svg" viewBox="0 0 250 240" role="img" aria-label="Rosto sorridente com máscara de disfarce"><ellipse cx="125" cy="228" rx="80" ry="8" fill="#05020F" opacity=".5"/><circle cx="125" cy="120" r="98" fill="#FFD84F"/><path d="M27 92C60 72 95 78 125 92 155 78 190 72 223 92 226 122 206 144 172 144 148 144 136 134 125 122 114 134 102 144 78 144 44 144 24 122 27 92Z" fill="#8B3DFF"/><ellipse cx="80" cy="110" rx="24" ry="17" fill="#fff"/><ellipse cx="170" cy="110" rx="24" ry="17" fill="#fff"/><circle cx="90" cy="110" r="10" fill="#0B0620"/><circle cx="180" cy="110" r="10" fill="#0B0620"/><path d="M88 168C108 188 142 188 162 168" fill="none" stroke="#0B0620" stroke-width="9" stroke-linecap="round"/><circle cx="204" cy="196" r="32" fill="#FF4FD8"/><text x="204" y="211" fill="#fff" text-anchor="middle" style="font:700 44px sans-serif">?</text></svg>',
    vibra: (e) => ["palavra", "votacao", "chute"].includes(e.estado),
    avisaDez: (e) => e.estado === "debate" || e.estado === "votacao",
    auto(e, falta, desde) {
      const todos = joga(e).length > 0 && prontos(e) === joga(e).length;
      if (e.estado === "palavra") return falta <= 0 || (todos && desde > 7000);
      if (e.estado === "votacao") return falta <= 0 || (todos && desde > 4000);
      return (e.estado === "debate" || e.estado === "chute") && falta <= 0;
    },
    suspense: (e, ant) => ant.estado === "votacao" && ["chute", "resultado"].includes(e.estado) ? { simbolo: "🗳️", titulo: "Contando os votos…", voz: "i-contagem", texto: "Os votos estão na mesa. A pessoa mais votada é..." } : null,
    passo: (e, ant) => e.estado === "dicas" && (e.vez !== ant.vez || e.volta !== ant.volta),
    async aoMudar(e, ant, R) {
      const f = R.falar, r = e.resultado;
      if (e.estado === "palavra") f("i-palavra", "Olhem o celular escondido!");
      else if (e.estado === "dicas") { if (ant.estado !== "dicas") f("i-dicas", "Cada pessoa diz uma dica curta sobre a palavra."); else if (e.volta !== ant.volta) f("i-volta", "Segunda volta!"); else { R.efeitos.pop(); f(R.variar("i-proxima", 4), "Próxima pessoa!"); } }
      else if (e.estado === "debate") f("i-debate", "Hora do debate!");
      else if (e.estado === "votacao") f("i-votacao", "Votem no celular: quem é o impostor?");
      else if (e.estado === "chute") { R.efeitos.festa(); await f("i-pego", "Era o impostor!"); await f("i-chute", "O impostor ainda tem uma chance."); }
      else if (e.estado === "resultado") {
        if (r.pego) { if (r.acertou) { R.efeitos.triste(); f("i-acertou", "O impostor acertou a palavra!"); } else { R.efeitos.festa(); f("i-errou", "Errou! A vitória é da turma!"); } }
        else { R.efeitos.triste(); f(r.acusado ? "i-inocente" : "i-empate", r.acusado ? "Era inocente!" : "Deu empate!"); }
      } else if (e.estado === "fim") { await espera(200); R.efeitos.festa(); f("i-fim", "Fim de jogo!"); }
    },
    tv(e, R) {
      const esc = R.esc, r = e.resultado, n = joga(e).length;
      if (e.estado === "palavra") return { html: `<div class="grande-cartao"><div class="simb">🤫</div>${tema(e, R)}<h1>Olhem o celular, escondido!</h1><p>Rodada ${e.rodada}. Todos têm a mesma palavra, menos o impostor.</p><p><b>${prontos(e)} de ${n} já viram</b></p>${chips(e, R)}</div>`, acoes: [{ c: "avancar", t: "Todo mundo já viu" }] };
      if (e.estado === "dicas") return { html: `<div class="grande-cartao">${tema(e, R)}<p>${e.config.voltas > 1 ? `Volta ${e.volta} de ${e.config.voltas} · ` : ""}É a vez de</p><h1 class="gigante">${esc(e.ordem[e.vez])}</h1><p>Diga uma dica curta em voz alta.</p><div class="pilulas centro">${e.ordem.map((o, i) => `<span class="pilula ${i < e.vez ? "foi" : ""}" ${i === e.vez ? 'aria-pressed="true"' : ""}>${esc(o)}</span>`).join("")}</div></div>`, acoes: [{ c: "avancar", t: e.vez + 1 < e.ordem.length ? "Próxima pessoa" : e.volta < e.config.voltas ? "Começar a segunda volta" : "Ir para a conversa" }] };
      if (e.estado === "debate") return { html: `<div class="grande-cartao"><div class="simb">🗣️</div>${tema(e, R)}<h1>Quem está fingindo?</h1><div class="relogio" id="relogio"></div><p>Conversem, perguntem e desconfiem.</p></div>`, acoes: [{ c: "avancar", t: "Votar agora" }] };
      if (e.estado === "votacao") return { html: `<div class="grande-cartao"><div class="simb">🗳️</div><h1>Votem no celular!</h1><div class="relogio" id="relogio"></div><p><b>${prontos(e)} de ${n} já votaram</b></p>${chips(e, R)}</div>`, acoes: [{ c: "avancar", t: "Encerrar a votação", cls: "" }] };
      if (e.estado === "chute") return { html: `<div class="grande-cartao pego"><div class="simb">🕵️</div><p>${esc(r.acusado)}</p><h1>Era o impostor!</h1><p>Agora ${esc(r.acusado)} tenta adivinhar a palavra no celular. Silêncio!</p><div class="relogio" id="relogio"></div></div>`, acoes: [] };
      if (e.estado === "fim") return { html: `<h1 style="margin-top:6px">Fim de jogo!</h1>${R.podio(e.jogadores)}<div class="card"><h3>Pontos</h3>${R.placar(e.jogadores)}</div>`, acoes: [{ c: "zerar", t: "Jogar de novo do zero" }] };
      const turma = r.venceu === "turma", v = r.impostores.length > 1;
      return { html: `<div class="dupla"><div class="grande-cartao ${turma ? "ganhou" : "pego"}"><span class="selo">${turma ? "A turma venceu!" : r.pego ? "O impostor virou o jogo!" : r.acusado ? "O impostor escapou!" : "Deu empate!"}</span><p>A palavra era</p><h1>${esc(r.palavra)}</h1><p>${v ? "Os impostores eram" : "O impostor era"} <b>${esc(r.impostores.join(" e "))}</b></p>${r.chutou ? `<p>Palpite do impostor: <b>${esc(r.chutou)}</b></p>` : !r.pego && r.acusado ? `<p>${esc(r.acusado)} era inocente.</p>` : ""}</div>
        <div><div class="card" style="margin-top:0"><h3>Votos</h3>${R.votos(r.votos)}</div><div class="card"><h3>Pontos</h3>${R.placar(e.jogadores)}</div></div></div>`, acoes: [{ c: "comecar", t: "Próxima rodada" }, { c: "encerrar", t: "Encerrar", cls: "perigo", p: 1, conf: "Encerrar o jogo e ver quem ganhou?" }] };
    },
    celular(e, R) {
      const eu = e.eu, esc = R.esc, r = e.resultado, imp = eu.papel === "impostor";
      const carta = () => imp ? R.segredo("🕵️", "Você é o IMPOSTOR", `O tema é <b>${esc(e.tema)}</b>. Finja que sabe a palavra!`) : R.segredo("🤫", eu.palavra, `Tema: ${esc(e.tema)}. Dê uma dica sem entregar.`);
      if (e.estado === "palavra") return `<h2 style="margin-top:10px">Sua carta secreta</h2>${carta()}${eu.feito ? '<div class="faixa ok">✔ Pronto! Olhe para a tela da turma.</div>' : '<button class="btn rosa cheio grande" style="margin-top:14px" data-acao="agir" data-t="viu">Já vi a minha carta</button>'}`;
      if (e.estado === "dicas") { const vez = e.ordem[e.vez] === eu.nome; return `<div class="faixa ${vez ? "ok" : ""}" style="text-align:center;font-size:20px"><b>${vez ? "É a sua vez! Diga a sua dica." : "Vez de " + esc(e.ordem[e.vez])}</b></div>${carta()}`; }
      if (e.estado === "debate") return `<div class="faixa" style="text-align:center"><b>Conversem! Quem está fingindo?</b><div class="relogio pequeno" id="relogio"></div></div>${carta()}`;
      if (e.estado === "votacao") return `<h2 style="margin-top:10px">Quem é o impostor?</h2><p class="suave">Você pode mudar o voto até acabar o tempo. <b id="relogio"></b></p>${R.lista(joga(e).filter((j) => j.id !== eu.id), "votar", eu.alvo)}`;
      if (e.estado === "chute") return eu.opcoes ? `<h2 style="margin-top:10px">Descobriram você!</h2><p class="suave">Última chance: qual era a palavra? <b id="relogio"></b></p><div class="lista-votos">${eu.opcoes.map((o) => `<button class="btn" data-acao="agir" data-t="chutar" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div>` : `<div class="grande-cartao"><div class="simb">🤐</div><h2>${esc(r.acusado)} era impostor!</h2><p>Não falem a palavra! O impostor está tentando adivinhar.</p></div>`;
      if (e.estado === "fim") return `<h1 style="margin-top:6px">Fim de jogo!</h1>${R.podio(e.jogadores)}<div class="card"><h3>Pontos</h3>${R.placar(e.jogadores)}</div>`;
      const venci = (r.venceu === "impostor") === imp;
      return `<div class="grande-cartao ${venci ? "ganhou" : "pego"}"><div class="simb">${venci ? "🎉" : "😅"}</div><h2>${venci ? "Você venceu a rodada!" : "Não foi desta vez!"}</h2><p>A palavra era <b>${esc(r.palavra)}</b></p><p>${r.impostores.length > 1 ? "Impostores" : "Impostor"}: <b>${esc(r.impostores.join(" e "))}</b></p><p>Você tem <b>${R.vezes(eu.pontos, "ponto", "pontos")}</b></p></div>`;
    }
  };
})();
