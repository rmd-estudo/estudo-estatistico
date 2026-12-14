/* RMD Jurídico — base do aplicativo: dados no aparelho, sincronização com a nuvem, entrada (licença, dono e equipe),
   menu, aparência (claro/médio/escuro), equipe, permissões e Área do Desenvolvedor RMD. As telas jurídicas ficam em telas.js. */
(function () {
  "use strict";
  const N = window.RJ;
  const A = (window.APP = {});
  const CFG = A.CFG = {
    url: "https://cxzzutbijljjteapowuv.supabase.co",
    chave: "sb_publishable_aMDO3LAivnM7dSonKxzOKg_3eLGaNwy",
    zapRMD: "5579988653766",
    versao: "1.1.2",
    portal: location.href.replace(/[#?].*$/, "").replace(/[^/]*$/, "") + "cliente.html",
  };
  const $ = (A.$ = (s, r) => (r || document).querySelector(s));
  const $$ = (A.$$ = (s, r) => Array.from((r || document).querySelectorAll(s)));
  const esc = (A.esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));
  A.uid = (p) => (p || "x") + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  A.agora = () => new Date().toISOString();

  // ---------------------------------------------------------------- ícones (traço, sem emoji)
  const I = {
    radar: '<path d="M12 12l5-5"/><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
    processo: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
    intimacao: '<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>',
    prazo: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    agenda: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    tarefa: '<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="10" rx="1"/><rect x="17" y="4" width="4" height="13" rx="1"/>',
    cliente: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 100-6M22 20c0-3-2-5-4-5"/>',
    zap: '<path d="M4 20l1.4-4A8 8 0 1112 20a8 8 0 01-4-1z"/><path d="M9 9c0 3 3 6 6 6"/>',
    peca: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
    calculo: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11v6M8 15h2M12 15h2"/>',
    doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7"/>',
    dinheiro: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
    microfone: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
    equipe: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>',
    ajustes: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 00-.1-1l2-1.6-2-3.4-2.4 1a7 7 0 00-1.7-1L14.5 3h-5l-.4 2.6a7 7 0 00-1.7 1l-2.4-1-2 3.4 2 1.6a7 7 0 000 2l-2 1.6 2 3.4 2.4-1a7 7 0 001.7 1l.4 2.6h5l.4-2.6a7 7 0 001.7-1l2.4 1 2-3.4-2-1.6c.1-.3.1-.7.1-1z"/>',
    ia: '<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M19 15l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    voltar: '<path d="M15 5l-7 7 7 7"/>',
    olho: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    escudo: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    balanca: '<path d="M12 3v18M5 7h14M7 7l-3 7h6zM17 7l-3 7h6zM8 21h8"/>',
    grafico: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    livro: '<path d="M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-7a3 3 0 00-3 3"/><path d="M20 4v14h-6"/>',
  };
  A.ico = (n, cor) => `<svg viewBox="0 0 24 24" fill="none" stroke="${cor || "currentColor"}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ""}</svg>`;

  // ---------------------------------------------------------------- avisos e janelas
  let tAviso = null;
  A.aviso = function (t, ms) {
    let el = $("#avisoFlutua");
    if (!el) { el = document.createElement("div"); el.id = "avisoFlutua"; el.className = "aviso-flutua"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = t; el.classList.remove("esconder");
    clearTimeout(tAviso); tAviso = setTimeout(() => el.classList.add("esconder"), ms || 3200);
  };
  A.janela = function (html, aoMontar) {
    A.fecharJanela();
    const f = document.createElement("div");
    f.className = "fundo-janela"; f.id = "fundoJanela";
    f.innerHTML = `<div class="janela" role="dialog" aria-modal="true">${html}</div>`;
    f.addEventListener("click", (e) => { if (e.target === f) A.fecharJanela(); });
    document.body.appendChild(f);
    const primeiro = f.querySelector("input, textarea, select");
    if (primeiro && window.innerWidth > 860) setTimeout(() => primeiro.focus(), 30);
    if (aoMontar) aoMontar(f);
    return f;
  };
  A.fecharJanela = function () { const f = $("#fundoJanela"); if (f) f.remove(); };
  A.confirmar = function (msg, rotulo) {
    return new Promise((ok) => {
      A.janela(`<h2>${esc(msg)}</h2><div class="linha-btns" style="margin-top:14px"><button class="btn forte" id="cfSim">${esc(rotulo || "Sim")}</button><button class="btn" id="cfNao">Cancelar</button></div>`, (f) => {
        f.querySelector("#cfSim").onclick = () => { A.fecharJanela(); ok(true); };
        f.querySelector("#cfNao").onclick = () => { A.fecharJanela(); ok(false); };
      });
    });
  };
  A.zap = function (fone, texto) {
    let tel = N.soDigitos(fone);
    if (tel && tel.length <= 11) tel = "55" + tel;
    window.open("https://wa.me/" + (tel || "") + "?text=" + encodeURIComponent(texto || ""), "_blank", "noopener");
  };
  A.copiar = async function (t) { try { await navigator.clipboard.writeText(t); A.aviso("Copiado."); } catch (e) { prompt("Copie:", t); } };
  A.imprimir = function (html) {
    let el = $("#impressao");
    if (!el) { el = document.createElement("div"); el.id = "impressao"; document.body.appendChild(el); }
    el.innerHTML = html;
    setTimeout(() => window.print(), 60);
  };
  A.cabecalhoDoc = function () {
    const e = A.aj().empresa || {};
    return `<div class="cab-doc"><b style="font-size:15pt">${esc(e.nome || "Escritório de Advocacia")}</b><br>${esc([e.oabTexto, e.endereco, e.whatsapp].filter(Boolean).join(" · "))}</div>`;
  };

  // ---------------------------------------------------------------- dados no aparelho (IndexedDB)
  const BANCO = "rmd_juridico", LOJA = "kv";
  function abrirBanco() {
    return new Promise((ok, erro) => {
      const r = indexedDB.open(BANCO, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(LOJA);
      r.onsuccess = () => ok(r.result);
      r.onerror = () => erro(r.error);
    });
  }
  async function lerBanco(chave) { const db = await abrirBanco(); return new Promise((ok) => { const t = db.transaction(LOJA).objectStore(LOJA).get(chave); t.onsuccess = () => ok(t.result); t.onerror = () => ok(null); }); }
  async function gravarBanco(chave, valor) { const db = await abrirBanco(); return new Promise((ok) => { const t = db.transaction(LOJA, "readwrite"); t.objectStore(LOJA).put(valor, chave); t.oncomplete = () => ok(true); t.onerror = () => ok(false); }); }

  const S = (A.S = { docs: {}, sujos: {}, cursor: null, ajustes: {}, ajSujo: false, usuario: null, pronto: false });
  let tGravar = null;
  A.persistir = function () {
    clearTimeout(tGravar);
    tGravar = setTimeout(() => gravarBanco("estado:" + (A.sessao() || {}).codigo, { docs: S.docs, sujos: S.sujos, cursor: S.cursor, ajustes: S.ajustes, ajSujo: S.ajSujo, usuario: S.usuario }), 250);
  };
  A.carregarLocal = async function () {
    const s = A.sessao(); if (!s) return;
    const e = await lerBanco("estado:" + s.codigo);
    if (e) Object.assign(S, e);
    S.pronto = true;
  };
  A.lista = (tipo) => Object.values(S.docs[tipo] || {}).filter((d) => d && !d._apagado);
  A.doc = (tipo, id) => { const d = (S.docs[tipo] || {})[id]; return d && !d._apagado ? d : null; };
  A.salvar = function (tipo, obj) {
    if (!obj.id) obj.id = A.uid(tipo.slice(0, 2));
    obj.atualizado = A.agora();
    if (!obj.criado) obj.criado = obj.atualizado;
    if (!obj.criadoPor && S.usuario) obj.criadoPor = S.usuario.nome;
    (S.docs[tipo] = S.docs[tipo] || {})[obj.id] = obj;
    S.sujos[tipo + ":" + obj.id] = true;
    A.persistir(); A.agendarSinc(1200);
    return obj;
  };
  A.apagar = function (tipo, id) {
    if (!S.docs[tipo] || !S.docs[tipo][id]) return;
    S.docs[tipo][id] = { id, _apagado: true };
    S.sujos[tipo + ":" + id] = true;
    A.persistir(); A.agendarSinc(800);
  };
  A.aj = () => S.ajustes || {};
  A.salvarAjustes = function (mudar) {
    S.ajustes = Object.assign({}, S.ajustes, mudar);
    S.ajSujo = true; A.persistir(); A.agendarSinc(800); A.aplicarTema();
  };

  // ---------------------------------------------------------------- nuvem
  A.sessao = () => { try { return JSON.parse(localStorage.getItem("rmd_jur_sessao")) || null; } catch (e) { return null; } };
  const gravarSessao = (s) => { if (s) localStorage.setItem("rmd_jur_sessao", JSON.stringify(s)); else localStorage.removeItem("rmd_jur_sessao"); };
  A.lic = () => (localStorage.getItem("rmd_jur_lic") || "").toUpperCase();
  A.aparelhoId = function () {
    let id = localStorage.getItem("rmd_jur_aparelho");
    if (!id) { id = "ap-" + (crypto.randomUUID ? crypto.randomUUID() : A.uid("x") + A.uid("y")); localStorage.setItem("rmd_jur_aparelho", id); }
    return id;
  };
  const ERROS = {
    LICENCA_INEXISTENTE: "Código de licença não encontrado. Confira o link que a RMD enviou.",
    LICENCA_PARADA: "A licença deste escritório está parada (teste encerrado ou bloqueada).",
    LOGIN_INVALIDO: "Nome ou senha não conferem.", MUITAS_TENTATIVAS: "Muitas tentativas. Espere 15 minutos.",
    USUARIO_DESATIVADO: "Esta pessoa foi desativada pelo dono do escritório.", LIMITE_ACESSOS: "O escritório chegou ao limite de pessoas liberadas.",
    LIMITE_APARELHOS: "Todos os acessos (aparelhos) deste escritório estão em uso.", SESSAO_INVALIDA: "Sua entrada venceu. Entre de novo.",
    APARELHO_REMOVIDO: "Este aparelho foi tirado do escritório. Entre de novo.", SO_DONO: "Só o dono do escritório pode fazer isso.",
    NOME_REPETIDO: "Já existe uma pessoa com esse nome.", NOME_INVALIDO: "Digite um nome válido.", SENHA_ATUAL_ERRADA: "A senha atual não confere.",
    SENHA_CURTA: "A senha precisa ter pelo menos 4 caracteres.", JA_TEM_DONO: "Este escritório já tem dono. Entre com nome e senha.",
    JA_TEM_TESTE: "Este WhatsApp já fez um teste grátis. Fale com a RMD.", FONE_INVALIDO: "WhatsApp inválido (DDD + número).",
    MUITOS_PEDIDOS: "Muitos pedidos agora. Tente daqui a pouco.", NAO_PODE_SE_DESATIVAR: "Você não pode desativar a si mesmo.", ATUALIZE_APP: "Atualize o aplicativo.",
  };
  A.rpc = async function (nome, args) {
    let r;
    try {
      r = await fetch(CFG.url + "/rest/v1/rpc/" + nome, { method: "POST", headers: { apikey: CFG.chave, Authorization: "Bearer " + CFG.chave, "Content-Type": "application/json" }, body: JSON.stringify(args || {}) });
    } catch (e) { const er = new Error("Sem internet agora."); er.rede = true; throw er; }
    const t = await r.text();
    let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { /* texto */ }
    if (!r.ok || (j && typeof j === "object" && !Array.isArray(j) && j.erro && Object.keys(j).length === 1)) {
      const cod = !r.ok ? (j && j.message ? String(j.message).trim() : "ERRO") : String(j.erro);
      const er = new Error(ERROS[cod] || cod); er.cod = cod;
      if (["SESSAO_INVALIDA", "APARELHO_REMOVIDO", "USUARIO_DESATIVADO", "LICENCA_PARADA", "LIMITE_ACESSOS"].indexOf(cod) >= 0) A.sessaoCaiu(cod);
      throw er;
    }
    return j;
  };
  A.nuvem = async function (acao, args) {
    const s = A.sessao();
    let r;
    try {
      r = await fetch(CFG.url + "/functions/v1/juridico", { method: "POST", headers: { apikey: CFG.chave, "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ acao, token: s && s.token }, args || {})) });
    } catch (e) { throw new Error("Sem internet agora."); }
    let j = {}; try { j = await r.json(); } catch (e) { /* vazio */ }
    if (r.status === 401 && j.sessao === false) { A.sessaoCaiu("SESSAO_INVALIDA"); throw new Error(j.erro); }
    if (j.erro && !j.itens) throw new Error(j.erro);
    return j;
  };
  A.sessaoCaiu = function (cod) {
    if (cod === "LICENCA_PARADA") { S.licParada = true; A.render(); return; }
    gravarSessao(null); S.usuario = null; A.aviso(ERROS[cod] || "Entre de novo.", 5000); location.hash = "#entrar"; A.render();
  };

  // ---------------------------------------------------------------- sincronização
  let tSinc = null, sincRodando = false;
  A.estadoSinc = "ok";
  A.agendarSinc = function (ms) { clearTimeout(tSinc); tSinc = setTimeout(A.sincronizar, ms == null ? 1500 : ms); };
  A.sincronizar = async function () {
    const s = A.sessao(); if (!s || sincRodando) return;
    sincRodando = true;
    try {
      // enviar o que mudou aqui
      const chaves = Object.keys(S.sujos);
      for (let i = 0; i < chaves.length; i += 100) {
        const lote = chaves.slice(i, i + 100).map((k) => { const p = k.indexOf(":"); const tipo = k.slice(0, p), id = k.slice(p + 1); const d = (S.docs[tipo] || {})[id]; return d && d._apagado ? { tipo, id, apagado: true } : d ? { tipo, id, dados: d } : null; }).filter(Boolean);
        const aj = i === 0 && S.ajSujo && S.usuario && S.usuario.papel === "dono" ? S.ajustes : null;
        await A.rpc("jur_enviar", { p_token: s.token, p_docs: lote, p_ajustes: aj });
        chaves.slice(i, i + 100).forEach((k) => delete S.sujos[k]);
        if (aj) S.ajSujo = false;
      }
      if (S.ajSujo && S.usuario && S.usuario.papel === "dono") { await A.rpc("jur_enviar", { p_token: s.token, p_docs: [], p_ajustes: S.ajustes }); S.ajSujo = false; }
      // trazer o que mudou na nuvem
      let mais = true, mudou = false, voltas = 0;
      while (mais && voltas++ < 40) {
        const r = await A.rpc("jur_puxar", { p_token: s.token, p_desde: S.cursor });
        S.usuario = r.usuario;
        if (r.ajustes && !S.ajSujo) { S.ajustes = r.ajustes; mudou = true; }
        for (const d of r.docs || []) {
          if (S.sujos[d.tipo + ":" + d.id]) continue; // mudança local ainda não enviada vence
          (S.docs[d.tipo] = S.docs[d.tipo] || {})[d.id] = d.apagado ? { id: d.id, _apagado: true } : d.dados;
          mudou = true;
        }
        if (r.ate) S.cursor = r.ate;
        mais = !!r.mais;
      }
      A.estadoSinc = "ok"; S.ultimaSinc = A.agora();
      A.persistir();
      if (mudou && !document.querySelector("#fundoJanela") && !A.editando()) A.render();
      else A.marcarSinc();
    } catch (e) {
      A.estadoSinc = navigator.onLine === false || /internet/i.test(e.message) ? "off" : "erro";
      A.marcarSinc();
    } finally { sincRodando = false; }
  };
  A.editando = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && !a.closest("#fundoJanela"); };
  A.marcarSinc = function () {
    $$(".sinc").forEach((el) => {
      el.className = "sinc " + (A.estadoSinc === "ok" ? "" : A.estadoSinc);
      el.innerHTML = `<i></i>${A.estadoSinc === "ok" ? (Object.keys(S.sujos).length ? "salvando…" : "na nuvem") : A.estadoSinc === "off" ? "sem internet: salvo no aparelho" : "erro ao sincronizar"}`;
    });
  };
  setInterval(() => { if (document.visibilityState === "visible") A.sincronizar(); }, 30000);
  window.addEventListener("online", () => A.sincronizar());

  // ---------------------------------------------------------------- módulos e permissões
  A.MODULOS = [
    ["radar", "Radar do dia"], ["processos", "Processos"], ["intimacoes", "Intimações (DJEN)"], ["prazos", "Prazos"], ["agenda", "Agenda"],
    ["tarefas", "Tarefas"], ["clientes", "Clientes e contatos"], ["atendimento", "Atendimento e triagem"], ["pecas", "Peças com IA"],
    ["calculos", "Cálculos"], ["documentos", "Documentos"], ["financeiro", "Financeiro"], ["gravacoes", "Gravações"], ["assistente", "Assistente IA"],
    ["horas", "Controle de horas"], ["relatorios", "Relatórios"], ["datajud", "Andamentos automáticos (DataJud)"],
  ];
  // tipos de dado que cada módulo protege (permissão por pessoa = a nuvem nem manda esses dados)
  A.TIPOS_MODULO = { financeiro: ["financeiro"], gravacoes: ["gravacao"], documentos: ["documento"], pecas: ["peca"], horas: ["hora"] };
  A.modAtivo = function (m) {
    const dev = (A.aj().dev || {}).modulos || {};
    if (dev[m] === false) return false;
    const u = S.usuario;
    if (u && u.papel !== "dono") { const p = ((A.aj().permissoes || {})[u.id]) || {}; if (p["mod_" + m] === false) return false; }
    return true;
  };

  // ---------------------------------------------------------------- aparência
  A.aplicarTema = function () {
    const t = A.aj().tema || localStorage.getItem("rmd_jur_tema") || "escuro";
    document.body.dataset.tema = t;
    localStorage.setItem("rmd_jur_tema", t);
    const m = $('meta[name="theme-color"]'); if (m) m.content = t === "claro" ? "#F2F5FB" : t === "medio" ? "#1B2236" : "#070B16";
  };
  A.nomeApp = () => ((A.aj().dev || {}).nomeApp || "RMD Jurídico");

  // ---------------------------------------------------------------- moldura (menu lateral + cabeçalho do celular)
  const MENU = [
    ["radar", "#radar", "radar", "Radar do dia"], ["processos", "#processos", "processo", "Processos"], ["intimacoes", "#intimacoes", "intimacao", "Intimações"],
    ["prazos", "#prazos", "prazo", "Prazos"], ["agenda", "#agenda", "agenda", "Agenda"], ["tarefas", "#tarefas", "tarefa", "Tarefas"],
    ["clientes", "#clientes", "cliente", "Clientes e contatos"], ["atendimento", "#atendimento", "zap", "Atendimento e triagem"], ["pecas", "#pecas", "peca", "Peças com IA"],
    ["calculos", "#calculos", "calculo", "Cálculos"], ["documentos", "#documentos", "doc", "Documentos"], ["financeiro", "#financeiro", "dinheiro", "Financeiro"],
    ["horas", "#horas", "prazo", "Controle de horas"], ["relatorios", "#relatorios", "grafico", "Relatórios"],
    ["gravacoes", "#gravacoes", "microfone", "Gravações"], ["assistente", "#assistente", "ia", "Assistente IA"],
  ];
  A.contadores = function () {
    const naoLidas = A.lista("intimacao").filter((i) => !i.lida && !i.cancelada).length;
    const hoje = N.hoje();
    const prazosHoje = A.lista("prazo").filter((p) => !p.feito && p.vencimento && p.vencimento <= hoje).length;
    const msgs = A.lista("mensagem").filter((m) => m.de === "cliente" && !m.lida).length;
    return { intimacoes: naoLidas, prazos: prazosHoje, clientes: msgs };
  };
  A.moldura = function (rota, corpo) {
    const e = A.aj().empresa || {}, c = A.contadores();
    const itens = MENU.filter((m) => A.modAtivo(m[0])).map((m) => `<a href="${m[1]}" class="${rota === m[0] ? "ativo" : ""}">${A.ico(m[2])}<span>${m[3]}</span>${c[m[0]] ? `<span class="selo">${c[m[0]]}</span>` : ""}</a>`).join("");
    const extra = `<a href="#equipe" class="${rota === "equipe" ? "ativo" : ""}">${A.ico("equipe")}<span>Equipe</span></a><a href="#ajustes" class="${rota === "ajustes" ? "ativo" : ""}">${A.ico("ajustes")}<span>Ajustes e aparência</span></a>`;
    return `<div class="casca"><nav class="lateral" aria-label="Menu principal">
        <div class="marca"><div class="logo">${A.ico("balanca", "var(--sobre-acento)")}</div><div><b>${esc(A.nomeApp())}</b><span>${esc(e.nome || "Seu escritório")}</span></div></div>
        <div class="menu">${itens}${extra}</div>
        <div style="margin-top:auto;padding:12px 8px 0" class="mini fraco"><span class="sinc"><i></i>…</span><br>${esc((S.usuario || {}).nome || "")} · v${CFG.versao}</div>
      </nav>
      <main class="principal">
        <div class="cab-movel"><a href="#radar" style="display:flex;align-items:center;gap:8px;text-decoration:none;color:inherit"><div class="logo" style="width:34px;height:34px">${A.ico("balanca", "var(--sobre-acento)")}</div><div><b class="titulo" style="font-size:15px">${esc(e.nome || A.nomeApp())}</b><div class="sinc mini"><i></i>…</div></div></a>
          <button class="btn peq" data-acao="busca" aria-label="Buscar">${A.ico("busca")}</button></div>
        ${corpo}
      </main></div>`;
  };
  A.topo = function (titulo, voltar, direita) {
    return `<div class="topo"><div>${voltar ? `<a class="voltar" href="${voltar}">${A.ico("voltar")} Voltar</a>` : ""}<h1>${esc(titulo)}</h1></div>
      <div class="linha-btns">${direita || ""}<button class="busca-topo" data-acao="busca" style="display:${window.innerWidth > 860 ? "flex" : "none"}">${A.ico("busca")}<span>Buscar processo, cliente ou nº CNJ</span><span class="mini fraco" style="margin-left:auto">Ctrl K</span></button></div></div>`;
  };

  // ---------------------------------------------------------------- telas registradas
  A.TELAS = {};
  A.ACOES = {};
  A.FORMS = {};
  A.depois = []; // funções para rodar depois de desenhar a tela
  A.render = function () {
    const raiz = $("#app");
    const s = A.sessao();
    if (S.licParada) { raiz.innerHTML = telaParada(); return; }
    if (!s) { raiz.innerHTML = telaEntrar(); A.rodarDepois(); return; }
    if (S.usuario && S.usuario.trocar_senha && location.hash !== "#senha") { raiz.innerHTML = telaTrocarSenha(true); return; }
    const h = location.hash.replace(/^#/, "") || "radar";
    const [rota, ...args] = h.split("/");
    const tela = A.TELAS[rota] || A.TELAS.radar;
    let corpo;
    try { corpo = tela.apply(null, args.map(decodeURIComponent)); } catch (e) { console.error(e); corpo = `<div class="cartao"><h2>Algo deu errado nesta tela</h2><p class="suave">${esc(e.message)}</p></div>`; }
    raiz.innerHTML = A.moldura(rota, corpo);
    A.marcarSinc();
    A.rodarDepois();
  };
  A.rodarDepois = function () { const l = A.depois.splice(0); l.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); };
  window.addEventListener("hashchange", () => { A.fecharJanela(); A.render(); window.scrollTo(0, 0); });
  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-acao]");
    if (!el) return;
    const f = A.ACOES[el.dataset.acao];
    if (f) { if (el.tagName !== "INPUT") ev.preventDefault(); f(el, ev); }
  });
  document.addEventListener("submit", (ev) => {
    const f = ev.target.closest("form[data-form]");
    if (!f) return;
    ev.preventDefault();
    const fn = A.FORMS[f.dataset.form];
    if (fn) fn(f, Object.fromEntries(new FormData(f).entries()), ev);
  });
  document.addEventListener("keydown", (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "k" && A.sessao()) { ev.preventDefault(); A.ACOES.busca(); }
    if (ev.key === "Escape") A.fecharJanela();
  });
  A.ocupado = async function (btn, fn) {
    const t = btn ? btn.innerHTML : "";
    if (btn) { btn.disabled = true; btn.innerHTML = '<span class="carregando"></span> Aguarde…'; }
    try { return await fn(); } catch (e) { A.aviso(e.message || String(e), 6000); } finally { if (btn && btn.isConnected) { btn.disabled = false; btn.innerHTML = t; } }
  };

  // ---------------------------------------------------------------- entrada
  function telaParada() {
    return `<div class="entrada"><div class="cartao" style="text-align:center"><div class="logo" style="margin:0 auto 12px;width:56px;height:56px">${A.ico("balanca", "var(--sobre-acento)")}</div>
      <h1>${esc(A.nomeApp())} parado</h1><p class="suave">O teste grátis terminou ou a licença deste escritório está bloqueada. Seus dados continuam guardados. Para liberar, fale com a RMD.</p>
      <p class="mini suave">Planos: Solo R$ 129,90 (2 aparelhos) · Escritório R$ 219,90 (5) · Banca R$ 389,90 (10) por mês.</p>
      <div class="linha-btns" style="justify-content:center"><button class="btn zap" data-acao="zapRMD">Falar com a RMD no WhatsApp</button><button class="btn" data-acao="conferirLic">Já paguei: conferir de novo</button></div></div></div>`;
  }
  A.ACOES.zapRMD = () => A.zap(CFG.zapRMD, "Olá! Quero liberar o " + A.nomeApp() + " (código " + A.lic() + ").");
  A.ACOES.conferirLic = async (b) => A.ocupado(b, async () => { await A.rpc("jur_status", { p_codigo: A.lic(), p_aparelho_id: A.aparelhoId() }); S.licParada = false; A.render(); A.sincronizar(); });

  let estadoEntrada = null;
  function telaEntrar() {
    const lic = A.lic();
    const cab = `<div class="logo" style="margin:0 auto 12px;width:56px;height:56px">${A.ico("balanca", "var(--sobre-acento)")}</div><h1 style="text-align:center">${esc(A.nomeApp())}</h1>`;
    if (!lic) {
      return `<div class="entrada"><div class="cartao">${cab}
        <p class="suave" style="text-align:center">Gestão completa para escritórios de advocacia: processos, intimações, prazos, peças com IA e o portal do cliente.</p>
        <form data-form="licenca"><label class="campo">Código do escritório (enviado pela RMD)<input name="codigo" required autocomplete="off" style="text-transform:uppercase" placeholder="Ex.: 3F9A2C1B"></label><button class="btn forte cheio">Continuar</button></form>
        <hr style="border:0;border-top:1px solid var(--borda);margin:18px 0">
        <h2>Quero testar grátis por 7 dias</h2>
        <form data-form="teste"><label class="campo">Nome do escritório ou advogado<input name="nome" required maxlength="80"></label><label class="campo">WhatsApp<input name="fone" required inputmode="tel" placeholder="DDD e número"></label><button class="btn contorno cheio">Começar meu teste grátis</button></form>
      </div></div>`;
    }
    if (!estadoEntrada) {
      A.depois.push(async () => {
        try { estadoEntrada = await A.rpc("jur_status", { p_codigo: lic, p_aparelho_id: A.aparelhoId() }); }
        catch (e) { estadoEntrada = { erro: e.message, cod: e.cod }; }
        A.render();
      });
      return `<div class="entrada"><div class="cartao" style="text-align:center">${cab}<p class="suave"><span class="carregando"></span> Conferindo o escritório…</p></div></div>`;
    }
    if (estadoEntrada.erro) {
      return `<div class="entrada"><div class="cartao">${cab}<p class="perigo-t">${esc(estadoEntrada.erro)}</p>
        <div class="linha-btns"><button class="btn" data-acao="trocarLic">Usar outro código</button><button class="btn zap" data-acao="zapRMD">Falar com a RMD</button><button class="btn" data-acao="tentarEntrada">Tentar de novo</button></div></div></div>`;
    }
    const st = estadoEntrada;
    const lim = st.aparelhos >= st.acessos && !st.este_aparelho;
    const aviso = lim ? `<p class="aviso-t mini">Todos os ${st.acessos} acessos deste escritório estão em uso. O dono pode liberar um aparelho em Equipe, ou a RMD aumenta os acessos.</p>` : "";
    const sit = st.situacao === "teste" ? `<p class="mini etiqueta azul" style="margin:0 auto 10px;display:table">Teste grátis até ${N.dataBr(String(st.ate).slice(0, 10))}</p>` : "";
    if (!st.tem_usuarios) {
      return `<div class="entrada"><div class="cartao">${cab}${sit}<p class="suave" style="text-align:center">Bem-vindo, <b>${esc(st.cliente || "")}</b>! Primeiro acesso: digite o nome do dono do escritório. A senha inicial é a padrão da RMD e você troca em seguida.</p>${aviso}
        <form data-form="primeiro"><label class="campo">Seu nome (dono do escritório)<input name="nome" required maxlength="40" autocomplete="name"></label><button class="btn forte cheio">Entrar</button></form>
        <p class="mini fraco" style="text-align:center;margin-top:12px">Código ${esc(lic)} · <a href="#" data-acao="trocarLic">trocar</a></p></div></div>`;
    }
    return `<div class="entrada"><div class="cartao">${cab}${sit}<p class="suave" style="text-align:center">${esc(st.cliente || "")}</p>${aviso}
      <form data-form="entrar"><label class="campo">Seu nome<input name="nome" required maxlength="40" autocomplete="username"></label><label class="campo">Senha<input name="senha" type="password" required autocomplete="current-password"></label><button class="btn forte cheio">Entrar</button></form>
      <p class="mini fraco" style="text-align:center;margin-top:12px">Esqueceu a senha? Peça ao dono do escritório para zerar em Equipe. · Código ${esc(lic)} · <a href="#" data-acao="trocarLic">trocar</a></p></div></div>`;
  }
  A.ACOES.trocarLic = () => { localStorage.removeItem("rmd_jur_lic"); estadoEntrada = null; A.render(); };
  A.ACOES.tentarEntrada = () => { estadoEntrada = null; A.render(); };
  A.FORMS.licenca = (f, d) => { localStorage.setItem("rmd_jur_lic", String(d.codigo || "").trim().toUpperCase()); estadoEntrada = null; A.render(); };
  A.FORMS.teste = (f, d) => A.ocupado(f.querySelector("button"), async () => {
    const r = await A.rpc("rmd_teste_auto", { p_sistema: "juridico", p_cliente: d.nome, p_fone: d.fone });
    localStorage.setItem("rmd_jur_lic", r.codigo); estadoEntrada = null;
    A.aviso("Teste liberado! Guarde o código " + r.codigo + ".", 7000); A.render();
  });
  const descAparelho = () => { const u = navigator.userAgent; return (/Android/i.test(u) ? "Celular Android" : /iPhone|iPad/i.test(u) ? "iPhone/iPad" : /Windows/i.test(u) ? "Computador Windows" : /Mac/i.test(u) ? "Mac" : "Aparelho") + " · " + new Date().toLocaleDateString("pt-BR"); };
  async function aposEntrar(r) {
    gravarSessao({ token: r.token, codigo: r.empresa, usuario: r.usuario });
    S.usuario = r.usuario; estadoEntrada = null;
    await A.carregarLocal();
    await A.sincronizar();
    location.hash = r.usuario.trocar_senha ? "#senha" : "#radar";
    A.render();
  }
  A.FORMS.primeiro = (f, d) => A.ocupado(f.querySelector("button"), async () => aposEntrar(await A.rpc("jur_primeiro", { p_codigo: A.lic(), p_nome: d.nome, p_aparelho: descAparelho(), p_aparelho_id: A.aparelhoId() })));
  A.FORMS.entrar = (f, d) => A.ocupado(f.querySelector("button"), async () => aposEntrar(await A.rpc("jur_entrar2", { p_codigo: A.lic(), p_nome: d.nome, p_senha: d.senha, p_aparelho: descAparelho(), p_aparelho_id: A.aparelhoId() })));

  function telaTrocarSenha(obrigatoria) {
    return `<div class="entrada"><div class="cartao"><h1>Crie a sua senha</h1><p class="suave">${obrigatoria ? "Por segurança, troque a senha inicial antes de começar." : ""}</p>
      <form data-form="senha"><label class="campo">Senha atual<input name="atual" type="password" required autocomplete="current-password"></label>
      <label class="campo">Nova senha<input name="nova" type="password" required minlength="4" autocomplete="new-password"></label>
      <label class="campo">Repita a nova senha<input name="nova2" type="password" required minlength="4" autocomplete="new-password"></label>
      <button class="btn forte cheio">Salvar senha</button></form></div></div>`;
  }
  A.TELAS.senha = () => telaTrocarSenha(false);
  A.FORMS.senha = (f, d) => A.ocupado(f.querySelector("button"), async () => {
    if (d.nova !== d.nova2) throw new Error("As duas senhas novas não são iguais.");
    await A.rpc("jur_senha", { p_token: A.sessao().token, p_atual: d.atual, p_nova: d.nova });
    S.usuario.trocar_senha = false; A.persistir(); A.aviso("Senha trocada."); location.hash = "#radar"; A.render();
  });
  A.ACOES.sair = async () => {
    if (!(await A.confirmar("Sair deste aparelho? O acesso fica livre para outro aparelho.", "Sair"))) return;
    await A.sincronizar();
    try { await A.rpc("jur_sair", { p_token: A.sessao().token }); } catch (e) { /* sem internet */ }
    gravarSessao(null); S.docs = {}; S.sujos = {}; S.cursor = null; S.usuario = null; location.hash = "#entrar"; A.render();
  };

  // ---------------------------------------------------------------- busca global (Ctrl+K)
  A.ACOES.busca = function () {
    A.janela(`<h2>Buscar</h2><input class="caixa" id="buscaTxt" placeholder="Nome, nº do processo, CPF, texto…" autocomplete="off"><div id="buscaRes" class="lista" style="margin-top:12px"></div>`, (f) => {
      const inp = f.querySelector("#buscaTxt"); setTimeout(() => inp.focus(), 30);
      inp.oninput = () => {
        const q = N.semAcento(inp.value.trim()), qd = N.soDigitos(inp.value);
        if (q.length < 2) { f.querySelector("#buscaRes").innerHTML = ""; return; }
        const res = [];
        const tem = (s) => N.semAcento(s).indexOf(q) >= 0 || (qd.length >= 4 && N.soDigitos(s).indexOf(qd) >= 0);
        for (const p of A.lista("processo")) if (tem([p.titulo, p.numero, p.parteContraria, p.classe, p.notas].join(" "))) res.push([`#processo/${p.id}`, "Processo", p.titulo || p.numero, p.numero]);
        for (const c of A.lista("cliente")) if (tem([c.nome, c.doc, c.fone, c.email].join(" "))) res.push([`#cliente/${c.id}`, c.status === "lead" ? "Contato" : "Cliente", c.nome, c.fone]);
        for (const i of A.lista("intimacao")) if (tem([i.numero_cnj, i.texto, i.nome_orgao].join(" "))) res.push([`#intimacoes/${i.id}`, "Intimação", (i.tipo_comunicacao || "Intimação") + " · " + N.dataBr(i.data_disponibilizacao), i.numero_cnj]);
        for (const x of A.lista("peca")) if (tem([x.titulo, x.texto].join(" "))) res.push([`#peca/${x.id}`, "Peça", x.titulo, ""]);
        for (const x of A.lista("documento")) if (tem([x.titulo, x.texto, x.arquivoNome].join(" "))) res.push([`#documentos/${x.id}`, "Documento", x.titulo, x.arquivoNome]);
        for (const x of A.lista("tarefa")) if (tem(x.titulo)) res.push(["#tarefas", "Tarefa", x.titulo, ""]);
        f.querySelector("#buscaRes").innerHTML = res.slice(0, 40).map((r) => `<a class="item" href="${r[0]}"><span class="etiqueta">${r[1]}</span><div class="meio"><b>${esc(r[2])}</b><div class="mini">${esc(r[3] || "")}</div></div></a>`).join("") || '<div class="vazio">Nada encontrado.</div>';
      };
    });
  };

  // ---------------------------------------------------------------- equipe e permissões
  A.TELAS.equipe = function () {
    const dono = S.usuario && S.usuario.papel === "dono";
    A.depois.push(async () => {
      const box = $("#equipeLista"); if (!box) return;
      try {
        const r = await A.rpc("jur_equipe", { p_token: A.sessao().token });
        const perm = A.aj().permissoes || {};
        box.innerHTML = `<p class="suave">Acessos liberados pela RMD: <b>${r.acessos}</b> · pessoas ativas: <b>${r.usados}</b>${r.situacao === "teste" ? " · teste até " + N.dataBr(String(r.ate).slice(0, 10)) : ""}</p>
          <div class="lista">${r.lista.map((p) => `<div class="item"><div class="meio"><b>${esc(p.nome)} ${p.papel === "dono" ? '<span class="etiqueta azul">dono</span>' : ""} ${p.ativo ? "" : '<span class="etiqueta">desativado</span>'}</b>
            <div class="mini">${p.ultimo_acesso ? "último acesso " + new Date(p.ultimo_acesso).toLocaleString("pt-BR") : "ainda não entrou"}${p.trocar_senha ? " · senha inicial" : ""}</div></div>
            ${dono && p.papel !== "dono" ? `<div class="linha-btns"><button class="btn peq" data-acao="permissoes" data-id="${p.id}" data-nome="${esc(p.nome)}">Permissões</button><button class="btn peq" data-acao="zerarSenha" data-id="${p.id}">Zerar senha</button><button class="btn peq ${p.ativo ? "perigo" : ""}" data-acao="ativarPessoa" data-id="${p.id}" data-ativo="${p.ativo ? 0 : 1}">${p.ativo ? "Desativar" : "Reativar"}</button></div>` : ""}</div>`).join("")}</div>
          ${dono ? `<h2 style="margin-top:18px">Aparelhos em uso</h2><div class="lista">${r.aparelhos.map((a) => `<div class="item"><div class="meio"><b>${esc(a.pessoa || "")}${a.este ? ' <span class="etiqueta ok">este aparelho</span>' : ""}</b><div class="mini">${esc(a.descricao || "")} · usado ${new Date(a.ultimo_uso).toLocaleString("pt-BR")}</div></div>${a.este ? "" : `<button class="btn peq perigo" data-acao="tirarAparelho" data-id="${esc(a.id)}">Tirar</button>`}</div>`).join("") || '<div class="vazio">Nenhum.</div>'}</div>` : ""}`;
        void perm;
      } catch (e) { box.innerHTML = `<p class="perigo-t">${esc(e.message)}</p>`; }
    });
    return A.topo("Equipe") + `<div class="colunas"><div class="larga"><div class="cartao" id="equipeLista"><span class="carregando"></span></div></div>
      <div class="estreita">${dono ? `<form class="cartao" data-form="addPessoa"><h2>Cadastrar pessoa</h2><p class="mini suave">Advogado, estagiário ou secretária. A pessoa entra com o nome dela e a senha inicial padrão da RMD, e troca no primeiro acesso.</p><label class="campo">Nome<input name="nome" required maxlength="40"></label><button class="btn forte cheio">Cadastrar</button></form>` : ""}
      <div class="cartao"><h2>Sua conta</h2><p class="suave">${esc((S.usuario || {}).nome || "")}</p><div class="linha-btns"><a class="btn" href="#senha">Trocar minha senha</a><button class="btn perigo" data-acao="sair">Sair deste aparelho</button></div></div>
      ${dono ? `<a class="cartao" href="#auditoria" style="text-decoration:none;color:inherit;display:block"><h2>${A.ico("escudo")} Registro de atividades</h2><p class="mini suave">Quem entrou, quem salvou ou apagou o quê, e quando (auditoria).</p></a>` : ""}</div></div>`;
  };
  A.FORMS.addPessoa = (f, d) => A.ocupado(f.querySelector("button"), async () => { await A.rpc("jur_equipe_add", { p_token: A.sessao().token, p_nome: d.nome }); A.aviso("Cadastrado. A pessoa entra com a senha inicial padrão."); A.render(); });
  A.ACOES.zerarSenha = async (b) => { if (await A.confirmar("Zerar a senha desta pessoa para a senha inicial padrão?", "Zerar")) A.ocupado(null, async () => { await A.rpc("jur_equipe_mudar", { p_token: A.sessao().token, p_id: b.dataset.id, d: { zerar_senha: true } }); A.aviso("Senha zerada."); A.render(); }); };
  A.ACOES.ativarPessoa = (b) => A.ocupado(b, async () => { await A.rpc("jur_equipe_mudar", { p_token: A.sessao().token, p_id: b.dataset.id, d: { ativo: b.dataset.ativo === "1" } }); A.render(); });
  A.ACOES.tirarAparelho = async (b) => { if (await A.confirmar("Tirar este aparelho? Quem estiver nele precisará entrar de novo.", "Tirar")) A.ocupado(null, async () => { await A.rpc("jur_aparelho_tirar", { p_token: A.sessao().token, p_id: b.dataset.id }); A.render(); }); };
  A.ACOES.permissoes = function (b) {
    const id = b.dataset.id, p = ((A.aj().permissoes || {})[id]) || {};
    const linhas = A.MODULOS.map((m) => `<label class="marcar"><input type="checkbox" name="${m[0]}" ${p["mod_" + m[0]] === false ? "" : "checked"}> ${esc(m[1])}</label>`).join("");
    A.janela(`<h2>O que ${esc(b.dataset.nome)} pode usar</h2><p class="mini suave">Desmarcado = a tela some para essa pessoa. Financeiro, documentos, peças e gravações desmarcados nem chegam ao aparelho dela (a nuvem não envia).</p><form id="fPerm">${linhas}<button class="btn forte cheio" style="margin-top:10px">Salvar</button></form>`, (f) => {
      f.querySelector("#fPerm").onsubmit = (ev) => {
        ev.preventDefault();
        const novo = {};
        A.MODULOS.forEach((m) => {
          const ok = f.querySelector(`[name="${m[0]}"]`).checked;
          novo["mod_" + m[0]] = ok;
          (A.TIPOS_MODULO[m[0]] || []).forEach((t) => { novo[t] = ok; });
        });
        const todas = Object.assign({}, A.aj().permissoes || {}); todas[id] = novo;
        A.salvarAjustes({ permissoes: todas }); A.fecharJanela(); A.aviso("Permissões salvas.");
      };
    });
  };
  A.TELAS.auditoria = function () {
    A.depois.push(async () => {
      const box = $("#audLista"); if (!box) return;
      try {
        const l = await A.rpc("jur_auditoria_ver", { p_token: A.sessao().token, p_limite: 300 });
        box.innerHTML = `<div class="rolagem"><table class="tabela"><thead><tr><th>Quando</th><th>Quem</th><th>O quê</th><th>Detalhe</th></tr></thead><tbody>${l.map((a) => `<tr><td>${new Date(a.quando).toLocaleString("pt-BR")}</td><td>${esc(a.quem || "")}</td><td>${esc(a.acao)}${a.tipo ? " · " + esc(a.tipo) : ""}</td><td>${esc(a.resumo || a.alvo || "")}</td></tr>`).join("")}</tbody></table></div>`;
      } catch (e) { box.innerHTML = `<p class="perigo-t">${esc(e.message)}</p>`; }
    });
    return A.topo("Registro de atividades", "#equipe") + `<div class="cartao" id="audLista"><span class="carregando"></span></div>`;
  };

  // ---------------------------------------------------------------- ajustes e aparência
  A.TELAS.ajustes = function () {
    const a = A.aj(), e = a.empresa || {}, dono = S.usuario && S.usuario.papel === "dono";
    const t = a.tema || "escuro";
    const oabs = (e.oabs || []).map((o, i) => `<div class="item"><div class="meio"><b>OAB ${esc(o.numero)}/${esc(o.uf)}</b><div class="mini">${esc(o.nome || "")}</div></div>${dono ? `<button class="btn peq perigo" data-acao="tirarOab" data-i="${i}">Tirar</button>` : ""}</div>`).join("") || '<div class="vazio">Nenhuma OAB cadastrada. Sem OAB o sistema não busca as intimações.</div>';
    const fer = (a.feriados || []).map((f, i) => `<div class="item"><div class="meio"><b>${f.data.length === 5 ? N.dataCurta("0000-" + f.data) + " (todo ano)" : N.dataBr(f.data)}</b><div class="mini">${esc(f.nome || "")}</div></div>${dono ? `<button class="btn peq perigo" data-acao="tirarFeriado" data-i="${i}">Tirar</button>` : ""}</div>`).join("") || '<div class="vazio">Nenhum feriado local.</div>';
    return A.topo("Ajustes e aparência") + `<div class="colunas"><div class="larga">
      <div class="cartao"><h2>Aparência</h2><div class="abas">${[["escuro", "Escuro"], ["medio", "Médio"], ["claro", "Claro"]].map((x) => `<button data-acao="tema" data-t="${x[0]}" class="${t === x[0] ? "ativo" : ""}">${x[1]}</button>`).join("")}</div><p class="mini suave">${dono ? "Vale para todo o escritório." : "Só o dono muda a aparência de todos."}</p></div>
      <form class="cartao" data-form="empresa"><h2>Escritório</h2><p class="mini suave">Aparece no cabeçalho, nas peças, nos recibos e no portal do cliente.</p>
        <div class="campos-2"><label class="campo">Nome do escritório<input name="nome" value="${esc(e.nome || "")}" ${dono ? "" : "disabled"} required></label><label class="campo">WhatsApp do escritório<input name="whatsapp" value="${esc(e.whatsapp || "")}" inputmode="tel" ${dono ? "" : "disabled"}></label></div>
        <label class="campo">Endereço<input name="endereco" value="${esc(e.endereco || "")}" ${dono ? "" : "disabled"}></label>
        <div class="campos-2"><label class="campo">Cidade e UF<input name="cidade" value="${esc(e.cidade || "Aracaju/SE")}" ${dono ? "" : "disabled"}></label><label class="campo">Chave Pix (para o cliente pagar pelo portal)<input name="pix" value="${esc(e.pix || "")}" ${dono ? "" : "disabled"}></label></div>
        <label class="campo">Linha da OAB no cabeçalho das peças (ex.: Dr. Fulano · OAB/SE 1234)<input name="oabTexto" value="${esc(e.oabTexto || "")}" ${dono ? "" : "disabled"}></label>
        ${dono ? '<button class="btn forte">Salvar</button>' : ""}</form>
      <div class="cartao"><h2>OABs para buscar intimações (DJEN)</h2><div class="lista">${oabs}</div>
        ${dono ? `<form data-form="addOab" class="campos-2" style="margin-top:12px"><label class="campo">Número da OAB<input name="numero" required inputmode="numeric"></label><label class="campo">UF<input name="uf" required maxlength="2" value="SE" style="text-transform:uppercase"></label><label class="campo">Nome do advogado<input name="nome"></label><div class="campo" style="justify-content:flex-end"><button class="btn contorno">Adicionar OAB</button></div></form>` : ""}</div>
      <div class="cartao"><h2>Feriados locais e do tribunal</h2><p class="mini suave">Os nacionais, o Carnaval, a Semana Santa, Corpus Christi e a suspensão de 20/12 a 20/01 (CPC, art. 220) já entram na conta. Cadastre aqui os da sua comarca e do seu tribunal.</p><div class="lista">${fer}</div>
        ${dono ? `<form data-form="addFeriado" class="campos-2" style="margin-top:12px"><label class="campo">Data<input name="data" type="date" required></label><label class="campo">Nome<input name="nome" required></label><label class="marcar"><input type="checkbox" name="todoAno" checked> Repete todo ano</label><div class="campo" style="justify-content:flex-end"><button class="btn contorno">Adicionar</button></div></form>
        <button class="btn peq" data-acao="feriadosSE" style="margin-top:6px">Sugerir feriados de Sergipe/Aracaju</button>` : ""}</div>
    </div><div class="estreita">
      <div class="cartao"><h2>Cópia de segurança</h2><p class="mini suave">Tudo já fica guardado na nuvem e no aparelho. Se quiser, baixe uma cópia completa (JSON) ou importe clientes de uma planilha (CSV).</p>
        <div class="linha-btns"><button class="btn" data-acao="backup">Baixar cópia</button>${dono ? '<label class="btn">Restaurar cópia<input type="file" accept=".json" data-acao-arquivo="restaurar" hidden></label><label class="btn">Importar planilha CSV<input type="file" accept=".csv,text/csv" data-acao-arquivo="csv" hidden></label>' : ""}</div></div>
      <div class="cartao"><h2>Avisos neste aparelho</h2><p class="mini suave">Uma vez por dia o aparelho avisa os prazos que vencem hoje ou amanhã, as audiências do dia e as intimações novas.</p>${localStorage.getItem("rmd_jur_avisos") === "1" && window.Notification && Notification.permission === "granted" ? '<p class="ok mini">Avisos ligados.</p>' : '<button class="btn contorno" data-acao="ligarAvisos">Ligar avisos</button>'}</div>
      <div class="cartao"><h2>Valor da hora</h2><form data-form="valorHora" style="display:flex;gap:8px"><input class="caixa" name="v" inputmode="decimal" value="${a.valorHora ? String(a.valorHora).replace(".", ",") : ""}" placeholder="R$ por hora" ${dono ? "" : "disabled"}>${dono ? '<button class="btn">Salvar</button>' : ""}</form><p class="mini fraco">Usado no Controle de horas.</p></div>
      <div class="cartao"><h2>${A.ico("escudo")} Privacidade (LGPD)</h2><p class="mini suave">Processos marcados como "segredo de justiça" nunca aparecem no portal do cliente nem vão para a inteligência artificial. Cada cliente pode receber a cópia dos dados dele (botão na ficha do cliente).</p></div>
      <div class="cartao"><h2>Conta</h2><div class="linha-btns"><a class="btn" href="#equipe">Equipe</a><a class="btn" href="#senha">Trocar senha</a><button class="btn perigo" data-acao="sair">Sair</button></div></div>
      <a class="cartao" href="#dev" style="text-decoration:none;color:inherit;display:block"><h2>Desenvolvedor RMD</h2><p class="mini suave">Área técnica da RMD (com senha).</p></a>
      <p class="mini fraco">${esc(A.nomeApp())} v${CFG.versao} · desenvolvido por RMD. Partes do núcleo jurídico adaptadas do projeto aberto Rito (licença MIT).</p>
    </div></div>`;
  };
  A.ACOES.tema = (b) => { if (S.usuario && S.usuario.papel === "dono") A.salvarAjustes({ tema: b.dataset.t }); else { localStorage.setItem("rmd_jur_tema", b.dataset.t); document.body.dataset.tema = b.dataset.t; } A.render(); };
  A.FORMS.empresa = (f, d) => { const e = Object.assign({}, A.aj().empresa || {}, d); A.salvarAjustes({ empresa: e }); A.aviso("Salvo."); A.render(); };
  A.FORMS.valorHora = (f, d) => { A.salvarAjustes({ valorHora: N.lerDinheiro(d.v) }); A.aviso("Salvo."); };
  A.FORMS.addOab = (f, d) => {
    const e = Object.assign({}, A.aj().empresa || {});
    e.oabs = (e.oabs || []).concat([{ numero: N.soDigitos(d.numero), uf: String(d.uf).toUpperCase(), nome: d.nome }]);
    A.salvarAjustes({ empresa: e }); A.aviso("OAB adicionada. As intimações serão buscadas automaticamente."); A.render();
  };
  A.ACOES.tirarOab = (b) => { const e = Object.assign({}, A.aj().empresa || {}); e.oabs = (e.oabs || []).filter((x, i) => i !== Number(b.dataset.i)); A.salvarAjustes({ empresa: e }); A.render(); };
  A.FORMS.addFeriado = (f, d) => { const l = (A.aj().feriados || []).concat([{ data: d.todoAno ? d.data.slice(5) : d.data, nome: d.nome }]); A.salvarAjustes({ feriados: l }); A.render(); };
  A.ACOES.tirarFeriado = (b) => { A.salvarAjustes({ feriados: (A.aj().feriados || []).filter((x, i) => i !== Number(b.dataset.i)) }); A.render(); };
  A.ACOES.feriadosSE = async () => {
    if (!(await A.confirmar("Adicionar os feriados sugeridos de Sergipe/Aracaju? Confira com o calendário oficial do seu tribunal.", "Adicionar"))) return;
    const ja = new Set((A.aj().feriados || []).map((f) => f.data));
    const l = (A.aj().feriados || []).concat(N.FERIADOS_SUGERIDOS_SE.filter((f) => !ja.has(f.md)).map((f) => ({ data: f.md, nome: f.nome })));
    A.salvarAjustes({ feriados: l }); A.render();
  };
  A.feriadosLista = () => (A.aj().feriados || []).map((f) => f.data);
  A.ACOES.backup = function () {
    const dados = { app: "rmd-juridico", versao: CFG.versao, em: A.agora(), ajustes: S.ajustes, docs: S.docs };
    const blob = new Blob([JSON.stringify(dados)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "rmd-juridico-copia-" + N.hoje() + ".json"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  };
  document.addEventListener("change", async (ev) => {
    const el = ev.target;
    if (!el.dataset || !el.dataset.acaoArquivo || !el.files || !el.files[0]) return;
    const arq = el.files[0]; el.value = "";
    if (el.dataset.acaoArquivo === "restaurar") {
      try {
        const d = JSON.parse(await arq.text());
        if (d.app !== "rmd-juridico") throw new Error("Este arquivo não é uma cópia do RMD Jurídico.");
        if (!(await A.confirmar("Restaurar a cópia de " + new Date(d.em).toLocaleString("pt-BR") + "? Os itens da cópia substituem os iguais daqui.", "Restaurar"))) return;
        let n = 0;
        for (const [tipo, m] of Object.entries(d.docs || {})) for (const doc of Object.values(m)) if (doc && !doc._apagado) { A.salvar(tipo, doc); n++; }
        A.aviso(n + " itens restaurados."); A.render();
      } catch (e) { A.aviso(e.message, 6000); }
    } else if (el.dataset.acaoArquivo === "csv") {
      A.importarCsv(await arq.text());
    } else if (A.ARQUIVOS && A.ARQUIVOS[el.dataset.acaoArquivo]) {
      A.ARQUIVOS[el.dataset.acaoArquivo](arq, el);
    }
  });
  A.importarCsv = function (texto) {
    const linhas = texto.replace(/\r/g, "").split("\n").filter((l) => l.trim());
    if (linhas.length < 2) { A.aviso("Planilha vazia."); return; }
    const sep = (linhas[0].match(/;/g) || []).length > (linhas[0].match(/,/g) || []).length ? ";" : ",";
    const partir = (l) => { const out = []; let cur = "", q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === sep && !q) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out.map((x) => x.trim()); };
    const cab = partir(linhas[0]).map((h) => N.semAcento(h));
    const col = (nomes) => cab.findIndex((h) => nomes.some((n) => h.indexOf(n) >= 0));
    const iNome = col(["nome", "cliente"]), iDoc = col(["cpf", "cnpj", "documento"]), iFone = col(["telefone", "celular", "whats", "fone"]), iEmail = col(["email", "e-mail"]), iProc = col(["processo", "numero cnj", "cnj"]);
    if (iNome < 0) { A.aviso("A planilha precisa de uma coluna 'nome'.", 6000); return; }
    let nc = 0, np = 0;
    const porNome = {}; A.lista("cliente").forEach((c) => { porNome[N.semAcento(c.nome)] = c; });
    for (const l of linhas.slice(1)) {
      const v = partir(l), nome = v[iNome]; if (!nome) continue;
      let c = porNome[N.semAcento(nome)];
      if (!c) { c = A.salvar("cliente", { nome, doc: iDoc >= 0 ? v[iDoc] : "", fone: iFone >= 0 ? v[iFone] : "", email: iEmail >= 0 ? v[iEmail] : "", status: "cliente", origem: "planilha" }); porNome[N.semAcento(nome)] = c; nc++; }
      if (iProc >= 0 && v[iProc]) { const k = N.lerCnj(v[iProc]); if (!k.erro && !A.lista("processo").some((p) => N.soDigitos(p.numero) === k.limpo)) { A.salvar("processo", { numero: k.formatado, titulo: nome, clienteId: c.id, tribunal: k.tribunal, tribunalNome: k.tribunalNome, segmento: k.segmento, status: "ativo" }); np++; } }
    }
    A.aviso(nc + " clientes e " + np + " processos importados.", 6000); A.render();
  };

  // ---------------------------------------------------------------- Área do Desenvolvedor RMD (senha inicial padrão, trocável; nunca mostrada)
  async function hash(t) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("rmdjur:" + t)); return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join(""); }
  A.TELAS.dev = function () {
    if (sessionStorage.getItem("rmd_jur_dev") !== "1") {
      return A.topo("Desenvolvedor RMD", "#ajustes") + `<form class="cartao" data-form="devEntrar" style="max-width:420px"><p class="suave">Área técnica da RMD: liberar funções para este cliente.</p><label class="campo">Senha<input type="password" name="senha" required autocomplete="current-password" inputmode="numeric"></label><p id="devErro" class="perigo-t mini"></p><button class="btn forte cheio">Entrar</button></form>`;
    }
    const dv = A.aj().dev || {}, m = dv.modulos || {};
    return A.topo("Desenvolvedor RMD", "#ajustes") + `<div class="colunas"><div class="larga">
      <form class="cartao" data-form="devNome"><h2>Nome do aplicativo para este cliente</h2><label class="campo">Nome<input name="nomeApp" value="${esc(dv.nomeApp || "RMD Jurídico")}"></label><button class="btn">Salvar</button></form>
      <div class="cartao"><h2>Funções liberadas</h2>${A.MODULOS.map((x) => `<label class="marcar"><input type="checkbox" data-acao="devModulo" data-m="${x[0]}" ${m[x[0]] === false ? "" : "checked"}> ${esc(x[1])}</label>`).join("")}</div>
      <div class="cartao"><h2>Limites</h2><form data-form="devLimites" class="campos-2"><label class="campo">Avisar prazo como "média urgência" com quantos dias<input name="prazoMedia" type="number" min="1" max="15" value="${esc(dv.prazoMedia || 3)}"></label><label class="campo">Dias de intimações na 1ª busca do DJEN<input name="djenDias" type="number" min="3" max="60" value="${esc(dv.djenDias || 15)}"></label><div><button class="btn">Salvar</button></div></form></div>
    </div><div class="estreita"><form class="cartao" data-form="devSenha"><h2>Trocar a senha da área</h2><label class="campo">Nova senha<input type="password" name="nova" minlength="4" required autocomplete="new-password"></label><button class="btn">Salvar</button></form>
      <button class="btn cheio" data-acao="devSair">Sair da área</button></div></div>`;
  };
  A.FORMS.devEntrar = async (f, d) => {
    const dv = A.aj().dev || {};
    const ok = dv.senhaHash ? (await hash(d.senha)) === dv.senhaHash : d.senha === "1234";
    if (!ok) { f.querySelector("#devErro").textContent = "Senha incorreta."; return; }
    sessionStorage.setItem("rmd_jur_dev", "1"); A.render();
  };
  A.ACOES.devSair = () => { sessionStorage.removeItem("rmd_jur_dev"); location.hash = "#ajustes"; };
  A.ACOES.devModulo = (b) => { setTimeout(() => { const dv = Object.assign({}, A.aj().dev || {}); dv.modulos = Object.assign({}, dv.modulos || {}, { [b.dataset.m]: b.checked }); A.salvarAjustes({ dev: dv }); A.render(); }, 0); };
  A.FORMS.devNome = (f, d) => { const dv = Object.assign({}, A.aj().dev || {}, { nomeApp: d.nomeApp || "RMD Jurídico" }); A.salvarAjustes({ dev: dv }); A.render(); };
  A.FORMS.devLimites = (f, d) => { const dv = Object.assign({}, A.aj().dev || {}, { prazoMedia: Number(d.prazoMedia) || 3, djenDias: Number(d.djenDias) || 15 }); A.salvarAjustes({ dev: dv }); A.aviso("Salvo."); };
  A.FORMS.devSenha = async (f, d) => { const dv = Object.assign({}, A.aj().dev || {}, { senhaHash: await hash(d.nova) }); A.salvarAjustes({ dev: dv }); A.aviso("Senha da área trocada."); f.reset(); };

  // ---------------------------------------------------------------- partida
  A.iniciar = async function () {
    const m = location.search.match(/[?&]lic=([A-Za-z0-9]{4,16})/);
    if (m) { localStorage.setItem("rmd_jur_lic", m[1].toUpperCase()); history.replaceState(null, "", location.pathname + location.hash); }
    A.aplicarTema();
    if (A.sessao()) { await A.carregarLocal(); A.aplicarTema(); }
    A.render();
    if (A.sessao()) { A.sincronizar().then(() => { if (A.rotinas) A.rotinas(); }); }
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  };
})();
