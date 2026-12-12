/* RMD Rede Vidro · Portal da fábrica / distribuidora */
(function () {
  "use strict";
  const VERSAO = 6;
  const API = { url: "https://cxzzutbijljjteapowuv.supabase.co", chave: "sb_publishable_aMDO3LAivnM7dSonKxzOKg_3eLGaNwy" };
  const ZAP_RMD = "5579988653766";
  const GUARDA = "rede_sessao";
  const $ = (s, r) => (r || document).querySelector(s);
  const app = $("#app");

  const TIPOS = { promocao: "Promoção", aumento: "Aumento de preço", evento: "Evento", aviso: "Aviso" };
  const STATUS = { novo: "Novo", aceito: "Aceito", cortando: "Cortando", tempera: "Na têmpera", pronto: "Pronto p/ retirar", entregue: "Entregue", cancelado: "Cancelado" };
  const ORDEM = ["novo", "aceito", "cortando", "tempera", "pronto", "entregue"];
  const TIPO_EMP = { tempera: "Têmpera", distribuidora: "Distribuidora de vidros", aluminio: "Fornecedor de alumínio", outro: "Fornecedor" };

  const S = { token: null, emp: null, tela: "painel", painel: null, avisos: null, pedidos: null, form: null, filtro: "abertos", menu: false, novosAntes: null, msgsAntes: null, convs: null, conv: null, msgs: {}, info: {}, tChat: null };

  /* ---------- utilidades ---------- */
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (v, c) => (Number(v) || 0).toLocaleString("pt-BR", { minimumFractionDigits: c || 0, maximumFractionDigits: c || 0 });
  const dataBR = (d) => { if (!d) return ""; const x = new Date(String(d).length === 10 ? d + "T12:00:00" : d); return x.toLocaleDateString("pt-BR"); };
  const horaBR = (d) => { const x = new Date(d); return x.toLocaleDateString("pt-BR") + " " + x.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }); };
  const iniciais = (n) => String(n || "?").split(/\s+/).filter((w) => /[A-Za-zÀ-ú0-9]/.test(w[0] || "")).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
  const hoje = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const soNum = (s) => String(s || "").replace(/\D/g, "");
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("ver"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("ver"), 3200); }
  function bip() { try { const c = new (window.AudioContext || window.webkitAudioContext)(); [0, .18].forEach((d, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = i ? 1180 : 880; g.gain.setValueAtTime(.0001, c.currentTime + d); g.gain.exponentialRampToValueAtTime(.2, c.currentTime + d + .02); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + d + .16); o.connect(g).connect(c.destination); o.start(c.currentTime + d); o.stop(c.currentTime + d + .2); }); } catch (e) {} }

  const IC = {
    painel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg>',
    avisos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/></svg>',
    pedidos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
    equipe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.7-3.4 3-5 6-5s5.3 1.6 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5c2.4.2 4.2 1.7 5 4.5"/></svg>',
    respostas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="5" width="16" height="12" rx="3"/><path d="M9 21l3-4M8 10h.01M12 10h.01M16 10h.01"/></svg>',
    relatorios: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>',
    enviar: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg>',
    tabela: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11M15 9v11"/></svg>',
    empresa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    sair: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
  };

  /* ---------- servidor ---------- */
  async function rpc(nome, args) {
    let r;
    try {
      r = await fetch(`${API.url}/rest/v1/rpc/${nome}`, { method: "POST", cache: "no-store", headers: { apikey: API.chave, Authorization: "Bearer " + API.chave, "Content-Type": "application/json" }, body: JSON.stringify(args || {}) });
    } catch (e) { throw new Error("Sem internet. Confira a conexão e tente de novo."); }
    const txt = await r.text();
    let j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) {}
    if (!r.ok) {
      const cod = (j && j.message) || "";
      if (["SESSAO_INVALIDA", "BLOQUEADO", "VENCIDO"].includes(cod)) { sairLocal((j && j.hint) || "Entre de novo."); throw new Error("__sessao"); }
      throw new Error((j && j.hint) || "Não deu certo agora. Tente de novo.");
    }
    return j;
  }
  const comToken = (nome, args) => rpc(nome, Object.assign({ p_token: S.token }, args || {}));

  function guardar() { try { localStorage.setItem(GUARDA, JSON.stringify({ token: S.token, emp: S.emp, ator: S.ator })); } catch (e) {} }
  const chefe = () => !S.ator || S.ator.papel !== "atendente";
  const dono = () => !S.ator || S.ator.papel === "dono";
  function sairLocal(msg) {
    S.token = null; S.emp = null; S.painel = S.avisos = S.pedidos = null; S.novosAntes = null;
    try { localStorage.removeItem(GUARDA); } catch (e) {}
    telaEntrada(msg);
  }

  /* ---------- entrada ---------- */
  function telaEntrada(msg) {
    document.title = "RMD Rede Vidro · Portal da fábrica";
    app.innerHTML = `
    <main class="entrada">
      <form class="caixa" id="fEntrar" autocomplete="on">
        <div class="marca"><img src="icones/icone-192.png" alt=""><div><b>RMD <span>Rede Vidro</span></b><small>Portal da fábrica e distribuidora</small></div></div>
        <label class="campo">Código da empresa<input name="codigo" autocomplete="username" autocapitalize="characters" spellcheck="false" required placeholder="Ex.: RV12345"></label>
        <details class="sou-atendente" style="margin:-4px 0 12px"><summary style="cursor:pointer;color:var(--tx2, #9fb0c8);font-size:14px;padding:6px 0">Sou atendente (tenho usuário próprio)</summary><label class="campo">Usuário do atendente<input name="usuario" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="ex.: carla"></label></details>
        <label class="campo">Senha<input name="senha" type="password" autocomplete="current-password" required></label>
        <div class="erro" id="eErro">${esc(msg || "")}</div>
        <button class="btn forte" style="width:100%" id="bEntrar">Entrar</button>
        <p class="dica" style="margin:16px 0 0">Ainda não faz parte da rede ou esqueceu a senha? <a href="https://wa.me/${ZAP_RMD}?text=${encodeURIComponent("Olá! Quero falar sobre o portal da RMD Rede Vidro.")}" target="_blank" rel="noopener">Fale com a RMD</a>.</p>
        <p class="versao" style="margin:14px 0 0">Versão ${VERSAO}</p>
      </form>
    </main>`;
    $("#fEntrar").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const f = ev.target, b = $("#bEntrar"), e = $("#eErro");
      b.disabled = true; b.textContent = "Entrando…"; e.textContent = "";
      try {
        /* 06/12/2026: o navegador preenchia o e-mail guardado neste campo e o portal tentava entrar como atendente.
           Agora o campo fica escondido em "Sou atendente" e só vale com ele aberto (e-mail nunca é usuário de atendente). */
        const ab = f.usuario.closest("details"), u0 = f.usuario.value.trim(), u = ab && ab.open && u0.indexOf("@") < 0 ? u0 : "";
        const r = u ? await rpc("rede_login_atendente", { p_codigo: f.codigo.value, p_usuario: u, p_senha: f.senha.value }) : await rpc("rede_login", { p_codigo: f.codigo.value, p_senha: f.senha.value });
        if (r.erro) throw new Error(r.erro);
        S.token = r.token; S.emp = r.empresa; S.ator = r.ator || { nome: "Responsável", papel: "dono", senha_inicial: r.empresa.senha_inicial }; S.cfg = null; S.cx = null; S.conv = null; guardar();
        location.hash = "#painel"; iniciar();
      } catch (er) { e.textContent = er.message; b.disabled = false; b.textContent = "Entrar"; }
    });
  }

  /* ---------- casca ---------- */
  function casca(miolo) {
    const novos = (S.painel && S.painel.pedidos_novos) || 0, at = (S.painel && S.painel.atend) || {}, msgsN = (at.fila || 0) + (at.nao_lidas || 0);
    const item = (id, nome) => `<a class="item-menu ${S.tela === id ? "ativo" : ""}" href="#${id}" ${S.tela === id ? 'aria-current="page"' : ""}>${IC[id]}<span>${nome}</span>${id === "pedidos" && novos ? `<span class="num">${novos}</span>` : ""}${id === "chat" && msgsN ? `<span class="num">${msgsN}</span>` : ""}</a>`;
    app.innerHTML = `
    <div class="topo-movel"><button class="btn peq" data-acao="menu" aria-label="Abrir menu">${IC.menu}</button><b>RMD <span>Rede Vidro</span></b>${novos ? `<a class="pilula s-novo" href="#pedidos">${novos} novo${novos > 1 ? "s" : ""}</a>` : ""}${msgsN ? `<a class="pilula t-promocao" href="#chat">💬 ${msgsN}</a>` : ""}</div>
    <div class="casca">
      ${S.menu ? '<div class="veu" data-acao="menu"></div>' : ""}
      <nav class="menu ${S.menu ? "aberto" : ""}" aria-label="Menu">
        <div class="marca"><img src="icones/icone-192.png" alt=""><div><b>RMD <span>Rede Vidro</span></b><small>${esc(!S.ator || S.ator.papel === "dono" ? "Responsável pela empresa" : S.ator.nome + " · " + (S.ator.papel === "supervisor" ? "supervisor" : "atendente"))}</small></div></div>
        ${item("painel", "Painel")}${item("chat", "Atendimento")}${item("pedidos", "Pedidos de produção")}${chefe() ? item("avisos", "Avisos e promoções") + item("equipe", "Equipe e filas") + item("respostas", "Respostas e robô") + item("relatorios", "Relatórios") + item("tabela", "Tabela de preços") : ""}${item("empresa", dono() ? "Minha empresa" : "Minha senha e tema")}
        <button class="item-menu" data-acao="sair">${IC.sair}<span>Sair</span></button>
        <div class="rodape"><span class="versao">Versão ${VERSAO}</span></div>
      </nav>
      <main class="conteudo">${cabecalho()}${faixas()}${miolo}</main>
    </div>`;
  }
  function cabecalho() {
    const e = S.emp || {};
    return `<header class="cab"><div class="logo-emp" aria-hidden="true">${esc(iniciais(e.nome))}</div>
      <div class="tit"><h1>${esc(e.nome)}</h1><div class="sub">${esc(TIPO_EMP[e.tipo] || "")}${e.cidade ? " · " + esc(e.cidade) + (e.uf ? " – " + esc(e.uf) : "") : ""} · código ${esc(e.codigo)}</div></div>
      ${S.tela === "chat" || !chefe() || !["painel", "avisos"].includes(S.tela) ? "" : S.tela !== "avisos" || !S.form ? `<button class="btn forte" data-acao="novoAviso">+ Novo aviso</button>` : ""}</header>`;
  }
  function faixas() {
    const e = S.emp || {}; let h = "";
    if (e.situacao === "teste" && e.ate) {
      const d = Math.max(0, Math.ceil((new Date(e.ate) - Date.now()) / 86400000));
      h += `<div class="faixa info"><span>🧪 <b>Período de teste</b> · ${d <= 1 ? "termina hoje" : "faltam " + d + " dias"}</span><a class="btn peq" target="_blank" rel="noopener" href="https://wa.me/${ZAP_RMD}?text=${encodeURIComponent(`Olá! Sou da ${e.nome} (código ${e.codigo}) e quero liberar o portal da RMD Rede Vidro.`)}">Quero liberar</a></div>`;
    }
    if ((S.ator && S.ator.papel !== "dono" ? S.ator.senha_inicial : e.senha_inicial)) h += `<div class="faixa alerta"><span>🔒 Sua empresa ainda usa a senha inicial. Troque por uma só sua.</span><a class="btn peq" href="#empresa">Trocar senha</a></div>`;
    return h;
  }
  function carregando() { return `<div class="carregando"><div class="giro"></div>Carregando…</div>`; }

  /* ---------- painel ---------- */
  async function telaPainel() {
    casca(S.painel ? corpoPainel() : carregando());
    try {
      const [p, a, pe] = await Promise.all([comToken("rede_painel"), comToken("rede_avisos_meus"), comToken("rede_pedidos_meus")]);
      S.painel = p; S.emp = p.empresa; S.avisos = a; S.pedidos = pe; guardar(); avisarNovos(p.pedidos_novos);
      if (S.tela === "painel") casca(corpoPainel());
    } catch (e) { if (e.message !== "__sessao") toast(e.message); }
  }
  function corpoPainel() {
    const p = S.painel || {};
    const k = (r, v, d, cor) => `<div class="cartao kpi" style="--cor:${cor}"><div class="r">${r}</div><div class="v">${v}</div><div class="d" style="color:${cor}">${d}</div></div>`;
    const ped = (S.pedidos || []).filter((x) => !["entregue", "cancelado"].includes(x.status)).slice(0, 5);
    const av = (S.avisos || []).slice(0, 4);
    return `
    <section class="grade-kpi">
      ${k("Pedidos novos", num(p.pedidos_novos), p.pedidos_novos ? "esperando resposta" : "nada pendente", "var(--amarelo)")}
      ${k("Em produção", num(p.pedidos_producao), num(p.pedidos_prontos) + " pronto(s) p/ retirar", "var(--verde)")}
      ${k("Avisos no ar", num(p.avisos_ativos), num(p.vistos) + " vezes vistos", "var(--ciano)")}
      ${k("Vidraceiros atendidos", num(p.vidraceiros), num(p.cliques) + " cliques nos avisos", "var(--roxo)")}
      ${k("Atendimento", num(((p.atend || {}).fila) || 0) + " na fila", num(((p.atend || {}).meus) || 0) + " com você · " + num(((p.atend || {}).nao_lidas) || 0) + ' não lidas · <a href="#chat" style="color:inherit">abrir</a>', "var(--azul)")}
    </section>
    <section class="duas">
      <div class="cartao"><h2>Pedidos em aberto</h2>
        ${ped.length ? `<div class="lista">${ped.map((x) => `<a class="linha-aviso" href="#pedidos" style="text-decoration:none;color:inherit"><b class="nped">nº ${x.id}</b><div class="meio"><b>${esc(x.vidraceiro_nome)}</b><small>${(x.itens || []).length} peça(s)${x.m2 ? " · " + num(x.m2, 2) + " m²" : ""} · ${horaBR(x.criado_em)}</small></div><span class="pilula s-${x.status}">${STATUS[x.status]}</span></a>`).join("")}</div>`
          : `<div class="vazio">Nenhum pedido em aberto.<br>Quando um vidraceiro mandar um pedido pelo Orça-Vidros, ele aparece aqui na hora.</div>`}
      </div>
      <div class="cartao"><h2>Seus avisos</h2>
        ${av.length ? `<div class="lista">${av.map(linhaAviso).join("")}</div>` : `<div class="vazio">Você ainda não publicou avisos.<br><button class="btn forte" data-acao="novoAviso" style="margin-top:12px">Publicar o primeiro</button></div>`}
      </div>
    </section>`;
  }
  function avisarNovos(n) {
    if (S.novosAntes != null && n > S.novosAntes) { bip(); toast(n - S.novosAntes > 1 ? `${n - S.novosAntes} pedidos novos chegaram!` : "Chegou um pedido novo!"); }
    S.novosAntes = n;
    document.title = (n ? `(${n}) ` : "") + "RMD Rede Vidro · Portal da fábrica";
  }

  /* ---------- avisos ---------- */
  function linhaAviso(a) {
    const venc = a.valido_ate && a.valido_ate < hoje();
    return `<div class="linha-aviso ${!a.ativo || venc ? "desligado" : ""}"><span class="pilula t-${a.tipo}">${TIPOS[a.tipo]}</span>
      <div class="meio"><b>${esc(a.titulo)}</b><small>${!a.ativo ? "Pausado" : venc ? "Venceu em " + dataBR(a.valido_ate) : a.valido_ate ? "Até " + dataBR(a.valido_ate) : "Sem data para acabar"}${a.cidades ? " · " + esc(a.cidades) : ""}</small></div>
      <span class="num">${num(a.vistos)} vistos · ${num(a.cliques)} cliques</span>
      <button class="btn peq" data-acao="editarAviso" data-id="${a.id}">Editar</button></div>`;
  }
  async function telaAvisos() {
    casca(S.avisos ? corpoAvisos() : carregando());
    if (S.form) ligarForm();
    if (!S.avisos || !S.form) {
      try { S.avisos = await comToken("rede_avisos_meus"); if (S.tela === "avisos" && !S.form) casca(corpoAvisos()); } catch (e) { if (e.message !== "__sessao") toast(e.message); }
    }
  }
  function corpoAvisos() {
    if (S.form) return formAviso();
    const l = S.avisos || [];
    return `<div class="cartao"><h2>Avisos e promoções</h2>
      <p class="dica" style="margin:-6px 0 16px">Cada aviso aparece na tela inicial do Orça-Vidros dos vidraceiros, no lugar da logo, por alguns segundos. Vale para promoções, aumento de preço, eventos e recados.</p>
      ${l.length ? `<div class="lista">${l.map(linhaAviso).join("")}</div>` : `<div class="vazio">Nenhum aviso ainda.</div>`}</div>`;
  }
  function formAviso() {
    const f = S.form;
    return `<div class="duas">
      <form class="cartao" id="fAviso">
        <h2>${f.id ? "Editar aviso" : "Novo aviso"}</h2>
        <div class="escolhas" role="radiogroup" aria-label="Tipo do aviso">${Object.keys(TIPOS).map((t) => `<button type="button" role="radio" aria-checked="${f.tipo === t}" class="escolha t-${t} ${f.tipo === t ? "sel" : ""}" data-acao="tipo" data-tipo="${t}">${TIPOS[t]}</button>`).join("")}</div>
        <label class="campo">Título (o que aparece grande)<input name="titulo" maxlength="90" required value="${esc(f.titulo)}" placeholder="Ex.: Temperado 8 mm incolor com 12% de desconto"></label>
        <label class="campo">Detalhes (opcional)<textarea name="texto" maxlength="600" placeholder="Ex.: Pedido mínimo 5 m². Retirada na fábrica ou entrega em Aracaju.">${esc(f.texto)}</textarea></label>
        <div class="linha">
          <label class="campo">Cidades (vazio = todas)<input name="cidades" maxlength="200" value="${esc(f.cidades)}" placeholder="Ex.: Aracaju, Socorro"></label>
          <label class="campo">Válido até<input name="valido_ate" type="date" min="${hoje()}" value="${esc(f.valido_ate || "")}"></label>
        </div>
        <label class="campo" style="flex-direction:row;align-items:center;gap:10px;color:var(--texto)"><input type="checkbox" name="ativo" ${f.ativo ? "checked" : ""} style="width:22px;min-height:22px;height:22px"> Aviso no ar</label>
        <div class="erro" id="aErro"></div>
        <div class="acoes"><button class="btn forte" id="bSalvarAviso">${f.id ? "Salvar alterações" : "Publicar aviso"}</button><button type="button" class="btn" data-acao="cancelarAviso">Cancelar</button>
          ${f.id ? `<button type="button" class="btn perigo" data-acao="excluirAviso" data-id="${f.id}" style="margin-left:auto">Excluir</button>` : ""}</div>
      </form>
      <div class="cartao"><h2>Prévia no Orça-Vidros</h2><div id="previa">${previa(f)}</div>
        <p class="dica" style="margin:14px 0 0">O vidraceiro toca no aviso para ver os detalhes, chamar sua empresa ou pedir com este preço.</p></div>
    </div>`;
  }
  function previa(f) {
    return `<div class="previa"><span class="pilula t-${f.tipo}" style="background:rgba(5,13,28,.5)">${TIPOS[f.tipo]}</span>
      <div class="emp">${esc(S.emp.nome)}</div><b>${esc(f.titulo || "Título do aviso")}</b>${f.texto ? `<p>${esc(f.texto)}</p>` : ""}
      ${f.valido_ate ? `<div class="ate">Válido até ${dataBR(f.valido_ate)}</div>` : ""}</div>`;
  }
  function lerForm() {
    const fo = $("#fAviso"); if (!fo) return;
    Object.assign(S.form, { titulo: fo.titulo.value, texto: fo.texto.value, cidades: fo.cidades.value, valido_ate: fo.valido_ate.value, ativo: fo.ativo.checked });
  }
  function ligarForm() {
    const fo = $("#fAviso"); if (!fo) return;
    fo.addEventListener("input", () => { lerForm(); $("#previa").innerHTML = previa(S.form); });
    fo.addEventListener("submit", async (ev) => {
      ev.preventDefault(); lerForm();
      const b = $("#bSalvarAviso"); b.disabled = true; $("#aErro").textContent = "";
      const f = S.form;
      try {
        await comToken("rede_aviso_salvar", { p_id: f.id || null, p_tipo: f.tipo, p_titulo: f.titulo, p_texto: f.texto || null, p_cidades: f.cidades || null, p_valido_ate: f.valido_ate || null, p_ativo: f.ativo });
        toast(f.id ? "Aviso atualizado." : "Aviso publicado! Já aparece para os vidraceiros.");
        S.form = null; S.avisos = null; S.painel = null; telaAvisos();
      } catch (e) { if (e.message !== "__sessao") { $("#aErro").textContent = e.message; b.disabled = false; } }
    });
  }

  /* ---------- pedidos ---------- */
  const FILTROS = { abertos: "Em aberto", novo: "Novos", producao: "Em produção", pronto: "Prontos", fechados: "Entregues / cancelados", todos: "Todos" };
  function filtrar(l) {
    const f = S.filtro;
    return l.filter((p) => f === "todos" || (f === "abertos" && !["entregue", "cancelado"].includes(p.status)) || (f === "novo" && p.status === "novo")
      || (f === "producao" && ["aceito", "cortando", "tempera"].includes(p.status)) || (f === "pronto" && p.status === "pronto") || (f === "fechados" && ["entregue", "cancelado"].includes(p.status)));
  }
  async function telaPedidos() {
    casca(S.pedidos ? corpoPedidos() : carregando());
    try { S.pedidos = await comToken("rede_pedidos_meus"); if (S.tela === "pedidos" && !document.activeElement.closest(".pedido")) casca(corpoPedidos()); } catch (e) { if (e.message !== "__sessao") toast(e.message); }
  }
  function corpoPedidos() {
    const l = filtrar(S.pedidos || []);
    return `<div class="cartao"><h2>Pedidos de produção</h2>
      <div class="escolhas">${Object.keys(FILTROS).map((k) => `<button class="escolha ${S.filtro === k ? "sel" : ""}" data-acao="filtro" data-f="${k}" aria-pressed="${S.filtro === k}">${FILTROS[k]}</button>`).join("")}</div>
      ${l.length ? `<div class="lista">${l.map(cartaoPedido).join("")}</div>` : `<div class="vazio">Nenhum pedido aqui.<br>Os pedidos chegam do Orça-Vidros dos vidraceiros e aparecem nesta tela na hora.</div>`}</div>`;
  }
  function cartaoPedido(p) {
    const it = Array.isArray(p.itens) ? p.itens : [];
    const v = (o, ...k) => { for (const x of k) if (o && o[x] != null && o[x] !== "") return o[x]; return ""; };
    const pos = ORDEM.indexOf(p.status);
    const fone = soNum(p.vidraceiro_fone);
    return `<article class="pedido ${p.status === "novo" ? "novo" : ""}" data-id="${p.id}">
      <div class="topo"><b>nº ${p.id}</b><span class="quem">${esc(p.vidraceiro_nome)}${p.vidraceiro_fone ? " · " + esc(p.vidraceiro_fone) : ""}</span><span class="pilula s-${p.status}">${STATUS[p.status]}</span></div>
      <div class="quando">Chegou em ${horaBR(p.criado_em)}${p.m2 ? " · " + num(p.m2, 2) + " m²" : ""}${p.previsao ? " · previsão " + dataBR(p.previsao) : ""}</div>
      ${p.status !== "cancelado" ? `<div class="passos" aria-hidden="true">${ORDEM.map((s, i) => `<i class="${i <= pos ? "ok" : ""}"></i>`).join("")}</div>` : ""}
      <div class="rolar"><table class="tabela"><thead><tr><th>Peça</th><th>Largura</th><th>Altura</th><th>Esp.</th><th>Qtd</th></tr></thead><tbody>
        ${it.map((x) => `<tr><td>${esc(v(x, "desc", "descricao", "nome", "peca") || "Peça")}</td><td>${esc(v(x, "l", "largura"))}</td><td>${esc(v(x, "a", "altura"))}</td><td>${esc(v(x, "esp", "espessura"))}</td><td>${esc(v(x, "q", "qtd", "quantidade") || 1)}</td></tr>`).join("")}
      </tbody></table></div>
      ${p.obs ? `<p class="dica" style="margin:0 0 12px"><b>Obs. do vidraceiro:</b> ${esc(p.obs)}</p>` : ""}
      <div class="acoes">
        <label class="campo">Situação<select name="status">${Object.keys(STATUS).map((s) => `<option value="${s}" ${p.status === s ? "selected" : ""}>${STATUS[s]}</option>`).join("")}</select></label>
        <label class="campo">Previsão<input type="date" name="previsao" value="${esc(p.previsao || "")}"></label>
        <label class="campo" style="flex:2;min-width:200px">Recado para o vidraceiro<input name="resposta" maxlength="300" value="${esc(p.resposta || "")}" placeholder="Ex.: Fica pronto quarta à tarde"></label>
        <button class="btn forte" data-acao="salvarPedido" data-id="${p.id}">Salvar</button>
        <button class="btn" data-acao="chatPedido" data-id="${p.id}">${IC.chat.replace("<svg", '<svg width="18" height="18"')}Conversar</button>
      </div></article>`;
  }
  async function salvarPedido(id, bt) {
    const c = bt.closest(".pedido");
    const st = c.querySelector("[name=status]").value, pr = c.querySelector("[name=previsao]").value, re = c.querySelector("[name=resposta]").value;
    bt.disabled = true;
    try {
      await comToken("rede_pedido_status", { p_id: Number(id), p_status: st, p_previsao: pr || null, p_resposta: re || null });
      const p = (S.pedidos || []).find((x) => String(x.id) === String(id)); if (p) Object.assign(p, { status: st, previsao: pr || null, resposta: re || null });
      S.painel = null; toast(`Pedido nº ${id}: ${STATUS[st]}. O vidraceiro já vê a mudança.`); casca(corpoPedidos());
    } catch (e) { bt.disabled = false; if (e.message !== "__sessao") toast(e.message); }
  }

  /* ---------- atendimento (no corpo do RMD Atendimento) ---------- */
  const ABAS = [["fila", "Na fila"], ["meus", "Comigo"], ["aguardando", "Aguardando vidraceiro"], ["abertos", "Todos abertos"], ["finalizados", "Finalizados"]];
  S.aba = S.aba || "fila"; S.filaF = null; S.cx = null; S.cfg = null; S.at = null; S.nota = false; S.ficha = false;
  async function carregarCfg() { try { S.cfg = await comToken("rede_cfg_ler"); } catch (e) { if (e.message !== "__sessao") toast(e.message); } return S.cfg; }
  function telaChat() {
    casca(corpoAtend());
    if (!S.cfg) carregarCfg().then(() => { const l = $("#filtroFila"); if (l) l.innerHTML = htmlFiltroFilas(); });
    carregarCaixa();
    clearInterval(S.tLista); S.tLista = setInterval(() => { if (!document.hidden && S.tela === "chat") carregarCaixa(); }, 15000); /* 06/12/2026: era 8 s */
    if (S.conv) abrirConvPortal(S.conv, true);
  }
  function corpoAtend() {
    const ct = (S.cx && S.cx.contagem) || {};
    return `<div class="at-grade ${S.conv ? "aberta" : ""} ${S.ficha ? "com-ficha" : ""}">
      <div class="cartao at-lista">
        <div class="abas">${ABAS.filter(([k]) => k !== "abertos" || chefe()).map(([k, n]) => `<button class="escolha ${S.aba === k ? "sel" : ""}" data-acao="aba" data-aba="${k}" aria-pressed="${S.aba === k}">${n}${ct[k] ? ` · ${ct[k]}` : ""}</button>`).join("")}</div>
        <div class="escolhas" id="filtroFila" style="margin:0 0 10px">${htmlFiltroFilas()}</div>
        <div id="listaAt">${htmlCaixa()}</div>
      </div>
      <div class="cartao chat-conv" id="painelConv">${S.conv ? htmlConvAberta() : `<div class="vazio" style="margin:auto">Escolha um atendimento na lista.<br>Os vidraceiros chamam pelo Chat RMD do Orça-Vidros; o robô pergunta o assunto e manda para a fila certa.</div>`}</div>
      <aside class="cartao at-ficha" id="fichaAt">${S.conv ? htmlFicha() : ""}</aside>
    </div>`;
  }
  function htmlFiltroFilas() {
    const f = (S.cfg && S.cfg.filas) || []; if (!f.length) return "";
    return [`<button class="escolha mini-esc ${S.filaF == null ? "sel" : ""}" data-acao="filaF" data-f="">Todas as filas</button>`].concat(f.filter((x) => x.ativa).map((x) => `<button class="escolha mini-esc ${String(S.filaF) === String(x.id) ? "sel" : ""}" data-acao="filaF" data-f="${x.id}">${esc((x.emoji || "") + " " + x.nome)}</button>`)).join("");
  }
  const desde = (iso) => { if (!iso) return ""; const m = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000)); return m < 60 ? m + " min" : m < 1440 ? Math.floor(m / 60) + " h " + (m % 60) + " min" : Math.floor(m / 1440) + " dia(s)"; };
  function htmlCaixa() {
    if (!S.cx) return `<div class="vazio">Carregando…</div>`;
    const l = S.cx.lista.filter((x) => S.filaF == null || String(x.fila_id) === String(S.filaF));
    if (!l.length) return `<div class="vazio">${{ fila: "Ninguém esperando na fila. 👍", meus: "Nenhum atendimento com você agora.", aguardando: "Nenhum atendimento esperando o vidraceiro.", abertos: "Nenhum atendimento aberto.", finalizados: "Nenhum atendimento finalizado nos últimos 30 dias." }[S.aba]}</div>`;
    return `<div class="lista">${l.map((x) => {
      const esperando = x.ultimo_lado === "a" && x.estado !== "finalizado" && x.espera_desde;
      const min = esperando ? (Date.now() - new Date(x.espera_desde)) / 60000 : 0;
      return `<button class="linha-conv ${String(S.conv) === String(x.conv) ? "sel" : ""} ${x.nao_lidas ? "nao-lida" : ""} ${esperando && min >= 10 ? "atrasada" : ""}" data-acao="abrirConv" data-id="${x.conv}">
        <span class="ava">${esc(iniciais(x.vid))}</span>
        <span class="meio"><b>${esc(x.vid)}</b><small>${esc([x.fila || (x.estado === "robo" ? "escolhendo o assunto" : "sem fila"), x.atendente ? "com " + x.atendente : ""].filter(Boolean).join(" · "))}</small><small>${esc(x.ultima_txt || "")}</small>
        ${(x.etiquetas || []).length ? `<span class="etqs">${x.etiquetas.map((t) => `<em>${esc(t)}</em>`).join("")}</span>` : ""}</span>
        <span class="dir">${esperando ? `<small>esperando</small><b class="espera">${desde(x.espera_desde)}</b>` : x.estado === "finalizado" ? `<small>${x.nota ? "★ " + x.nota : "sem nota"}</small>` : `<small>${horaBR(x.ultima_em).split(" ")[1] || ""}</small>`}${x.nao_lidas ? `<span class="num">${x.nao_lidas}</span>` : ""}</span></button>`;
    }).join("")}</div>`;
  }
  async function carregarCaixa() {
    try {
      const r = await comToken("rede_at_caixa", { p_aba: S.aba });
      const novos = S.cx ? r.lista.filter((x) => !S.cx.lista.some((y) => y.atend === x.atend)).length : 0;
      S.cx = r; const l = $("#listaAt"); if (l) l.innerHTML = htmlCaixa();
      document.querySelectorAll("[data-acao=aba]").forEach((b) => { const k = b.dataset.aba, n = (r.contagem || {})[k]; b.textContent = ABAS.find((a) => a[0] === k)[1] + (n ? " · " + n : ""); });
      if (novos && S.aba === "fila") bip();
    } catch (e) { if (e.message !== "__sessao") toast(e.message); }
  }
  function htmlConvAberta() {
    const a = S.at || {}, at = a.atend;
    const btns = at && at.estado !== "finalizado" ? `${!at.eh_meu ? `<button class="btn peq forte" data-acao="assumir">Assumir</button>` : ""}<button class="btn peq" data-acao="transferir">Transferir</button><button class="btn peq" data-acao="etiquetas">Etiquetas</button><button class="btn peq" data-acao="finalizar">Finalizar</button>` : "";
    return `<div class="conv-topo"><button class="btn peq so-cel" data-acao="fecharConv" aria-label="Voltar para a lista">‹</button><span class="ava">${esc(iniciais(a.ficha ? a.ficha.nome : "…"))}</span>
      <div style="flex:1;min-width:0"><b>${esc(a.ficha ? a.ficha.nome : "Carregando…")}</b><div class="dica">${at ? `Protocolo ${esc(at.protocolo)} · ${esc(at.fila || (at.estado === "robo" ? "escolhendo o assunto" : "sem fila"))} · ${at.estado === "finalizado" ? "finalizado" : at.atendente ? "com " + esc(at.atendente) : "na fila"}` : "Sem atendimento aberto"}</div></div>
      <div class="conv-btns">${btns}<button class="btn peq" data-acao="ficha" aria-pressed="${S.ficha}">Ficha</button></div></div>
      <div class="msgs" id="msgs">${htmlMsgsAt()}</div>
      <form class="compor ${S.nota ? "modo-nota" : ""}" id="fMsg">
        <div class="rapidas" id="rapidas">${htmlRapidas("")}</div>
        <div class="compor-linha"><button type="button" class="btn peq ${S.nota ? "forte" : ""}" data-acao="nota" aria-pressed="${S.nota}" title="Nota interna: o vidraceiro não vê">🔒</button>
        <label style="flex:1"><span class="sr">Mensagem</span><textarea id="txtMsg" rows="1" maxlength="1000" placeholder="${S.nota ? "Nota interna (o vidraceiro não vê)" : "Responder… ( / = respostas rápidas)"}"></textarea></label><button class="btn forte" aria-label="Enviar">${IC.enviar}</button></div></form>`;
  }
  function htmlRapidas(filtro) {
    const r = ((S.cfg && S.cfg.respostas) || []).filter((x) => !filtro || x.atalho.indexOf(filtro) === 0);
    return r.slice(0, 8).map((x) => `<button type="button" class="pilula t-promocao" data-acao="rapida" data-id="${x.id}">/${esc(x.atalho)}</button>`).join("");
  }
  function htmlMsgsAt() {
    const l = S.msgs[S.conv]; if (!l) return `<div class="vazio">Carregando…</div>`;
    if (!l.length) return `<div class="vazio">Nenhuma mensagem ainda.</div>`;
    const lido = (S.at || {}).lido_outro || 0;
    return l.map((m) => {
      if (m.tipo === "sistema") return `<div class="msg-sis">${esc(m.texto)} · ${horaBR(m.criado_em).split(" ")[1]}</div>`;
      if (m.tipo === "robo") return `<div class="msg-sis robo">🤖 ${esc(m.texto)}${(m.opcoes || []).length ? `<br>${m.opcoes.map((o) => `<em>${esc((o.emoji || "") + " " + o.nome)}</em>`).join(" ")}` : ""}</div>`;
      if (m.tipo === "nota") return `<div class="msg nota">🔒 <b>Nota interna</b> (o vidraceiro não vê)<div>${esc(m.texto)}</div><div class="msg-hora">${esc(m.autor || "")} · ${horaBR(m.criado_em)}</div></div>`;
      return `<div class="msg ${m.eu ? "eu" : ""}">${m.eu && m.autor ? `<div class="autor">${esc(m.autor)}</div>` : ""}${m.pedido_id ? `<a class="msg-ped" href="#pedidos">📋 Pedido nº ${m.pedido_id}</a>` : ""}${m.texto ? `<div>${esc(m.texto)}</div>` : ""}<div class="msg-hora">${horaBR(m.criado_em)}${m.eu ? ` <span class="${m.id <= lido ? "lida" : ""}">${m.id <= lido ? "✓✓" : "✓"}</span>` : ""}</div></div>`;
    }).join("");
  }
  function htmlFicha() {
    const f = (S.at || {}).ficha; if (!f) return `<div class="vazio">Carregando…</div>`;
    const st = { novo: "Novo", aceito: "Aceito", cortando: "Cortando", tempera: "Na têmpera", pronto: "Pronto", entregue: "Entregue", cancelado: "Cancelado" };
    return `<button class="btn peq so-ficha" data-acao="ficha">‹ Voltar à conversa</button>
      <h2>Ficha do vidraceiro</h2><p style="margin:0 0 4px"><b>${esc(f.nome)}</b></p><p class="dica" style="margin:0 0 6px">${esc(f.cidade || "")}${f.desde ? " · na rede desde " + dataBR(f.desde) : ""}</p>${f.fone ? `<p class="dica" style="margin:0 0 12px">📞 ${esc(f.fone)}</p>` : ""}
      <h3 class="h3f">Pedidos para vocês</h3>${f.pedidos.length ? f.pedidos.map((p) => `<div class="fl"><span>nº ${p.id}${p.m2 ? " · " + num(p.m2, 2) + " m²" : ""}</span><span class="pilula s-${p.status}">${st[p.status]}</span></div>`).join("") : `<p class="dica">Nenhum pedido ainda.</p>`}
      <h3 class="h3f">Atendimentos anteriores</h3>${f.anteriores.length ? f.anteriores.map((t) => `<div class="fl"><span>${esc(t.protocolo)} · ${esc(t.fila || "")}<br><small class="dica">${esc(t.atendente || "")} · ${dataBR(t.quando)}</small></span><span>${t.nota ? "★".repeat(t.nota) : "<small class='dica'>sem nota</small>"}</span></div>`).join("") : `<p class="dica">Primeiro atendimento.</p>`}`;
  }
  async function abrirConvPortal(id, primeira) {
    clearInterval(S.tChat); if (String(S.conv) !== String(id)) { S.at = null; S.nota = false; } S.conv = id;
    if (!primeira) { const g = $(".at-grade"); if (g) { g.classList.add("aberta"); $("#painelConv").innerHTML = htmlConvAberta(); $("#fichaAt").innerHTML = htmlFicha(); document.querySelectorAll(".linha-conv").forEach((b) => b.classList.toggle("sel", b.dataset.id === String(id))); } else casca(corpoAtend()); }
    ligarCompor();
    await puxarAt(true);
    /* 06/12/2026 (ritmo inteligente): 4 s com a conversa ativa, 8 s depois de 1 min parada, 15 s depois de 5 min.
       Mensagem nova (dos dois lados) ou digitar volta para 4 s. */
    const gen = (S.chatGen = (S.chatGen || 0) + 1); S.ativoAt = Date.now();
    if (!S.ouvindoDig) { S.ouvindoDig = true; document.addEventListener("input", (ev) => { if (ev.target && ev.target.id === "txtMsg") S.ativoAt = Date.now(); }); }
    const ritmo = () => { const p = Date.now() - (S.ativoAt || 0); return p < 60000 ? 4000 : p < 300000 ? 8000 : 15000; };
    const vale = () => gen === S.chatGen && String(S.conv) === String(id) && S.tela === "chat";
    const passo = () => { S.tChat = setTimeout(async () => { if (!vale()) return; if (!document.hidden) await puxarAt(false); if (vale()) passo(); }, ritmo()); };
    passo();
  }
  async function puxarAt(primeira) {
    const id = S.conv; if (!id) return;
    const l = S.msgs[id] || [], ult = !primeira && l.length ? l[l.length - 1].id : 0;
    let r; try { r = await comToken("rede_at_abrir", { p_conv: Number(id), p_depois: ult }); } catch (e) { if (e.message !== "__sessao") { toast(e.message); if (primeira) { S.conv = null; casca(corpoAtend()); } } return; }
    if (String(S.conv) !== String(id)) return;
    const novos = r.msgs.filter((m) => m.id > ult); if (novos.length) S.ativoAt = Date.now();
    const mudouAt = JSON.stringify((S.at || {}).atend) !== JSON.stringify(r.atend), mudouLido = (S.at || {}).lido_outro !== r.lido_outro;
    S.at = { atend: r.atend, ficha: r.ficha, lido_outro: r.lido_outro };
    if (primeira || mudouAt) { const t = $("#txtMsg"), v = t ? t.value : ""; $("#painelConv").innerHTML = htmlConvAberta(); $("#fichaAt").innerHTML = htmlFicha(); ligarCompor(); const t2 = $("#txtMsg"); if (t2 && v) t2.value = v; }
    if (primeira || novos.length || mudouLido || mudouAt) {
      S.msgs[id] = primeira ? r.msgs : l.concat(novos);
      const box = $("#msgs"); if (!box) return; const fim = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
      box.innerHTML = htmlMsgsAt(); if (primeira || mudouAt || fim || novos.some((m) => m.eu)) box.scrollTop = box.scrollHeight;
      if (primeira || novos.some((m) => !m.eu)) carregarCaixa();
    }
  }
  function ligarCompor() {
    const f = $("#fMsg"); if (!f || f.dataset.ok) return; f.dataset.ok = "1";
    const t = $("#txtMsg"); const aj = () => { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 150) + "px"; };
    t.addEventListener("input", () => { aj(); const m = t.value.match(/^\/(\S*)$/); $("#rapidas").innerHTML = htmlRapidas(m ? m[1].toLowerCase() : ""); });
    t.addEventListener("keydown", (ev) => { if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); f.requestSubmit(); } });
    f.addEventListener("submit", async (ev) => {
      ev.preventDefault(); const txt = t.value.trim(); if (!txt) return;
      const b = f.querySelector("button[aria-label=Enviar]"); b.disabled = true;
      try { await comToken("rede_at_enviar", { p_conv: Number(S.conv), p_texto: txt, p_nota: S.nota }); t.value = ""; aj(); $("#rapidas").innerHTML = htmlRapidas(""); await puxarAt(false); carregarCaixa(); } catch (e) { if (e.message !== "__sessao") toast(e.message); }
      b.disabled = false; t.focus();
    });
  }
  function janela(titulo, corpo, botao, aoConfirmar) {
    const d = document.createElement("div"); d.className = "fundo-janela";
    d.innerHTML = `<form class="janela" role="dialog" aria-modal="true" aria-labelledby="jt2"><h3 id="jt2">${esc(titulo)}</h3>${corpo}<div class="erro" id="jErro"></div><div class="bts"><button type="button" class="btn" data-r="0">Voltar</button><button class="btn forte">${esc(botao)}</button></div></form>`;
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-r='0']")) d.remove(); });
    d.querySelector("form").addEventListener("submit", async (e) => { e.preventDefault(); const b = e.target.querySelector(".forte"); b.disabled = true; try { await aoConfirmar(e.target); d.remove(); } catch (er) { if (er.message !== "__sessao") { $("#jErro").textContent = er.message; b.disabled = false; } } });
    document.body.appendChild(d); const pri = d.querySelector("input, select, textarea"); if (pri) pri.focus();
  }
  async function acaoAtend(ac, a) {
    const conv = Number(S.conv);
    if (ac === "assumir") { try { await comToken("rede_at_assumir", { p_conv: conv }); await puxarAt(false); carregarCaixa(); toast("O atendimento agora é seu."); } catch (e) { if (e.message !== "__sessao") toast(e.message); } }
    else if (ac === "finalizar") { if (await confirmar("Finalizar este atendimento?", "O vidraceiro recebe o aviso com o protocolo e pode dar a nota. Se ele escrever de novo, abre um atendimento novo.", "Finalizar")) { try { await comToken("rede_at_finalizar", { p_conv: conv }); await puxarAt(false); carregarCaixa(); toast("Atendimento finalizado."); } catch (e) { if (e.message !== "__sessao") toast(e.message); } } }
    else if (ac === "transferir") {
      const cfg = S.cfg || await carregarCfg() || {}, at = (S.at || {}).atend || {};
      janela("Transferir atendimento", `<label class="campo">Para a fila<select name="fila">${(cfg.filas || []).filter((f) => f.ativa).map((f) => `<option value="${f.id}" ${String(f.id) === String(at.fila_id) ? "selected" : ""}>${esc((f.emoji || "") + " " + f.nome)}</option>`).join("")}</select></label>
        <label class="campo">Para quem<select name="atendente"><option value="">Qualquer atendente da fila</option>${(cfg.atendentes || []).filter((x) => x.ativo).map((x) => `<option value="${x.id}">${esc(x.nome)}</option>`).join("")}</select></label>`, "Transferir", async (f) => {
        await comToken("rede_at_transferir", { p_conv: conv, p_fila: f.fila.value ? Number(f.fila.value) : null, p_atendente: f.atendente.value || null }); await puxarAt(false); carregarCaixa(); toast("Atendimento transferido.");
      });
    }
    else if (ac === "etiquetas") {
      const at = (S.at || {}).atend || {}, sug = ["Orçamento", "Pedido", "Urgente", "Reclamação", "Financeiro", "Bom pagador"];
      janela("Etiquetas do atendimento", `<label class="campo">Etiquetas (separe por vírgula)<input name="e" value="${esc((at.etiquetas || []).join(", "))}"></label><div class="escolhas">${sug.map((x) => `<button type="button" class="escolha mini-esc" onclick="var i=this.form.e;i.value=(i.value?i.value.replace(/,\\s*$/,'')+', ':'')+'${x}'">${x}</button>`).join("")}</div>`, "Salvar", async (f) => {
        await comToken("rede_at_etiquetas", { p_conv: conv, p_etiquetas: f.e.value.split(",").map((x) => x.trim()).filter(Boolean) }); await puxarAt(false); carregarCaixa();
      });
    }
    else if (ac === "nota") { S.nota = !S.nota; const t = $("#txtMsg"), v = t ? t.value : ""; $("#painelConv").innerHTML = htmlConvAberta(); $("#msgs").innerHTML = htmlMsgsAt(); $("#msgs").scrollTop = 1e9; ligarCompor(); const t2 = $("#txtMsg"); t2.value = v; t2.focus(); }
    else if (ac === "rapida") { const r = ((S.cfg || {}).respostas || []).find((x) => String(x.id) === a.dataset.id); const t = $("#txtMsg"); if (r && t) { t.value = r.texto; t.dispatchEvent(new Event("input")); t.focus(); const i = r.texto.indexOf("___"); if (i >= 0) t.setSelectionRange(i, i + 3); } }
    else if (ac === "ficha") { S.ficha = !S.ficha; const g = $(".at-grade"); if (g) g.classList.toggle("com-ficha", S.ficha); }
  }

  /* ---------- equipe e filas ---------- */
  async function telaEquipe() {
    casca(S.cfg ? corpoEquipe() : `<div class="carregando"><div class="giro"></div>Carregando…</div>`);
    await carregarCfg(); if (S.tela === "equipe") casca(corpoEquipe());
  }
  function corpoEquipe() {
    const c = S.cfg || { atendentes: [], filas: [] }, nomeFila = (id) => ((c.filas.find((f) => f.id === id) || {}).nome || "");
    return `<div class="duas">
      <div class="cartao"><h2>Equipe de atendimento</h2>
        <p class="dica" style="margin:-6px 0 14px">Cada pessoa entra no portal com o código da empresa, o usuário dela e a senha. A senha inicial é a padrão da RMD; no primeiro acesso o portal pede para trocar.</p>
        ${c.atendentes.length ? `<div class="lista">${c.atendentes.map((x) => `<div class="linha-aviso ${x.ativo ? "" : "desligado"}"><span class="ava">${esc(iniciais(x.nome))}</span><div class="meio"><b>${esc(x.nome)}</b><small>usuário <strong>${esc(x.usuario)}</strong> · ${x.papel === "supervisor" ? "supervisor (vê tudo)" : "atendente"} · ${x.filas.length ? "filas: " + esc(x.filas.map(nomeFila).join(", ")) : "todas as filas"}${x.senha_inicial ? " · 🔒 senha inicial" : ""}${x.ativo ? "" : " · desligado"}</small></div><button class="btn peq" data-acao="editarAt" data-id="${x.id}">Editar</button></div>`).join("")}</div>` : `<div class="vazio">Ninguém cadastrado ainda. Hoje só o responsável atende.</div>`}
        <button class="btn forte" style="margin-top:14px" data-acao="editarAt" data-id="">+ Cadastrar atendente</button></div>
      <div class="cartao"><h2>Filas (assuntos do atendimento)</h2>
        <p class="dica" style="margin:-6px 0 14px">São as opções que o robô mostra ao vidraceiro. Cada atendente pode cuidar só de algumas filas.</p>
        <div class="lista">${c.filas.map((f) => `<div class="linha-aviso ${f.ativa ? "" : "desligado"}"><span style="font-size:22px">${esc(f.emoji || "💬")}</span><div class="meio"><b>${esc(f.nome)}</b><small>${f.ativa ? "aparece para o vidraceiro" : "desligada"}</small></div><button class="btn peq" data-acao="editarFila" data-id="${f.id}">Editar</button></div>`).join("")}</div>
        <button class="btn" style="margin-top:14px" data-acao="editarFila" data-id="">+ Nova fila</button></div></div>`;
  }
  function editarAt(id) {
    const c = S.cfg, x = c.atendentes.find((a) => a.id === id) || { nome: "", usuario: "", papel: "atendente", filas: [], ativo: true };
    janela(id ? "Editar " + x.nome : "Cadastrar atendente", `<label class="campo">Nome<input name="nome" required maxlength="60" value="${esc(x.nome)}"></label>
      <label class="campo">Usuário (para entrar)<input name="usuario" required maxlength="30" ${id ? "disabled" : ""} value="${esc(x.usuario)}" placeholder="ex.: carla"></label>
      ${dono() ? `<label class="campo">Papel<select name="papel"><option value="atendente" ${x.papel === "atendente" ? "selected" : ""}>Atendente (vê as filas dele)</option><option value="supervisor" ${x.papel === "supervisor" ? "selected" : ""}>Supervisor (vê tudo, mexe na equipe)</option></select></label>` : ""}
      <fieldset class="campo" style="border:0;padding:0;margin:0 0 14px"><legend style="margin-bottom:6px">Filas que atende (nenhuma marcada = todas)</legend>${c.filas.map((f) => `<label style="display:flex;gap:8px;align-items:center;color:var(--texto);font-weight:500;min-height:36px"><input type="checkbox" name="fila" value="${f.id}" ${x.filas.includes(f.id) ? "checked" : ""} style="width:20px;height:20px;min-height:0"> ${esc((f.emoji || "") + " " + f.nome)}</label>`).join("")}</fieldset>
      ${id ? `<label style="display:flex;gap:8px;align-items:center;min-height:36px"><input type="checkbox" name="ativo" ${x.ativo ? "checked" : ""} style="width:20px;height:20px"> Acesso ligado</label><label style="display:flex;gap:8px;align-items:center;min-height:36px"><input type="checkbox" name="zerar" style="width:20px;height:20px"> Esqueceu a senha: voltar para a senha inicial</label>` : ""}`, id ? "Salvar" : "Cadastrar", async (f) => {
      await comToken("rede_cfg_atendente", { p_id: id || null, p_nome: f.nome.value, p_usuario: id ? x.usuario : f.usuario.value, p_papel: f.papel ? f.papel.value : "atendente", p_filas: [...f.querySelectorAll("[name=fila]:checked")].map((i) => Number(i.value)), p_ativo: id ? f.ativo.checked : true, p_senha_inicial: id ? f.zerar.checked : false });
      await carregarCfg(); casca(corpoEquipe()); toast(id ? "Atendente atualizado." : "Atendente cadastrado. Passe o código da empresa, o usuário e a senha inicial para a pessoa.");
    });
  }
  function editarFila(id) {
    const f0 = S.cfg.filas.find((f) => String(f.id) === String(id)) || { nome: "", emoji: "💬", ativa: true };
    janela(id ? "Editar fila" : "Nova fila", `<div class="linha"><label class="campo" style="max-width:90px;min-width:80px">Emoji<input name="emoji" maxlength="4" value="${esc(f0.emoji || "")}"></label><label class="campo">Nome<input name="nome" required maxlength="40" value="${esc(f0.nome)}" placeholder="ex.: Orçamento de alumínio"></label></div>
      ${id ? `<label style="display:flex;gap:8px;align-items:center;min-height:36px"><input type="checkbox" name="ativa" ${f0.ativa ? "checked" : ""} style="width:20px;height:20px"> Aparece para o vidraceiro</label>` : ""}`, "Salvar", async (f) => {
      await comToken("rede_cfg_fila", { p_id: id ? Number(id) : null, p_nome: f.nome.value, p_emoji: f.emoji.value, p_ativa: id ? f.ativa.checked : true }); await carregarCfg(); casca(corpoEquipe());
    });
  }

  /* ---------- respostas rápidas e robô ---------- */
  async function telaRespostas() {
    casca(S.cfg ? corpoRespostas() : `<div class="carregando"><div class="giro"></div>Carregando…</div>`); ligarRobo();
    await carregarCfg(); if (S.tela === "respostas") { casca(corpoRespostas()); ligarRobo(); }
  }
  function corpoRespostas() {
    const c = S.cfg || { respostas: [] };
    return `<div class="duas">
      <form class="cartao" id="fRobo"><h2>🤖 Robô de boas-vindas</h2>
        <p class="dica" style="margin:-6px 0 14px">Quando o vidraceiro chama, o robô responde na hora e pergunta o assunto (as filas). Depois um atendente assume.</p>
        <label style="display:flex;gap:10px;align-items:center;min-height:40px;margin-bottom:10px"><input type="checkbox" name="ativo" ${c.robo_ativo ? "checked" : ""} style="width:22px;height:22px"> Robô ligado</label>
        <label class="campo">Mensagem do robô<textarea name="msg" maxlength="400" placeholder="Olá! Você está falando com a ${esc(S.emp.nome)}. Sobre o que é? Toque numa opção:">${esc(c.robo_msg || "")}</textarea></label>
        <label class="campo">Horário de atendimento (aparece para o vidraceiro)<input name="horario" maxlength="80" value="${esc(c.horario || "")}" placeholder="ex.: seg a sex, 7h às 18h · sáb 7h às 12h"></label>
        <button class="btn forte">Salvar</button></form>
      <div class="cartao"><h2>Respostas rápidas</h2>
        <p class="dica" style="margin:-6px 0 14px">No atendimento, digite / e o atalho (ex.: /preco). Onde tiver ___ o cursor já fica pronto para completar.</p>
        ${c.respostas.length ? `<div class="lista">${c.respostas.map((r) => `<div class="linha-aviso"><span class="pilula t-promocao">/${esc(r.atalho)}</span><div class="meio"><small>${esc(r.texto)}</small></div><button class="btn peq" data-acao="editarResp" data-id="${r.id}">Editar</button></div>`).join("")}</div>` : `<div class="vazio">Nenhuma resposta ainda.</div>`}
        <button class="btn" style="margin-top:14px" data-acao="editarResp" data-id="">+ Nova resposta</button></div></div>`;
  }
  function editarResp(id) {
    const r = S.cfg.respostas.find((x) => String(x.id) === String(id)) || { atalho: "", texto: "" };
    janela(id ? "Editar resposta" : "Nova resposta", `<label class="campo">Atalho (sem espaço)<input name="atalho" required maxlength="20" value="${esc(r.atalho)}" placeholder="ex.: entrega"></label><label class="campo">Texto<textarea name="texto" required maxlength="1000">${esc(r.texto)}</textarea></label>
      ${id ? `<label style="display:flex;gap:8px;align-items:center;min-height:36px"><input type="checkbox" name="excluir" style="width:20px;height:20px"> Excluir esta resposta</label>` : ""}`, "Salvar", async (f) => {
      await comToken("rede_cfg_resposta", { p_id: id ? Number(id) : null, p_atalho: f.atalho.value, p_texto: f.texto.value, p_excluir: id ? f.excluir.checked : false }); await carregarCfg(); casca(corpoRespostas()); ligarRobo();
    });
  }
  function ligarRobo() {
    const f = $("#fRobo"); if (!f) return;
    f.addEventListener("submit", async (ev) => { ev.preventDefault(); const b = f.querySelector("button"); b.disabled = true; try { await comToken("rede_cfg_robo", { p_ativo: f.ativo.checked, p_msg: f.msg.value, p_horario: f.horario.value }); await carregarCfg(); toast("Robô salvo."); } catch (e) { if (e.message !== "__sessao") toast(e.message); } b.disabled = false; });
  }

  /* ---------- relatórios ---------- */
  async function telaRelatorios() {
    S.dias = S.dias || 30;
    casca(`<div class="carregando"><div class="giro"></div>Carregando…</div>`);
    let r; try { r = await comToken("rede_at_relatorio", { p_dias: S.dias }); } catch (e) { if (e.message !== "__sessao") toast(e.message); return; }
    if (S.tela !== "relatorios") return;
    const k = (rot, v, d, cor) => `<div class="cartao kpi" style="--cor:${cor}"><div class="r">${rot}</div><div class="v">${v}</div><div class="d" style="color:${cor}">${d}</div></div>`;
    casca(`<div class="escolhas">${[7, 30, 90].map((d) => `<button class="escolha ${S.dias === d ? "sel" : ""}" data-acao="dias" data-d="${d}">Últimos ${d} dias</button>`).join("")}</div>
      <section class="grade-kpi">${k("Atendimentos hoje", num(r.hoje), "", "var(--ciano)")}${k("No período", num(r.periodo), num(r.finalizados) + " finalizados", "var(--azul)")}${k("1ª resposta (média)", r.resp_min == null ? "—" : String(r.resp_min).replace(".", ",") + " min", "do vidraceiro chamar até alguém responder", "var(--verde)")}${k("Nota dos vidraceiros", r.nota == null ? "—" : String(r.nota).replace(".", ",") + " ★", "de 1 a 5 estrelas", "var(--amarelo)")}</section>
      <section class="duas"><div class="cartao"><h2>Por atendente</h2>${r.por_atendente.length ? `<table class="tabela"><thead><tr><th>Atendente</th><th>Atendimentos</th><th>1ª resposta</th><th>Nota</th></tr></thead><tbody>${r.por_atendente.map((x) => `<tr><td>${esc(x.nome)}</td><td>${num(x.total)}</td><td>${x.resp_min == null ? "—" : String(x.resp_min).replace(".", ",") + " min"}</td><td>${x.nota == null ? "—" : String(x.nota).replace(".", ",") + " ★"}</td></tr>`).join("")}</tbody></table>` : `<div class="vazio">Sem atendimentos no período.</div>`}</div>
      <div class="cartao"><h2>Por fila</h2>${r.por_fila.length ? `<table class="tabela"><thead><tr><th>Fila</th><th>Atendimentos</th></tr></thead><tbody>${r.por_fila.map((x) => `<tr><td>${esc(x.nome)}</td><td>${num(x.total)}</td></tr>`).join("")}</tbody></table>` : `<div class="vazio">Sem atendimentos no período.</div>`}</div></section>`);
  }

  /* ---------- minha empresa ---------- */
  function telaEmpresa() {
    const e = S.emp || {}, tema = document.documentElement.dataset.tema || "escuro";
    casca(`<div class="duas">
      ${dono() ? "" : `<div class="cartao"><h2>Você entrou como ${esc(S.ator.nome)}</h2><p class="dica">Os dados da empresa só o responsável muda. Aqui você troca a sua senha e o tema.</p></div>`}
      <form class="cartao" id="fDados" ${dono() ? "" : "hidden"}><h2>Dados para os vidraceiros</h2>
        <div class="linha"><label class="campo">Telefone / WhatsApp<input name="fone" inputmode="tel" maxlength="30" value="${esc(e.fone || "")}"></label>
          <label class="campo">Cidade<input name="cidade" maxlength="60" value="${esc(e.cidade || "")}"></label></div>
        <div class="linha"><label class="campo">Preço base do m² (R$)<input name="preco" inputmode="decimal" value="${e.preco_m2 != null ? String(e.preco_m2).replace(".", ",") : ""}" placeholder="Ex.: 160,00"></label>
          <label class="campo">Prazo de entrega (dias)<input name="prazo" inputmode="numeric" value="${e.prazo_dias != null ? e.prazo_dias : ""}" placeholder="Ex.: 3"></label></div>
        <p class="dica" style="margin:-4px 0 14px">O preço e o prazo aparecem para o vidraceiro quando ele escolhe para qual fábrica mandar o pedido.</p>
        <button class="btn forte">Salvar dados</button></form>
      <div style="display:flex;flex-direction:column;gap:20px">
        <div class="cartao"><h2>Aparência</h2><div class="escolhas" style="margin:0">${[["escuro", "Escuro"], ["medio", "Médio"], ["claro", "Claro"]].map(([k, n]) => `<button class="escolha ${tema === k ? "sel" : ""}" data-acao="tema" data-t="${k}" aria-pressed="${tema === k}">${n}</button>`).join("")}</div></div>
        <form class="cartao" id="fSenha"><h2>Trocar senha</h2>
          <label class="campo">Senha atual<input name="atual" type="password" autocomplete="current-password" required></label>
          <label class="campo">Nova senha<input name="nova" type="password" autocomplete="new-password" minlength="4" required></label>
          <label class="campo">Repita a nova senha<input name="nova2" type="password" autocomplete="new-password" minlength="4" required></label>
          <div class="erro" id="sErro"></div><button class="btn forte">Trocar senha</button></form>
      </div></div>`);
    $("#fDados").addEventListener("submit", async (ev) => {
      ev.preventDefault(); const f = ev.target, b = f.querySelector("button"); b.disabled = true;
      const preco = f.preco.value.trim() ? Number(f.preco.value.replace(/\./g, "").replace(",", ".")) : null;
      try {
        S.emp = await comToken("rede_dados_salvar", { p_fone: f.fone.value || null, p_cidade: f.cidade.value || null, p_preco_m2: isFinite(preco) ? preco : null, p_prazo_dias: f.prazo.value.trim() ? parseInt(f.prazo.value, 10) : null });
        guardar(); toast("Dados salvos."); telaEmpresa();
      } catch (e) { b.disabled = false; if (e.message !== "__sessao") toast(e.message); }
    });
    $("#fSenha").addEventListener("submit", async (ev) => {
      ev.preventDefault(); const f = ev.target, er = $("#sErro"); er.textContent = "";
      if (f.nova.value !== f.nova2.value) { er.textContent = "As duas senhas novas não são iguais."; return; }
      const b = f.querySelector("button"); b.disabled = true;
      try { await comToken("rede_trocar_senha", { p_atual: f.atual.value, p_nova: f.nova.value }); if (dono()) S.emp.senha_inicial = false; if (S.ator) S.ator.senha_inicial = false; guardar(); toast("Senha trocada."); telaEmpresa(); }
      catch (e) { b.disabled = false; if (e.message !== "__sessao") er.textContent = e.message; }
    });
  }

  /* ---------- tabela de preços (12/12/2026) ----------
     Os vidraceiros do Orça-Vidros NÃO veem esta tabela: o aplicativo deles usa estes preços para calcular o orçamento
     com a margem e a mão de obra de cada vidraceiro e mostra só o total do orçamento nesta empresa. */
  const fmtV = (v) => v == null || v === "" ? "" : String(v).replace(".", ",");
  async function telaTabela() {
    casca(carregando());
    try { S.tab = await comToken("rede_tabela_ler"); } catch (e) { if (e.message !== "__sessao") casca(`<div class="cartao"><p class="dica">${esc(e.message)}</p></div>`); return; }
    if (S.tela !== "tabela") return;
    const D = window.OV_DADOS, base = (D && D.AJUSTES_INICIAIS.precos) || {}, t = S.tab.tabela || {}, sug = !S.tab.tabela, pode = S.tab.pode_editar;
    const val = (g, k) => { const v = g ? (t[g] || {})[k] : t[k]; return v != null ? v : (g ? (base[g] || {})[k] : base[k]); };
    const campo = (g, k, rot, suf) => `<label class="campo tab-campo"><span>${esc(rot)}</span><span class="tab-in"><input data-g="${g || ""}" data-k="${esc(k)}" inputmode="decimal" value="${fmtV(val(g, k))}" ${pode ? "" : "disabled"}><small>${suf}</small></span></label>`;
    const sec = (tit, ajuda, html, aberto) => `<details class="cartao tab-sec" ${aberto ? "open" : ""}><summary><h2 style="margin:0">${tit}</h2></summary><p class="dica" style="margin:8px 0 12px">${ajuda}</p><div class="tab-grade">${html}</div></details>`;
    const vidros = (D ? D.VIDROS : []).map((v) => v.esp.map((e) => campo("vidro", v.id + "-" + e, v.nome + " " + e + " mm", "R$/m²")).join("")).join("");
    const cores = (D ? D.CORES : []).map((c) => campo("corAdicional", c.id, c.nome, "% a mais")).join("");
    const kits = {}; (D ? D.MODELOS : []).forEach((m) => { (kits[m.kit] = kits[m.kit] || []).push(m.nome); });
    const kitsH = Object.keys(kits).filter((k) => k !== "kitNenhum").map((k) => campo("kit", k, kits[k].slice(0, 2).join(" / ") + (kits[k].length > 2 ? "…" : ""), "R$ o conjunto")).join("");
    const pux = (D ? D.PUXADORES : []).filter((p) => p.id !== "nenhum").map((p) => campo("puxador", p.id, p.nome, "R$ un")).join("");
    const acs = (D ? D.ACESSORIOS : []).map((a) => campo("acessorio", a.id, a.nome, "R$ / " + a.un)).join("");
    casca(`<div class="cartao" style="margin-bottom:16px"><h2>💲 Tabela de preços para os vidraceiros</h2>
      <p class="dica">Coloque o preço que <b>a sua empresa cobra do vidraceiro</b>. Quando um vidraceiro faz um orçamento no RMD Orça-Vidros, o aplicativo calcula com estes preços, soma a margem e a mão de obra dele e mostra o total do orçamento na sua empresa ao lado das outras. <b>O vidraceiro não vê esta tabela</b>, só o resultado.</p>
      ${sug ? '<div class="faixa info" style="margin-top:12px"><span>Estes são valores sugeridos (médias de Aracaju). Ajuste para os seus e salve: só depois de salvar a sua empresa aparece para os vidraceiros.</span></div>' : `<p class="dica" style="margin-top:10px">✔ Tabela no ar desde ${horaBR(S.tab.tabela_em)}.</p>`}
      ${pode ? "" : '<p class="dica" style="margin-top:10px">Só o responsável pela empresa muda a tabela.</p>'}</div>
      <form id="fTab" style="display:flex;flex-direction:column;gap:14px">
      ${sec("🪟 Vidros", "Preço do m² de cada vidro (incolor). Inclui o corte e a têmpera quando for temperado.", vidros, true)}
      ${sec("🎨 Cor do vidro", "Quanto a mais no m² por cor (em %).", cores)}
      ${sec("🔩 Kits e ferragens", "Preço do conjunto de perfis e acessórios de cada modelo.", kitsH)}
      ${sec("✋ Puxadores", "Preço de cada puxador.", pux)}
      ${sec("🧰 Acessórios e peças", "Preço de cada acessório e peça de reposição.", acs)}
      ${sec("📐 Acabamento de borda", "Preço por metro de borda.", campo("", "lapidacaoMetro", "Lapidação", "R$/m") + campo("", "bisoteMetro", "Bisotê", "R$/m"))}
      ${pode ? '<div class="tab-salvar"><button class="btn forte">Salvar a tabela</button></div>' : ""}
      </form>`);
    const f = $("#fTab");
    if (pode) f.addEventListener("submit", async (ev) => {
      ev.preventDefault(); const b = f.querySelector(".tab-salvar .btn"); b.disabled = true;
      const nova = {};
      f.querySelectorAll("input[data-k]").forEach((i) => {
        const v = i.value.trim() === "" ? null : Number(i.value.replace(/\./g, "").replace(",", "."));
        if (v == null || !isFinite(v) || v < 0) return;
        if (i.dataset.g) { (nova[i.dataset.g] = nova[i.dataset.g] || {})[i.dataset.k] = v; } else nova[i.dataset.k] = v;
      });
      try { await comToken("rede_tabela_salvar", { p_tabela: nova }); toast("Tabela salva. Já vale para os orçamentos dos vidraceiros."); telaTabela(); }
      catch (e) { b.disabled = false; if (e.message !== "__sessao") toast(e.message); }
    });
  }

  /* ---------- janela de confirmação ---------- */
  function confirmar(titulo, texto, botao) {
    return new Promise((ok) => {
      const d = document.createElement("div"); d.className = "fundo-janela";
      d.innerHTML = `<div class="janela" role="dialog" aria-modal="true" aria-labelledby="jt"><h3 id="jt">${esc(titulo)}</h3><p class="dica" style="font-size:14.5px">${esc(texto)}</p><div class="bts"><button class="btn" data-r="0">Voltar</button><button class="btn perigo" data-r="1">${esc(botao)}</button></div></div>`;
      d.addEventListener("click", (e) => { const b = e.target.closest("[data-r]"); if (b || e.target === d) { d.remove(); ok(!!(b && b.dataset.r === "1")); } });
      document.body.appendChild(d); d.querySelector("[data-r='0']").focus();
    });
  }

  /* ---------- ações ---------- */
  document.addEventListener("click", async (ev) => {
    const b = ev.target.closest(".btn");
    if (b) { const r = b.getBoundingClientRect(), o = document.createElement("span"), t = Math.max(r.width, r.height); o.className = "onda"; o.style.cssText = `width:${t}px;height:${t}px;left:${ev.clientX - r.left - t / 2}px;top:${ev.clientY - r.top - t / 2}px`; b.appendChild(o); setTimeout(() => o.remove(), 650); }
    const a = ev.target.closest("[data-acao]"); if (!a) { if (S.menu && ev.target.closest(".item-menu")) { S.menu = false; } return; }
    const ac = a.dataset.acao;
    if (ac === "menu") { S.menu = !S.menu; render(); }
    else if (ac === "sair") { if (await confirmar("Sair do portal?", "Você vai precisar do código e da senha para entrar de novo.", "Sair")) { rpc("rede_sair", { p_token: S.token }).catch(() => {}); sairLocal(""); } }
    else if (ac === "novoAviso") { S.form = { id: null, tipo: "promocao", titulo: "", texto: "", cidades: "", valido_ate: "", ativo: true }; S.menu = false; if (location.hash !== "#avisos") location.hash = "#avisos"; else render(); }
    else if (ac === "editarAviso") { const x = (S.avisos || []).find((y) => String(y.id) === a.dataset.id); if (x) { S.form = { id: x.id, tipo: x.tipo, titulo: x.titulo, texto: x.texto || "", cidades: x.cidades || "", valido_ate: x.valido_ate || "", ativo: x.ativo }; if (location.hash !== "#avisos") location.hash = "#avisos"; else render(); } }
    else if (ac === "cancelarAviso") { S.form = null; render(); }
    else if (ac === "tipo") { lerForm(); S.form.tipo = a.dataset.tipo; render(); }
    else if (ac === "excluirAviso") { if (await confirmar("Excluir este aviso?", "Ele some da tela dos vidraceiros e os números de vistos e cliques são apagados.", "Excluir")) { try { await comToken("rede_aviso_excluir", { p_id: Number(a.dataset.id) }); S.form = null; S.avisos = null; toast("Aviso excluído."); render(); } catch (e) { if (e.message !== "__sessao") toast(e.message); } } }
    else if (ac === "filtro") { S.filtro = a.dataset.f; casca(corpoPedidos()); }
    else if (ac === "salvarPedido") { salvarPedido(a.dataset.id, a); }
    else if (ac === "abrirConv") { abrirConvPortal(a.dataset.id, false); }
    else if (ac === "fecharConv") { clearInterval(S.tChat); S.conv = null; S.ficha = false; casca(corpoAtend()); }
    else if (ac === "chatPedido") { try { const r = await comToken("rede_emp_conversa_pedido", { p_pedido: Number(a.dataset.id) }); S.conv = r.id; S.aba = "meus"; if (location.hash !== "#chat") location.hash = "#chat"; else telaChat(); } catch (e) { if (e.message !== "__sessao") toast(e.message); } }
    else if (ac === "aba") { S.aba = a.dataset.aba; S.cx = null; document.querySelectorAll("[data-acao=aba]").forEach((b) => { b.classList.toggle("sel", b === a); b.setAttribute("aria-pressed", b === a); }); $("#listaAt").innerHTML = htmlCaixa(); carregarCaixa(); }
    else if (ac === "filaF") { S.filaF = a.dataset.f || null; $("#filtroFila").innerHTML = htmlFiltroFilas(); $("#listaAt").innerHTML = htmlCaixa(); }
    else if (["assumir", "finalizar", "transferir", "etiquetas", "nota", "rapida", "ficha"].includes(ac)) { acaoAtend(ac, a); }
    else if (ac === "editarAt") { editarAt(a.dataset.id); }
    else if (ac === "editarFila") { editarFila(a.dataset.id); }
    else if (ac === "editarResp") { editarResp(a.dataset.id); }
    else if (ac === "dias") { S.dias = Number(a.dataset.d); telaRelatorios(); }
    else if (ac === "tema") { document.documentElement.dataset.tema = a.dataset.t; try { localStorage.setItem("rede_tema", a.dataset.t); } catch (e) {} telaEmpresa(); }
  });

  /* ---------- navegação ---------- */
  function render() {
    if (!S.token) return telaEntrada();
    const h = (location.hash || "#painel").slice(1);
    S.tela = ["painel", "avisos", "pedidos", "chat", "equipe", "respostas", "relatorios", "empresa", "tabela"].includes(h) ? h : "painel";
    if (!chefe() && ["avisos", "equipe", "respostas", "relatorios", "tabela"].includes(S.tela)) S.tela = "chat";
    if (S.tela !== "avisos") S.form = null;
    if (S.tela !== "chat") { clearInterval(S.tChat); clearInterval(S.tLista); }
    ({ painel: telaPainel, avisos: telaAvisos, pedidos: telaPedidos, chat: telaChat, equipe: telaEquipe, respostas: telaRespostas, relatorios: telaRelatorios, empresa: telaEmpresa, tabela: telaTabela })[S.tela]();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", () => { S.menu = false; render(); });

  // confere pedidos novos a cada 30 segundos
  setInterval(async () => {
    if (!S.token || document.hidden) return;
    try {
      const p = await comToken("rede_painel"); const antes = S.novosAntes;
      S.painel = p; S.emp = p.empresa; avisarNovos(p.pedidos_novos);
      const nAt = ((p.atend || {}).fila || 0) + ((p.atend || {}).nao_lidas || 0);
      if (S.msgsAntes != null && nAt > S.msgsAntes) { bip(); if (S.tela !== "chat") toast("💬 Vidraceiro esperando no atendimento"); }
      if (S.msgsAntes !== nAt) { const b = document.querySelector('.item-menu[href="#chat"]'); if (b) { let n = b.querySelector(".num"); if (nAt) { if (!n) { n = document.createElement("span"); n.className = "num"; b.appendChild(n); } n.textContent = nAt; } else if (n) n.remove(); } }
      S.msgsAntes = nAt;
      if (antes != null && p.pedidos_novos !== antes) {
        S.pedidos = await comToken("rede_pedidos_meus");
        const ocupado = document.activeElement && document.activeElement.closest("form, .pedido");
        if (!ocupado && (S.tela === "painel" || S.tela === "pedidos")) S.tela === "painel" ? casca(corpoPainel()) : casca(corpoPedidos());
      }
    } catch (e) {}
  }, 30000);

  function iniciar() {
    try { const g = JSON.parse(localStorage.getItem(GUARDA) || "null"); if (g && g.token) { S.token = g.token; S.emp = g.emp; S.ator = g.ator || { nome: "Responsável", papel: "dono" }; } } catch (e) {}
    render();
  }
  iniciar();
})();
