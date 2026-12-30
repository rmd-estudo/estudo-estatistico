/* RMD Arca de Noé — perguntas da Bíblia em equipes; quem acerta põe um casal de bichos na arca. 30/12/2026. */
window.JOGO = (function () {
  const espera = (ms) => new Promise((r) => setTimeout(r, ms)), EQ = CENA.EQUIPES, L = ["A", "B", "C", "D"];
  const joga = (e) => e.jogadores.filter((j) => j.joga), prontos = (e) => joga(e).filter((j) => j.feito).length, casais = (n) => n + (n === 1 ? " casal" : " casais");
  const certas = (e) => e.equipes.filter((q) => q.r === e.pergunta.certa), tam = (t) => t.length > 22 ? "pp" : t.length > 12 ? "p" : "";
  const nivel = (e) => document.documentElement.style.setProperty("--nivel", e.estado === "fim" ? 0 : Math.min(1, e.rodada / e.config.qtd).toFixed(2));
  const PUB = { criancas: "crianças", jovens: "jovens", adultos: "adultos", misto: "todas as idades" };
  const primeiros = (e) => { const m = Math.max(...e.equipes.map((q) => q.casais)); return e.equipes.filter((q) => q.casais === m); };
  // as arcas no mar, com o balão de cada equipe
  function frota(e, balao) {
    const ab = e.estado === "resposta", v = e.pergunta ? e.pergunta.vale : 0, max = Math.max(...e.equipes.map((q) => q.casais));
    return `<div class="frota n${e.equipes.length}">${e.equipes.map((q) => { const ok = ab && q.r === e.pergunta.certa; return `<div class="barco ${e.estado === "fim" && q.casais === max ? "campea" : ""} ${ok ? "acertou" : ""}">${balao ? balao(q, ok) : ""}<div class="boia" style="--d:${-q.i * .9}s">${CENA.arca(q.i, q.casais, ok ? v : 0)}</div><div class="nome-eq"><b>${EQ[q.i].nome}</b><span>${casais(q.casais)}</span></div></div>`; }).join("")}</div>`;
  }
  const opcoes = (e) => { const p = e.pergunta, ab = e.estado === "resposta"; return `<div class="opcoes">${p.opcoes.map((o, i) => `<div class="op c${i} ${tam(o)} ${ab ? (i === p.certa ? "certa" : "fora") : ""}"><i>${L[i]}</i><span>${CENA.esc(o)}</span></div>`).join("")}</div>`; };
  const melhores = (e) => { const l = e.jogadores.filter((j) => j.pontos).sort((a, b) => b.pontos - a.pontos).slice(0, 5); return l.length ? `<p class="melhores">Quem mais acertou: <b>${l.map((j) => `${CENA.esc(j.nome)} (${j.pontos})`).join(", ")}</b></p>` : ""; };
  CENA.esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  return {
    id: "arca", versao: 1, nome: "RMD Arca de Noé", nomeCurto: "Arca de Noé", titulo: "Arca de <em>Noé</em>", frase: "Perguntas da Bíblia em equipes", minimo: 2,
    erros: { EQUIPES: "Precisa ter gente em pelo menos duas equipes.", VOTO: "Escolha uma das respostas." },
    resumo: "A chuva começou! Cada equipe tem a sua arca. Acertou a pergunta, entra mais um casal de bichos.",
    regras: ["Todo mundo entra pelo celular, e o jogo divide a turma em equipes. Dá para trocar de equipe antes de começar.", "A pergunta aparece na TV e no celular. Combinem a resposta e toquem nela.", "Vale a resposta mais votada da equipe. Se empatar, vale a de quem respondeu primeiro.", "Equipe que acerta ganha um casal de bichos. As duas últimas perguntas valem dois casais.", "Quando a chuva parar, vence a arca mais cheia."],
    opcoes: [
      { id: "publico", nome: "Quem vai jogar", padrao: "misto", ops: [["criancas", "Crianças"], ["jovens", "Jovens"], ["adultos", "Adultos"], ["misto", "Todo mundo junto"]], nota: "Todo mundo junto mistura perguntas fáceis, médias e difíceis." },
      { id: "parte", nome: "De onde vêm as perguntas", padrao: "toda", ops: [["toda", "Bíblia toda"], ["at", "Antigo Testamento"], ["nt", "Novo Testamento"]] },
      { id: "equipes", nome: "Quantas equipes", padrao: "2", ops: [["2", "2 equipes"], ["3", "3 equipes"], ["4", "4 equipes"]] },
      { id: "qtd", nome: "Quantas perguntas", padrao: "10", ops: [["6", "6 perguntas"], ["10", "10 perguntas"], ["15", "15 perguntas"], ["20", "20 perguntas"]] },
      { id: "tempo", nome: "Tempo para responder", padrao: "20", ops: [["15", "15 segundos"], ["20", "20 segundos"], ["30", "30 segundos"]], nota: "Fora o tempo de ler a pergunta." }],
    resumoSala: (e) => `${e.config.equipes} equipes · ${e.config.qtd} perguntas · para ${PUB[e.config.publico]}`,
    desenho: () => CENA.desenho,
    equipesTv: (e, R) => `<div class="card eqs"><h3>${e.jogadores.length ? R.vezes(e.jogadores.length, "pessoa já entrou", "pessoas já entraram") : "As equipes"}</h3><div class="equipes">${e.equipes.map((q) => `<div class="eq" style="--c:${EQ[q.i].cor}">${CENA.brasao(q.i)}<div><b>${EQ[q.i].nome}</b><p>${e.jogadores.filter((j) => j.equipe === q.i).map((j) => R.esc(j.nome)).join(", ") || "Ninguém ainda"}</p></div></div>`).join("")}</div></div>`,
    equipesCel: (e, R) => `<h2 style="margin-top:16px">Sua equipe</h2><p class="suave" style="margin:4px 0 0">Quer trocar? Toque na outra equipe.</p><div class="equipes">${e.equipes.map((q) => { const m = e.eu.equipe === q.i; return `<button class="eq ${m ? "minha" : ""}" data-acao="agir" data-t="equipe" data-v="${q.i}" aria-pressed="${m}" style="--c:${EQ[q.i].cor}">${CENA.brasao(q.i)}<span><b>${EQ[q.i].nome}${m ? " ✔" : ""}</b><small>${e.jogadores.filter((j) => j.equipe === q.i).map((j) => R.esc(j.nome)).join(", ") || "Ninguém ainda"}</small></span></button>`; }).join("")}</div>`,
    vibra: (e) => e.estado === "pergunta",
    avisaDez: (e) => e.estado === "pergunta",
    auto: (e, falta, desde) => e.estado === "pergunta" && (falta <= 0 || (desde > 7000 && joga(e).length > 0 && prontos(e) === joga(e).length)),
    async aoMudar(e, ant, R) {
      const f = R.falar;
      if (e.estado === "pergunta") {
        const r = e.rodada, vale = () => { const a = R.agora(); return a && a.estado === "pergunta" && a.rodada === r; };
        if (r === 1) await f("a-abertura", "A chuva vai começar!"); else if (r === e.config.qtd) await f("a-ultima", "Esta é a última pergunta!"); else if (r === e.config.qtd - 1) await f("a-dobro", "Agora vale o dobro!");
        if (vale()) f("p" + String(e.pergunta.id).padStart(3, "0"), e.pergunta.texto);
      } else if (e.estado === "resposta") {
        const n = certas(e).length, com = e.equipes.filter((q) => q.gente).length;
        if (!n) { R.efeitos.triste(); f(R.variar("a-nenhuma", 2), "Ninguém acertou!"); } else { R.efeitos.festa(); f(n === com ? R.variar("a-todas", 2) : R.variar("a-certa", 4), "Resposta certa!"); }
      } else if (e.estado === "fim") { const p = primeiros(e); R.efeitos.dia(); await f("a-fim", "A chuva parou!"); await espera(300); R.efeitos.festa(); f(p.length > 1 ? "a-empate" : "a-venceu-" + p[0].i, p.length > 1 ? "Empatou!" : EQ[p[0].i].os); }
    },
    tv(e, R) {
      nivel(e); const p = e.pergunta;
      if (e.estado === "fim") { const g = primeiros(e); return { html: `<div class="mesa"><div class="quadro final"><h1>${g.length > 1 ? "Empatou!" : EQ[g[0].i].os}</h1><p>${g.length > 1 ? g.map((q) => EQ[q.i].nome).join(" e ") + " terminaram com " : "A arca terminou com "}${casais(g[0].casais)} de bichos.</p>${melhores(e)}</div>${frota(e)}</div>`, acoes: [{ c: "zerar", t: "Jogar de novo" }] }; }
      const ab = e.estado === "resposta";
      const cab = `<div class="linha"><span class="ficha">Pergunta ${e.rodada} de ${e.config.qtd}</span>${p.vale > 1 ? '<span class="ficha ouro">Vale 2 casais</span>' : ""}${ab ? `<span class="ficha ref">Leia em ${R.esc(p.ref)}</span>` : '<span class="ficha hora"><span id="relogio" class="relogio"></span></span>'}</div>`;
      return { html: `<div class="mesa">${cab}<div class="quadro ${p.texto.length > 58 ? "longa" : ""}"><h1>${R.esc(p.texto)}</h1></div>${opcoes(e)}${frota(e, (q, ok) => ab ? `<span class="balao ${ok ? "ok" : ""}">${q.r == null ? "Sem resposta" : ok ? `+${casais(p.vale)}` : `Marcou ${L[q.r]}`}</span>` : `<span class="balao ${q.gente && q.prontos === q.gente ? "ok" : ""}">${q.prontos} de ${q.gente} ${q.gente === 1 ? "respondeu" : "responderam"}</span>`)}</div>`,
        acoes: ab ? [{ c: "avancar", t: e.rodada >= e.config.qtd ? "Ver quem venceu" : "Próxima pergunta" }, { c: "encerrar", t: "Encerrar", cls: "perigo", p: 1, conf: "Encerrar o jogo agora e ver quem venceu?" }] : [{ c: "avancar", t: "Mostrar a resposta", cls: "" }] };
    },
    celular(e, R) {
      nivel(e); const eu = e.eu, p = e.pergunta, q = e.equipes[eu.equipe], topo = `<div class="minha-eq">${CENA.brasao(eu.equipe)}<b>${EQ[eu.equipe].nome}</b><span>${casais(q.casais)}</span></div>`;
      if (e.estado === "fim") { const o = primeiros(e), g = o.some((x) => x.i === eu.equipe); return `${topo}<div class="grande-cartao ${g ? "ganhou" : ""}"><h1>${g ? (o.length > 1 ? "Empate!" : "Sua equipe venceu!") : EQ[o[0].i].os}</h1><div class="arca-cel">${CENA.arca(eu.equipe, q.casais, 0)}</div><p>Sua arca terminou com ${casais(q.casais)} de bichos.<br>Você acertou <b>${R.vezes(eu.pontos, "pergunta", "perguntas")}</b>.</p></div>`; }
      if (e.estado === "resposta") { const ok = q.r === p.certa, eok = eu.r === p.certa; return `${topo}<div class="grande-cartao ${ok ? "ganhou" : ""}"><h1>${ok ? "A equipe acertou!" : q.r == null ? "Faltou responder!" : "Não foi desta vez!"}</h1><div class="arca-cel">${CENA.arca(eu.equipe, q.casais, ok ? p.vale : 0)}</div><p>A resposta certa é</p><div class="op c${p.certa} certa ${tam(p.opcoes[p.certa])}"><i>${L[p.certa]}</i><span>${R.esc(p.opcoes[p.certa])}</span></div><p>Leia em <b>${R.esc(p.ref)}</b></p>${!ok && eok ? "<p>Você marcou a certa! Na próxima, convença a equipe.</p>" : ""}</div>`; }
      return `${topo}<div class="quadro"><h2>${R.esc(p.texto)}</h2></div><div class="botoes">${p.opcoes.map((o, i) => { const t = (eu.time || []).filter((x) => x.r === i).map((x) => R.esc(x.nome)); return `<button class="op c${i} ${tam(o)} ${eu.r === i ? "marcada" : ""}" data-acao="agir" data-t="responder" data-v="${i}" aria-pressed="${eu.r === i}"><i>${eu.r === i ? "✔" : L[i]}</i><span>${R.esc(o)}</span><small>${t.join(", ")}</small></button>`; }).join("")}</div><p class="dica">${eu.r == null ? "Combine com a sua equipe e toque na resposta." : "Marcado! Você ainda pode trocar."} <b id="relogio"></b></p>`;
    }
  };
})();
