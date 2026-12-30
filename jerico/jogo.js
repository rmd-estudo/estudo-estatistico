/* RMD Muralhas de Jericó — a turma inteira contra o muro: sete voltas de versículos e o grito final. 30/12/2026. */
window.JOGO = (function () {
  const joga = (e) => e.jogadores.filter((j) => j.joga), prontos = (e) => joga(e).filter((j) => j.feito).length, L = ["A", "B", "C"];
  const PUB = { criancas: "crianças", jovens: "jovens", adultos: "adultos", misto: "todas as idades" }, MURO = { facil: "muro fácil", normal: "muro normal", dificil: "muro difícil" };
  const tropa = (e, R) => { const l = (joga(e).length ? joga(e) : e.jogadores).slice(0, 14); return `<div class="tropa ${e.estado}">${l.map((j, i) => `<figure class="${j.ok ? "ok" : ""}" style="--a:${i * .13}s">${CENA.pessoa(j.nome)}<figcaption>${R.esc(j.nome)}</figcaption></figure>`).join("")}</div>`; };
  const voltas = (e) => `<div class="voltas" role="img" aria-label="Volta ${e.rodada} de 7">${[1, 2, 3, 4, 5, 6, 7].map((i) => `<i class="${i < e.rodada ? "foi" : i === e.rodada ? "agora" : ""}">${i}</i>`).join("")}</div>`;
  const melhores = (e, R) => { const l = e.jogadores.slice().sort((a, b) => b.pontos - a.pontos).filter((j) => j.pontos).slice(0, 5); return l.length ? `<p>Quem mais acertou: <b>${l.map((j) => `${R.esc(j.nome)} (${j.pontos})`).join(", ")}</b></p>` : ""; };
  const G = { n: 0, env: 0, chave: "", t: 0 }; let RR = null;
  document.addEventListener("pointerdown", (ev) => { const b = ev.target.closest(".gritar"); if (!b) return; ev.preventDefault(); G.n++; const c = document.querySelector("#gritos"); if (c) c.textContent = G.n; b.classList.remove("bate"); void b.offsetWidth; b.classList.add("bate"); if (navigator.vibrate) navigator.vibrate(18); });
  document.addEventListener("keydown", (ev) => { if (ev.repeat && ev.target.closest && ev.target.closest(".gritar")) ev.preventDefault(); });
  document.addEventListener("click", (ev) => { const b = ev.target.closest(".gritar"); if (b && ev.detail === 0) { G.n++; const c = document.querySelector("#gritos"); if (c) c.textContent = G.n; } }); // teclado
  setInterval(async () => { if (!RR || G.n === G.env || G.ind || !document.querySelector(".gritar")) return; G.ind = true; const n = Math.min(200, G.n), k = RR.chave(); try { await RR.rpc("jerico_agir", { p_token: k.tok, p_tipo: "gritar", p_valor: String(n) }); G.env = G.n; } catch (x) {} G.ind = false; }, 600);
  return {
    id: "jerico", versao: 1, video: false, /* trocar para true quando o vídeo estiver na pasta */ nome: "RMD Muralhas de Jericó", nomeCurto: "Muralhas de Jericó", titulo: "Muralhas de <em>Jericó</em>", frase: "A turma toda contra o muro", minimo: 2,
    erros: { VOTO: "Escolha uma das palavras." },
    resumo: "Aqui ninguém joga contra ninguém: é a turma inteira contra o muro. São sete voltas completando versículos, e no final todo mundo grita.",
    regras: ["Em cada volta, a TV mostra um versículo sem a última parte.", "Cada um escolhe no celular como ele termina.", "Quanto mais gente acertar, mais blocos caem.", "Depois da sétima volta, vem o grito: toquem no botão o mais rápido que puderem!", "Se a força do muro chegar a zero, a turma inteira vence."],
    opcoes: [
      { id: "publico", nome: "Quem vai jogar", padrao: "misto", ops: [["criancas", "Crianças"], ["jovens", "Jovens"], ["adultos", "Adultos"], ["misto", "Todo mundo junto"]] },
      { id: "muro", nome: "Força do muro", padrao: "normal", ops: [["facil", "Fácil"], ["normal", "Normal"], ["dificil", "Difícil"]] },
      { id: "tempo", nome: "Tempo para responder", padrao: "18", ops: [["12", "Rápido"], ["18", "Normal"], ["25", "Com calma"]] }],
    resumoSala: (e) => `7 voltas · ${MURO[e.config.muro]} · para ${PUB[e.config.publico]}`, desenho: () => CENA.desenho,
    vibra: (e) => e.estado === "volta" || e.estado === "grito", avisaDez: () => false,
    auto: (e, falta, desde) => (e.estado === "volta" && (falta <= 0 || (desde > 6000 && joga(e).length > 0 && prontos(e) === joga(e).length))) || (e.estado === "grito" && falta <= 0),
    async aoMudar(e, ant, R) {
      const f = R.falar, r = e.rodada, ainda = () => { const a = R.agora(); return a && a.estado === e.estado && a.rodada === r; };
      if (e.estado === "volta") { if (r === 1) await f("a-abertura", "Atenção, turma! Trombetas na mão! Vamos dar sete voltas!"); else if (r === 7) await f("a-setima", "Sétima volta! É agora ou nunca!"); if (ainda()) f("p" + String(e.verso.id).padStart(3, "0"), e.verso.texto.replace("…", "")); }
      else if (e.estado === "golpe") { const n = joga(e).filter((j) => j.ok).length; if (n) R.efeitos.queda(); else R.efeitos.triste(); f(n === joga(e).length ? R.variar("a-todos", 2) : n ? R.variar("a-caiu", 3) : "a-nada", n === joga(e).length ? "Todo mundo acertou! Que pancada no muro!" : n ? "Olha os blocos caindo!" : "O muro nem tremeu!"); }
      else if (e.estado === "grito") f("a-grito", "Agora, gritem! Toquem no celular o mais rápido que puderem!");
      else if (e.estado === "fim") { if (e.venceu) { R.efeitos.queda(); R.efeitos.festa(); f("a-vitoria", "O muro caiu! A vitória é da turma inteira!"); } else { R.efeitos.triste(); f("a-derrota", "O muro ficou de pé desta vez. Vamos tentar de novo?"); } }
    },
    tv(e, R) {
      const v = e.verso, muro = `<div class="cenario">${CENA.muro(e.forca, e.estado === "golpe" || e.estado === "fim" ? e.dano : 0)}${tropa(e, R)}</div>`;
      if (e.estado === "fim") return { html: `<div class="jogo fim ${e.venceu ? "venceu" : ""}">${CENA.barra(e.forca, 0)}<div class="caixa"><h1>${e.venceu ? "O MURO CAIU!" : "O MURO NÃO CAIU!"}</h1><p>${e.venceu ? "A vitória é da turma inteira. Leiam em <b>Josué 6:20</b>" : `${e.forca <= 20 ? "Faltou pouco: sobraram" : "Sobraram"} ${e.forca}% do muro. Tentem outra vez!`}</p>${melhores(e, R)}</div>${muro}</div>`, acoes: [{ c: "zerar", t: "Jogar de novo" }] };
      if (e.estado === "grito") return { html: `<div class="jogo grito">${CENA.barra(e.forca, 0)}<div class="caixa"><h1>GRITEM!</h1><p>Toquem no botão do celular o mais rápido que puderem!</p><div class="relogio" id="relogio"></div></div>${muro}</div>`, acoes: [] };
      const ab = e.estado === "golpe", n = joga(e).length, c = joga(e).filter((j) => j.ok).length;
      return { html: `<div class="jogo">${CENA.barra(e.forca, ab ? e.dano : 0)}${voltas(e)}<div class="caixa"><p class="olho">${ab ? `Leiam em ${R.esc(v.ref)}` : "Como termina o versículo?"}</p><h1 class="${v.texto.length > 56 ? "longa" : ""}">“${ab ? R.esc(v.texto.replace("…", " ")) + `<em>${R.esc(v.certa)}</em>` : R.esc(v.texto)}”</h1></div>
        ${ab ? `<p class="placa">${c === n ? "Todos acertaram!" : `${c} de ${n} ${c === 1 ? "acertou" : "acertaram"}.`} O muro perdeu <b>${e.dano}%</b>.</p>` : `<div class="ops">${v.opcoes.map((o, i) => `<div class="opx o${i}"><i>${L[i]}</i>${R.esc(o)}</div>`).join("")}</div>`}${muro}<p class="rel">${ab ? "" : `<b id="relogio"></b> · ${prontos(e)} de ${n} ${n === 1 ? "respondeu" : "responderam"}`}</p></div>`,
        acoes: ab ? [{ c: "avancar", t: e.rodada >= 7 ? "Hora do grito!" : "Próxima volta" }, { c: "encerrar", t: "Encerrar", cls: "perigo", p: 1, conf: "Encerrar o jogo agora?" }] : [{ c: "avancar", t: "Mostrar a resposta", cls: "neutro" }] };
    },
    celular(e, R) {
      RR = R; const eu = e.eu, v = e.verso, ch = e.codigo + e.rodada; if (e.estado !== "grito") Object.assign(G, { n: 0, env: 0, chave: ch });
      if (e.estado === "grito") return `<div class="caixa"><h1>GRITEM!</h1><p>Toque sem parar! <b id="relogio"></b></p></div><button class="gritar" type="button"><b id="gritos">0</b><span>AAAAH!</span></button>`;
      if (e.estado === "fim") return `<div class="caixa ${e.venceu ? "boa" : ""}"><h1>${e.venceu ? "O MURO CAIU!" : "O MURO NÃO CAIU!"}</h1><p>${e.venceu ? "A turma inteira venceu!" : `Sobraram ${e.forca}% do muro.`}</p><p>Você acertou <b>${eu.pontos} de 7</b>.</p></div>`;
      if (e.estado === "golpe") { const ok = eu.r === v.certa; return `${CENA.barra(e.forca, e.dano)}<div class="caixa ${ok ? "boa" : ""}"><h1>${ok ? "ACERTOU!" : eu.feito ? "ERROU!" : "FALTOU TOCAR!"}</h1><p>“${R.esc(v.texto.replace("…", " "))}<em>${R.esc(v.certa)}</em>”</p><p>Leia em <b>${R.esc(v.ref)}</b></p><p>A turma derrubou <b>${e.dano}%</b> do muro.</p></div>`; }
      return `<h2 class="vt">VOLTA ${e.rodada} DE 7</h2><div class="caixa"><h1 class="verso ${v.texto.length > 46 ? "longa" : ""}">“${R.esc(v.texto)}”</h1></div><div class="ops-cel">${v.opcoes.map((o, i) => `<button class="op o${i} ${eu.r === o ? "marcada" : ""}" data-acao="agir" data-t="responder" data-v="${R.esc(o)}" aria-pressed="${eu.r === o}">${R.esc(o)}</button>`).join("")}</div><p class="dica">${eu.r ? "Marcado! Dá para trocar." : "Cada acerto derruba um pedaço do muro!"} <b id="relogio"></b></p>`;
    }
  };
})();
