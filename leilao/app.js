/* RMD Leilão Maluco — a TV mostra a caixa surpresa e cada pessoa dá o lance no próprio celular.
   Banco: Supabase beta-cloud (funções leilao_*). 30/12/2026. */
(function () {
  "use strict";
  const API = { url: "https://cxzzutbijljjteapowuv.supabase.co", chave: "sb_publishable_aMDO3LAivnM7dSonKxzOKg_3eLGaNwy" };
  const VERSAO = 1, SUSPENSE = 3600; // tempo entre "vendido" e a caixa abrir
  const $ = (s, r) => (r || document).querySelector(s);
  const app = $("#app");
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const din = (v) => "M$ " + Number(v || 0).toLocaleString("pt-BR");
  const TURMAS = { adulto: "Só adultos", jovem: "Só jovens e adolescentes", misto: "Misto (todo mundo junto)" };
  const ROTULO = { premio: "É prêmio!", mico: "Deu mico!", virada: "Virada!" };
  const ERROS = {
    SALA_NAO_EXISTE: "Esse leilão não existe ou já foi apagado. Confira o código.", SALA_CHEIA: "A sala está cheia.", NOME: "Digite o seu nome.", MUITAS_SALAS: "Muitas salas criadas agora. Tente daqui a pouco.",
    SO_QUEM_CRIOU: "Só quem criou o leilão pode fazer isso.", POUCA_GENTE: "Precisa de pelo menos 2 pessoas para começar.", JA_COMECOU: "O leilão já começou.", JA_FECHOU: "Tarde demais: essa caixa já foi fechada.",
    JA_E_SEU: "O maior lance já é seu!", LANCE_BAIXO: "Alguém deu um lance maior antes. Tente de novo!", SEM_DINHEIRO: "Você não tem esse dinheiro.", MICO_PENDENTE: "Primeiro diga se a pessoa cumpriu o mico."
  };
  function ler(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  const cfg = () => ler("leilao_cfg") || {};
  function aviso(t) { const a = $("#aviso"); a.textContent = t; a.classList.add("ver"); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove("ver"), 2800); }
  async function rpc(nome, args) {
    let r;
    try { r = await fetch(`${API.url}/rest/v1/rpc/${nome}`, { method: "POST", cache: "no-store", headers: { apikey: API.chave, Authorization: "Bearer " + API.chave, "Content-Type": "application/json" }, body: JSON.stringify(args || {}) }); }
    catch (e) { const x = new Error("Sem internet agora."); x.cod = "NET"; throw x; }
    const txt = await r.text(); let j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) {}
    if (!r.ok) { const cod = (j && j.message) || ""; const x = new Error(ERROS[cod] || "Não deu certo agora. Tente de novo."); x.cod = cod; throw x; }
    return j;
  }

  // ---------------- tela cheia
  const instalado = () => matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true;
  const podeTelaCheia = () => !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  const emTelaCheia = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function entrarTelaCheia() { const d = document.documentElement; try { const p = (d.requestFullscreen || d.webkitRequestFullscreen).call(d, { navigationUI: "hide" }); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  document.addEventListener("pointerdown", function primeira() {
    document.removeEventListener("pointerdown", primeira, true);
    if (!instalado() && cfg().telaCheia !== false && podeTelaCheia() && !emTelaCheia()) entrarTelaCheia();
  }, true);
  document.addEventListener("fullscreenchange", () => { const b = $("[data-acao=telaCheia]"); if (b) b.textContent = emTelaCheia() ? "⤡" : "⛶"; });
  function topo(sub, voltar) {
    return `<header class="topo">${voltar ? `<a class="ico-btn" href="${voltar}" aria-label="Voltar">←</a>` : ""}<img src="icones/icone-192.png" alt="">
      <div class="nomes"><b>${esc(cfg().empresa || "RMD Leilão Maluco")}</b><span>${esc(sub || "Caixas surpresa e muita risada")}</span></div>
      ${instalado() ? "" : `<button class="ico-btn" data-acao="telaCheia" aria-label="Tela cheia ou mostrar o navegador">${emTelaCheia() ? "⤡" : "⛶"}</button>`}
      <a class="ico-btn" href="#ajustes" aria-label="Ajustes">⚙️</a></header>`;
  }
  const CAIXA = (cls) => `<svg class="caixa-svg ${cls || ""}" viewBox="0 0 250 240" role="img" aria-label="Caixa surpresa fechada"><ellipse cx="125" cy="226" rx="100" ry="10" fill="#05020F" opacity=".5"/><rect x="32" y="98" width="186" height="126" rx="14" fill="#8B3DFF"/><rect x="18" y="68" width="214" height="44" rx="12" fill="#FF4FD8"/><rect x="107" y="68" width="36" height="156" fill="#FFD84F"/><path d="M125 68C88 8 40 26 58 52 68 66 104 68 125 68Z" fill="#FFD84F"/><path d="M125 68C162 8 210 26 192 52 182 66 146 68 125 68Z" fill="#FFD84F"/><circle cx="125" cy="66" r="13" fill="#FF8A3D"/><text x="70" y="182" fill="#fff" text-anchor="middle">?</text><text x="181" y="182" fill="#fff" text-anchor="middle">?</text></svg>`;
  const CAIXA_ABERTA = '<svg viewBox="0 0 200 110" aria-hidden="true"><path d="M20 26 0 6 68 0 82 26Z" fill="#C93BAA"/><path d="M180 26 200 6 132 0 118 26Z" fill="#C93BAA"/><rect x="20" y="22" width="160" height="86" rx="12" fill="#8B3DFF"/><rect x="86" y="22" width="28" height="86" fill="#FFD84F"/></svg>';

  // ---------------- telas simples
  function telaInicio() {
    const meus = (ler("leilao_host_lista") || []).filter((h) => Date.now() - h.em < 3 * 86400000);
    app.innerHTML = `${topo()}
    <section class="heroi">${CAIXA()}<h1>Leilão <em>Maluco</em></h1><p class="suave">A caixa está fechada e só tem uma dica. Pode ser prêmio, virada ou mico. Quem dá mais?</p></section>
    <div class="menu-inicio">
      <button class="opcao" data-acao="ir" data-h="#criar"><span class="ic">📺</span><b>Começar um leilão</b><span>Este aparelho vira a tela da turma: ligue na TV e no alto-falante.</span></button>
      <button class="opcao" data-acao="ir" data-h="#entrar"><span class="ic">🙋</span><b>Entrar num leilão</b><span>Leia o QR Code com a câmera do celular ou digite o código da sala.</span></button>
    </div>
    <div class="card"><h3>Como se joga</h3><p class="suave">1. Todo mundo começa com M$ 1.000 de mentira.<br>2. Aparece uma caixa com uma dica. Dê o seu lance no celular.<br>3. Quem levar abre a caixa: prêmio vale dinheiro no final, virada muda o jogo e mico tem que cumprir.<br>4. Cumpriu o mico, ganha dinheiro de volta. No fim, vence a maior fortuna.</p></div>
    ${meus.length ? `<div class="card"><h3>Seus leilões abertos</h3>${meus.map((h) => `<a class="btn cheio" style="margin-top:10px" href="#sala/${h.codigo}">Sala ${esc(h.codigo)}${h.nome ? " · " + esc(h.nome) : ""}</a>`).join("")}</div>` : ""}
    <div class="rodape-rmd">RMD Leilão Maluco · sistema RMD · versão ${VERSAO}</div>`;
  }
  const chave = (id, txt, on) => `<label style="display:flex;gap:12px;align-items:center;margin-top:12px;font-weight:600"><input type="checkbox" id="${id}" ${on ? "checked" : ""} style="width:22px;height:22px;accent-color:#FF4FD8"> ${txt}</label>`;
  function telaAjustes() {
    const c = cfg();
    app.innerHTML = `${topo("Ajustes", "#inicio")}<h1 style="margin-top:6px">Ajustes</h1>
    <div class="card"><h3>Aparência</h3><div class="pilulas" style="margin-top:12px">${[["escuro", "Escuro"], ["medio", "Médio"], ["claro", "Claro"]].map(([k, n]) => `<button class="pilula" data-acao="tema" data-t="${k}" aria-pressed="${(c.tema || "escuro") === k}">${n}</button>`).join("")}</div></div>
    <div class="card"><h3>Nome da empresa ou do evento</h3><label class="campo">Aparece no alto de todas as telas<input id="cfgEmpresa" maxlength="50" value="${esc(c.empresa || "")}" placeholder="Ex.: Noite da família"></label></div>
    <div class="card"><h3>Som e tela</h3>${chave("cfgVoz", "Voz do leiloeiro (no aparelho da turma)", c.voz !== false)}${chave("cfgEfeitos", "Efeitos: tambor, martelo e festa", c.efeitos !== false)}${chave("cfgZoeira", "Brincadeiras com o nome de quem está jogando", c.brincadeiras !== false)}${chave("cfgTela", "Abrir em tela cheia", c.telaCheia !== false)}</div>
    <button class="btn rosa cheio grande" style="margin-top:16px" data-acao="salvar">Salvar os ajustes</button>
    <div class="rodape-rmd">RMD Leilão Maluco · versão ${VERSAO}</div>`;
  }
  const pilulas = (id, op, sel) => `<div class="pilulas" id="${id}">${op.map(([k, n]) => `<button type="button" class="pilula" data-p="${k}" aria-pressed="${k === sel}">${n}</button>`).join("")}</div>`;
  function telaCriar() {
    app.innerHTML = `${topo("Novo leilão", "#inicio")}<h1 style="margin-top:6px">Começar um leilão</h1>
    <form class="card" id="fCriar">
      <div class="campo">Quem vai jogar${pilulas("publico", Object.entries(TURMAS), ler("leilao_publico") || "misto")}<span class="mini suave">Os micos mudam conforme a turma. Todos são leves.</span></div>
      <div class="campo">Quantas caixas${pilulas("qtd", [["6", "6 · rapidinho"], ["10", "10"], ["12", "12"], ["16", "16"], ["20", "20 · noite toda"]], "12")}</div>
      <div class="campo">Tempo depois de cada lance${pilulas("tempo", [["7", "7 s · correria"], ["10", "10 s"], ["15", "15 s · com calma"]], "10")}</div>
      <label class="campo">Nome da noite (opcional)<input name="nome" maxlength="60" placeholder="Ex.: Leilão da família"></label>
      <button class="btn rosa cheio grande" style="margin-top:16px" type="submit">Criar e mostrar o QR Code</button>
      <p class="mini" id="erro" style="color:var(--perigo)"></p></form>`;
    app.querySelectorAll(".pilulas").forEach((g) => g.addEventListener("click", (ev) => { const b = ev.target.closest("[data-p]"); if (b) g.querySelectorAll("[data-p]").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
    const val = (id) => $(`#${id} [aria-pressed=true]`).dataset.p;
    $("#fCriar").addEventListener("submit", async (ev) => {
      ev.preventDefault(); const f = ev.target, bt = f.querySelector("[type=submit]"); bt.disabled = true;
      try {
        gravar("leilao_publico", val("publico"));
        const r = await rpc("leilao_criar", { p_nome: f.nome.value, p_publico: val("publico"), p_qtd: +val("qtd"), p_tempo: +val("tempo") });
        const l = (ler("leilao_host_lista") || []).filter((h) => Date.now() - h.em < 3 * 86400000); l.unshift({ codigo: r.codigo, host: r.host, nome: f.nome.value.trim(), em: Date.now() }); gravar("leilao_host_lista", l.slice(0, 10));
        location.hash = "#sala/" + r.codigo;
      } catch (e) { $("#erro").textContent = e.message; bt.disabled = false; }
    });
  }
  function telaEntrar(cod, msg) {
    app.innerHTML = `${topo("Entrar no leilão", "#inicio")}<h1 style="margin-top:6px">Entrar num leilão</h1>
    <form class="card" id="fEntrar"><p class="suave" style="margin:0">Digite o código que aparece na tela da turma e o seu nome.</p>
      <label class="campo">Código da sala<input name="cod" maxlength="5" autocapitalize="characters" autocomplete="off" value="${esc(cod || "")}" placeholder="Ex.: K7QPX" style="letter-spacing:.2em;text-transform:uppercase"></label>
      <label class="campo">Seu nome<input name="nome" maxlength="24" autocomplete="given-name" value="${esc(ler("leilao_nome") || "")}" required></label>
      <button class="btn ciano cheio grande" style="margin-top:16px" type="submit">Entrar com M$ 1.000 no bolso</button>
      <p class="mini" id="erro" style="color:var(--perigo)">${esc(msg || "")}</p></form>`;
    $("#fEntrar").addEventListener("submit", async (ev) => {
      ev.preventDefault(); const f = ev.target, bt = f.querySelector("button"); bt.disabled = true;
      try {
        const r = await rpc("leilao_entrar", { p_codigo: f.cod.value.trim().toUpperCase(), p_nome: f.nome.value });
        gravar("leilao_nome", f.nome.value.trim()); gravar("leilao_jog_" + r.sala, { token: r.token, nome: r.nome });
        if (location.hash === "#jogar/" + r.sala) render(); else location.hash = "#jogar/" + r.sala;
      } catch (e) { $("#erro").textContent = e.message; bt.disabled = false; }
    });
  }
  const linkSala = (cod) => location.origin + location.pathname + "?sala=" + cod;

  // ---------------- tela da turma (TV)
  const H = { cod: null, host: null, est: null, fim: 0, chamou: 0, fechando: false, aberta: null, frase: "", ocupado: false, sacos: {}, lendo: false, trocas: 0 };
  const hostDe = (cod) => (ler("leilao_host_lista") || []).find((h) => h.codigo === cod);
  const naSala = () => /^#sala\//.test(location.hash);
  async function telaSala(cod) {
    const h = hostDe(cod); if (!h) { location.hash = "#jogar/" + cod; return; }
    Object.assign(H, { cod, host: h.host, est: null, fim: 0, chamou: 0, fechando: false, aberta: null, frase: "", ocupado: false, trocas: 0 });
    app.innerHTML = `${topo("Tela da turma · sala " + cod, "#inicio")}<div id="corpo"><p class="suave">Carregando…</p></div><div id="barra"></div>`;
    ["uma", "duas", "vendido", "ninguem"].forEach((x, i) => setTimeout(() => preparar("fixa", x), i * 400));
    await lerSala();
  }
  function tirar(tipo) {
    const L = (window.FRASES || {})[tipo] || []; let s = H.sacos[tipo] || [];
    if (!s.length) s = L.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    H.sacos[tipo] = s; return s.pop() || "";
  }
  function criarFrase(tipo, n, v) {
    if (cfg().brincadeiras === false || !H.est) return null;
    const outros = H.est.jogadores.filter((j) => j.nome !== n), m = outros.length ? outros[Math.floor(Math.random() * outros.length)].nome : "a turma";
    const t = tirar(tipo); if (!t) return null; const d = { n: n || "", m, v: din(v) };
    return { html: esc(t).replace(/\{([nmv])\}/g, (_, k) => `<b>${esc(d[k])}</b>`), texto: t.replace(/\{([nmv])\}/g, (_, k) => k === "v" ? Number(v || 0) + " malucos" : d[k]) };
  }
  const faixaFrase = () => `<div class="zoeira ${H.frase ? "" : "esconde"}" id="zoeira" aria-live="off"><p>${H.frase}</p></div>`;
  function porFrase(f) { if (!f) return; H.frase = f.html; const z = $("#zoeira"); if (z) { z.innerHTML = `<p>${f.html}</p>`; z.classList.remove("esconde"); } }

  async function lerSala() {
    if (!H.cod || !naSala() || H.lendo) return; H.lendo = true;
    try {
      const t0 = Date.now(), e = await rpc("leilao_estado", { p_codigo: H.cod }), ant = H.est;
      if (!e) { app.innerHTML = `${topo("", "#inicio")}<div class="faixa alerta">Essa sala não existe mais.</div>`; H.cod = null; return; }
      H.est = e; if (e.estado === "leilao") H.fim = (t0 + Date.now()) / 2 + e.falta_ms;
      if (ant && ant.versao === e.versao) return;
      const caixaNova = e.estado === "leilao" && (!ant || ant.atual !== e.atual || ant.estado !== "leilao");
      if (caixaNova) { H.chamou = 0; H.fechando = false; H.aberta = null; H.frase = ""; H.trocas = 0; if (ant) anunciarCaixa(e); }
      else if (e.estado === "leilao" && ant && e.lance > ant.lance) { H.chamou = 0; H.fechando = false; pop(); if (Math.random() < .55) porFrase(criarFrase("lance", e.lider, e.lance)); }
      if (e.estado === "leilao") { preparar("revela", e.atual); if (e.atual < e.qtd) preparar("dica", e.atual + 1); }
      else if (e.estado === "aberta") preparar("dica", 1);
      if (e.estado === "revelada" && H.aberta === null) { H.aberta = e.atual; if (ant && ant.estado === "leilao") { abrirCaixa(e); return; } }
      if (e.estado === "fim" && ant && ant.estado !== "fim") { const v = e.jogadores[0]; confete(); fanfarra(); if (v) { const f = criarFrase("fim", v.nome); porFrase(f); falarLivre(f, 60000); } }
      if (e.estado === "aberta") H.frase = "";
      if (!H.ocupado) desenharSala();
    } catch (x) { if (x.cod !== "NET") aviso(x.message); } finally { H.lendo = false; }
  }
  async function anunciarCaixa(e) { bater(); await espera(500); if (H.est && H.est.atual === e.atual && H.est.estado === "leilao") falar("dica", e.atual, `Caixa número ${e.atual}. A dica é: ${e.dica}`); }
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  async function abrirCaixa(e) {
    H.ocupado = true; const r = e.resultado, cod = H.cod;
    const c = $("#chamada"); if (c) { c.textContent = r.ninguem ? "Ninguém quis…" : "Vendido!"; c.classList.remove("calma"); }
    const s = $(".caixa-svg"); if (s) s.classList.add("agita");
    bater(); falar("fixa", r.ninguem ? "ninguem" : "vendido", r.ninguem ? "Ninguém quis! Então vamos ver o que era." : "Vendido! Vamos abrir a caixa!");
    await espera(1500); tambor(1.8); await espera(SUSPENSE - 1500);
    H.ocupado = false; if (H.cod !== cod || !naSala()) return;
    const f = criarFrase(r.ninguem ? "ninguem" : r.tipo, r.dono, r.pago); H.frase = f ? f.html : "";
    desenharSala(); prato(); if (!r.ninguem && r.tipo === "premio") { confete(); fanfarra(); }
    await espera(700); await falar("revela", e.atual, `${ROTULO[r.tipo]} ${r.titulo}. ${r.detalhe}`);
    if (!r.ninguem && H.est && H.est.atual === e.atual) falarLivre(f, 40000, () => H.est && H.est.estado === "revelada" && H.est.atual === e.atual);
  }
  const vezes = (n, a, b) => n + " " + (n === 1 ? a : b);
  function resultadoHtml(r) {
    const sit = r.situacao === "cumpriu" ? `Cumpriu o mico e ganhou ${din(r.valor)}!` : r.situacao === "fugiu" ? "Não cumpriu: ficou sem o dinheiro de volta." : "";
    return `<div class="aberta-caixa ${r.tipo}"><div class="surpresa"><div class="coisa" aria-hidden="true">${esc(r.icone)}</div>${CAIXA_ABERTA}</div>
      <div><span class="selo">${r.ninguem ? "Ninguém quis… e era:" : ROTULO[r.tipo]}</span><h2>${esc(r.titulo)}</h2><p>${esc(r.detalhe)}</p>
      <p class="extra">${r.ninguem ? "" : r.tipo === "mico" ? sit || `Quem cumprir ganha ${din(r.valor)}.` : r.tipo === "premio" ? `Vale ${din(r.valor)} no final.` : esc(r.extra || "")}</p></div></div>`;
  }
  function podio(e) {
    const js = e.jogadores.slice().sort((a, b) => b.total - a.total), meda = ["🥇", "🥈", "🥉"];
    const pos = (j) => js.findIndex((x) => x.total === j.total);
    return `<div class="podio">${js.slice(0, 3).map((j) => `<div class="lugar"><span style="font-size:46px">${meda[pos(j)]}</span><b>${esc(j.nome)}</b><span class="suave">${din(j.total)}</span></div>`).join("")}</div>
      <div class="card"><h3>Fortuna final (dinheiro + prêmios)</h3><div class="saldos" style="margin-top:10px">${js.map((j) => `<div class="saldo"><span>${pos(j) + 1}º ${esc(j.nome)}</span><b>${din(j.total)}</b></div>`).join("")}</div></div>`;
  }
  function desenharSala() {
    const e = H.est, corpo = $("#corpo"), barra = $("#barra"); if (!e || !corpo) return;
    document.body.classList.toggle("tela-sala", e.estado === "aberta"); document.body.classList.toggle("tela-palco", e.estado !== "aberta");
    const acoes = (h, cls) => { barra.innerHTML = h ? `<div class="barra-acoes ${cls || ""}"><div>${h}</div></div>` : ""; };
    if (e.estado === "aberta") {
      corpo.innerHTML = `<h1 style="margin-top:6px">${esc(e.nome || "Leilão Maluco")}: chamem a turma!</h1>
        <div class="card qr-caixa"><div><div class="qr" id="qr"></div></div><div><p class="suave" style="margin:0">Aponte a <b>câmera do celular</b> para o QR Code, ou entre no jogo e digite:</p>
          <div class="codigo-sala">${esc(e.codigo)}</div><p class="mini suave">${esc(TURMAS[e.publico])} · ${e.qtd} caixas · todos começam com ${din(e.saldo_inicial)}</p>
          <div class="compartilhar"><button class="btn zap" data-acao="compartilhar">Mandar o convite pelo WhatsApp</button></div></div></div>
        <div class="card"><h3>${e.jogadores.length ? vezes(e.jogadores.length, "pessoa já entrou", "pessoas já entraram") : "Quem já entrou"}</h3><div class="pilulas" style="margin-top:12px">${e.jogadores.map((j) => `<span class="pilula" style="cursor:default">${esc(j.nome)}</span>`).join("") || '<p class="suave">Ninguém ainda. Mostre o QR Code.</p>'}</div></div>`;
      acoes(`<button class="btn rosa grande" data-acao="cmd" data-c="comecar" ${e.jogadores.length < 2 ? "disabled" : ""}>${e.jogadores.length < 2 ? "Esperando pelo menos 2 pessoas" : "Começar o leilão"}</button>`);
      const tq = Math.round(Math.max(230, Math.min(innerWidth >= 900 ? innerWidth * .32 : innerWidth - 100, innerHeight * .55, 560))); $("#qr").style.width = $("#qr").style.height = tq + 28 + "px";
      if (window.QRCode) new QRCode($("#qr"), { text: linkSala(e.codigo), width: tq, height: tq, correctLevel: QRCode.CorrectLevel.M });
      return;
    }
    if (e.estado === "fim") {
      corpo.innerHTML = `<h1 style="margin-top:6px">Fim do leilão!</h1>${faixaFrase()}${podio(e)}`;
      acoes('<button class="btn rosa grande" data-acao="cmd" data-c="nova_partida">Jogar de novo com caixas novas</button>'); return;
    }
    if (e.estado === "revelada") {
      const r = e.resultado, pend = r.situacao === "pendente", ultima = e.atual >= e.qtd;
      corpo.innerHTML = `<h1 style="margin-top:6px;font-size:clamp(24px,3vw,46px)">${r.ninguem ? "Caixa sem dono" : `${esc(r.dono)} levou por ${din(r.pago)}`}</h1>${resultadoHtml(r)}${faixaFrase()}`;
      if (pend) acoes('<button class="btn verde grande" data-acao="cmd" data-c="cumpriu">Cumpriu o mico</button><button class="btn grande" data-acao="cmd" data-c="trocar_mico">Trocar o mico</button><button class="btn grande" data-acao="cmd" data-c="fugiu">Não vai cumprir</button>', "tres");
      else acoes(`<button class="btn rosa grande" data-acao="cmd" data-c="proxima">${ultima ? "Ver quem ganhou" : "Próxima caixa"}</button>${ultima ? "" : '<button class="btn perigo grande" style="flex:.4" data-acao="cmd" data-c="encerrar">Encerrar</button>'}`);
      return;
    }
    const mostra = 8;
    corpo.innerHTML = `<div class="leilao"><div class="lote">${CAIXA()}<div><span class="suave">Caixa ${e.atual} de ${e.qtd} · dica</span><p>“${esc(e.dica)}”</p></div></div>
      <div class="placa"><span class="suave">${e.lance ? "Maior lance" : "Lance inicial"}</span><div class="valor">${din(e.lance || 10)}</div><div class="quem">${e.lider ? esc(e.lider) : "Quem começa?"}</div>
        <div class="chamada calma" id="chamada">${e.lance ? "Quem dá mais?" : "Deem os lances!"}</div><div class="tempo"><i id="tempo"></i></div><b id="seg">&nbsp;</b></div>
      <div class="saldos"><h3>Dinheiro na mão</h3>${e.jogadores.slice(0, mostra).map((j) => `<div class="saldo ${j.id === e.lider_id ? "lider" : ""}"><span>${esc(j.nome)}</span><b>${din(j.saldo)}</b></div>`).join("")}${e.jogadores.length > mostra ? `<span class="suave">e mais ${vezes(e.jogadores.length - mostra, "pessoa", "pessoas")}</span>` : ""}</div></div>${faixaFrase()}`;
    acoes(""); relogio();
  }
  function relogio() {
    const e = naSala() ? H.est : J.est; if (!e || e.estado !== "leilao") return;
    const falta = Math.max(0, (naSala() ? H.fim : J.fim) - Date.now()), total = (e.tempo + (e.lance ? 0 : 10)) * 1000;
    const b = $("#tempo"), s = $("#seg"), c = $("#chamada"); if (b) b.style.transform = `scaleX(${Math.min(1, falta / total)})`; if (s) s.textContent = vezes(Math.ceil(falta / 1000), "segundo", "segundos");
    const fase = !e.lance ? 0 : falta < 2600 ? 2 : falta < 5200 ? 1 : 0;
    if (c && !H.ocupado) { c.textContent = ["" + (e.lance ? "Quem dá mais?" : "Deem os lances!"), "Dou-lhe uma…", "Dou-lhe duas…"][fase]; c.classList.toggle("calma", !fase); }
    if (!naSala()) return;
    if (fase > H.chamou) { H.chamou = fase; falar("fixa", fase === 1 ? "uma" : "duas", fase === 1 ? "Dou-lhe uma!" : "Dou-lhe duas!"); }
    if (falta <= 0 && !H.fechando) { H.fechando = true; comandar("fechar"); }
  }
  async function comandar(acao) {
    try {
      await rpc("leilao_comandar", { p_codigo: H.cod, p_host: H.host, p_acao: acao });
      if (acao === "trocar_mico") { H.trocas++; const p = H.est.atual; await lerSala(); const r = H.est.resultado; falar("revela", p, `Troca de mico! ${r.titulo}. ${r.detalhe}`); return; }
      if (acao === "cumpriu" || acao === "fugiu") { const f = criarFrase(acao, H.est.resultado.dono); if (f) H.frase = f.html; if (acao === "cumpriu") { confete(); palmas(); } }
      await lerSala();
    } catch (e) {
      if (acao === "fechar") { await lerSala(); setTimeout(() => { H.fechando = false; }, 400); if (e.cod === "AINDA_NAO" || e.cod === "JA_FECHOU" || e.cod === "NET") return; }
      aviso(e.message); if (naSala()) desenharSala();
    }
  }

  // ---------------- celular do jogador
  const J = { cod: null, tok: null, est: null, fim: 0, mandando: false, vis: "", lendo: false };
  async function telaJogar(cod) {
    const reg = ler("leilao_jog_" + cod); if (hostDe(cod) && !reg) { location.hash = "#sala/" + cod; return; } if (!reg) { telaEntrar(cod); return; }
    Object.assign(J, { cod, tok: reg.token, est: null, fim: 0, mandando: false, vis: "" });
    app.innerHTML = `${topo(reg.nome + " · sala " + cod, "#inicio")}<div id="corpo"><p class="suave">Carregando…</p></div>`; await lerJogo();
  }
  async function lerJogo() {
    if (!J.cod || !/^#jogar\//.test(location.hash) || J.lendo) return; J.lendo = true;
    try {
      const t0 = Date.now(), e = await rpc("leilao_estado", { p_codigo: J.cod, p_token: J.tok });
      if (!e) { app.innerHTML = `${topo("", "#inicio")}<div class="faixa alerta">Esse leilão não existe mais.</div>`; J.cod = null; return; }
      const ant = J.est; J.est = e; if (e.estado === "leilao") J.fim = (t0 + Date.now()) / 2 + e.falta_ms;
      if (ant && ant.lider_id === e.eu.id && e.estado === "leilao" && e.lider_id !== e.eu.id && ant.atual === e.atual && navigator.vibrate) navigator.vibrate([80, 60, 80]);
      const segredo = e.estado === "revelada" && e.revelou_ha_ms < SUSPENSE + 600, vis = e.versao + "|" + segredo;
      if (vis !== J.vis) { J.vis = vis; desenharJogo(e, segredo); }
    } catch (x) { if (x.cod === "JOGADOR_NAO_EXISTE") { localStorage.removeItem("leilao_jog_" + J.cod); telaEntrar(J.cod, "Entre de novo."); } else if (x.cod !== "NET") aviso(x.message); } finally { J.lendo = false; }
  }
  function desenharJogo(e, segredo) {
    const corpo = $("#corpo"); if (!corpo) return; const eu = e.eu, meu = e.lider_id === eu.id;
    const compras = eu.compras.filter((c) => !(segredo && c.caixa === e.atual)), tit = { premio: "Prêmio", mico: "Mico", virada: "Virada" };
    const lista = compras.length ? `<div class="card"><h3 style="margin-bottom:6px">O que eu já arrematei</h3>${compras.map((c) => `<div class="compra"><span>${esc(c.icone)} ${esc(c.titulo)}</span><b class="t-${c.tipo}">${c.valor ? "vale " + din(c.valor) : tit[c.tipo]}</b></div>`).join("")}</div>` : "";
    const bolso = `<div class="card meu-topo"><span class="suave">Você tem</span><b>${segredo ? "…" : din(eu.saldo)}</b></div>`;
    let h = "";
    if (e.estado === "aberta") h = `${bolso}<div class="faixa">✔ Você entrou! Olhe para a tela da turma: o leilão já vai começar.</div><div style="text-align:center;margin-top:24px">${CAIXA()}</div>`;
    else if (e.estado === "leilao") {
      const bt = (v, cls, t) => `<button class="btn ${cls}" data-acao="lance" data-v="${v}" ${meu || v > eu.saldo ? "disabled" : ""}>${t || din(v)}</button>`, b = e.lance;
      h = `${bolso}<div class="leilao" style="min-height:0;display:block"><div class="placa"><span class="suave">${b ? "Maior lance: " + (meu ? "você!" : esc(e.lider)) : "Caixa " + e.atual + " de " + e.qtd}</span><div class="valor" style="font-size:58px">${din(b)}</div><b id="chamada" class="chamada calma" style="min-height:0;font-size:20px;padding:8px 18px">Quem dá mais?</b><div class="tempo"><i id="tempo"></i></div><b id="seg">&nbsp;</b></div></div>
        <p style="text-align:center;font-weight:600;margin:14px 0 0">“${esc(e.dica)}”</p>
        ${meu ? '<div class="faixa ok" style="text-align:center"><b>O maior lance é seu!</b></div>' : ""}
        <div class="lances">${bt(b + 10, "rosa", (b ? "Cobrir: " : "Começar: ") + din(b + 10))}${bt(b + 50, "ciano")}${bt(b + 100, "ciano")}${eu.saldo >= b + 10 ? bt(eu.saldo, "amarelo", "Apostar tudo: " + din(eu.saldo)) : '<button class="btn" disabled>Seu dinheiro não dá para este lance</button>'}</div>${lista}`;
    } else if (e.estado === "revelada") {
      const r = e.resultado, sou = r.dono_id === eu.id;
      h = segredo ? `<div class="faixa" style="text-align:center;font-size:20px"><b>${r.ninguem ? "Ninguém quis…" : sou ? "Você levou!" : esc(r.dono) + " levou!"}</b><br>Olhe para a tela da turma…</div><div style="text-align:center;margin-top:24px">${CAIXA("agita")}</div>`
        : `${bolso}${r.ninguem ? "" : `<div class="faixa ${sou ? "ok" : ""}"><b>${sou ? "Você levou" : esc(r.dono) + " levou"}</b> por ${din(r.pago)}</div>`}${resultadoHtml(r)}${lista}`;
      if (!segredo && sou && r.situacao === "pendente" && navigator.vibrate) navigator.vibrate(300);
    } else h = `<h1 style="margin-top:6px">Fim do leilão!</h1>${podio(e)}${lista}`;
    corpo.innerHTML = h; relogio();
  }
  async function darLance(v) {
    if (J.mandando || !J.est) return; J.mandando = true; document.querySelectorAll("[data-acao=lance]").forEach((b) => { b.disabled = true; });
    try { await rpc("leilao_lance", { p_token: J.tok, p_caixa: J.est.atual, p_valor: v }); if (navigator.vibrate) navigator.vibrate(40); } catch (e) { aviso(e.message); }
    J.vis = ""; J.lendo = false; await lerJogo(); J.mandando = false;
  }

  // ---------------- voz do leiloeiro (Gemini Kore, gravada antes da hora; sem ela, usa a voz do aparelho)
  const vozes = {}; let tocando = null, pausaVoz = 0;
  const idVoz = (tipo, x) => tipo + "-" + x + (tipo === "revela" ? "-" + H.cod + "-" + (H.est ? H.est.saldo_inicial : "") + "-" + H.trocas : tipo === "dica" ? "-" + H.cod : "");
  function pedirVoz(corpo) {
    if (cfg().voz === false || Date.now() < pausaVoz) return Promise.resolve(null);
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 60000);
    return fetch(API.url + "/functions/v1/leilao-voz", { method: "POST", signal: ctl.signal, headers: { apikey: API.chave, "Content-Type": "application/json" }, body: JSON.stringify({ codigo: H.cod, host: H.host, ...corpo }) })
      .then((r) => { if (r.status === 429) pausaVoz = Date.now() + 60000; if (!r.ok) throw new Error("voz"); return r.blob(); }).then((b) => URL.createObjectURL(b)).catch(() => null).finally(() => clearTimeout(t));
  }
  function preparar(tipo, x) {
    if (cfg().voz === false) return; const id = idVoz(tipo, x); if (vozes[id]) return;
    const v = vozes[id] = { url: null }; v.p = pedirVoz({ tipo, x: String(x) }).then((u) => { v.url = u; if (!u) setTimeout(() => { if (vozes[id] === v) delete vozes[id]; }, 30000); });
  }
  function calar() { try { if (tocando) tocando.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }
  function tocarUrl(u) { return new Promise((ok) => { calar(); const a = tocando = new Audio(u); a.onended = a.onpause = a.onerror = () => ok(); a.play().catch(() => ok()); setTimeout(ok, 15000); }); }
  function vozAparelho(t) {
    return new Promise((ok) => {
      if (!window.speechSynthesis) return ok(); calar();
      try { const u = new SpeechSynthesisUtterance(t); u.lang = "pt-BR"; const v = speechSynthesis.getVoices().find((x) => /pt-BR|pt_BR/i.test(x.lang)); if (v) u.voice = v; u.onend = u.onerror = () => ok(); speechSynthesis.speak(u); setTimeout(ok, 12000); } catch (e) { ok(); }
    });
  }
  function falar(tipo, x, texto) { if (cfg().voz === false) return Promise.resolve(); const v = vozes[idVoz(tipo, x)]; return v && v.url ? tocarUrl(v.url) : vozAparelho(texto); }
  // frase com nome: grava na hora e só fala se ainda fizer sentido
  async function falarLivre(f, limite, vale) { if (!f || cfg().voz === false) return; const t = Date.now(), u = await pedirVoz({ tipo: "livre", texto: f.texto }); if (u && naSala() && Date.now() - t < limite && (!vale || vale())) await tocarUrl(u); if (u) URL.revokeObjectURL(u); }

  // ---------------- efeitos
  let ctxSom = null;
  function som() { if (cfg().efeitos === false || !naSala()) return null; try { ctxSom = ctxSom || new (window.AudioContext || window.webkitAudioContext)(); if (ctxSom.state === "suspended") ctxSom.resume(); return ctxSom; } catch (e) { return null; } }
  function ruido(ctx, seg) { const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seg), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  function chiado(ctx, t, dur, tipo, freq, vol) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruido(ctx, dur); f.type = tipo; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(ctx.destination); s.start(t); }
  function nota(ctx, t, dur, tipo, f0, f1, vol) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + .02); }
  function bater() { const c = som(); if (!c) return; [0, .22].forEach((d) => { nota(c, c.currentTime + d, .14, "triangle", 260, 90, .8); chiado(c, c.currentTime + d, .05, "highpass", 1800, .4); }); }
  function pop() { const c = som(); if (c) nota(c, c.currentTime, .12, "sine", 520, 980, .3); }
  function tambor(seg) { const c = som(); if (c) for (let t = 0; t < seg; t += .055) chiado(c, c.currentTime + t, .07, "bandpass", 900 + t * 500, .12 + .45 * t / seg); }
  function prato() { const c = som(); if (c) chiado(c, c.currentTime, 1.1, "highpass", 5000, .4); }
  function palmas() { const c = som(); if (c) for (let i = 0; i < 60; i++) chiado(c, c.currentTime + Math.random() * 1.8, .05, "bandpass", 1200 + Math.random() * 900, .16); }
  function fanfarra() { const c = som(); if (c) [[523, 0], [659, .12], [784, .24], [1047, .38], [784, .56], [1047, .68]].forEach(([f, t], i) => nota(c, c.currentTime + t, i === 5 ? .7 : .14, "square", f, 0, .1)); }
  function confete() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; const cores = ["#FF4FD8", "#4FE3FF", "#FFD84F", "#3DF29A", "#8B3DFF"];
    for (let i = 0; i < 80; i++) { const c = document.createElement("i"); c.className = "confete"; c.style.left = Math.random() * 100 + "vw"; c.style.background = cores[i % 5]; c.style.animationDuration = 2 + Math.random() * 2.5 + "s"; c.style.animationDelay = Math.random() * .6 + "s"; document.body.appendChild(c); setTimeout(() => c.remove(), 5500); }
  }

  // ---------------- ações
  document.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-acao]"); if (!b) return; const a = b.dataset.acao;
    if (a === "ir") location.hash = b.dataset.h;
    else if (a === "tema") { const c = cfg(); c.tema = b.dataset.t; gravar("leilao_cfg", c); document.documentElement.dataset.tema = c.tema; telaAjustes(); }
    else if (a === "salvar") { const c = cfg(); c.empresa = $("#cfgEmpresa").value.trim(); c.voz = $("#cfgVoz").checked; c.efeitos = $("#cfgEfeitos").checked; c.brincadeiras = $("#cfgZoeira").checked; c.telaCheia = $("#cfgTela").checked; gravar("leilao_cfg", c); telaAjustes(); aviso("Salvo."); }
    else if (a === "telaCheia") { if (emTelaCheia()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else if (podeTelaCheia()) entrarTelaCheia(); else aviso('No iPhone: toque em Compartilhar e em "Adicionar à Tela de Início".'); }
    else if (a === "compartilhar") window.open("https://wa.me/?text=" + encodeURIComponent("Vem jogar o Leilão Maluco com a gente!\nToque no link e coloque o seu nome:\n" + linkSala(H.cod) + "\n\nCódigo da sala: " + H.cod), "_blank", "noopener");
    else if (a === "cmd") { if (b.dataset.c === "encerrar" && !confirm("Encerrar o leilão agora e ver quem ganhou?")) return; document.querySelectorAll("[data-acao=cmd]").forEach((x) => { x.disabled = true; }); calar(); comandar(b.dataset.c); }
    else if (a === "lance") darLance(+b.dataset.v);
  });

  // ---------------- rotas
  function render() {
    document.body.classList.remove("tela-palco", "tela-sala"); calar(); H.cod = null; J.cod = null;
    const h = (location.hash || "#inicio").slice(1).split("/");
    if (h[0] === "criar") telaCriar(); else if (h[0] === "entrar") telaEntrar(h[1] || ""); else if (h[0] === "ajustes") telaAjustes();
    else if (h[0] === "sala" && h[1]) telaSala(h[1].toUpperCase()); else if (h[0] === "jogar" && h[1]) telaJogar(h[1].toUpperCase()); else telaInicio();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", render);
  const m = location.search.match(/[?&]sala=([A-Za-z0-9]{4,8})/); if (m) history.replaceState(null, "", location.pathname + "#jogar/" + m[1].toUpperCase());
  render();
  setInterval(() => { if (document.hidden) return; if (naSala()) lerSala(); else lerJogo(); }, 1000);
  setInterval(relogio, 150);
  if (window.speechSynthesis) speechSynthesis.getVoices();
})();
