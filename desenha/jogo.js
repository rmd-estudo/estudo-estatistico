/* RMD Desenha, Irmão! — uma pessoa desenha no celular, o desenho aparece na TV e a turma adivinha. 30/12/2026. */
window.JOGO = (function () {
  const joga = (e) => e.jogadores.filter((j) => j.joga), adiv = (e) => joga(e).filter((j) => !j.desenha), falouEm = { t: 0 };
  const PUB = { criancas: "crianças", jovens: "jovens", adultos: "adultos", misto: "todas as idades" }, tam = (t) => t.length > 26 ? "pp" : t.length > 15 ? "p" : "";
  const ult = (e) => (e.palpites && e.palpites.length ? e.palpites[e.palpites.length - 1].i : 0), galeria = {}; let visto = 0;
  const lapis = (e, R) => { const tot = e.config.tempo + 3, f = R.falta() / 1000; return `<div class="lapis" aria-hidden="true"><i style="width:${Math.round(100 * f / tot)}%;animation-duration:${tot}s;animation-delay:-${Math.max(0, tot - f).toFixed(1)}s"></i></div>`; };
  const cabeca = (e, t) => `<div class="linha"><span class="ficha">Desenho ${e.rodada} de ${e.total}</span>${t || ""}</div>`;
  function notas(e, R) {
    const l = (e.palpites || []).slice(-8).reverse(), n = visto; visto = Math.max(visto, ult(e));
    return l.length ? `<div class="notas">${l.map((p) => `<div class="nota ${p.r} n${p.i % 4} ${p.i > n ? "nova" : ""}">${CENA.pessoa(p.nome)}<div><b>${R.esc(p.nome)}</b><span>${p.r === "certo" ? "Acertou! ✔" : R.esc(p.t)}</span>${p.r === "quente" ? "<em>Está quente!</em>" : ""}</div></div>`).join("")}</div>` : '<p class="vazio">Os palpites da turma aparecem aqui.</p>';
  }
  const papel = '<div class="papel"><i class="fita f1"></i><i class="fita f2"></i><div class="tela"></div></div>';
  async function pendura(corpo, e, R) { for (const d of corpo.querySelectorAll("[data-g]")) { const k = e.codigo + "/" + d.dataset.g; if (!galeria[k]) galeria[k] = QUADRO.miniatura(e.codigo, +d.dataset.g, R); const c = await galeria[k]; if (d.isConnected && !d.firstChild) d.appendChild(c); } }
  // maior quadro que cabe na parede com todos os desenhos à vista
  const cabe = (n) => { let m = 130; for (let c = 1; c <= n; c++) m = Math.max(m, Math.min((innerWidth - 90) / c - 22, (innerHeight - 320 - innerWidth * .035) / Math.ceil(n / c) - 58 - innerWidth * .022)); return Math.floor(m); };
  let RR = null;
  setInterval(() => { const e = RR && RR.agora(); if (!document.hidden && /^#sala\//.test(location.hash) && e && (e.estado === "desenho" || e.estado === "resposta")) QUADRO.buscar(); }, 500);
  document.addEventListener("submit", (ev) => { if (ev.target.id !== "fPalpite") return; ev.preventDefault(); const c = ev.target.p, v = c.value.trim(); if (v && RR) { RR.agir("palpite", v); c.focus(); } });
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-giz],[data-esp],[data-op]"); if (!b) return; const D = QUADRO.D;
    if (b.dataset.giz) D.cor = +b.dataset.giz; else if (b.dataset.esp) D.esp = +b.dataset.esp; else QUADRO.op([b.dataset.op]); marca();
  });
  const marca = () => { const D = QUADRO.D; document.querySelectorAll("[data-giz]").forEach((x) => x.setAttribute("aria-pressed", +x.dataset.giz === D.cor)); document.querySelectorAll("[data-esp]").forEach((x) => x.setAttribute("aria-pressed", +x.dataset.esp === D.esp)); };
  return {
    id: "desenha", versao: 1, video: false, /* trocar para true quando o vídeo estiver na pasta */ nome: "RMD Desenha, Irmão!", nomeCurto: "Desenha, Irmão!", titulo: "Desenha, <em>Irmão!</em>", frase: "Desenhe, adivinhe e dê risada", minimo: 3,
    erros: { ESPERE: "Calma! Espere um pouquinho para tentar de novo.", PALPITE: "Escreva o seu palpite.", PALAVRA: "Essa palavra não pode.", VOTO: "Escolha uma das opções.", GRANDE: "O desenho ficou grande demais." },
    resumo: "Uma pessoa desenha com o dedo no celular, o desenho aparece na TV na mesma hora, e a turma tenta adivinhar.",
    regras: ["Na sua vez, escolha uma das duas histórias que aparecem só no seu celular.", "Desenhe com o dedo. Não vale escrever letras nem números.", "Os outros olham para a TV e mandam o palpite pelo celular.", "Quem acerta primeiro ganha 5 pontos, o segundo ganha 4, o terceiro 3 e os outros 2.", "Quem desenhou ganha 1 ponto por pessoa que acertar, até 5.", "No final, a TV mostra a exposição com todos os desenhos."],
    opcoes: [
      { id: "publico", nome: "Quem vai jogar", padrao: "misto", ops: [["criancas", "Crianças"], ["jovens", "Jovens"], ["adultos", "Adultos"], ["misto", "Todo mundo junto"]] },
      { id: "parte", nome: "O que desenhar", padrao: "biblia", ops: [["biblia", "Bíblia toda"], ["at", "Antigo Testamento"], ["nt", "Novo Testamento"], ["igreja", "Vida na igreja"], ["tudo", "Bíblia e vida na igreja"]] },
      { id: "palpite", nome: "Como a turma adivinha", padrao: "escrever", ops: [["escrever", "Escrevendo no celular"], ["escolher", "Escolhendo entre 8 respostas"]], nota: "Para crianças que ainda não escrevem, use as 8 respostas." },
      { id: "qtd", nome: "Quantos desenhos", padrao: "v1", ops: [["v1", "Cada um desenha 1 vez"], ["v2", "Cada um desenha 2 vezes"], ["6", "6 desenhos"], ["10", "10 desenhos"]] },
      { id: "tempo", nome: "Tempo para desenhar", padrao: "90", ops: [["60", "1 minuto"], ["90", "1 min e meio"], ["120", "2 minutos"]] }],
    resumoSala: (e) => `Para ${PUB[e.config.publico]} · ${e.config.palpite === "escolher" ? "escolhendo a resposta" : "escrevendo o palpite"} · mínimo de 3 pessoas`,
    desenho: () => CENA.desenho,
    vibra: (e) => e.estado === "escolha" && e.eu.papel === "desenha" || e.estado === "desenho",
    avisaDez: (e) => e.estado === "desenho",
    auto: (e, falta, desde) => (e.estado === "escolha" && falta <= 0) || (e.estado === "desenho" && (falta <= 0 || (desde > 4000 && adiv(e).length > 0 && adiv(e).every((j) => j.feito)))),
    passo: (e, ant) => e.estado === "desenho" && ant.estado === "desenho" && ult(e) !== ult(ant) || e.estado === "escolha" && ant.estado === "escolha" && e.vez !== ant.vez,
    async aoMudar(e, ant, R) {
      const f = R.falar, mesmo = () => { const a = R.agora(); return a && a.estado === e.estado && a.rodada === e.rodada; };
      if (e.estado === "escolha") { if (ant.estado === "aberta") { await f("a-abertura", "Lápis na mão, pessoal!"); if (!mesmo()) return; } f(R.variar("a-vez", 4), "Olhem na tela quem vai desenhar agora!"); }
      else if (e.estado === "desenho") {
        if (ant.estado !== "desenho") { f(R.variar("a-valendo", 3), "Valendo!"); falouEm.t = Date.now(); return; }
        const p = e.palpites[e.palpites.length - 1], livre = Date.now() - falouEm.t > 4500 && R.falta() > 13000; if (!p) return;
        if (p.r === "certo") { R.efeitos.acerto(); if (livre) { falouEm.t = Date.now(); if (e.acertos.length === 1) f("a-certo-1", "Alguém já descobriu!"); else f("a-certo-" + (2 + e.acertos.length % 2), "Mais um que acertou!"); } }
        else { R.efeitos.pop(); if (p.r === "quente" && livre) { falouEm.t = Date.now() + 6000; f(R.variar("a-quente", 2), "Está quente!"); } }
      } else if (e.estado === "resposta") {
        const n = e.acertos.length, t = adiv(e).length; if (n) R.efeitos.festa(); else R.efeitos.triste();
        if (n < t && ant.estado === "desenho") { await f("a-tempo", "Acabou o tempo!"); if (!mesmo()) return; }
        await f("p" + String(e.resposta.id).padStart(3, "0"), "A resposta é: " + e.resposta.palavra); if (!mesmo()) return;
        if (!n) f(R.variar("a-ninguem", 2), "Ninguém descobriu!"); else if (n === t) f(R.variar("a-todos", 2), "Todo mundo acertou!");
      } else if (e.estado === "fim") { await f("a-fim", "Fim de jogo! E agora, a exposição de arte!"); R.efeitos.festa(); if (mesmo()) f("a-campeao", "Palmas para quem ganhou!"); }
    },
    tv(e, R) {
      RR = R; const esc = R.esc;
      if (e.estado === "escolha") { visto = 0; QUADRO.soltar(); return { html: `<div class="mesa vez">${cabeca(e)}<div class="cartaz"><div class="moldura">${CENA.pessoa(e.vez)}</div><div><p>Agora quem desenha é</p><h1 style="--n:${Math.max(6, e.vez.length)}">${esc(e.vez)}!</h1><p>Olhe o seu celular e escolha a história, sem contar para ninguém.</p></div></div></div>`, acoes: [{ c: "pular", t: "Passar a vez para outra pessoa", cls: "neutro" }] }; }
      if (e.estado === "fim") {
        const o = e.jogadores.slice().sort((a, b) => b.pontos - a.pontos), g = e.galeria, larg = cabe(g.length);
        return { html: `<div class="mesa expo"><div class="linha"><h1>Exposição da turma</h1></div><div class="pontuacao">${o.slice(0, 3).map((j) => `<div class="lugar p${o.findIndex((x) => x.pontos === j.pontos)}">${CENA.pessoa(j.nome)}<div><b>${o.findIndex((x) => x.pontos === j.pontos) + 1}º ${esc(j.nome)}</b><span>${R.vezes(j.pontos, "ponto", "pontos")}</span></div></div>`).join("")}</div><div class="parede" style="--w:${larg}px">${g.map((x) => `<figure><div class="quadrinho" data-g="${x.r}"></div><figcaption><b>${esc(x.palavra)}</b><span>por ${esc(x.nome)}</span></figcaption></figure>`).join("")}</div></div>`, acoes: [{ c: "zerar", t: "Jogar de novo", conf: "Começar outro jogo? Os desenhos desta exposição serão apagados." }] };
      }
      const n = adiv(e).length;
      if (e.estado === "desenho") return { html: `<div class="mesa dois">${papel}<div class="lado">${cabeca(e, `<span class="ficha hora"><span id="relogio" class="relogio"></span></span>`)}<h1>O que será?</h1><p class="quem">Quem desenha: <b>${esc(e.vez)}</b> · ${e.acertos.length} de ${n} ${n === 1 ? "acertou" : "acertaram"}</p>${notas(e, R)}${lapis(e, R)}</div></div>`, acoes: [{ c: "avancar", t: "Mostrar a resposta", cls: "neutro" }] };
      const o = e.jogadores.slice().sort((a, b) => b.pontos - a.pontos).slice(0, 8);
      return { html: `<div class="mesa dois">${papel}<div class="lado">${cabeca(e, e.resposta.ref ? `<span class="ficha ref">Leia em ${esc(e.resposta.ref)}</span>` : "")}<div class="resposta"><p>Era</p><h1 class="${tam(e.resposta.palavra)}">${esc(e.resposta.palavra)}</h1></div>
        <p class="quem">${e.acertos.length ? `Acertaram: <b>${e.acertos.map((a) => `${esc(a.nome)} (+${a.pontos})`).join(", ")}</b><br>${esc(e.vez)} ganhou ${R.vezes(Math.min(5, e.acertos.length), "ponto", "pontos")} pelo desenho.` : "Desta vez ninguém acertou."}</p><div class="placar"><h3>Pontos</h3>${R.placar(o)}</div></div></div>`,
        acoes: [{ c: "avancar", t: e.rodada >= e.total ? "Ver a exposição" : "Próximo artista" }, { c: "encerrar", t: "Encerrar", cls: "perigo", p: 1, conf: "Encerrar o jogo e ver a exposição?" }] };
    },
    depois(corpo) {
      const e = RR && RR.agora(); if (!e || !corpo) return; const t = corpo.querySelector(".tela"); if (t) { const c = QUADRO.assistir(e.codigo, e.rodada, RR); if (c.parentNode !== t) { t.appendChild(c); QUADRO.buscar(); } }
      if (e.estado === "aberta") Object.keys(galeria).forEach((k) => delete galeria[k]); else if (e.estado === "fim") pendura(corpo, e, RR);
    },
    celular(e, R) {
      RR = R; const eu = e.eu, esc = R.esc;
      if (eu.papel !== "desenha" || e.estado !== "desenho") QUADRO.D.id = "";
      if (e.estado === "escolha") return eu.papel === "desenha" ? `<h1 class="meio">É a sua vez!</h1><p class="meio">Só você vê. Escolha o que vai desenhar: <b id="relogio"></b></p><div class="escolhas">${eu.ops.map((o, i) => `<button class="nota n${i}" data-acao="agir" data-t="escolher" data-v="${i}"><b>${esc(o.palavra)}</b>${o.ref ? `<span>${esc(o.ref)}</span>` : ""}</button>`).join("")}</div><button class="btn cheio" style="margin-top:22px" data-acao="agir" data-t="passar">Prefiro não desenhar agora</button>`
        : `<div class="grande-cartao"><div class="moldura">${CENA.pessoa(e.vez)}</div><h1>${esc(e.vez)} vai desenhar</h1><p>Fique de olho na TV!</p></div>`;
      if (e.estado === "desenho" && eu.papel === "desenha") return `<div class="tarefa"><h1 class="${tam(eu.palavra)}">${esc(eu.palavra)}</h1><p>Não vale escrever letras nem números · <b id="relogio"></b></p></div><div class="tela"></div>
        <div class="gizes">${CENA.CORES.map((c, i) => `<button data-giz="${i}" aria-label="Cor ${CENA.NOMES[i]}">${CENA.giz(c)}</button>`).join("")}</div>
        <div class="ferramentas"><button class="fer" data-giz="8">Borracha</button>${[0, 1, 2].map((i) => `<button class="fer ponta" data-esp="${i}" aria-label="Traço ${["fino", "médio", "grosso"][i]}"><i style="--t:${[8, 16, 27][i]}px"></i></button>`).join("")}<button class="fer" data-op="u">Desfazer</button><button class="fer" data-op="l">Limpar</button></div><p class="meio" id="acertos"></p>`;
      if (e.estado === "desenho") {
        if (eu.feito) return `<div class="grande-cartao ganhou"><h1>Você acertou!</h1><p>Não conte para ninguém. Deixe os outros adivinharem!</p><p id="acertos"></p></div>`;
        return `<h1 class="meio">O que será?</h1><p class="meio">Olhe para a TV e mande o seu palpite · <b id="relogio"></b></p>${eu.alt ? `<div class="alternativas">${eu.alt.map((a) => `<button class="btn" data-acao="agir" data-t="palpite" data-v="${esc(a)}">${esc(a)}</button>`).join("")}</div>` : `<form id="fPalpite" class="card"><input name="p" maxlength="40" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="Escreva o seu palpite" aria-label="Seu palpite"><button class="btn rosa cheio grande" type="submit">Mandar</button></form>`}<div id="retorno" role="status"></div>`;
      }
      if (e.estado === "resposta") { const a = e.acertos.find((x) => x.nome === eu.nome), d = eu.papel === "desenha"; return `<div class="grande-cartao ${a || d && e.acertos.length ? "ganhou" : ""}"><p>Era</p><h1>${esc(e.resposta.palavra)}</h1>${e.resposta.ref ? `<p>Leia em <b>${esc(e.resposta.ref)}</b></p>` : ""}<h2>${d ? (e.acertos.length ? `Seu desenho valeu ${R.vezes(Math.min(5, e.acertos.length), "ponto", "pontos")}!` : "Ninguém adivinhou, mas valeu a arte!") : a ? `Você ganhou ${a.pontos} pontos!` : "Na próxima você pega!"}</h2><p>Você tem <b>${R.vezes(eu.pontos, "ponto", "pontos")}</b></p></div>`; }
      const o = e.jogadores.filter((j) => j.pontos > eu.pontos).length + 1; return `<div class="grande-cartao ${o === 1 ? "ganhou" : ""}"><h1>${o === 1 ? "Você ganhou!" : `Você ficou em ${o}º lugar`}</h1><p>com <b>${R.vezes(eu.pontos, "ponto", "pontos")}</b></p><p>Olhe para a TV: a exposição da turma está lá!</p></div>`;
    },
    depoisCel(e, R) {
      const t = document.querySelector("#corpo .tela"), n = adiv(e).length, a = document.querySelector("#acertos");
      if (t && e.eu.papel === "desenha") { const k = R.chave(), c = QUADRO.desenhar(k.cod, k.tok, e.rodada, R); if (c.parentNode !== t) { t.appendChild(c); marca(); } }
      if (a) a.textContent = `${(e.acertos || []).length} de ${n} ${n === 1 ? "pessoa acertou" : "já acertaram"}`;
    },
    respondeu(t, v, z, R) {
      if (t !== "palpite" || !z) return; const b = document.querySelector("#retorno"), f = document.querySelector("#fPalpite"); if (f) f.p.value = ""; if (!b) return;
      b.innerHTML = `<div class="nota ${z.r}"><b>${R.esc(v)}</b><span>${z.r === "quente" ? "Está quente! Continue tentando." : z.r === "certo" ? "Acertou!" : "Não é isso. Tente de novo!"}</span></div>`;
      const l = document.querySelectorAll(".alternativas .btn"); if (l.length && z.r !== "certo") { l.forEach((x) => { if (x.dataset.v === v) x.classList.add("errada"); x.disabled = true; }); setTimeout(() => l.forEach((x) => { if (!x.classList.contains("errada")) x.disabled = false; }), 6100); }
    }
  };
})();
