/* RMD Bingo — quem cria a sala sorteia; os outros entram pelo QR Code e jogam com a cartela no celular.
   Banco: Supabase beta-cloud (funções bingo_*). 12/12/2026. */
(function () {
  "use strict";
  const API = { url: "https://cxzzutbijljjteapowuv.supabase.co", chave: "sb_publishable_aMDO3LAivnM7dSonKxzOKg_3eLGaNwy" };
  const VERSAO = 10;
  const $ = (s, r) => (r || document).querySelector(s);
  const app = $("#app");
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const LETRAS = ["B", "I", "N", "G", "O"];
  const ICO_ZAP = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>';
  const letra = (n) => LETRAS[Math.floor((n - 1) / 15)];
  const ERROS = {
    SALA_NAO_EXISTE: "Esse bingo não existe ou já foi apagado. Confira o código.", JOGO_ACABOU: "Esse bingo já terminou.", SALA_CHEIA: "A sala está cheia.",
    NOME: "Digite o seu nome.", ESCOLHA_FECHADA: "As cartelas já foram fechadas: o sorteio começou.", LIMITE_CARTELAS: "Você já escolheu o máximo de cartelas permitido.",
    CARTELA_OCUPADA: "Alguém acabou de pegar essa cartela. Escolha outra.", SO_QUEM_CRIOU: "Só quem criou o bingo pode fazer isso.", SEM_CARTELAS: "Ninguém escolheu cartela ainda.",
    JA_COMECOU: "O sorteio já começou.", ACABARAM_AS_BOLAS: "Todas as 75 bolas já saíram.", NAO_ESTA_JOGANDO: "O sorteio não está acontecendo agora.", MUITAS_SALAS: "Muitos bingos criados agora. Tente daqui a pouco."
  };

  // ---------------- configurações (tema e nome da empresa)
  function cfg() { try { return JSON.parse(localStorage.getItem("bingo_cfg")) || {}; } catch (e) { return {}; } }
  function salvarCfg(c) { try { localStorage.setItem("bingo_cfg", JSON.stringify(c)); } catch (e) {} document.documentElement.dataset.tema = c.tema || "medio"; }
  function ler(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function aviso(t) { const a = $("#aviso"); a.textContent = t; a.classList.add("ver"); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove("ver"), 2800); }
  async function rpc(nome, args) {
    let r;
    try { r = await fetch(`${API.url}/rest/v1/rpc/${nome}`, { method: "POST", cache: "no-store", headers: { apikey: API.chave, Authorization: "Bearer " + API.chave, "Content-Type": "application/json" }, body: JSON.stringify(args || {}) }); }
    catch (e) { const x = new Error("Sem internet agora."); x.cod = "NET"; throw x; }
    const txt = await r.text(); let j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) {}
    if (!r.ok) { const cod = (j && j.message) || ""; const x = new Error(ERROS[cod] || "Não deu certo agora. Tente de novo."); x.cod = cod; throw x; }
    return j;
  }

  // 12/12/2026: abrir sem a barra do navegador (tela cheia); no app instalado já abre assim
  const instalado = () => window.matchMedia("(display-mode: standalone)").matches || window.matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true;
  const podeTelaCheia = () => !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  const emTelaCheia = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function entrarTelaCheia() { const d = document.documentElement; try { const p = (d.requestFullscreen || d.webkitRequestFullscreen).call(d, { navigationUI: "hide" }); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  function alternarTelaCheia() {
    if (emTelaCheia()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    if (podeTelaCheia()) entrarTelaCheia();
    else aviso("No iPhone: toque em Compartilhar e em \"Adicionar à Tela de Início\". Assim o bingo abre sem a barra do navegador.");
  }
  // no primeiro toque na tela, some a barra do navegador (pode voltar no botão ⛶ do alto)
  document.addEventListener("pointerdown", function primeira() {
    document.removeEventListener("pointerdown", primeira, true);
    if (!instalado() && cfg().telaCheia !== false && podeTelaCheia() && !emTelaCheia()) entrarTelaCheia();
  }, true);
  document.addEventListener("fullscreenchange", () => { const b = document.querySelector("[data-acao=telaCheia]"); if (b) b.textContent = emTelaCheia() ? "⤡" : "⛶"; });
  function topo(sub, voltar) {
    const c = cfg();
    return `<header class="topo">${voltar ? `<a class="ico-btn" href="${voltar}" aria-label="Voltar">←</a>` : ""}<img src="icones/icone-192.png" alt="">
      <div class="nomes"><b>${esc(c.empresa || "RMD Bingo")}</b><span>${esc(sub || "Bingo no celular")}</span></div>
      ${instalado() ? "" : `<button class="ico-btn" data-acao="telaCheia" aria-label="Tela cheia ou mostrar o navegador">${emTelaCheia() ? "⤡" : "⛶"}</button>`}
      <a class="ico-btn" href="#ajustes" aria-label="Ajustes">⚙️</a></header>`;
  }

  // 30/12/2026: dois modos. Quem cria escolhe; a sala guarda e todos os aparelhos ficam iguais.
  const MODOS = { adulto: "Modo adulto", infantil: "Modo infantil" };
  function vestir(m) { m = m === "infantil" ? m : "adulto"; if (document.documentElement.dataset.modo === m) return; document.documentElement.dataset.modo = m; const t = document.querySelector("meta[name=theme-color]"); if (t) t.content = m === "infantil" ? "#0C6FB4" : "#0A302D"; }
  const nl = (n) => "l" + Math.floor((n - 1) / 15); // cor da letra: B, I, N, G ou O

  // ---------------- telas
  function telaInicio() {
    const meus = (ler("bingo_host_lista") || []).filter((h) => Date.now() - h.em < 3 * 86400000);
    app.innerHTML = `${topo()}
    <section class="heroi"><div class="maquina">${CENA.globo()}</div>
      <h1>Bingo no <em>celular</em></h1><p class="suave">Quem cria o bingo sorteia. Os outros leem o QR Code e jogam com a cartela no próprio celular.</p></section>
    <div class="menu-inicio">
      <button class="opcao" data-acao="irCriar"><span class="ic">🎱</span><b>Começar um bingo</b><span>Eu crio a sala e faço o sorteio neste aparelho.</span></button>
      <button class="opcao" data-acao="irEntrar"><span class="ic">🎟️</span><b>Entrar num bingo</b><span>Leia o QR Code com a câmera do celular ou digite o código da sala.</span></button>
    </div>
    <div class="compartilhar" style="margin-top:14px"><button class="btn zap cheio" data-acao="mandarApp">${ICO_ZAP} Mandar o RMD Bingo para alguém</button></div>
    ${meus.length ? `<div class="card"><h3>Seus bingos abertos</h3>${meus.map((h) => `<a class="btn cheio" style="margin-top:10px" href="#sala/${h.codigo}">🎱 Sala ${esc(h.codigo)}${h.nome ? " · " + esc(h.nome) : ""}</a>`).join("")}</div>` : ""}
    <div class="rodape-rmd">RMD Bingo · sistema RMD · versão ${VERSAO}</div>`;
  }
  function telaAjustes() {
    const c = cfg();
    app.innerHTML = `${topo("Ajustes", "#inicio")}<h1 style="margin-top:6px">Ajustes</h1>
    <div class="card"><h3>Aparência</h3><div class="pilulas" style="margin-top:12px">${[["medio", "Médio (padrão)"], ["escuro", "Escuro"], ["claro", "Claro"]].map(([k, n]) => `<button class="pilula" data-acao="tema" data-t="${k}" aria-pressed="${(c.tema || "medio") === k}">${n}</button>`).join("")}</div></div>
    <div class="card"><h3>Nome da empresa ou do evento</h3><p class="suave mini">Aparece no alto de todas as telas.</p>
      <label class="campo">Nome<input id="cfgEmpresa" maxlength="50" value="${esc(c.empresa || "")}" placeholder="Ex.: Igreja Central · Festa de fim de ano"></label>
      <button class="btn rosa cheio" style="margin-top:14px" data-acao="salvarEmpresa">Salvar</button></div>
    <div class="card"><h3>Tela</h3><label style="display:flex;gap:12px;align-items:center;margin-top:10px;font-weight:600"><input type="checkbox" id="cfgTela" ${c.telaCheia === false ? "" : "checked"} style="width:22px;height:22px"> Abrir em tela cheia (esconde a barra do navegador)</label>
      <p class="suave mini" style="margin:8px 0 0">Para ver a barra do navegador de novo, toque no botão ⤡ no alto ou use o voltar do celular. Instalando o bingo (menu do navegador › Instalar app), ele já abre como aplicativo.</p></div>
    <div class="card"><h3>Som</h3><label style="display:flex;gap:12px;align-items:center;margin-top:10px;font-weight:600"><input type="checkbox" id="cfgVoz" ${c.voz === false ? "" : "checked"} style="width:22px;height:22px"> Falar a bola sorteada (no aparelho que sorteia)</label>
      <label style="display:flex;gap:12px;align-items:center;margin-top:12px;font-weight:600"><input type="checkbox" id="cfgEfeitos" ${c.efeitos === false ? "" : "checked"} style="width:22px;height:22px"> Suspense com rufar de tambor antes de cada bola</label></div>
    <div class="card"><h3>Brincadeiras</h3><label style="display:flex;gap:12px;align-items:center;margin-top:10px;font-weight:600"><input type="checkbox" id="cfgZoeira" ${c.brincadeiras === false ? "" : "checked"} style="width:22px;height:22px"> Falar e mostrar brincadeiras com o nome de quem está jogando (no aparelho que sorteia)</label></div>
    <button class="btn rosa cheio" style="margin-top:14px" data-acao="salvarEmpresa">Salvar os ajustes</button>
    <div class="rodape-rmd">RMD Bingo · versão ${VERSAO}</div>`;
  }
  function telaModo() {
    app.innerHTML = `<div class="escolha"><section class="meia" data-modo="adulto"><a class="voltar" href="#inicio">← Voltar</a><h1>Quem vai jogar hoje?</h1><div class="tres">${CENA.bola(19)}${CENA.bola(52)}${CENA.bola(7)}</div><p>Adultos, ou adultos com crianças</p><button class="btn rosa grande" data-acao="modoBingo" data-m="adulto">Modo adulto</button></section>
      <section class="meia" data-modo="infantil">${CENA.bandeiras}<div class="tres">${CENA.bola(19)}${CENA.bola(52)}${CENA.bola(7)}</div><p>Só crianças</p><button class="btn rosa grande" data-acao="modoBingo" data-m="infantil">Modo infantil</button></section></div>`;
  }
  function telaCriar(modo) {
    if (!MODOS[modo]) { telaModo(); return; } vestir(modo);
    app.innerHTML = `${topo("Novo bingo", "#criar")}<h1 style="margin-top:6px">Começar um bingo</h1><p class="qual-modo"><b>${MODOS[modo]}</b> <a href="#criar">Trocar</a></p>
    <form class="card" id="fCriar">
      <label class="campo">Nome do bingo (opcional)<input name="nome" maxlength="60" placeholder="Ex.: Bingo da família"></label>
      <div class="campo">Como ganha<div class="pilulas" id="padrao"><button type="button" class="pilula" data-p="cheia" aria-pressed="true">🟪 Cartela cheia</button><button type="button" class="pilula" data-p="linha" aria-pressed="false">➖ Uma linha (deitada, em pé ou na diagonal)</button></div></div>
      <label class="campo">Cartelas que cada pessoa pode escolher<select name="max">${[1, 2, 3, 4, 5, 6, 8, 10].map((n) => `<option ${n === 3 ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      <label class="campo">Quantas cartelas ficam disponíveis na sala<select name="qtd">${[20, 30, 40, 60, 80, 100, 150].map((n) => `<option ${n === 40 ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      <p class="suave mini" style="margin-top:12px">Bingo de 75 bolas (B-I-N-G-O), cartela 5×5 com o centro livre. Cada cartela é única: quando alguém escolhe, ela some da lista dos outros.</p>
      <button class="btn rosa cheio grande" style="margin-top:16px" type="submit">Criar e mostrar o QR Code</button>
      <p class="mini" id="erro" style="color:var(--perigo)"></p></form>`;
    $("#padrao").addEventListener("click", (ev) => { const b = ev.target.closest("[data-p]"); if (!b) return; $("#padrao").querySelectorAll("[data-p]").forEach((x) => x.setAttribute("aria-pressed", x === b)); });
    $("#fCriar").addEventListener("submit", async (ev) => {
      ev.preventDefault(); const f = ev.target, bt = f.querySelector("button[type=submit]"); bt.disabled = true;
      try {
        const r = await rpc("bingo_criar", { p_nome: f.nome.value, p_padrao: $("#padrao [aria-pressed=true]").dataset.p, p_max: +f.max.value, p_qtd: +f.qtd.value, p_modo: modo }); gravar("bingo_modo_visual", modo);
        const lista = (ler("bingo_host_lista") || []).filter((h) => Date.now() - h.em < 3 * 86400000);
        lista.unshift({ codigo: r.codigo, host: r.host, nome: f.nome.value.trim(), em: Date.now() }); gravar("bingo_host_lista", lista.slice(0, 10));
        if (location.hash === "#sala/" + r.codigo) render(); else location.hash = "#sala/" + r.codigo;
      } catch (e) { $("#erro").textContent = e.message; bt.disabled = false; }
    });
  }
  function telaEntrar(cod, msg) {
    if (cod) rpc("bingo_estado", { p_codigo: cod }).then((e) => { if (e) vestir(e.modo); }).catch(() => {});
    app.innerHTML = `${topo("Entrar no bingo", "#inicio")}<h1 style="margin-top:6px">Entrar num bingo</h1>
    <form class="card" id="fEntrar">
      <p class="suave" style="margin:0">Leia o QR Code com a <b>câmera do celular</b> (abre direto) ou digite o código que aparece na tela de quem vai sortear.</p>
      <label class="campo">Código da sala<input name="cod" maxlength="5" autocapitalize="characters" autocomplete="off" value="${esc(cod || "")}" placeholder="Ex.: K7QPX" style="letter-spacing:.2em;text-transform:uppercase"></label>
      <label class="campo">Seu nome<input name="nome" maxlength="30" autocomplete="given-name" value="${esc((ler("bingo_nome") || ""))}" required></label>
      <button class="btn ciano cheio grande" style="margin-top:16px" type="submit">Entrar e escolher cartelas</button>
      <p class="mini" id="erro" style="color:var(--perigo)">${esc(msg || "")}</p></form>`;
    $("#fEntrar").addEventListener("submit", async (ev) => {
      ev.preventDefault(); const f = ev.target, c = f.cod.value.trim().toUpperCase(), bt = f.querySelector("button"); bt.disabled = true;
      try {
        const r = await rpc("bingo_entrar", { p_codigo: c, p_nome: f.nome.value });
        gravar("bingo_nome", f.nome.value.trim()); gravar("bingo_jog_" + r.sala, { token: r.token, nome: f.nome.value.trim() });
        // quem veio pelo QR Code já está em #jogar/CODIGO: o endereço não muda, então abre as cartelas na hora
        if (location.hash === "#jogar/" + r.sala) render(); else location.hash = "#jogar/" + r.sala;
      } catch (e) { $("#erro").textContent = e.message; bt.disabled = false; }
    });
  }

  // ---------------- anfitrião (quem sorteia)
  const H = { cod: null, host: null, est: null, jogs: [], auto: false, tAuto: null, ultimaBola: null, viuGanh: 0, nVistos: null, estadoAnt: null, suspense: false };
  function hostDe(cod) { return (ler("bingo_host_lista") || []).find((h) => h.codigo === cod); }
  async function telaSala(cod) {
    const h = hostDe(cod);
    if (!h) { location.hash = "#jogar/" + cod; return; }
    H.cod = cod; H.host = h.host; H.est = null; H.viuGanh = -1;
    app.innerHTML = `${topo("Você sorteia · sala " + cod, "#inicio")}<div id="zoeira" class="zoeira esconde" aria-live="off"></div><div id="corpo"><p class="suave">Carregando…</p></div><div id="barra"></div>`;
    await atualizarSala(true); brincar();
  }
  function linkSala(cod) { return location.origin + location.pathname + "?sala=" + cod; }
  function desenharSala() {
    const e = H.est; if (!e) return;
    const corpo = $("#corpo"), barra = $("#barra"); if (!corpo) return;
    if (e.estado === "aberta") {
      corpo.innerHTML = `<h1 style="margin-top:6px">${esc(e.nome || "Bingo")}: chamem a turma!</h1>
      <div class="compartilhar"><button class="btn zap grande" data-acao="compartilhar">${ICO_ZAP} Mandar o convite pelo WhatsApp</button><button class="btn" data-acao="copiarLink">🔗 Copiar o link</button></div>
      <div class="card qr-caixa"><div><div class="qr" id="qr"></div></div>
        <div><p class="suave" style="margin:0">Peça para cada pessoa apontar a <b>câmera do celular</b> para o QR Code. Ou entrar no app e digitar:</p>
          <div class="codigo-sala">${esc(e.codigo)}</div>
          <p class="mini suave">${e.padrao === "linha" ? "➖ Ganha quem completar uma linha" : "🟪 Ganha quem completar a cartela"} · até ${e.max} cartela(s) por pessoa</p>
          <div class="contador-num"><div><b>${e.jogadores}</b><span class="suave mini">pessoas</span></div><div><b>${e.escolhidas}</b><span class="suave mini">cartelas escolhidas de ${e.total_cartelas}</span></div></div>
          </div></div>
      <div class="card"><h3>Quem já entrou</h3><div class="jogadores">${H.jogs.length ? H.jogs.map((j) => `<div class="jogador">${CENA.pessoa(j.nome)}<div class="meio"><b>${esc(j.nome)}</b></div><span class="${j.cartelas ? "" : "suave"}">${j.cartelas ? "🎟️ " + j.cartelas + " cartela(s)" : "escolhendo…"}</span></div>`).join("") : '<p class="suave">Ninguém ainda. Mostre o QR Code.</p>'}</div></div>`;
      barra.innerHTML = `<div class="barra-acoes"><div><button class="btn rosa grande" data-acao="comecar" ${e.escolhidas ? "" : "disabled"}>🔒 Fechar as cartelas e começar o sorteio</button></div></div>`;
      document.body.classList.add("tela-sala"); document.body.classList.remove("tela-palco");
      const tq = Math.round(Math.max(244, Math.min(window.innerWidth >= 900 ? window.innerWidth * 0.27 : window.innerWidth - 90, window.innerHeight * 0.46, 640)));
      $("#qr").style.width = $("#qr").style.height = (tq + 28) + "px";
      if (window.QRCode) new QRCode($("#qr"), { text: linkSala(e.codigo), width: tq, height: tq, correctLevel: QRCode.CorrectLevel.M });
      return;
    }
    const s = e.sorteados || [], ult = s[s.length - 1];
    const ganh = e.ganhadores || [];
    document.body.classList.add("tela-palco"); document.body.classList.remove("tela-sala");
    corpo.innerHTML = `${e.estado === "pausa" && ganh.length ? `<div class="ganhador"><div class="campeao">${CENA.pessoa(ganh[ganh.length - 1].nome)}</div><h2>BINGO!</h2><p style="font-size:18px;margin:8px 0 0">${ganh.slice(H.viuGanh >= 0 ? 0 : 0).map((g) => `<b>${esc(g.nome)}</b> · cartela ${g.cartela} · com ${g.bolas} bolas`).join("<br>")}</p><p class="suave mini">A cartela foi conferida pelo sistema.</p></div>` : ""}
      ${e.estado === "fim" ? `<div class="faixa ok">🏁 Bingo encerrado. ${ganh.length ? "Ganhador(es): " + ganh.map((g) => esc(g.nome)).join(", ") : ""}</div>` : ""}
      <div class="palco"><div class="card lado-bola" style="text-align:center">
        <div class="maquina">${CENA.globo()}<div class="bola-grande ${ult ? nl(ult) : "vazia"} ${ult && ult !== H.ultimaBola ? "nova" : ""}" id="bolaG"><div class="miolo">${ult ? `<span class="letra">${letra(ult)}</span><span class="numero">${ult}</span>` : "Toque em<br>Sortear"}</div></div></div>
        </div>
      <div class="card"><div class="cab-painel"><h3>${s.length} de 75 bolas · ${e.escolhidas === 1 ? "1 cartela" : e.escolhidas + " cartelas"}</h3><div class="ultimas">${s.slice(-6, -1).reverse().map((n) => `<span class="${nl(n)}">${letra(n)}${n}</span>`).join("")}</div>
        <label class="sozinho"><input type="checkbox" id="auto" ${H.auto ? "checked" : ""}> Sortear sozinho a cada 8 segundos</label></div><div class="painel-bolas">${LETRAS.map((L, i) => `<span class="l l${i}">${L}</span>` + Array.from({ length: 15 }, (_, k) => { const n = i * 15 + k + 1; return `<span class="b l${i} ${s.includes(n) ? "saiu" : ""} ${n === ult ? "ultima" : ""}">${n}</span>`; }).join("")).join("")}</div></div></div>`;
    barra.innerHTML = `<div class="barra-acoes"><div>${e.estado === "jogando" ? `<button class="btn rosa grande" data-acao="sortear" ${s.length >= 75 ? "disabled" : ""}>Sortear a próxima bola</button>`
      : e.estado === "pausa" ? `<button class="btn verde grande" data-acao="continuar">▶️ Continuar sorteando</button><button class="btn perigo grande" data-acao="encerrar" style="flex:.6">🏁 Encerrar</button>`
      : `<button class="btn rosa grande" data-acao="novaRodada">🔄 Nova rodada (cartelas novas)</button>`}</div></div>`;
    $("#auto").addEventListener("change", (ev) => { H.auto = ev.target.checked; ligarAuto(); });
    if (H.nVistos === null) H.nVistos = s.length;
    if (s.length > H.nVistos && ult) { H.nVistos = s.length; anunciar(ult, s.length); } else if (s.length < H.nVistos) H.nVistos = s.length;
    H.ultimaBola = ult || null;
    if (H.estadoAnt === "aberta" && e.estado === "jogando") tocar("comecou", "Atenção, pessoal! Vai começar o bingo! Boa sorte!");
    H.estadoAnt = e.estado;
    if (e.estado === "pausa" && ganh.length > Math.max(0, H.viuGanh)) { if (H.viuGanh >= 0) { confete(); fanfarra(); setTimeout(() => tocar("bingo", "Bingo! " + ganh[ganh.length - 1].nome), 500); } H.viuGanh = ganh.length; }
    else if (H.viuGanh < 0) H.viuGanh = ganh.length;
  }
  async function atualizarSala(primeira) {
    if (!H.cod || !/^#sala\//.test(location.hash) || (H.suspense && !primeira)) return;
    try {
      const e = await rpc("bingo_estado", { p_codigo: H.cod });
      if (!e) { app.innerHTML = `${topo("", "#inicio")}<div class="faixa alerta">Essa sala não existe mais.</div>`; return; }
      const mudou = !H.est || e.versao !== H.est.versao || e.estado !== H.est.estado || e.jogadores !== H.est.jogadores;
      if (primeira) { H.ultimaBola = (e.sorteados || []).slice(-1)[0] || null; H.nVistos = (e.sorteados || []).length; H.estadoAnt = e.estado; preCarregarVozes(); }
      if (H.suspense) return;
      H.est = e; vestir(e.modo);
      if (e.estado === "aberta") { try { H.jogs = await rpc("bingo_jogadores", { p_codigo: H.cod, p_host: H.host }); } catch (x) {} }
      if (mudou || primeira) desenharSala();
      if (e.estado !== "jogando") { H.auto = false; ligarAuto(); }
    } catch (x) { if (x.cod !== "NET") aviso(x.message); }
  }
  function ligarAuto() {
    clearInterval(H.tAuto);
    H.proxAuto = Date.now() + 8000;
    if (H.auto) H.tAuto = setInterval(() => { if (Date.now() < H.proxAuto || falandoAgora() || H.suspense) return; H.proxAuto = Date.now() + 8000; if (H.est && H.est.estado === "jogando") comandar("sortear"); }, 250);
  }
  async function comandar(acao) {
    if (acao === "sortear" && cfg().efeitos !== false) { if (H.suspense) return; return sortearComSuspense(); }
    try { await rpc("bingo_comandar", { p_codigo: H.cod, p_host: H.host, p_acao: acao }); await atualizarSala(false); }
    catch (e) { aviso(e.message); if (e.cod === "ACABARAM_AS_BOLAS") { H.auto = false; ligarAuto(); } desenharSala(); }
  }

  async function sortearComSuspense() {
    H.suspense = true;
    const bola = $("#bolaG"), btn = $('[data-acao="sortear"]'); if (btn) btn.disabled = true;
    let t = null;
    if (bola) { bola.classList.remove("nova", "vazia"); bola.classList.add("girando"); const m = bola.querySelector(".miolo");
      t = setInterval(() => { const n = 1 + Math.floor(Math.random() * 75); bola.className = "bola-grande girando " + nl(n); m.innerHTML = `<span class="letra">${letra(n)}</span><span class="numero">${n}</span>`; }, 90); }
    tambor(1.6);
    const espera = new Promise((r) => setTimeout(r, 1650));
    let erro = null;
    try { await rpc("bingo_comandar", { p_codigo: H.cod, p_host: H.host, p_acao: "sortear" }); } catch (e) { erro = e; }
    await espera; clearInterval(t); H.suspense = false;
    if (erro) { aviso(erro.message); if (erro.cod === "ACABARAM_AS_BOLAS") { H.auto = false; ligarAuto(); } desenharSala(); return; }
    prato(); await atualizarSala(false);
  }

  // ---------------- jogador
  const J = { cod: null, tok: null, est: null, cartelas: [], escolhendo: false, gritou: {}, ultimaBola: null };
  async function telaJogar(cod) {
    const reg = ler("bingo_jog_" + cod);
    if (hostDe(cod) && !reg) { location.hash = "#sala/" + cod; return; }
    if (!reg) { telaEntrar(cod); return; }
    J.cod = cod; J.tok = reg.token; J.nome = reg.nome; J.est = null; J.cartelas = []; J.gritou = {}; J.ultimaBola = null;
    app.innerHTML = `${topo(reg.nome + " · sala " + cod, "#inicio")}<div id="corpo"><p class="suave">Carregando…</p></div><div id="barra"></div>`;
    await atualizarJogo(true);
  }
  async function carregarCartelas() { try { J.cartelas = await rpc("bingo_cartelas", { p_token: J.tok }); } catch (e) { if (e.cod === "JOGADOR_NAO_EXISTE") { localStorage.removeItem("bingo_jog_" + J.cod); telaEntrar(J.cod, "Entre de novo."); } } }
  async function atualizarJogo(primeira) {
    if (!J.cod || !/^#jogar\//.test(location.hash)) return;
    try {
      const e = await rpc("bingo_estado", { p_codigo: J.cod });
      if (!e) { app.innerHTML = `${topo("", "#inicio")}<div class="faixa alerta">Esse bingo não existe mais.</div>`; return; }
      const antes = J.est, mudou = !antes || e.versao !== antes.versao || e.estado !== antes.estado;
      J.est = e; vestir(e.modo);
      if ((e.estado === "aberta" && (mudou || primeira)) || (antes && antes.estado === "aberta" && e.estado !== "aberta") || primeira) await carregarCartelas();
      if (mudou || primeira) desenharJogo();
    } catch (x) { if (x.cod !== "NET") aviso(x.message); }
  }
  const marcado = (n, s) => n === 0 || s.includes(n);
  // 12/12/2026: cada jogador escolhe "Marcar sozinho" ou "Eu marco" (toque no número)
  const modoManual = () => ler("bingo_modo") !== "auto";
  function marcasManuais() { return ler("bingo_marcas_" + J.cod) || {}; }
  function marcasDe(c, s) {
    if (!modoManual()) return c.numeros.map((n) => marcado(n, s));
    const mm = marcasManuais()[c.num] || [];
    return c.numeros.map((n, i) => n === 0 || mm.includes(i));
  }
  function completou(m, padrao) {
    if (padrao === "cheia") return m.every(Boolean);
    for (let r = 0; r < 5; r++) if ([0, 1, 2, 3, 4].every((c) => m[r * 5 + c])) return true;
    for (let c = 0; c < 5; c++) if ([0, 1, 2, 3, 4].every((r) => m[r * 5 + c])) return true;
    return [0, 6, 12, 18, 24].every((i) => m[i]) || [4, 8, 12, 16, 20].every((i) => m[i]);
  }
  function faltaM(m, padrao) {
    if (padrao === "cheia") return m.filter((x) => !x).length;
    const linhas = []; for (let r = 0; r < 5; r++) linhas.push([0, 1, 2, 3, 4].map((c) => r * 5 + c)); for (let c = 0; c < 5; c++) linhas.push([0, 1, 2, 3, 4].map((r) => r * 5 + c));
    linhas.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
    return Math.min(...linhas.map((l) => l.filter((i) => !m[i]).length));
  }
  function venceu(nums, s, padrao) {
    const m = nums.map((n) => marcado(n, s));
    if (padrao === "cheia") return m.every(Boolean);
    for (let r = 0; r < 5; r++) if ([0, 1, 2, 3, 4].every((c) => m[r * 5 + c])) return true;
    for (let c = 0; c < 5; c++) if ([0, 1, 2, 3, 4].every((r) => m[r * 5 + c])) return true;
    return [0, 6, 12, 18, 24].every((i) => m[i]) || [4, 8, 12, 16, 20].every((i) => m[i]);
  }
  function falta(nums, s, padrao) {
    const m = nums.map((n) => marcado(n, s));
    if (padrao === "cheia") return m.filter((x) => !x).length;
    const linhas = []; for (let r = 0; r < 5; r++) linhas.push([0, 1, 2, 3, 4].map((c) => r * 5 + c)); for (let c = 0; c < 5; c++) linhas.push([0, 1, 2, 3, 4].map((r) => r * 5 + c));
    linhas.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
    return Math.min(...linhas.map((l) => l.filter((i) => !m[i]).length));
  }
  function grade(nums, s, grande, marcas, numCartela) {
    const toque = marcas && modoManual(), agora = toque && s && s.length ? s[s.length - 1] : null;
    return `<div class="grade5">${LETRAS.map((L, i) => `<span class="cab l${i}">${L}</span>`).join("")}${nums.map((n, i) => n === 0 ? `<span class="c livre">${grande ? "★ LIVRE" : "★"}</span>`
      : `<span class="c l${i % 5} ${(marcas ? marcas[i] : s && s.includes(n)) ? "marcado" : ""} ${toque ? "toca" : ""} ${n === agora && !(marcas && marcas[i]) ? "saiu-agora" : ""}" ${toque ? `data-acao="marcarCel" data-cart="${numCartela}" data-i="${i}" role="button"` : ""}>${n}</span>`).join("")}</div>`;
  }
  function desenharJogo() {
    const e = J.est, corpo = $("#corpo"), barra = $("#barra"); if (!corpo) return;
    const minhas = J.cartelas.filter((c) => c.minha);
    if (e.estado === "aberta") {
      corpo.innerHTML = `<h1 style="margin-top:6px">Escolha as suas cartelas</h1>
        <div class="compartilhar"><button class="btn zap" data-acao="compartilhar">${ICO_ZAP} Chamar mais gente pelo WhatsApp</button></div>
        <div class="faixa">🎟️ Você escolheu <b>${minhas.length}</b> de ${e.max}. Toque numa cartela para pegar ou devolver. ${e.padrao === "linha" ? "Ganha quem completar uma linha." : "Ganha quem completar a cartela."}</div>
        <div class="cartelas-grade">${J.cartelas.map((c) => `<div class="cartela ${c.minha ? "escolhida" : ""}" data-acao="escolher" data-num="${c.num}" role="button" aria-pressed="${c.minha}"><div class="num-cartela"><b>Cartela ${c.num}</b><span>${c.minha ? "✔ sua" : ""}</span></div>${grade(c.numeros, null, false)}</div>`).join("") || '<p class="suave">Nenhuma cartela livre.</p>'}</div>`;
      barra.innerHTML = `<div class="barra-acoes"><div><div class="btn cheio" style="cursor:default">${minhas.length ? "✔ Pronto! Espere o sorteio começar" : "Escolha pelo menos 1 cartela"}</div></div></div>`;
      return;
    }
    const s = e.sorteados || [], ult = s[s.length - 1], ganh = e.ganhadores || [];
    if (ult && ult !== J.ultimaBola) { J.ultimaBola = ult; if (navigator.vibrate) navigator.vibrate(60); }
    corpo.innerHTML = `${!minhas.length ? '<div class="faixa alerta">As cartelas foram fechadas e você não escolheu nenhuma. Acompanhe o sorteio por aqui.</div>' : ""}
      ${ganh.length ? `<div class="ganhador"><div style="font-size:40px">🎉</div><h2>BINGO!</h2><p style="font-size:17px;margin:6px 0 0">${ganh.map((g) => `<b>${esc(g.nome)}</b> · cartela ${g.cartela}`).join("<br>")}</p>${e.estado === "pausa" ? '<p class="suave mini">Aguarde quem sorteia continuar.</p>' : ""}</div>` : ""}
      ${e.estado === "fim" ? '<div class="faixa ok">🏁 Bingo encerrado. Obrigado por jogar!</div>' : ""}
      <div class="card" style="display:flex;align-items:center;gap:16px">
        <div class="bola-grande pequena ${ult ? "nova " + nl(ult) : "vazia"}"><div class="miolo">${ult ? `<span class="letra">${letra(ult)}</span><span class="numero">${ult}</span>` : "…"}</div></div>
        <div><b style="font-size:18px">${ult ? "Saiu " + letra(ult) + " " + ult : "Aguardando a primeira bola"}</b><p class="suave" style="margin:4px 0 0">${s.length} de 75 bolas</p><div class="ultimas" style="justify-content:flex-start">${s.slice(-5, -1).reverse().map((n) => `<span class="${nl(n)}">${n}</span>`).join("")}</div></div></div>
      <div class="minhas">${minhas.map((c) => { const m = marcasDe(c, s), f = faltaM(m, e.padrao), ok = f === 0;
        return `<div class="cartela-jogo ${ok ? "ganhou" : f === 1 ? "quase" : ""}"><div class="num-cartela" style="display:flex;justify-content:space-between;margin-bottom:8px"><b>Cartela ${c.num}</b><span class="${f === 1 ? "" : "suave"}">${ok ? "🏆 Completou!" : f === 1 ? "⚡ Falta 1!" : "faltam " + f}</span></div>${grade(c.numeros, s, true, m, c.num)}
          <div class="rodape-c"><label class="auto-sw"><input type="checkbox" data-acao="modoAuto" ${modoManual() ? "" : "checked"}><span class="trilho"><i></i></span><span><b>Automático</b><small>${modoManual() ? "Desligado: toque no número que saiu" : "Ligado: marca sozinha"}</small></span></label><button class="btn ${ok ? "verde" : ""}" data-acao="gritar" data-num="${c.num}" ${ok && e.estado !== "fim" ? "" : "disabled"}>📣 BINGO!</button></div></div>`; }).join("")}</div>`;
    barra.innerHTML = "";
    const minhaGanhou = ganh.some((g) => minhas.some((c) => c.num === g.cartela));
    if (minhaGanhou && !J.festejou) { J.festejou = true; confete(); }
  }

  // ---------------- brincadeiras com o nome dos jogadores (29/12/2026)
  // Só no aparelho que sorteia (ligado no alto-falante): fala depois do número, com a mesma voz Kore, e mostra a frase na tela.
  const Z = { cod: null, nomes: [], conhecidos: null, chave: "", buscando: false, passo: null, pronta: null, sacos: {}, falando: 0, ultima: 0, ganh: null, semVozAte: 0 };
  const TEMPO_FRASE = 9000, A_CADA = 3; // no sorteio: uma brincadeira a cada 3 bolas
  // tira sem repetir até acabar a lista
  function tirar(tipo, lista) {
    let saco = (Z.sacos[tipo] || []).filter((x) => lista.includes(x));
    if (!saco.length) { saco = lista.slice(); for (let i = saco.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [saco[i], saco[k]] = [saco[k], saco[i]]; } }
    const x = saco.pop(); Z.sacos[tipo] = saco; return x;
  }
  const igual = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
  function criarFrase(est) {
    const B = window.BRINCADEIRAS; if (!B || !Z.nomes.length) return null;
    const ganh = est.ganhadores || [], festa = ganh.length && est.estado === "pausa";
    const resto = Z.nomes.filter((n) => !ganh.some((g) => igual(g.nome, n)));
    const n = festa ? ganh[ganh.length - 1].nome.trim() : resto.length ? tirar("nome", resto) : null; if (!n) return null;
    const outros = resto.filter((x) => !igual(x, n)), tipo = festa ? "ganhou" : est.estado === "aberta" ? "espera" : "jogo";
    const frase = tirar(tipo + (outros.length ? 2 : 1), outros.length ? B[tipo].concat(B[tipo + "Dupla"]) : B[tipo]);
    return { frase, n, m: outros.length && frase.includes("{m}") ? outros[Math.floor(Math.random() * outros.length)] : "" };
  }
  function mostrarFrase(f, cara) {
    const caixa = $("#zoeira"); if (!caixa || !f) return;
    caixa.innerHTML = `<span class="carinha" aria-hidden="true">${cara}</span><p>${esc(f.frase).replace(/\{([nm])\}/g, (_, k) => `<b>${esc(f[k])}</b>`)}</p>`;
    caixa.classList.remove("esconde");
  }
  // pede a fala pronta para a nuvem (voz Gemini Kore)
  function gravarFala(f) {
    f.texto = f.frase.replace(/\{([nm])\}/g, (_, k) => f[k]); f.estado = "esperando";
    if (cfg().voz === false || Date.now() < Z.semVozAte) { f.estado = "sem"; return f; }
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 50000);
    f.fim = fetch(API.url + "/functions/v1/bingo-voz", { method: "POST", signal: ctl.signal, headers: { apikey: API.chave, "Content-Type": "application/json" }, body: JSON.stringify({ codigo: H.cod, host: H.host, texto: f.texto }) })
      .then((r) => { if (!r.ok) throw new Error("voz " + r.status); return r.blob(); })
      .then((b) => { f.url = URL.createObjectURL(b); f.estado = "pronta"; })
      .catch(() => { f.estado = "sem"; Z.semVozAte = Date.now() + 60000; }).finally(() => clearTimeout(t));
    return f;
  }
  const falandoAgora = () => Date.now() < Z.falando;
  function falarFrase(f, cara) {
    mostrarFrase(f, cara); if (cfg().voz === false) return;
    const acabou = () => { Z.falando = 0; if (f.url) { URL.revokeObjectURL(f.url); f.url = null; } H.proxAuto = Math.max(H.proxAuto || 0, Date.now() + 1200); };
    Z.falando = Date.now() + 14000;
    if (f.estado !== "pronta") { if (!falarTexto(f.texto, acabou)) acabou(); return; } // sem a voz da nuvem: voz do aparelho
    const a = new Audio(f.url); vozCache.atual = a; a.onended = a.onpause = a.onerror = acabou; a.play().catch(acabou);
  }
  // chamada quando a voz termina de falar o número
  function brincarDepoisDaBola(quantas) {
    const e = H.est; if (cfg().brincadeiras === false || !e || e.estado !== "jogando" || H.suspense || (e.sorteados || []).length !== quantas) return;
    if (quantas - Z.ultima < A_CADA && quantas !== 2) return;
    const f = Z.pronta; if (!f || f.estado === "esperando") return; // ainda gravando: fica para a próxima bola
    Z.pronta = null; Z.ultima = quantas; falarFrase(f, "😜");
  }
  async function brincarGanhador(est) {
    const f = criarFrase(est); if (!f) return;
    gravarFala(f); await new Promise((r) => setTimeout(r, 4500));
    if (!H.est || H.cod !== est.codigo || H.est.estado !== "pausa") return;
    mostrarFrase(f, "🎉"); await f.fim; // o texto aparece logo; a voz entra quando ficar pronta
    if (H.est && H.cod === est.codigo && H.est.estado === "pausa") falarFrase(f, "🎉");
  }
  async function buscarNomes(est) {
    const chave = est.codigo + "|" + est.estado + "|" + est.jogadores;
    if (Z.buscando || chave === Z.chave) return;
    Z.buscando = true;
    try {
      const l = await rpc("bingo_jogadores", { p_codigo: H.cod, p_host: H.host });
      if (Z.cod !== est.codigo) return;
      const nomes = [];
      l.filter((j) => est.estado === "aberta" || j.cartelas > 0).forEach((j) => { const n = j.nome.trim(); if (n && !nomes.some((x) => igual(x, n))) nomes.push(n); });
      const novo = est.estado === "aberta" && Z.conhecidos ? nomes.filter((n) => !Z.conhecidos.includes(n)).pop() : null;
      Z.conhecidos = nomes; Z.nomes = nomes; Z.chave = chave;
      if (novo && window.BRINCADEIRAS) { Z.passo = est.estado + Math.floor(Date.now() / TEMPO_FRASE); mostrarFrase({ frase: window.BRINCADEIRAS.espera[0], n: novo, m: "" }, "👋"); }
    } catch (e) { /* sem internet: tenta de novo na próxima volta */ } finally { Z.buscando = false; }
  }
  async function brincar() {
    const caixa = $("#zoeira"), est = H.est; if (!caixa) return;
    if (cfg().brincadeiras === false || !est) { caixa.classList.add("esconde"); return; }
    if (Z.cod !== est.codigo) Object.assign(Z, { cod: est.codigo, nomes: [], conhecidos: null, chave: "", passo: null, pronta: null, sacos: {}, ultima: (est.sorteados || []).length, ganh: (est.ganhadores || []).length, falando: 0 });
    await buscarNomes(est); if (!caixa.isConnected) return;
    const qtd = (est.sorteados || []).length, g = (est.ganhadores || []).length;
    if (qtd < Z.ultima) Z.ultima = 0;
    if (g > Z.ganh) { Z.pronta = null; brincarGanhador(est); } Z.ganh = g;
    if (est.estado === "jogando") { // deixa a próxima fala gravada antes da hora
      if (!Z.pronta && Z.nomes.length) { const f = criarFrase(est); if (f) Z.pronta = gravarFala(f); }
      return;
    }
    Z.pronta = null;
    if (est.estado !== "aberta") return;
    const passo = est.estado + Math.floor(Date.now() / TEMPO_FRASE); if (passo === Z.passo) return; Z.passo = passo;
    const f = criarFrase(est); if (f) mostrarFrase(f, "👋"); else caixa.classList.add("esconde");
  }

  // ---------------- voz e festa
  function falarTexto(t, depois) {
    if (cfg().voz === false || !window.speechSynthesis) return false;
    try { const u = new SpeechSynthesisUtterance(t); u.lang = "pt-BR"; u.rate = .95; const v = speechSynthesis.getVoices().find((x) => /pt-BR|pt_BR/i.test(x.lang)); if (v) u.voice = v; if (depois) u.onend = u.onerror = depois; speechSynthesis.cancel(); speechSynthesis.speak(u); return true; } catch (e) { return false; }
  }
  function falar(n) { falarTexto(letra(n) + ", " + n); }
  // vozes gravadas (Gemini, voz Kore) com frases de bingo; sem o arquivo, usa a voz do aparelho
  const VOZ_V = 1, vozCache = {};
  function idVoz(n) { return "n" + String(n).padStart(2, "0"); }
  function preCarregarVozes() { if (cfg().voz === false || vozCache._ok) return; vozCache._ok = 1; const lista = ["comecou", "bingo"]; for (let n = 1; n <= 75; n++) lista.push(idVoz(n)); lista.forEach((id, i) => setTimeout(() => fetch("voz/" + id + ".mp3?v=" + VOZ_V).catch(() => {}), i * 60)); }
  function tocar(id, alternativa, depois) {
    if (cfg().voz === false) { if (depois) depois(); return; }
    try { if (window.speechSynthesis) speechSynthesis.cancel(); if (vozCache.atual) vozCache.atual.pause(); } catch (e) {}
    const a = new Audio("voz/" + id + ".mp3?v=" + VOZ_V); vozCache.atual = a; let caiu = false;
    const plano = () => { if (caiu) return; caiu = true; if (alternativa) falarTexto(alternativa, depois); };
    a.onerror = plano; if (depois) a.onended = depois; a.play().catch(plano);
  }
  function anunciar(n, quantas) { setTimeout(() => tocar(idVoz(n), letra(n) + ", " + n, () => setTimeout(() => brincarDepoisDaBola(quantas), 350)), 250); }
  // efeitos sonoros (feitos na hora, sem arquivo)
  let ctxSom = null;
  function som() { if (cfg().efeitos === false) return null; try { ctxSom = ctxSom || new (window.AudioContext || window.webkitAudioContext)(); if (ctxSom.state === "suspended") ctxSom.resume(); return ctxSom; } catch (e) { return null; } }
  function ruido(ctx, seg) { const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seg), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  function tambor(seg) {
    const ctx = som(); if (!ctx) return; const t0 = ctx.currentTime, buf = ruido(ctx, .08);
    for (let t = 0; t < seg; t += .055) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf; f.type = "bandpass"; f.frequency.value = 900 + t * 500; f.Q.value = .8;
      const v = .12 + .5 * (t / seg); g.gain.setValueAtTime(v, t0 + t); g.gain.exponentialRampToValueAtTime(.001, t0 + t + .07);
      s.connect(f).connect(g).connect(ctx.destination); s.start(t0 + t); s.stop(t0 + t + .08);
    }
  }
  function prato() {
    const ctx = som(); if (!ctx) return; const t0 = ctx.currentTime;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = ruido(ctx, 1.2); f.type = "highpass"; f.frequency.value = 5000;
    g.gain.setValueAtTime(.45, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + 1.1); s.connect(f).connect(g).connect(ctx.destination); s.start(t0);
    const o = ctx.createOscillator(), g2 = ctx.createGain(); o.type = "sine"; o.frequency.setValueAtTime(120, t0); o.frequency.exponentialRampToValueAtTime(50, t0 + .25);
    g2.gain.setValueAtTime(.7, t0); g2.gain.exponentialRampToValueAtTime(.001, t0 + .3); o.connect(g2).connect(ctx.destination); o.start(t0); o.stop(t0 + .32);
  }
  function fanfarra() {
    const ctx = som(); if (!ctx) return; const t0 = ctx.currentTime;
    [[523, 0], [659, .12], [784, .24], [1047, .38], [784, .56], [1047, .68]].forEach(([fr, t], i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "square"; o.frequency.value = fr; const d = i === 5 ? .7 : .14;
      g.gain.setValueAtTime(.0001, t0 + t); g.gain.exponentialRampToValueAtTime(.12, t0 + t + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + t + d);
      o.connect(g).connect(ctx.destination); o.start(t0 + t); o.stop(t0 + t + d + .02);
    });
  }
  function confete() {
    const cores = document.documentElement.dataset.modo === "infantil" ? ["#E5352B", "#FFC91F", "#0E9A56", "#8A35D0", "#F07A00"] : ["#F0D08C", "#C99A4A", "#FBF5E6", "#9C2F2B", "#2E7148"];
    for (let i = 0; i < 90; i++) { const c = document.createElement("i"); c.className = "confete"; c.style.left = Math.random() * 100 + "vw"; c.style.background = cores[i % cores.length]; c.style.animationDuration = 2 + Math.random() * 2.5 + "s"; c.style.animationDelay = Math.random() * .6 + "s"; document.body.appendChild(c); setTimeout(() => c.remove(), 5500); }
  }

  // ---------------- ações
  document.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-acao]"); if (!b) return;
    const a = b.dataset.acao;
    if (a === "irCriar") location.hash = "#criar";
    else if (a === "modoBingo") location.hash = "#criar/" + b.dataset.m;
    else if (a === "irEntrar") location.hash = "#entrar";
    else if (a === "tema") { const c = cfg(); c.tema = b.dataset.t; salvarCfg(c); telaAjustes(); }
    else if (a === "salvarEmpresa") { const c = cfg(); c.empresa = $("#cfgEmpresa").value.trim(); c.voz = $("#cfgVoz").checked; c.efeitos = $("#cfgEfeitos").checked; c.telaCheia = $("#cfgTela").checked; c.brincadeiras = $("#cfgZoeira").checked; salvarCfg(c); aviso("Salvo."); telaAjustes(); }
    else if (a === "compartilhar") {
      const cod = H.cod && /^#sala\//.test(location.hash) ? H.cod : J.cod, e = (/^#sala\//.test(location.hash) ? H.est : J.est) || {};
      const t = "🎱 Vem jogar bingo comigo" + (e.nome ? " (" + e.nome + ")" : "") + "!\nToque no link, coloque o seu nome e escolha as suas cartelas:\n" + linkSala(cod) + "\n\nCódigo da sala: " + cod;
      window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener");
    }
    else if (a === "copiarLink") { const l = linkSala(H.cod); (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(() => aviso("Link copiado. Cole no WhatsApp, Instagram ou onde quiser."), () => prompt("Copie o link:", l)); }
    else if (a === "mandarApp") { const t = "🎱 RMD Bingo: bingo no celular! Quem cria sorteia e os outros jogam com a cartela no próprio celular.\n" + location.origin + location.pathname; window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener"); }
    else if (a === "comecar") { if (confirm("Fechar a escolha de cartelas e começar o sorteio? Depois disso ninguém mais escolhe cartela.")) comandar("comecar"); }
    else if (a === "sortear") { b.disabled = true; await comandar("sortear"); }
    else if (a === "continuar") comandar("continuar");
    else if (a === "encerrar") { if (confirm("Encerrar este bingo?")) comandar("encerrar"); }
    else if (a === "novaRodada") { if (confirm("Começar uma nova rodada? As cartelas são trocadas e cada pessoa escolhe de novo.")) { H.ultimaBola = null; comandar("nova_rodada"); } }
    else if (a === "escolher") {
      if (J.escolhendo) return; J.escolhendo = true;
      const num = +b.dataset.num, c = J.cartelas.find((x) => x.num === num), quero = !(c && c.minha);
      try { await rpc("bingo_escolher", { p_token: J.tok, p_num: num, p_quero: quero }); if (c) c.minha = quero; desenharJogo(); await carregarCartelas(); desenharJogo(); }
      catch (e) { aviso(e.message); await carregarCartelas(); desenharJogo(); }
      finally { J.escolhendo = false; }
    }
    else if (a === "modo") { gravar("bingo_modo", b.dataset.m); desenharJogo(); }
    else if (a === "modoAuto") { gravar("bingo_modo", b.checked ? "auto" : "manual"); desenharJogo(); }
    else if (a === "marcarCel") {
      const mm = marcasManuais(), k = b.dataset.cart, i = +b.dataset.i, lst = mm[k] || [];
      mm[k] = lst.includes(i) ? lst.filter((x) => x !== i) : lst.concat(i); gravar("bingo_marcas_" + J.cod, mm);
      if (navigator.vibrate) navigator.vibrate(25); desenharJogo();
    }
    else if (a === "telaCheia") alternarTelaCheia();
    else if (a === "gritar") {
      b.disabled = true;
      try { const r = await rpc("bingo_gritar", { p_token: J.tok, p_num: +b.dataset.num }); if (r.valeu) { aviso("🎉 BINGO conferido! Quem sorteia já viu."); confete(); J.festejou = true; } else aviso(modoManual() ? "Ainda não: tem número marcado que não saiu. Confira a sua cartela." : "Ainda não completou."); await atualizarJogo(false); }
      catch (e) { aviso(e.message); b.disabled = false; }
    }
  });

  // ---------------- rotas
  // 12/12/2026: na tela de quem sorteia (tablet/computador) a bola e os números ocupam a tela toda
  window.addEventListener("resize", () => { if (/^#sala\//.test(location.hash) && H.est && H.est.estado === "aberta") { clearTimeout(render.rz); render.rz = setTimeout(desenharSala, 250); } });
  function render() {
    document.body.classList.remove("tela-palco", "tela-sala");
    clearInterval(H.tAuto); H.auto = false;
    const h = (location.hash || "#inicio").slice(1).split("/");
    if (h[0] !== "sala" && h[0] !== "jogar") vestir(ler("bingo_modo_visual"));
    if (h[0] === "criar") telaCriar(h[1]);
    else if (h[0] === "entrar") telaEntrar(h[1] || "");
    else if (h[0] === "ajustes") telaAjustes();
    else if (h[0] === "sala" && h[1]) telaSala(h[1].toUpperCase());
    else if (h[0] === "jogar" && h[1]) telaJogar(h[1].toUpperCase());
    else telaInicio();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", render);
  // QR Code: ...?sala=CODIGO abre direto a sala
  const m = location.search.match(/[?&]sala=([A-Za-z0-9]{4,8})/);
  if (m) { history.replaceState(null, "", location.pathname + "#jogar/" + m[1].toUpperCase()); }
  render();
  // atualiza a sala/jogo a cada 1,5 s com a tela aberta
  setInterval(() => { if (document.hidden) return; if (/^#sala\//.test(location.hash)) { atualizarSala(false); brincar(); } else if (/^#jogar\//.test(location.hash)) atualizarJogo(false); }, 1500);
  if (window.speechSynthesis) speechSynthesis.getVoices();
})();
