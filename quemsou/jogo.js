/* RMD Quem Sou Eu? — cinco pistas sobre um personagem da Bíblia; quem descobre antes ganha mais. 30/12/2026. */
window.JOGO = (function () {
  const joga = (e) => e.jogadores.filter((j) => j.joga), acertou = (e) => joga(e).filter((j) => j.feito).length, tam = (t) => t.length > 10 ? "pp" : t.length > 8 ? "p" : "";
  const PUB = { criancas: "crianças", jovens: "jovens", adultos: "adultos", misto: "todas as idades" }, ORD = ["Primeira", "Segunda", "Terceira", "Quarta", "Última"];
  const lista = (e, R) => `<ol class="pistas">${[0, 1, 2, 3, 4].map((i) => { const t = e.pistas[i], v = 50 - 10 * i, at = e.estado === "pista" && i === e.n - 1; return `<li class="${at ? "atual" : t ? "" : "falta"}"><b>${v}</b><span>${t ? R.esc(t) : i === e.n ? `Próxima pista em <i id="relogio"></i>` : "…"}</span></li>`; }).join("")}</ol>`;
  const proximo = (e, R) => e.n < 5 ? "" : `<p class="ultimo">Última chance! <span id="relogio"></span></p>`;
  return {
    id: "quemsou", versao: 1, video: false, /* trocar para true quando o vídeo estiver na pasta */ nome: "RMD Quem Sou Eu?", nomeCurto: "Quem Sou Eu?", titulo: "Quem sou <em>eu?</em>", frase: "Descubra o personagem da Bíblia", minimo: 2,
    erros: { VOTO: "Escolha um dos nomes.", PROXIMA_PISTA: "Você já tentou nesta pista. Espere a próxima." },
    resumo: "Um personagem da Bíblia se esconde atrás da cortina e vai dando pistas. Quanto antes você descobrir, mais pontos ganha.",
    regras: ["São cinco pistas, da mais difícil para a mais fácil.", "No celular aparecem seis nomes. Achou que sabe? Toque no nome.", "Na primeira pista, acertar vale 50 pontos. Depois vale 40, 30, 20 e 10.", "Errou? Você só tenta de novo na próxima pista.", "No final, a TV mostra quem era e onde ler a história."],
    opcoes: [
      { id: "publico", nome: "Quem vai jogar", padrao: "misto", ops: [["criancas", "Crianças"], ["jovens", "Jovens"], ["adultos", "Adultos"], ["misto", "Todo mundo junto"]] },
      { id: "qtd", nome: "Quantos personagens", padrao: "6", ops: [["4", "4 personagens"], ["6", "6 personagens"], ["8", "8 personagens"], ["10", "10 personagens"]] },
      { id: "tempo", nome: "Tempo de cada pista", padrao: "18", ops: [["12", "Rápido"], ["18", "Normal"], ["25", "Com calma"]] }],
    resumoSala: (e) => `${e.config.qtd} personagens · para ${PUB[e.config.publico]}`, desenho: () => CENA.desenho,
    vibra: (e) => e.estado === "pista", avisaDez: () => false,
    passo: (e, ant) => e.estado === "pista" && ant.estado === "pista" && (e.n !== ant.n || acertou(e) !== acertou(ant)),
    auto(e, falta, desde) { if (e.estado !== "pista") return false; const l = joga(e); return falta <= 0 || (l.length > 0 && l.every((j) => j.feito || j.tentou) && falta < (e.config.tempo + 3) * 1000 - 5000); },
    async aoMudar(e, ant, R) {
      const f = R.falar, r = e.rodada, ainda = () => { const a = R.agora(); return a && a.estado === e.estado && a.rodada === r && a.n === e.n; };
      if (e.estado === "pista") {
        if (ant.estado === "pista" && ant.rodada === r && ant.n === e.n) { R.efeitos.acerto(); return; }
        if (e.n === 1) await f(r === 1 ? "a-abertura" : R.variar("a-novo", 3), r === 1 ? "Quem será que está atrás da cortina?" : "Chegou mais um personagem!"); else { R.efeitos.pop(); if (e.n === 5) await f("a-ultima", "Última pista!"); }
        if (ainda()) f(`p${String(e.pid).padStart(3, "0")}-${e.n}`, e.pistas[e.n - 1]);
      } else if (e.estado === "revelacao") { const n = acertou(e); if (n) R.efeitos.festa(); else R.efeitos.triste(); await f("r" + String(e.pid).padStart(3, "0"), "Eu sou " + e.resposta.nome + "!"); if (ainda()) f(n ? R.variar("a-acertaram", 2) : "a-ninguem", n ? "Parabéns para quem descobriu!" : "Ninguém descobriu!"); }
      else if (e.estado === "fim") { R.efeitos.festa(); f("a-fim", "Fim de jogo! Palmas para quem mais descobriu!"); }
    },
    tv(e, R) {
      if (e.estado === "fim") { const m = Math.max(...e.jogadores.map((j) => j.pontos)), g = e.jogadores.filter((j) => j.pontos === m); return { html: `<div class="final"><h1>${g.length > 1 ? "Empate no topo!" : R.esc(g[0].nome) + " venceu!"}</h1>${R.podio(e.jogadores)}<div class="card"><h3>Pontos</h3>${R.placar(e.jogadores)}</div></div>`, acoes: [{ c: "zerar", t: "Jogar de novo" }] }; }
      const rv = e.estado === "revelacao", n = joga(e).length, a = acertou(e), g = joga(e).filter((j) => j.ganhou > 0).sort((x, y) => y.ganhou - x.ganhou);
      return { html: `<div class="teatro"><div class="tela ${rv ? "acesa" : ""}">${CENA.sombra(rv ? e.resposta.tipo : "misterio")}${rv ? `<div class="nome"><p>Eu sou</p><h1 class="${tam(e.resposta.nome)}">${R.esc(e.resposta.nome)}!</h1></div>` : ""}</div><div class="direita"><p class="conta">Personagem ${e.rodada} de ${e.config.qtd}</p>${lista(e, R)}${rv ? `<p class="quem">${g.length ? `Descobriram: <b>${g.slice(0, 8).map((j) => `${R.esc(j.nome)} (+${j.ganhou})`).join(", ")}${g.length > 8 ? ` e mais ${g.length - 8}` : ""}</b>` : "Ninguém descobriu desta vez."}<br>Leia em <b>${R.esc(e.resposta.ref)}</b></p>` : `${proximo(e, R)}<p class="quem">Quem acertar agora ganha <b>${e.vale} pontos</b>. ${a} de ${n} ${a === 1 ? "já descobriu" : "já descobriram"}.</p>`}</div></div>`,
        acoes: rv ? [{ c: "avancar", t: e.rodada >= e.config.qtd ? "Ver quem venceu" : "Próximo personagem" }, { c: "encerrar", t: "Encerrar", cls: "perigo", p: 1, conf: "Encerrar o jogo e ver quem venceu?" }] : [{ c: "avancar", t: e.n < 5 ? "Próxima pista" : "Mostrar quem é" }, { c: "revelar", t: "Mostrar quem é", cls: "neutro", p: 1, conf: "Mostrar a resposta agora?" }].slice(0, e.n < 5 ? 2 : 1) };
    },
    celular(e, R) {
      const eu = e.eu;
      if (e.estado === "fim") { const o = e.jogadores.filter((j) => j.pontos > eu.pontos).length + 1; return `<div class="grande-cartao ${o === 1 ? "ganhou" : ""}"><h1>${o === 1 ? "Você venceu!" : `Você ficou em ${o}º lugar`}</h1><p>com <b>${R.vezes(eu.pontos, "ponto", "pontos")}</b></p></div>`; }
      if (e.estado === "revelacao") return `<div class="tela acesa mini-tela">${CENA.sombra(e.resposta.tipo)}<div class="nome"><p>Eu sou</p><h1 class="${tam(e.resposta.nome)}">${R.esc(e.resposta.nome)}!</h1></div></div><div class="grande-cartao ${eu.ganhou ? "ganhou" : ""}"><h2>${eu.ganhou ? `Você descobriu! +${eu.ganhou} pontos` : "Na próxima você descobre!"}</h2><p>Você tem <b>${R.vezes(eu.pontos, "ponto", "pontos")}</b></p><p>Leia em <b>${R.esc(e.resposta.ref)}</b></p></div>`;
      const cab = `<div class="pista-cel" data-pista="${e.n}"><p>${ORD[e.n - 1]} pista · vale ${e.vale}</p><h1>${R.esc(e.pistas[e.n - 1])}</h1></div>`, ant = e.n > 1 ? `<ul class="antes">${e.pistas.slice(0, -1).map((t) => `<li>${R.esc(t)}</li>`).join("")}</ul>` : "";
      if (eu.feito) return `<div class="grande-cartao ganhou ja"><h1>Você descobriu!</h1><p><b>+${eu.ganhou} pontos.</b> Não conte para ninguém!</p></div>${cab}`;
      return `${cab}<div class="nomes-cel">${e.opcoes.map((o) => { const er = eu.erradas.includes(o); return `<button class="op-nome ${tam(o)} ${er ? "errado" : ""}" data-acao="agir" data-t="palpite" data-v="${R.esc(o)}" ${er || eu.tentou ? "disabled" : ""}>${R.esc(o)}</button>`; }).join("")}</div><p class="aviso-cel">${eu.tentou ? `Não era! Você tenta de novo na próxima pista. ` : e.n < 5 ? "Pense bem: se errar, você só volta na próxima pista. " : "Última chance! "}<b id="relogio"></b></p>${ant}`;
    },
    respondeu(t, v, z, R) { if (z && z.certo) R.aviso("Acertou!"); }
  };
})();
