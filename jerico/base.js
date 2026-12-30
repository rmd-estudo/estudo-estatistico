/* RMD Jogos da turma — base comum (salas, QR Code, celular, voz gravada, ajustes). Cada jogo se descreve em jogo.js (window.JOGO). 30/12/2026.
   Banco: Supabase beta-cloud (funções jogo_* e jerico_*). */
(function () {
  "use strict";
  const JOGO = window.JOGO, K = "rmd_" + JOGO.id + "_";
  const API = { url: "https://cxzzutbijljjteapowuv.supabase.co", chave: "sb_publishable_aMDO3LAivnM7dSonKxzOKg_3eLGaNwy" };
  const $ = (s, r) => (r || document).querySelector(s), app = $("#app");
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const vezes = (n, a, b) => n + " " + (n === 1 ? a : b), espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const ERROS = Object.assign({
    SALA_NAO_EXISTE: "Essa sala não existe ou já foi apagada. Confira o código.", SALA_CHEIA: "A sala está cheia.", NOME: "Digite o seu nome.", MUITAS_SALAS: "Muitas salas criadas agora. Tente daqui a pouco.",
    SO_QUEM_CRIOU: "Só quem criou a sala pode fazer isso.", POUCA_GENTE: `Precisa de pelo menos ${JOGO.minimo} pessoas.`, JA_PASSOU: "Essa parte já passou.", VOTO: "Escolha outra pessoa.", PROXIMA_RODADA: "Você entra na próxima rodada.", SEM_VOTOS: "Ninguém votou ainda."
  }, JOGO.erros);
  function ler(k) { try { return JSON.parse(localStorage.getItem(K + k)); } catch (e) { return null; } }
  function gravar(k, v) { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) {} }
  const cfg = () => ler("cfg") || {};
  document.documentElement.dataset.tema = cfg().tema || "medio";
  function aviso(t) { const a = $("#aviso"); a.textContent = t; a.classList.add("ver"); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove("ver"), 2800); }
  async function rpc(nome, args) {
    let r; try { r = await fetch(`${API.url}/rest/v1/rpc/${nome}`, { method: "POST", cache: "no-store", headers: { apikey: API.chave, Authorization: "Bearer " + API.chave, "Content-Type": "application/json" }, body: JSON.stringify(args || {}) }); }
    catch (e) { const x = new Error("Sem internet agora."); x.cod = "NET"; throw x; }
    const txt = await r.text(); let j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) {}
    if (!r.ok) { const cod = (j && j.message) || "", x = new Error(ERROS[cod] || "Não deu certo agora. Tente de novo."); x.cod = cod; throw x; } return j;
  }

  // ---------------- tela cheia e topo
  const instalado = () => matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true;
  const podeTela = () => !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen), emTela = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function telaCheia() { const d = document.documentElement; try { const p = (d.requestFullscreen || d.webkitRequestFullscreen).call(d, { navigationUI: "hide" }); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  document.addEventListener("pointerdown", function um() { document.removeEventListener("pointerdown", um, true); if (!instalado() && cfg().telaCheia !== false && podeTela() && !emTela()) telaCheia(); }, true);
  document.addEventListener("fullscreenchange", () => { const b = $("[data-acao=telaCheia]"); if (b) b.textContent = emTela() ? "⤡" : "⛶"; });
  const topo = (sub, voltar) => `<header class="topo">${voltar ? `<a class="ico-btn" href="${voltar}" aria-label="Voltar">←</a>` : ""}<img src="icones/icone-192.png" alt=""><div class="nomes"><b>${esc(cfg().empresa || JOGO.nome)}</b><span>${esc(sub || JOGO.frase)}</span></div>
    ${instalado() ? "" : `<button class="ico-btn" data-acao="telaCheia" aria-label="Tela cheia ou mostrar o navegador">${emTela() ? "⤡" : "⛶"}</button>`}<a class="ico-btn" href="#ajustes" aria-label="Ajustes">⚙️</a></header>`;

  // ---------------- telas simples
  const pilulas = (id, op, sel) => `<div class="pilulas" id="${id}">${op.map(([k, n]) => `<button type="button" class="pilula" data-p="${esc(k)}" aria-pressed="${k === sel}">${esc(n)}</button>`).join("")}</div>`;
  const minhas = () => (ler("salas") || []).filter((h) => Date.now() - h.em < 3 * 86400000);
  function telaInicio() {
    const meus = minhas();
    app.innerHTML = `${topo()}<section class="heroi">${JOGO.desenho()}<h1>${JOGO.titulo}</h1><p class="suave">${JOGO.resumo}</p></section>
    ${RMDVideo.botao()}<div class="menu-inicio"><button class="opcao" data-acao="ir" data-h="#criar"><span class="ic">📺</span><b>Começar um jogo</b><span>Este aparelho vira a tela da turma: ligue na TV e no alto-falante.</span></button>
      <button class="opcao" data-acao="ir" data-h="#entrar"><span class="ic">🙋</span><b>Entrar num jogo</b><span>Leia o QR Code com a câmera do celular ou digite o código da sala.</span></button></div>
    <div class="card"><h3>Como se joga</h3><p class="suave">${JOGO.regras.map((r, i) => `${i + 1}. ${r}`).join("<br>")}</p></div>
    ${meus.length ? `<div class="card"><h3>Suas salas abertas</h3>${meus.map((h) => `<a class="btn cheio" style="margin-top:10px" href="#sala/${h.codigo}">Sala ${esc(h.codigo)}${h.nome ? " · " + esc(h.nome) : ""}</a>`).join("")}</div>` : ""}
    <div class="rodape-rmd">${JOGO.nome} · sistema RMD · versão ${JOGO.versao}</div>`;
  }
  const chave = (id, t, on) => `<label style="display:flex;gap:12px;align-items:center;margin-top:12px;font-weight:600"><input type="checkbox" id="${id}" ${on ? "checked" : ""} style="width:22px;height:22px"> ${t}</label>`;
  function telaAjustes() {
    const c = cfg();
    app.innerHTML = `${topo("Ajustes", "#inicio")}<h1 style="margin-top:6px">Ajustes</h1>
    <div class="card"><h3>Aparência</h3><div class="pilulas" style="margin-top:12px">${[["medio", "Médio (padrão)"], ["escuro", "Escuro"], ["claro", "Claro"]].map(([k, n]) => `<button class="pilula" data-acao="tema" data-t="${k}" aria-pressed="${(c.tema || "medio") === k}">${n}</button>`).join("")}</div></div>
    <div class="card"><h3>Nome da empresa, igreja ou evento</h3><label class="campo">Aparece no alto de todas as telas<input id="cfgEmpresa" maxlength="50" value="${esc(c.empresa || "")}" placeholder="Ex.: Noite dos jovens"></label></div>
    <div class="card"><h3>Som e tela</h3>${chave("cfgVoz", "Voz do narrador (no aparelho da turma)", c.voz !== false)}${chave("cfgEfeitos", "Efeitos sonoros", c.efeitos !== false)}${chave("cfgTela", "Abrir em tela cheia", c.telaCheia !== false)}</div>
    <button class="btn rosa cheio grande" style="margin-top:16px" data-acao="salvar">Salvar os ajustes</button><div class="rodape-rmd">${JOGO.nome} · versão ${JOGO.versao}</div>`;
  }
  function telaCriar() {
    const guard = ler("opcoes") || {};
    app.innerHTML = `${topo("Novo jogo", "#inicio")}<h1 style="margin-top:6px">Começar um jogo</h1><form class="card" id="fCriar">
      ${JOGO.opcoes.map((o) => `<div class="campo">${o.nome}${pilulas("op-" + o.id, o.ops, o.ops.some((x) => x[0] === guard[o.id]) ? guard[o.id] : o.padrao)}${o.nota ? `<span class="mini suave">${o.nota}</span>` : ""}</div>`).join("")}
      <label class="campo">Nome da noite (opcional)<input name="nome" maxlength="60" placeholder="Ex.: Noite dos jovens"></label>
      <button class="btn rosa cheio grande" style="margin-top:16px" type="submit">Criar e mostrar o QR Code</button><p class="mini" id="erro" style="color:var(--perigo)"></p></form>`;
    app.querySelectorAll(".pilulas").forEach((g) => g.addEventListener("click", (ev) => { const b = ev.target.closest("[data-p]"); if (b) g.querySelectorAll("[data-p]").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
    $("#fCriar").addEventListener("submit", async (ev) => {
      ev.preventDefault(); const f = ev.target, bt = f.querySelector("[type=submit]"); bt.disabled = true;
      try {
        const c = {}; JOGO.opcoes.forEach((o) => { c[o.id] = $(`#op-${o.id} [aria-pressed=true]`).dataset.p; }); gravar("opcoes", c);
        const r = await rpc(JOGO.id + "_criar", { p_nome: f.nome.value, p_config: c }), l = minhas(); l.unshift({ codigo: r.codigo, host: r.host, nome: f.nome.value.trim(), em: Date.now() }); gravar("salas", l.slice(0, 10));
        location.hash = "#sala/" + r.codigo;
      } catch (e) { $("#erro").textContent = e.message; bt.disabled = false; }
    });
  }
  function telaEntrar(cod, msg) {
    app.innerHTML = `${topo("Entrar no jogo", "#inicio")}<h1 style="margin-top:6px">Entrar num jogo</h1><form class="card" id="fEntrar"><p class="suave" style="margin:0">Digite o código que aparece na tela da turma e o seu nome.</p>
      <label class="campo">Código da sala<input name="cod" maxlength="5" autocapitalize="characters" autocomplete="off" value="${esc(cod || "")}" placeholder="Ex.: K7QPX" style="letter-spacing:.2em;text-transform:uppercase"></label>
      <label class="campo">Seu nome<input name="nome" maxlength="24" autocomplete="given-name" value="${esc(ler("nome") || "")}" required></label>
      <button class="btn ciano cheio grande" style="margin-top:16px" type="submit">Entrar</button>${RMDVideo.botao()}<p class="mini" id="erro" style="color:var(--perigo)">${esc(msg || "")}</p></form>`;
    $("#fEntrar").addEventListener("submit", async (ev) => {
      ev.preventDefault(); const f = ev.target, bt = f.querySelector("button"); bt.disabled = true;
      try { const r = await rpc(JOGO.id + "_entrar", { p_codigo: f.cod.value.trim().toUpperCase(), p_nome: f.nome.value }); gravar("nome", f.nome.value.trim()); gravar("jog_" + r.sala, { token: r.token, nome: r.nome }); if (location.hash === "#jogar/" + r.sala) render(); else location.hash = "#jogar/" + r.sala; }
      catch (e) { $("#erro").textContent = e.message; bt.disabled = false; }
    });
  }
  const linkSala = (c) => location.origin + location.pathname + "?sala=" + c;

  // ---------------- tela da turma (TV)
  const H = { cod: null, host: null, est: null, fim: 0, desde: 0, ocupado: false, lendo: false, mandando: false, dez: false };
  const naSala = () => /^#sala\//.test(location.hash), hostDe = (c) => minhas().find((h) => h.codigo === c);
  async function telaSala(cod) {
    const h = hostDe(cod); if (!h) { location.hash = "#jogar/" + cod; return; }
    Object.assign(H, { cod, host: h.host, est: null, ocupado: false, mandando: false, lendo: false });
    app.innerHTML = `${topo("Tela da turma · sala " + cod, "#inicio")}<div id="corpo"><p class="suave">Carregando…</p></div><div id="barra"></div>`; guardarVozes(); await lerSala();
  }
  async function lerSala() {
    if (!H.cod || !naSala() || H.lendo) return; H.lendo = true; const cod = H.cod;
    try {
      const t0 = Date.now(), e = await rpc(JOGO.id + "_estado", { p_codigo: cod }), ant = H.est; if (H.cod !== cod) return;
      if (!e) { app.innerHTML = `${topo("", "#inicio")}<div class="faixa alerta">Essa sala não existe mais.</div>`; H.cod = null; return; }
      H.est = e; if (e.estado !== "aberta") RMDVideo.comecou(); if (e.falta_ms != null) H.fim = (t0 + Date.now()) / 2 + e.falta_ms; if (ant && ant.versao === e.versao) return;
      const mudou = !ant || ant.estado !== e.estado || ant.rodada !== e.rodada; if (mudou) { H.desde = Date.now(); H.dez = false; }
      const susp = mudou && ant && JOGO.suspense && JOGO.suspense(e, ant);
      if (susp) { H.ocupado = true; desenharSuspense(susp); tambor(3); await falar(susp.voz, susp.texto); await espera(500); H.ocupado = false; if (H.cod !== cod || !naSala()) return; }
      if (!H.ocupado) desenharSala(); if (mudou && ant || ant && JOGO.passo && JOGO.passo(e, ant)) JOGO.aoMudar(e, ant, R);
    } catch (x) { if (x.cod !== "NET") aviso(x.message); } finally { H.lendo = false; }
  }
  function desenharSuspense(s) { const c = $("#corpo"); if (c) c.innerHTML = `<div class="grande-cartao suspense"><div class="simb pulsa">${s.simbolo}</div><h1>${esc(s.titulo)}</h1></div>`; $("#barra").innerHTML = ""; }
  function acoes(l) { $("#barra").innerHTML = l && l.length ? `<div class="barra-acoes"><div>${l.map((a) => `<button class="btn ${a.cls || "rosa"} grande" data-acao="cmd" data-c="${a.c}" ${a.conf ? `data-conf="${esc(a.conf)}"` : ""} ${a.off ? "disabled" : ""} ${a.p ? 'style="flex:.45"' : ""}>${esc(a.t)}</button>`).join("")}</div></div>` : ""; }
  function desenharSala() {
    const e = H.est, corpo = $("#corpo"); if (!e || !corpo) return; const lobby = e.estado === "aberta";
    document.body.classList.toggle("tela-sala", lobby); document.body.classList.toggle("tela-palco", !lobby); document.body.dataset.fase = e.estado;
    if (!lobby) { const t = JOGO.tv(e, R); corpo.innerHTML = t.html; acoes(t.acoes); if (JOGO.depois) JOGO.depois(corpo); relogio(); return; }
    const falta = JOGO.minimo - e.jogadores.length;
    corpo.innerHTML = `<h1 style="margin-top:6px">${esc(e.nome || "Trombetas a postos")}: chamem a turma!</h1>
      <div class="card qr-caixa"><div><div class="qr" id="qr"></div></div><div><p class="suave" style="margin:0">Aponte a <b>câmera do celular</b> para o QR Code, ou entre no jogo e digite:</p><div class="codigo-sala">${esc(e.codigo)}</div><p class="mini suave">${esc(JOGO.resumoSala(e))}</p>
        <div class="compartilhar"><button class="btn zap" data-acao="compartilhar">Mandar o convite pelo WhatsApp</button></div>${RMDVideo.botao()}</div></div>
      <div class="card"><h3>${e.jogadores.length ? vezes(e.jogadores.length, "pessoa já entrou", "pessoas já entraram") : "Quem já entrou"}</h3>${e.jogadores.length ? `<div class="turma">${e.jogadores.map((j) => `<figure>${CENA.pessoa(j.nome)}<figcaption>${esc(j.nome)}</figcaption></figure>`).join("")}</div>` : '<p class="suave">Ninguém ainda. Mostre o QR Code.</p>'}</div>`;
    acoes([{ c: "comecar", t: falta > 0 ? (falta === 1 ? "Falta 1 pessoa" : `Faltam ${falta} pessoas`) : "Começar o jogo", off: falta > 0 }]);
    const q = Math.round(Math.max(230, Math.min(innerWidth >= 900 ? innerWidth * .27 : innerWidth - 100, innerHeight * .55, 560))); $("#qr").style.width = $("#qr").style.height = q + 28 + "px";
    if (window.QRCode) new QRCode($("#qr"), { text: linkSala(e.codigo), width: q, height: q, correctLevel: QRCode.CorrectLevel.M });
  }
  function relogio() {
    const sala = naSala(), e = sala ? H.est : J.est; if (!e || e.falta_ms == null) return; const falta = Math.max(0, (sala ? H.fim : J.fim) - Date.now()), s = Math.ceil(falta / 1000), t = $("#relogio");
    if (t) { t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; t.classList.toggle("acaba", s <= 10); }
    if (!sala || H.ocupado || H.mandando || H.lendo) return;
    if (s <= 10 && s > 7 && !H.dez && JOGO.avisaDez(e)) { H.dez = true; falar("tempo", "Dez segundos!"); }
    if (JOGO.auto(e, falta, Date.now() - H.desde)) comandar("avancar");
  }
  async function comandar(a) {
    if (H.mandando) return; H.mandando = true; const v = H.est && H.est.versao;
    try { await rpc(JOGO.id + "_comandar", { p_codigo: H.cod, p_host: H.host, p_acao: a }); } catch (e) { if (e.cod === "SEM_VOTOS") H.fim = Date.now() + 15000; aviso(e.message); if (naSala() && H.est && H.est.versao === v) desenharSala(); }
    while (H.lendo) await espera(80); H.mandando = false; await lerSala();
  }

  // ---------------- celular do jogador
  const J = { cod: null, tok: null, est: null, fim: 0, html: "", mandando: false, lendo: false, segura: 0 };
  async function telaJogar(cod) {
    const reg = ler("jog_" + cod); if (hostDe(cod) && !reg) { location.hash = "#sala/" + cod; return; } if (!reg) { telaEntrar(cod); return; }
    Object.assign(J, { cod, tok: reg.token, est: null, html: "", mandando: false, lendo: false, segura: 0 }); app.innerHTML = `${topo(reg.nome + " · sala " + cod, "#inicio")}<div id="corpo"><p class="suave">Carregando…</p></div>`; await lerJogo();
  }
  async function lerJogo() {
    if (!J.cod || !/^#jogar\//.test(location.hash) || J.lendo) return; J.lendo = true;
    try {
      const t0 = Date.now(), e = await rpc(JOGO.id + "_estado", { p_codigo: J.cod, p_token: J.tok }), ant = J.est;
      if (!e) { app.innerHTML = `${topo("", "#inicio")}<div class="faixa alerta">Essa sala não existe mais.</div>`; J.cod = null; return; }
      if (e.falta_ms != null) J.fim = (t0 + Date.now()) / 2 + e.falta_ms;
      if (ant && ant.estado !== e.estado) { if (JOGO.suspense && JOGO.suspense(e, ant)) J.segura = Date.now() + 5500; if (navigator.vibrate && JOGO.vibra(e)) navigator.vibrate([120, 80, 120]); window.scrollTo(0, 0); }
      J.est = e; if (e.estado !== "aberta") RMDVideo.comecou(); desenharJogo();
    } catch (x) { if (x.cod === "JOGADOR_NAO_EXISTE") { localStorage.removeItem(K + "jog_" + J.cod); telaEntrar(J.cod, "Entre de novo."); } else if (x.cod !== "NET") aviso(x.message); } finally { J.lendo = false; }
  }
  function desenharJogo() {
    const e = J.est, c = $("#corpo"); if (!e || !c) return; document.body.dataset.fase = e.estado;
    const h = Date.now() < J.segura ? '<div class="grande-cartao"><div class="simb pulsa">📺</div><h2>Olhe para a tela da turma…</h2></div>'
      : e.estado === "aberta" ? `<div class="faixa ok">✔ Você entrou! Olhe para a tela da turma: o jogo já vai começar.</div>${RMDVideo.botao()}<div style="text-align:center;margin-top:24px">${JOGO.desenho()}</div>`
      : !e.eu.joga && e.estado !== "fim" ? '<div class="grande-cartao"><div class="simb">⏳</div><h2>O jogo já começou</h2><p>Você entra na próxima rodada. Enquanto isso, acompanhe na tela da turma.</p></div>' : JOGO.celular(e, R);
    if (h !== J.html) { J.html = h; c.innerHTML = h; } if (JOGO.depoisCel) JOGO.depoisCel(e, R); relogio();
  }
  async function agir(t, v) {
    if (J.mandando) return; J.mandando = true;
    try { const z = await rpc(JOGO.id + "_agir", { p_token: J.tok, p_tipo: t, p_valor: v == null || v === "" ? null : v }); if (navigator.vibrate) navigator.vibrate(40); if (JOGO.respondeu) JOGO.respondeu(t, v, z, R); } catch (e) { aviso(e.message); }
    while (J.lendo) await espera(80); await lerJogo(); J.mandando = false;
  }
  // segredo: só aparece enquanto o dedo segura
  function mostrar(on) { const s = $(".segredo"); if (s) s.classList.toggle("aberto", on); }
  document.addEventListener("pointerdown", (ev) => { if (ev.target.closest(".segredo")) mostrar(true); });
  ["pointerup", "pointercancel", "blur"].forEach((n) => window.addEventListener(n, () => mostrar(false)));
  document.addEventListener("keydown", (ev) => { if ((ev.key === " " || ev.key === "Enter") && ev.target.classList && ev.target.classList.contains("segredo")) { ev.preventDefault(); mostrar(true); } });
  document.addEventListener("keyup", () => mostrar(false));
  document.addEventListener("contextmenu", (ev) => { if (ev.target.closest(".segredo")) ev.preventDefault(); });
  const segredo = (icone, titulo, texto) => `<button class="segredo" type="button">${CENA.segredo}<span class="capa"><i>👆</i><b>Segure aqui para ver</b><small>Esconda a tela dos outros</small></span><span class="dentro"><i>${icone}</i><b>${esc(titulo)}</b><small>${texto}</small></span></button>`;
  const lista = (js, tipo, sel, off) => `<div class="lista-votos">${js.map((j) => `<button class="btn ${sel === j.id ? "rosa" : ""}" data-acao="agir" data-t="${tipo}" data-v="${j.id}" ${off && off(j) ? "disabled" : ""} aria-pressed="${sel === j.id}">${CENA.pessoa(j.nome)}<span>${esc(j.nome)}</span>${sel === j.id ? " ✔" : ""}</button>`).join("")}</div>`;

  // ---------------- voz gravada (Kore) e efeitos
  let tocando = null, guardou = false, ctxSom = null; const giro = {};
  function guardarVozes() { if (guardou || cfg().voz === false) return; guardou = true; fetch("voz/lista.json").then((r) => r.json()).then(async (l) => { for (let i = 0; i < l.length; i += 4) await Promise.all(l.slice(i, i + 4).map((f) => fetch("voz/" + f).then((r) => r.blob()).catch(() => {}))); }).catch(() => { guardou = false; }); }
  function calar() { try { if (tocando) tocando.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }
  function falar(id, texto) {
    return new Promise((ok) => {
      if (cfg().voz === false || !naSala()) { setTimeout(ok, 1500); return; } calar(); const a = tocando = new Audio("voz/" + id + ".mp3"); let caiu = false;
      const plano = () => { if (caiu) return; caiu = true; if (tocando !== a || !texto || !window.speechSynthesis) return ok(); try { const u = new SpeechSynthesisUtterance(texto); u.lang = "pt-BR"; u.onend = u.onerror = ok; speechSynthesis.speak(u); } catch (e) { ok(); } };
      a.onended = ok; a.onpause = () => { caiu = true; ok(); }; a.onerror = plano; a.play().catch(plano); setTimeout(ok, 15000);
    });
  }
  const variar = (id, n) => { giro[id] = (giro[id] || 0) % n + 1; return id + "-" + giro[id]; };
  function som() { if (cfg().efeitos === false || !naSala()) return null; try { ctxSom = ctxSom || new (window.AudioContext || window.webkitAudioContext)(); if (ctxSom.state === "suspended") ctxSom.resume(); return ctxSom; } catch (e) { return null; } }
  function chiado(c, t, dur, tipo, f, vol) { const b = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; q.type = tipo; q.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(q).connect(g).connect(c.destination); s.start(t); }
  function nota(c, t, dur, tipo, f0, vol) { const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.value = f0; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02); }
  function tambor(seg) { const c = som(); if (c) for (let t = 0; t < seg; t += .06) chiado(c, c.currentTime + t, .07, "bandpass", 900 + t * 300, .05 + .18 * t / seg); }
  function notas(l, tipo, dur, vol) { const c = som(); if (c) l.forEach(([f, t]) => nota(c, c.currentTime + t, dur, tipo, f, vol)); }
  const efeitos = { festa: () => { notas([[523, 0], [659, .12], [784, .24], [1047, .38], [784, .56], [1047, .68]], "square", .22, .1); confete(); }, triste: () => notas([[392, 0], [370, .28], [349, .56], [330, .84]], "triangle", .4, .3), noite: () => notas([[330, 0], [262, .5], [220, 1]], "sine", 1.2, .25), dia: () => notas([[523, 0], [659, .18], [784, .36]], "sine", .5, .25), pop: () => notas([[660, 0]], "sine", .12, .3), queda: () => { const c = som(); if (c) [0, .18, .3, .5, .74, 1].forEach((t, i) => chiado(c, c.currentTime + t, .5, "lowpass", 420 - i * 40, .5)); }, acerto: () => notas([[784, 0], [1047, .1], [1319, .2]], "triangle", .3, .28) };
  function confete() { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; const cor = CENA.cores; for (let i = 0; i < 80; i++) { const c = document.createElement("i"); c.className = "confete"; c.style.left = Math.random() * 100 + "vw"; c.style.background = cor[i % 5]; c.style.animationDuration = 2 + Math.random() * 2.5 + "s"; c.style.animationDelay = Math.random() * .6 + "s"; document.body.appendChild(c); setTimeout(() => c.remove(), 5500); } }
  function podio(js) { const o = js.slice().sort((a, b) => b.pontos - a.pontos), pos = (j) => o.findIndex((x) => x.pontos === j.pontos), md = ["🥇", "🥈", "🥉"]; return `<div class="podio">${o.slice(0, 3).map((j) => `<div class="lugar"><span style="font-size:40px">${md[pos(j)]}</span>${CENA.pessoa(j.nome)}<b>${esc(j.nome)}</b><span class="suave">${vezes(j.pontos, "ponto", "pontos")}</span></div>`).join("")}</div>`; }
  const placar = (js) => `<div class="saldos">${js.slice().sort((a, b) => b.pontos - a.pontos).map((j) => `<div class="saldo"><span>${esc(j.nome)}</span><b>${j.pontos}</b></div>`).join("")}</div>`;
  const votos = (l) => `<div class="saldos">${(l || []).map((v) => `<div class="saldo voto"><span><b class="nm">${esc(v.nome)}</b><small>${esc(v.quem)}</small></span><b>${vezes(v.n, "voto", "votos")}</b></div>`).join("")}</div>`;
  const R = { rpc, aviso, agir, chave: () => ({ cod: J.cod, tok: J.tok }), agora: () => (naSala() ? H.est : J.est), falta: () => Math.max(0, (naSala() ? H.fim : J.fim) - Date.now()), esc, vezes, falar, variar, efeitos, segredo, lista, podio, placar, votos };

  // ---------------- ações e rotas
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-acao]"); if (!b) return; const a = b.dataset.acao;
    if (a === "ir") location.hash = b.dataset.h;
    else if (a === "tema") { const c = cfg(); c.tema = b.dataset.t; gravar("cfg", c); document.documentElement.dataset.tema = c.tema; telaAjustes(); }
    else if (a === "salvar") { const c = cfg(); c.empresa = $("#cfgEmpresa").value.trim(); c.voz = $("#cfgVoz").checked; c.efeitos = $("#cfgEfeitos").checked; c.telaCheia = $("#cfgTela").checked; gravar("cfg", c); telaAjustes(); aviso("Salvo."); }
    else if (a === "telaCheia") { if (emTela()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else if (podeTela()) telaCheia(); else aviso('No iPhone: toque em Compartilhar e em "Adicionar à Tela de Início".'); }
    else if (a === "compartilhar") window.open("https://wa.me/?text=" + encodeURIComponent(`Vem jogar ${JOGO.nomeCurto} com a gente!\nToque no link e coloque o seu nome:\n${linkSala(H.cod)}\n\nCódigo da sala: ${H.cod}`), "_blank", "noopener");
    else if (a === "cmd") { if (b.dataset.conf && !confirm(b.dataset.conf)) return; document.querySelectorAll("[data-acao=cmd]").forEach((x) => { x.disabled = true; }); calar(); comandar(b.dataset.c); }
    else if (a === "agir") agir(b.dataset.t, b.dataset.v);
  });
  function render() {
    document.body.classList.remove("tela-palco", "tela-sala"); delete document.body.dataset.fase; calar(); H.cod = null; J.cod = null; const h = (location.hash || "#inicio").slice(1).split("/");
    if (h[0] === "criar") telaCriar(); else if (h[0] === "entrar") telaEntrar(h[1] || ""); else if (h[0] === "ajustes") telaAjustes(); else if (h[0] === "sala" && h[1]) telaSala(h[1].toUpperCase()); else if (h[0] === "jogar" && h[1]) telaJogar(h[1].toUpperCase()); else telaInicio(); window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", render);
  window.addEventListener("resize", () => { if (naSala() && JOGO.depois) JOGO.depois($("#corpo")); });
  const m = location.search.match(/[?&]sala=([A-Za-z0-9]{4,8})/); if (m) history.replaceState(null, "", location.pathname + "#jogar/" + m[1].toUpperCase());
  render(); setInterval(() => { if (document.hidden) return; if (naSala()) lerSala(); else { if (J.est && J.segura && Date.now() > J.segura) { J.segura = 0; desenharJogo(); } lerJogo(); } }, 1200); setInterval(relogio, 250);
})();
