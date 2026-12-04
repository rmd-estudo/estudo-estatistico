/* RMD Rede Vidro · Portal da fábrica / distribuidora */
(function () {
  "use strict";
  const VERSAO = 2;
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
  const iniciais = (n) => String(n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
  const hoje = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const soNum = (s) => String(s || "").replace(/\D/g, "");
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("ver"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("ver"), 3200); }
  function bip() { try { const c = new (window.AudioContext || window.webkitAudioContext)(); [0, .18].forEach((d, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = i ? 1180 : 880; g.gain.setValueAtTime(.0001, c.currentTime + d); g.gain.exponentialRampToValueAtTime(.2, c.currentTime + d + .02); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + d + .16); o.connect(g).connect(c.destination); o.start(c.currentTime + d); o.stop(c.currentTime + d + .2); }); } catch (e) {} }

  const IC = {
    painel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/></svg>',
    avisos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/></svg>',
    pedidos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>',
    enviar: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg>',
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

  function guardar() { try { localStorage.setItem(GUARDA, JSON.stringify({ token: S.token, emp: S.emp })); } catch (e) {} }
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
        <label class="campo">Código da empresa<input name="codigo" autocomplete="username" autocapitalize="characters" required placeholder="Ex.: RV12345"></label>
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
        const r = await rpc("rede_login", { p_codigo: f.codigo.value, p_senha: f.senha.value });
        if (r.erro) throw new Error(r.erro);
        S.token = r.token; S.emp = r.empresa; guardar();
        location.hash = "#painel"; iniciar();
      } catch (er) { e.textContent = er.message; b.disabled = false; b.textContent = "Entrar"; }
    });
  }

  /* ---------- casca ---------- */
  function casca(miolo) {
    const novos = (S.painel && S.painel.pedidos_novos) || 0, msgsN = (S.painel && S.painel.msgs_nao_lidas) || 0;
    const item = (id, nome) => `<a class="item-menu ${S.tela === id ? "ativo" : ""}" href="#${id}" ${S.tela === id ? 'aria-current="page"' : ""}>${IC[id]}<span>${nome}</span>${id === "pedidos" && novos ? `<span class="num">${novos}</span>` : ""}${id === "chat" && msgsN ? `<span class="num">${msgsN}</span>` : ""}</a>`;
    app.innerHTML = `
    <div class="topo-movel"><button class="btn peq" data-acao="menu" aria-label="Abrir menu">${IC.menu}</button><b>RMD <span>Rede Vidro</span></b>${novos ? `<a class="pilula s-novo" href="#pedidos">${novos} novo${novos > 1 ? "s" : ""}</a>` : ""}${msgsN ? `<a class="pilula t-promocao" href="#chat">💬 ${msgsN}</a>` : ""}</div>
    <div class="casca">
      ${S.menu ? '<div class="veu" data-acao="menu"></div>' : ""}
      <nav class="menu ${S.menu ? "aberto" : ""}" aria-label="Menu">
        <div class="marca"><img src="icones/icone-192.png" alt=""><div><b>RMD <span>Rede Vidro</span></b><small>Portal da fábrica</small></div></div>
        ${item("painel", "Painel")}${item("avisos", "Avisos e promoções")}${item("pedidos", "Pedidos de produção")}${item("chat", "Chat com vidraceiros")}${item("empresa", "Minha empresa")}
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
      ${S.tela === "chat" ? "" : S.tela !== "avisos" || !S.form ? `<button class="btn forte" data-acao="novoAviso">+ Novo aviso</button>` : ""}</header>`;
  }
  function faixas() {
    const e = S.emp || {}; let h = "";
    if (e.situacao === "teste" && e.ate) {
      const d = Math.max(0, Math.ceil((new Date(e.ate) - Date.now()) / 86400000));
      h += `<div class="faixa info"><span>🧪 <b>Período de teste</b> · ${d <= 1 ? "termina hoje" : "faltam " + d + " dias"}</span><a class="btn peq" target="_blank" rel="noopener" href="https://wa.me/${ZAP_RMD}?text=${encodeURIComponent(`Olá! Sou da ${e.nome} (código ${e.codigo}) e quero liberar o portal da RMD Rede Vidro.`)}">Quero liberar</a></div>`;
    }
    if (e.senha_inicial) h += `<div class="faixa alerta"><span>🔒 Sua empresa ainda usa a senha inicial. Troque por uma só sua.</span><a class="btn peq" href="#empresa">Trocar senha</a></div>`;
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
      ${k("Mensagens no chat", num(p.msgs_nao_lidas), p.msgs_nao_lidas ? '<a href="#chat" style="color:inherit">responder agora</a>' : "nenhuma esperando", "var(--azul)")}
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

  /* ---------- chat com os vidraceiros ---------- */
  function telaChat() {
    casca(corpoChat());
    carregarConvs();
    if (S.conv) abrirConvPortal(S.conv, true);
  }
  function corpoChat() {
    return `<div class="chat-grade ${S.conv ? "aberta" : ""}">
      <div class="cartao chat-lista"><h2>Conversas</h2><div id="listaConvs">${htmlConvs()}</div></div>
      <div class="cartao chat-conv">${S.conv ? htmlConvAberta() : `<div class="vazio" style="margin:auto">Escolha uma conversa.<br>Os vidraceiros falam com você pelo Chat RMD do Orça-Vidros.</div>`}</div></div>`;
  }
  function htmlConvs() {
    if (!S.convs) return `<div class="vazio">Carregando…</div>`;
    if (!S.convs.length) return `<div class="vazio">Nenhuma conversa ainda.<br>Quando um vidraceiro mandar mensagem pelo Orça-Vidros, ela aparece aqui. Você também pode puxar conversa pelo botão "Conversar" de um pedido.</div>`;
    return `<div class="lista">${S.convs.map((c) => `<button class="linha-conv ${String(S.conv) === String(c.id) ? "sel" : ""} ${c.nao_lidas ? "nao-lida" : ""}" data-acao="abrirConv" data-id="${c.id}">
      <span class="ava">${esc(iniciais(c.nome))}</span><span class="meio"><b>${esc(c.nome)}</b><small>${esc(c.ultima_txt || "")}</small></span>
      <span class="dir"><small>${horaBR(c.ultima_em).split(" ")[1]}</small>${c.nao_lidas ? `<span class="num">${c.nao_lidas}</span>` : ""}</span></button>`).join("")}</div>`;
  }
  async function carregarConvs() {
    try { S.convs = await comToken("rede_emp_conversas"); const l = $("#listaConvs"); if (l) l.innerHTML = htmlConvs(); } catch (e) { if (e.message !== "__sessao") toast(e.message); }
  }
  function htmlConvAberta() {
    const inf = S.info[S.conv] || {};
    return `<div class="conv-topo"><button class="btn peq so-cel" data-acao="fecharConv" aria-label="Voltar para as conversas">‹</button><span class="ava">${esc(iniciais(inf.nome || "…"))}</span><div style="flex:1;min-width:0"><b>${esc(inf.nome || "Carregando…")}</b><div class="dica">${esc(inf.sub || "")}${inf.fone ? " · " + esc(inf.fone) : ""}</div></div></div>
      <div class="msgs" id="msgs">${htmlMsgs()}</div>
      <form class="compor" id="fMsg"><label style="flex:1"><span class="sr">Mensagem</span><textarea id="txtMsg" rows="1" maxlength="1000" placeholder="Escreva para o vidraceiro"></textarea></label><button class="btn forte" aria-label="Enviar">${IC.enviar}</button></form>`;
  }
  function htmlMsgs() {
    const l = S.msgs[S.conv]; if (!l) return `<div class="vazio">Carregando…</div>`;
    if (!l.length) return `<div class="vazio">Nenhuma mensagem ainda.</div>`;
    const lido = (S.info[S.conv] || {}).lido_outro || 0;
    return l.map((m) => `<div class="msg ${m.eu ? "eu" : ""}">${m.pedido_id ? `<a class="msg-ped" href="#pedidos">📋 Pedido nº ${m.pedido_id}</a>` : ""}${m.texto ? `<div>${esc(m.texto)}</div>` : ""}<div class="msg-hora">${horaBR(m.criado_em)}${m.eu ? ` <span class="${m.id <= lido ? "lida" : ""}">${m.id <= lido ? "✓✓" : "✓"}</span>` : ""}</div></div>`).join("");
  }
  async function abrirConvPortal(id, primeira) {
    clearInterval(S.tChat); S.conv = id;
    if (!primeira) casca(corpoChat());
    ligarCompor();
    await puxar(true);
    S.tChat = setInterval(() => { if (!document.hidden && S.tela === "chat") puxar(false); }, 4000);
  }
  async function puxar(primeira) {
    const id = S.conv; if (!id) return;
    const l = S.msgs[id] || [], ult = !primeira && l.length ? l[l.length - 1].id : 0;
    let r; try { r = await comToken("rede_emp_mensagens", { p_conv: Number(id), p_depois: ult }); } catch (e) { if (e.message !== "__sessao") toast(e.message); return; }
    if (S.conv !== id) return;
    const novos = r.msgs.filter((m) => m.id > ult), mudouLido = (S.info[id] || {}).lido_outro !== r.lido_outro, sem = !S.info[id];
    S.info[id] = { nome: r.nome, sub: r.sub, fone: r.fone, lido_outro: r.lido_outro };
    if (primeira || novos.length || mudouLido) {
      S.msgs[id] = primeira ? r.msgs : l.concat(novos);
      if (sem) { const t = $(".conv-topo"); if (t) { t.querySelector("b").textContent = r.nome; t.querySelector(".dica").textContent = r.sub + (r.fone ? " · " + r.fone : ""); t.querySelector(".ava").textContent = iniciais(r.nome); } }
      const box = $("#msgs"); if (!box) return; const fim = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
      box.innerHTML = htmlMsgs(); if (primeira || fim || novos.some((m) => m.eu)) box.scrollTop = box.scrollHeight;
      if (primeira || novos.some((m) => !m.eu)) { carregarConvs(); comToken("rede_painel").then((p) => { S.painel = p; const n = document.querySelector('.item-menu[href="#chat"] .num'); if (n && !p.msgs_nao_lidas) n.remove(); }).catch(() => {}); }
    }
  }
  function ligarCompor() {
    const f = $("#fMsg"); if (!f) return;
    const t = $("#txtMsg"); const aj = () => { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 150) + "px"; }; t.addEventListener("input", aj);
    t.addEventListener("keydown", (ev) => { if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); f.requestSubmit(); } });
    f.addEventListener("submit", async (ev) => {
      ev.preventDefault(); const txt = t.value.trim(); if (!txt) return;
      const b = f.querySelector("button"); b.disabled = true;
      try { await comToken("rede_emp_enviar", { p_conv: Number(S.conv), p_texto: txt }); t.value = ""; aj(); await puxar(false); } catch (e) { if (e.message !== "__sessao") toast(e.message); }
      b.disabled = false; t.focus();
    });
  }

  /* ---------- minha empresa ---------- */
  function telaEmpresa() {
    const e = S.emp || {}, tema = document.documentElement.dataset.tema || "escuro";
    casca(`<div class="duas">
      <form class="cartao" id="fDados"><h2>Dados para os vidraceiros</h2>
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
      try { await comToken("rede_trocar_senha", { p_atual: f.atual.value, p_nova: f.nova.value }); S.emp.senha_inicial = false; guardar(); toast("Senha trocada."); telaEmpresa(); }
      catch (e) { b.disabled = false; if (e.message !== "__sessao") er.textContent = e.message; }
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
    else if (ac === "fecharConv") { clearInterval(S.tChat); S.conv = null; casca(corpoChat()); }
    else if (ac === "chatPedido") { try { const r = await comToken("rede_emp_conversa_pedido", { p_pedido: Number(a.dataset.id) }); S.conv = r.id; if (location.hash !== "#chat") location.hash = "#chat"; else telaChat(); } catch (e) { if (e.message !== "__sessao") toast(e.message); } }
    else if (ac === "tema") { document.documentElement.dataset.tema = a.dataset.t; try { localStorage.setItem("rede_tema", a.dataset.t); } catch (e) {} telaEmpresa(); }
  });

  /* ---------- navegação ---------- */
  function render() {
    if (!S.token) return telaEntrada();
    const h = (location.hash || "#painel").slice(1);
    S.tela = ["painel", "avisos", "pedidos", "chat", "empresa"].includes(h) ? h : "painel";
    if (S.tela !== "avisos") S.form = null;
    if (S.tela !== "chat") clearInterval(S.tChat);
    ({ painel: telaPainel, avisos: telaAvisos, pedidos: telaPedidos, chat: telaChat, empresa: telaEmpresa })[S.tela]();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", () => { S.menu = false; render(); });

  // confere pedidos novos a cada 30 segundos
  setInterval(async () => {
    if (!S.token || document.hidden) return;
    try {
      const p = await comToken("rede_painel"); const antes = S.novosAntes;
      S.painel = p; S.emp = p.empresa; avisarNovos(p.pedidos_novos);
      if (S.msgsAntes != null && p.msgs_nao_lidas > S.msgsAntes && S.tela !== "chat") { bip(); toast("💬 Nova mensagem de vidraceiro no chat"); }
      if (S.msgsAntes !== p.msgs_nao_lidas) { const b = document.querySelector('.item-menu[href="#chat"]'); if (b) { let n = b.querySelector(".num"); if (p.msgs_nao_lidas) { if (!n) { n = document.createElement("span"); n.className = "num"; b.appendChild(n); } n.textContent = p.msgs_nao_lidas; } else if (n) n.remove(); } if (S.tela === "chat") carregarConvs(); }
      S.msgsAntes = p.msgs_nao_lidas;
      if (antes != null && p.pedidos_novos !== antes) {
        S.pedidos = await comToken("rede_pedidos_meus");
        const ocupado = document.activeElement && document.activeElement.closest("form, .pedido");
        if (!ocupado && (S.tela === "painel" || S.tela === "pedidos")) S.tela === "painel" ? casca(corpoPainel()) : casca(corpoPedidos());
      }
    } catch (e) {}
  }, 30000);

  function iniciar() {
    try { const g = JSON.parse(localStorage.getItem(GUARDA) || "null"); if (g && g.token) { S.token = g.token; S.emp = g.emp; } } catch (e) {}
    render();
  }
  iniciar();
})();
