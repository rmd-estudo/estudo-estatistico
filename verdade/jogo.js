/* RMD Verdade ou Invenção? — a frase está na Bíblia ou é invenção? 30/12/2026. */
window.JOGO = (function () {
  const joga = (e) => e.jogadores.filter((j) => j.joga), prontos = (e) => joga(e).filter((j) => j.feito).length, ord = (e) => e.jogadores.slice().sort((a, b) => b.pontos - a.pontos);
  const PUB = { criancas: "crianças", jovens: "jovens", adultos: "adultos", misto: "todas as idades" };
  const lado = (e, v, R) => { const l = joga(e).filter((j) => j.r === v), certo = e.pergunta.verdade === v; return `<div class="lado ${v ? "lv" : "li"} ${certo ? "certo" : "errado"}"><h2>${v ? "Verdade" : "Invenção"}</h2><div class="gente">${l.slice(0, 15).map((j) => `<figure>${CENA.pessoa(j.nome)}<figcaption>${R.esc(j.nome)}</figcaption></figure>`).join("")}${l.length > 15 ? `<b class="mais">+${l.length - 15}</b>` : ""}${l.length ? "" : "<p>Ninguém</p>"}</div></div>`; };
  const selo = (p, R) => `<div class="veredito ${p.verdade ? "v" : "i"}"><b>${p.verdade ? "É verdade!" : "É invenção!"}</b><span>${R.esc(p.explica)}</span></div>`;
  const final = (e, R) => { const o = ord(e), max = o[0] ? o[0].pontos : 0, g = o.filter((j) => j.pontos === max); return { g, html: `<h1>${g.length > 1 ? "Empate no topo!" : R.esc(g[0].nome) + " venceu!"}</h1>${R.podio(e.jogadores)}<div class="card"><h3>Pontos</h3>${R.placar(e.jogadores)}</div>` }; };
  return {
    id: "verdade", versao: 1, video: false, /* trocar para true quando o vídeo estiver na pasta */ nome: "RMD Verdade ou Invenção?", nomeCurto: "Verdade ou Invenção?", titulo: "Verdade ou <em>invenção?</em>", frase: "Está na Bíblia mesmo?", minimo: 2,
    erros: { VOTO: "Escolha verdade ou invenção." },
    resumo: "A frase aparece na TV. Está na Bíblia, ou alguém inventou? Tem história que parece mentira e é verdade, e tem ditado que todo mundo jura que é versículo.",
    regras: ["Uma frase aparece na TV e no celular.", "Toque em Verdade se ela está certa, ou em Invenção se não está. Dá para mudar até o tempo acabar.", "A TV mostra a resposta certa e onde ler na Bíblia.", "Cada acerto vale 10 pontos. A cada 3 acertos seguidos, você ganha mais 5."],
    opcoes: [
      { id: "publico", nome: "Quem vai jogar", padrao: "misto", ops: [["criancas", "Crianças"], ["jovens", "Jovens"], ["adultos", "Adultos"], ["misto", "Todo mundo junto"]] },
      { id: "parte", nome: "De onde vêm as frases", padrao: "toda", ops: [["toda", "Bíblia toda e ditados"], ["at", "Antigo Testamento"], ["nt", "Novo Testamento"]] },
      { id: "qtd", nome: "Quantas frases", padrao: "10", ops: [["6", "6 frases"], ["10", "10 frases"], ["15", "15 frases"], ["20", "20 frases"]] },
      { id: "tempo", nome: "Tempo para responder", padrao: "15", ops: [["10", "10 segundos"], ["15", "15 segundos"], ["20", "20 segundos"]], nota: "Fora o tempo de ler a frase." }],
    resumoSala: (e) => `${e.config.qtd} frases · para ${PUB[e.config.publico]}`, desenho: () => CENA.desenho,
    vibra: (e) => e.estado === "pergunta", avisaDez: () => false,
    auto: (e, falta, desde) => e.estado === "pergunta" && (falta <= 0 || (desde > 6000 && joga(e).length > 0 && prontos(e) === joga(e).length)),
    async aoMudar(e, ant, R) {
      const f = R.falar, r = e.rodada, ainda = () => { const a = R.agora(); return a && a.estado === e.estado && a.rodada === r; };
      if (e.estado === "pergunta") { if (r === 1) await f("a-abertura", "Será que está na Bíblia? Vamos descobrir!"); else if (r === e.config.qtd) await f("a-ultima", "Esta é a última frase!"); if (ainda()) f("p" + String(e.pergunta.id).padStart(3, "0"), e.pergunta.frase); }
      else if (e.estado === "resposta") { const n = joga(e).filter((j) => j.ganhou > 0).length, v = e.pergunta.verdade; if (n) R.efeitos.festa(); else R.efeitos.triste(); await f(R.variar(v ? "a-verdade" : "a-invencao", 3), v ? "É verdade!" : "É invenção!"); if (!ainda()) return; if (!n) f("a-ninguem", "Essa enganou todo mundo!"); else if (n === joga(e).length) f("a-todos", "Todo mundo acertou!"); }
      else if (e.estado === "fim") { R.efeitos.festa(); await f("a-fim", "Fim de jogo! Vamos ver quem conhece bem a Bíblia!"); }
    },
    tv(e, R) {
      if (e.estado === "fim") return { html: `<div class="final">${final(e, R).html}</div>`, acoes: [{ c: "zerar", t: "Jogar de novo" }] };
      const p = e.pergunta, ab = e.estado === "resposta", n = joga(e).length;
      return { html: `<div class="palcov ${ab ? "aberta" : ""}"><div class="ovo"><p class="olho">Frase ${e.rodada} de ${e.config.qtd}</p><h1 class="${p.frase.length > 52 ? "longa" : ""}">${R.esc(p.frase)}</h1>${ab ? selo(p, R) : '<div class="relogio" id="relogio"></div>'}${ab && p.ref ? `<p class="ref">Leia em ${R.esc(p.ref)}</p>` : ""}</div>${ab ? lado(e, true, R) + lado(e, false, R) : `<div class="lado lv"><h2>Verdade</h2></div><p class="contagem">${prontos(e)} de ${n} ${n === 1 ? "respondeu" : "responderam"}</p><div class="lado li"><h2>Invenção</h2></div>`}</div>`,
        acoes: ab ? [{ c: "avancar", t: e.rodada >= e.config.qtd ? "Ver quem venceu" : "Próxima frase" }, { c: "encerrar", t: "Encerrar", cls: "perigo", p: 1, conf: "Encerrar o jogo e ver quem venceu?" }] : [{ c: "avancar", t: "Mostrar a resposta", cls: "neutro" }] };
    },
    celular(e, R) {
      const eu = e.eu, p = e.pergunta;
      if (e.estado === "fim") { const o = e.jogadores.filter((j) => j.pontos > eu.pontos).length + 1; return `<div class="grande-cartao ${o === 1 ? "ganhou" : ""}"><h1>${o === 1 ? "Você venceu!" : `Você ficou em ${o}º lugar`}</h1><p>Você acertou <b>${eu.certas} de ${e.config.qtd}</b> e fez <b>${R.vezes(eu.pontos, "ponto", "pontos")}</b>.</p></div>`; }
      if (e.estado === "resposta") return `<div class="grande-cartao ${eu.ganhou ? "ganhou" : ""}"><h1>${eu.ganhou ? "Você acertou!" : eu.feito ? "Essa te enganou!" : "O tempo acabou!"}</h1><p class="frase">${R.esc(p.frase)}</p>${selo(p, R)}${p.ref ? `<p>Leia em <b>${R.esc(p.ref)}</b></p>` : ""}<p>${eu.ganhou > 10 ? `<b>+15 pontos:</b> ${eu.seq} acertos seguidos!` : eu.ganhou ? "<b>+10 pontos</b>" : ""} Você tem <b>${eu.pontos}</b>.</p></div>`;
      const b = (v, t) => `<button class="metade ${v ? "mv" : "mi"} ${eu.r === v ? "marcada" : ""}" data-acao="agir" data-t="responder" data-v="${v ? "v" : "i"}" aria-pressed="${eu.r === v}">${CENA.arco(v)}<span>${t}${eu.r === v ? " ✔" : ""}</span></button>`;
      return `<div class="pergcel"><div class="fr"><h1 class="${p.frase.length > 46 ? "longa" : ""}">${R.esc(p.frase)}</h1><p><b id="relogio"></b></p></div>${b(true, "Verdade")}${b(false, "Invenção")}</div>`;
    }
  };
})();
