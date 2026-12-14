/* RMD Jurídico — telas: Agenda, Tarefas (Kanban), Clientes e contatos, Atendimento e triagem, Peças com IA,
   Cálculos, Documentos, Financeiro, Gravações e Assistente IA. */
(function () {
  "use strict";
  const A = window.APP, N = window.RJ, esc = A.esc, $ = A.$;
  const lerBase64 = (arq) => new Promise((ok, erro) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = () => erro(new Error("Não consegui ler o arquivo.")); r.readAsDataURL(arq); });
  A.lerBase64 = lerBase64;
  const tamanho = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB");
  const novoToken = () => Array.from(crypto.getRandomValues(new Uint8Array(20))).map((x) => x.toString(16).padStart(2, "0")).join("");
  A.ARQUIVOS = A.ARQUIVOS || {};

  // ================================================================ AGENDA
  A.abrirCompromisso = function (c, depois) {
    c = Object.assign({ tipo: "audiencia", inicio: "", duracao: 60 }, c);
    A.janela(`<h2>${c.id ? "Editar compromisso" : "Novo compromisso"}</h2><form id="fComp">
      <label class="campo">Título<input name="titulo" value="${esc(c.titulo || "")}" required></label>
      <div class="campos-2"><label class="campo">Tipo<select name="tipo">${[["audiencia", "Audiência"], ["reuniao", "Reunião com cliente"], ["pericia", "Perícia"], ["diligencia", "Diligência"], ["outro", "Outro"]].map((x) => `<option value="${x[0]}" ${c.tipo === x[0] ? "selected" : ""}>${x[1]}</option>`).join("")}</select></label><label class="campo">Data e hora<input type="datetime-local" name="inicio" value="${esc((c.inicio || "").slice(0, 16))}" required></label></div>
      <div class="campos-2"><label class="campo">Local<input name="local" value="${esc(c.local || "")}"></label><label class="campo">Link da sala on-line<input name="link" value="${esc(c.link || "")}" placeholder="https://"></label></div>
      <div class="campos-2"><label class="campo">Processo<select name="processoId">${A.opcoesProcesso(c.processoId)}</select></label><label class="campo">Cliente<select name="clienteId">${A.opcoesCliente(c.clienteId)}</select></label></div>
      <label class="campo">Responsável<select name="responsavel">${A.opcoesPessoa(c.responsavel || (A.S.usuario || {}).nome)}</select></label>
      <label class="marcar"><input type="checkbox" name="visivelCliente" ${c.visivelCliente ? "checked" : ""}> Mostrar no portal do cliente</label>
      <div class="linha-btns" style="margin-top:10px"><button class="btn forte">Salvar</button>${c.id ? '<button type="button" class="btn" id="cpAvisar">Avisar cliente no WhatsApp</button><button type="button" class="btn perigo" id="cpApagar">Apagar</button>' : ""}</div></form>`, (f) => {
      const form = f.querySelector("#fComp");
      form.onsubmit = (ev) => {
        ev.preventDefault(); const d = Object.fromEntries(new FormData(form).entries());
        const novo = A.salvar("compromisso", Object.assign(c, d, { visivelCliente: !!d.visivelCliente }));
        if (depois) depois(novo);
        A.fecharJanela(); A.aviso("Compromisso salvo."); A.render();
      };
      const ap = f.querySelector("#cpApagar"); if (ap) ap.onclick = () => { A.apagar("compromisso", c.id); A.fecharJanela(); A.render(); };
      const av = f.querySelector("#cpAvisar"); if (av) av.onclick = () => {
        const cli = A.doc("cliente", c.clienteId) || A.doc("cliente", (A.doc("processo", c.processoId) || {}).clienteId);
        if (!cli || !cli.fone) { A.aviso("Este compromisso não tem cliente com WhatsApp."); return; }
        A.zap(cli.fone, `Olá, ${cli.nome.split(" ")[0]}! Lembrete: ${c.titulo} em ${N.dataBr(c.inicio)} às ${N.horaDe(c.inicio)}${c.local ? ", local: " + c.local : ""}${c.link ? "\nLink da sala: " + c.link : ""}.\nQualquer dúvida, fale com o escritório.`);
      };
    });
  };
  A.ACOES.novoCompromisso = (b) => A.abrirCompromisso({ processoId: b && b.dataset ? b.dataset.proc : "", clienteId: b && b.dataset && b.dataset.proc ? (A.doc("processo", b.dataset.proc) || {}).clienteId : "" });
  A.ACOES.editarCompromisso = (b) => { const c = A.doc("compromisso", b.dataset.id); if (c) A.abrirCompromisso(c); };
  A.TELAS.agenda = function () {
    const base = A.S.semana || N.hoje();
    const d0 = new Date(base + "T12:00:00"); const dow = (d0.getDay() + 6) % 7;
    const ini = N.somarDias(base, -dow), dias = Array.from({ length: 7 }, (_, i) => N.somarDias(ini, i));
    const todos = A.lista("compromisso");
    const prazos = A.lista("prazo").filter((z) => !z.feito);
    const proximos = todos.filter((c) => (c.inicio || "") >= N.hoje()).sort((a, b) => a.inicio.localeCompare(b.inicio)).slice(0, 12);
    const fer = A.feriadosLista();
    return A.topo("Agenda", null, `<button class="btn forte" data-acao="novoCompromisso">+ Compromisso</button>`) +
      `<div class="linha-btns" style="margin-bottom:10px"><button class="btn peq" data-acao="semana" data-d="-7">‹ Semana anterior</button><button class="btn peq" data-acao="semana" data-d="0">Hoje</button><button class="btn peq" data-acao="semana" data-d="7">Próxima ›</button><span class="suave">${N.dataBr(dias[0])} a ${N.dataBr(dias[6])}</span></div>
      <div class="semana">${dias.map((d) => { const nu = N.motivoNaoUtil(d, new Set(fer)); return `<div class="dia ${d === N.hoje() ? "hoje" : ""} ${nu ? "nao-util" : ""}"><div class="mini"><b>${["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"][dias.indexOf(d)]} ${N.dataCurta(d)}</b>${nu && !/sábado|domingo/i.test(nu) ? `<br><span class="fraco">${esc(nu)}</span>` : ""}</div>
        ${todos.filter((c) => (c.inicio || "").slice(0, 10) === d).sort((a, b) => a.inicio.localeCompare(b.inicio)).map((c) => `<button class="ficha" data-acao="editarCompromisso" data-id="${c.id}"><b>${N.horaDe(c.inicio)}</b> ${esc(c.titulo)}</button>`).join("")}
        ${prazos.filter((z) => z.vencimento === d).map((z) => `<button class="ficha prazo" data-acao="editarPrazo" data-id="${z.id}">Prazo: ${esc(z.descricao)}</button>`).join("")}</div>`; }).join("")}</div>
      <section class="cartao" style="margin-top:16px"><h2>Próximos compromissos</h2><div class="lista">${proximos.map((c) => `<button class="item" data-acao="editarCompromisso" data-id="${c.id}" style="text-align:left"><div class="quando"><b>${N.dataCurta(c.inicio)}</b><span>${N.horaDe(c.inicio)}</span></div><div class="meio"><b>${esc(c.titulo)}</b><div class="mini">${esc([c.local, A.procTitulo(A.doc("processo", c.processoId)), c.visivelCliente ? "no portal do cliente" : ""].filter(Boolean).join(" · "))}</div></div></button>`).join("") || '<div class="vazio">Nada marcado.</div>'}</div></section>`;
  };
  A.ACOES.semana = (b) => { const d = Number(b.dataset.d); A.S.semana = d === 0 ? N.hoje() : N.somarDias(A.S.semana || N.hoje(), d); A.render(); };

  // ================================================================ TAREFAS (Kanban)
  const COLUNAS = [["afazer", "A fazer"], ["fazendo", "Fazendo"], ["revisao", "Em revisão"], ["feito", "Feito"]];
  A.TELAS.tarefas = function () {
    const so = A.S.tarefasMinhas ? (A.S.usuario || {}).nome : null;
    const l = A.lista("tarefa").filter((t) => !so || t.responsavel === so);
    return A.topo("Tarefas", null, `<label class="marcar" style="margin:0"><input type="checkbox" data-acao="tarefasMinhas" ${so ? "checked" : ""}> Só as minhas</label><button class="btn forte" data-acao="novaTarefa">+ Tarefa</button>`) +
      `<p class="mini suave" style="margin-top:-6px">No computador, arraste o cartão para outra coluna. No celular, toque no cartão e escolha a coluna.</p>
      <div class="kanban">${COLUNAS.map((c) => { const t = l.filter((x) => (x.coluna || "afazer") === c[0]).sort((a, b) => String(a.vencimento || "9").localeCompare(String(b.vencimento || "9"))); return `<div class="coluna" data-coluna="${c[0]}"><h3>${c[1]} <span class="fraco">${t.length}</span></h3>
        ${t.map((x) => `<div class="ficha" draggable="true" data-tarefa="${x.id}" data-acao="editarTarefa" data-id="${x.id}"><b>${esc(x.titulo)}</b><div class="mini suave">${esc([x.responsavel, x.vencimento ? "até " + N.dataCurta(x.vencimento) : "", A.procTitulo(A.doc("processo", x.processoId))].filter(Boolean).join(" · "))}</div>${x.vencimento && x.vencimento < N.hoje() && c[0] !== "feito" ? '<span class="etiqueta" style="color:var(--perigo)">atrasada</span>' : ""}</div>`).join("")}</div>`; }).join("")}</div>`;
  };
  A.ACOES.tarefasMinhas = (b) => { A.S.tarefasMinhas = b.checked; A.render(); };
  A.ACOES.novaTarefa = () => abrirTarefa({ coluna: "afazer", responsavel: (A.S.usuario || {}).nome });
  A.ACOES.editarTarefa = (b) => { const t = A.doc("tarefa", b.dataset.id); if (t) abrirTarefa(t); };
  function abrirTarefa(t) {
    A.janela(`<h2>${t.id ? "Tarefa" : "Nova tarefa"}</h2><form id="fTar"><label class="campo">O que fazer<input name="titulo" value="${esc(t.titulo || "")}" required></label>
      <div class="campos-2"><label class="campo">Responsável<input name="responsavel" list="pessoasLista" value="${esc(t.responsavel || "")}"></label><label class="campo">Até quando<input type="date" name="vencimento" value="${esc(t.vencimento || "")}"></label></div>
      <datalist id="pessoasLista">${Array.from(new Set(A.lista("tarefa").map((x) => x.responsavel).concat([(A.S.usuario || {}).nome]).filter(Boolean))).map((n) => `<option value="${esc(n)}">`).join("")}</datalist>
      <div class="campos-2"><label class="campo">Coluna<select name="coluna">${COLUNAS.map((c) => `<option value="${c[0]}" ${(t.coluna || "afazer") === c[0] ? "selected" : ""}>${c[1]}</option>`).join("")}</select></label><label class="campo">Processo<select name="processoId">${A.opcoesProcesso(t.processoId)}</select></label></div>
      <label class="campo">Detalhes<textarea class="caixa" name="detalhes">${esc(t.detalhes || "")}</textarea></label>
      <div class="linha-btns" style="margin-top:8px"><button class="btn forte">Salvar</button>${t.id ? '<button type="button" class="btn perigo" id="tApagar">Apagar</button>' : ""}</div></form>`, (f) => {
      f.querySelector("#fTar").onsubmit = (ev) => { ev.preventDefault(); A.salvar("tarefa", Object.assign(t, Object.fromEntries(new FormData(ev.target).entries()))); A.fecharJanela(); A.render(); };
      const ap = f.querySelector("#tApagar"); if (ap) ap.onclick = () => { A.apagar("tarefa", t.id); A.fecharJanela(); A.render(); };
    });
  }
  document.addEventListener("dragstart", (ev) => { const f = ev.target.closest && ev.target.closest("[data-tarefa]"); if (f) ev.dataTransfer.setData("text/plain", f.dataset.tarefa); });
  document.addEventListener("dragover", (ev) => { if (ev.target.closest && ev.target.closest("[data-coluna]")) ev.preventDefault(); });
  document.addEventListener("drop", (ev) => {
    const col = ev.target.closest && ev.target.closest("[data-coluna]"); if (!col) return;
    ev.preventDefault(); const t = A.doc("tarefa", ev.dataTransfer.getData("text/plain")); if (!t) return;
    t.coluna = col.dataset.coluna; A.salvar("tarefa", t); A.render();
  });

  // ================================================================ CLIENTES E CONTATOS
  const ETAPAS_LEAD = [["novo", "Novo contato"], ["conversando", "Conversando"], ["proposta", "Proposta enviada"], ["fechado", "Virou cliente"], ["perdido", "Não fechou"]];
  A.TELAS.clientes = function () {
    const aba = A.S.abaCli || "clientes";
    const todos = A.lista("cliente");
    const cli = todos.filter((c) => c.status !== "lead").sort((a, b) => a.nome.localeCompare(b.nome));
    const leads = todos.filter((c) => c.status === "lead");
    const msgs = {}; A.lista("mensagem").filter((m) => m.de === "cliente" && !m.lida).forEach((m) => { msgs[m.clienteId] = (msgs[m.clienteId] || 0) + 1; });
    const corpo = aba === "clientes"
      ? `<div class="lista">${cli.map((c) => `<a class="item" href="#cliente/${c.id}"><div class="meio"><b>${esc(c.nome)} ${msgs[c.id] ? `<span class="etiqueta azul">${msgs[c.id]} mensagem(ns)</span>` : ""}</b><div class="mini">${esc([c.doc, c.fone, A.lista("processo").filter((p) => p.clienteId === c.id).length + " processo(s)"].filter(Boolean).join(" · "))}</div></div><span class="fraco">›</span></a>`).join("") || '<div class="vazio">Nenhum cliente ainda.</div>'}</div>`
      : `<p class="mini suave">Captação: quem chegou pelo WhatsApp, indicação ou site e ainda não fechou. Toque no contato para mudar a etapa.</p><div class="kanban">${ETAPAS_LEAD.map((e) => { const l = leads.filter((c) => (c.etapaLead || "novo") === e[0]); return `<div class="coluna"><h3>${e[1]} <span class="fraco">${l.length}</span></h3>${l.map((c) => `<a class="ficha" href="#cliente/${c.id}" style="display:block;text-decoration:none;color:inherit"><b>${esc(c.nome)}</b><div class="mini suave">${esc([c.area, c.origem, c.fone].filter(Boolean).join(" · "))}</div>${c.urgencia === "critica" || c.urgencia === "alta" ? `<span class="etiqueta" style="color:var(--perigo)">${esc(c.urgencia)}</span>` : ""}</a>`).join("")}</div>`; }).join("")}</div>`;
    return A.topo("Clientes e contatos", null, `<button class="btn" data-acao="novoCliente" data-lead="1">+ Contato</button><button class="btn forte" data-acao="novoCliente">+ Cliente</button>`) +
      `<div class="abas"><button data-acao="abaCli" data-a="clientes" class="${aba === "clientes" ? "ativo" : ""}">Clientes (${cli.length})</button><button data-acao="abaCli" data-a="leads" class="${aba === "leads" ? "ativo" : ""}">Contatos / captação (${leads.length})</button></div>` + corpo;
  };
  A.ACOES.abaCli = (b) => { A.S.abaCli = b.dataset.a; A.render(); };
  function formCliente(c) {
    return `<form id="fCli"><div class="campos-2"><label class="campo">Nome completo<input name="nome" value="${esc(c.nome || "")}" required></label><label class="campo">CPF ou CNPJ<input name="doc" id="cliDoc" value="${esc(c.doc || "")}" inputmode="numeric"></label></div><p id="cliDocInfo" class="mini" style="margin-top:-6px"></p>
      <div class="campos-2"><label class="campo">WhatsApp<input name="fone" value="${esc(c.fone || "")}" inputmode="tel"></label><label class="campo">E-mail<input name="email" type="email" value="${esc(c.email || "")}"></label></div>
      <div class="campos-2"><label class="campo">Nacionalidade, estado civil e profissão<input name="qualificacao" value="${esc(c.qualificacao || "")}" placeholder="brasileiro(a), casado(a), comerciante"></label><label class="campo">RG<input name="rg" value="${esc(c.rg || "")}"></label></div>
      <label class="campo">Endereço completo<input name="endereco" value="${esc(c.endereco || "")}"></label>
      <div class="campos-2"><label class="campo">Situação<select name="status"><option value="cliente" ${c.status !== "lead" ? "selected" : ""}>Cliente</option><option value="lead" ${c.status === "lead" ? "selected" : ""}>Contato (ainda não fechou)</option></select></label><label class="campo">Como chegou<input name="origem" list="origens" value="${esc(c.origem || "")}"><datalist id="origens"><option>WhatsApp</option><option>Indicação</option><option>Instagram</option><option>Site</option><option>Google</option></datalist></label></div>
      <label class="campo">Observações<textarea class="caixa" name="obs">${esc(c.obs || "")}</textarea></label>
      <button class="btn forte cheio" style="margin-top:8px">Salvar</button></form>`;
  }
  function ligarFormCliente(f, c, depois) {
    const inp = f.querySelector("#cliDoc"), info = f.querySelector("#cliDocInfo");
    const conf = () => { const d = N.soDigitos(inp.value), raw = inp.value.replace(/[.\-/\s]/g, ""); if (!raw) { info.textContent = ""; return true; } if (d.length === 11) { const ok = N.cpfValido(d); info.innerHTML = ok ? '<span class="ok">CPF válido</span>' : '<span class="perigo-t">CPF inválido (dígitos não conferem)</span>'; return ok; } if (raw.length === 14) { const ok = N.cnpjValido(raw); info.innerHTML = ok ? '<span class="ok">CNPJ válido</span>' : '<span class="perigo-t">CNPJ inválido</span>'; return ok; } info.innerHTML = '<span class="aviso-t">Digite 11 números (CPF) ou 14 (CNPJ)</span>'; return false; };
    inp.oninput = conf; inp.onblur = () => { if (conf()) inp.value = N.mascaraDoc(inp.value); };
    f.querySelector("#fCli").onsubmit = (ev) => {
      ev.preventDefault(); const d = Object.fromEntries(new FormData(ev.target).entries());
      if (d.doc && !conf()) { A.aviso("Confira o CPF/CNPJ."); return; }
      if (d.doc) d.doc = N.mascaraDoc(d.doc);
      const novo = A.salvar("cliente", Object.assign(c, d));
      A.fecharJanela(); if (depois) depois(novo); else A.render();
    };
  }
  A.ACOES.novoCliente = (b) => { const c = { status: b.dataset.lead ? "lead" : "cliente", etapaLead: "novo" }; A.janela(`<h2>${b.dataset.lead ? "Novo contato" : "Novo cliente"}</h2>` + formCliente(c), (f) => ligarFormCliente(f, c, (n) => { location.hash = "#cliente/" + n.id; })); };
  A.ACOES.editarCliente = (b) => { const c = A.doc("cliente", b.dataset.id); A.janela("<h2>Editar</h2>" + formCliente(c), (f) => ligarFormCliente(f, c)); };
  A.TELAS.cliente = function (id) {
    const c = A.doc("cliente", id);
    if (!c) return A.topo("Não encontrado", "#clientes");
    const procs = A.lista("processo").filter((p) => p.clienteId === c.id);
    const msgs = A.lista("mensagem").filter((m) => m.clienteId === c.id).sort((a, b) => String(a.em).localeCompare(String(b.em)));
    const fin = A.lista("financeiro").filter((f) => f.clienteId === c.id);
    const docs = A.lista("documento").filter((d) => d.clienteId === c.id);
    if (msgs.some((m) => m.de === "cliente" && !m.lida)) A.depois.push(() => msgs.forEach((m) => { if (m.de === "cliente" && !m.lida) { m.lida = true; A.salvar("mensagem", m); } }));
    const link = c.portalToken ? A.CFG.portal + "#" + c.portalToken : "";
    return A.topo(c.nome, "#clientes", `<button class="btn" data-acao="editarCliente" data-id="${c.id}">Editar</button>${c.fone ? `<button class="btn zap" data-acao="zapLivre" data-cli="${c.id}">WhatsApp</button>` : ""}`) +
      `<div class="colunas"><div class="larga">
        <section class="cartao"><p class="suave">${esc([c.doc, c.fone, c.email, c.qualificacao, c.endereco].filter(Boolean).join(" · ") || "Sem dados de contato.")}</p>${c.obs ? `<p class="mini">${esc(c.obs)}</p>` : ""}
          ${c.status === "lead" ? `<div class="abas" style="margin-top:10px">${ETAPAS_LEAD.map((e) => `<button data-acao="etapaLead" data-id="${c.id}" data-e="${e[0]}" class="${(c.etapaLead || "novo") === e[0] ? "ativo" : ""}">${e[1]}</button>`).join("")}</div>` : ""}
          ${c.triagem ? `<div class="cartao ia" style="margin:12px 0 0"><div class="rotulo-ia">${A.ico("ia")} Triagem</div><p class="mini">${esc(c.triagem.resumo || "")}</p>${(c.triagem.documentos || []).length ? `<p class="mini"><b>Pedir:</b> ${esc(c.triagem.documentos.join("; "))}</p>` : ""}</div>` : ""}</section>
        <section class="cartao"><h2>Processos</h2><div class="lista">${procs.map((p) => `<a class="item" href="#processo/${p.id}"><div class="meio"><b>${esc(A.procTitulo(p))}</b><div class="mini">${esc(p.numero || "")} · ${esc(p.status || "")}</div></div></a>`).join("") || '<div class="vazio">Nenhum.</div>'}</div><a class="btn peq" style="margin-top:10px" href="#processos/novo">+ Processo</a></section>
        <section class="cartao"><h2>Conversa pelo portal</h2><div class="conversa">${msgs.map((m) => `<div class="balao ${m.de === "cliente" ? "dele" : "meu"}">${esc(m.texto)}<div class="mini fraco">${m.de === "cliente" ? esc(c.nome.split(" ")[0]) : esc(m.autor || "Escritório")} · ${new Date(m.em).toLocaleString("pt-BR")}</div></div>`).join("") || '<p class="suave mini">Nenhuma mensagem. O cliente escreve pelo portal e você responde aqui.</p>'}</div>
          <form data-form="responderCliente" data-cli="${c.id}" style="display:flex;gap:8px;margin-top:10px"><input class="caixa" name="texto" placeholder="Responder (aparece no portal do cliente)" required><button class="btn forte">Enviar</button></form></section>
      </div><aside class="estreita">
        <section class="cartao"><h2>Portal do cliente</h2>${link ? `<p class="mini suave">Link secreto, sem senha. ${c.portalAtivo === false ? '<b class="perigo-t">Desligado.</b>' : ""}</p><div class="linha-btns"><button class="btn peq" data-acao="copiar" data-t="${esc(link)}">Copiar link</button>${c.fone ? `<button class="btn peq zap" data-acao="zapPortal" data-cli="${c.id}">Mandar link</button>` : ""}<button class="btn peq" data-acao="portalLiga" data-cli="${c.id}">${c.portalAtivo === false ? "Religar" : "Desligar"}</button><button class="btn peq" data-acao="portalNovo" data-cli="${c.id}">Trocar link</button></div>` : `<p class="mini suave">O cliente acompanha os processos, a agenda, as parcelas, assina documentos e manda arquivos e mensagens.</p><button class="btn contorno" data-acao="criarPortal" data-cli="${c.id}">Criar portal</button>`}</section>
        ${A.modAtivo("financeiro") ? `<section class="cartao"><h2>Financeiro</h2>${A.tabelaFinanceiro(fin, true)}<button class="btn peq" style="margin-top:8px" data-acao="novoLancamento" data-cli="${c.id}">+ Lançamento</button></section>` : ""}
        <section class="cartao"><h2>Documentos</h2><div class="lista">${docs.map((d) => `<a class="item" href="#documentos/${d.id}"><div class="meio"><b>${esc(d.titulo)}</b><div class="mini">${d.peloCliente ? "enviado pelo cliente" : ""}</div></div></a>`).join("") || '<div class="vazio">Nenhum.</div>'}</div></section>
        <section class="cartao"><h2>Modelos prontos</h2><div class="linha-btns">${A.MODELOS.map((m) => `<button class="btn peq" data-acao="modeloCliente" data-m="${m.id}" data-cli="${c.id}">${esc(m.nome)}</button>`).join("")}</div></section>
        <section class="cartao"><h2>${A.ico("escudo")} LGPD</h2><p class="mini suave">Cópia de todos os dados deste cliente guardados no sistema (direito de acesso).</p><button class="btn peq" data-acao="lgpdCliente" data-cli="${c.id}">Baixar dados do cliente</button> <button class="btn peq perigo" data-acao="apagarCliente" data-cli="${c.id}">Apagar cliente</button></section>
      </aside></div>`;
  };
  A.ACOES.etapaLead = (b) => { const c = A.doc("cliente", b.dataset.id); c.etapaLead = b.dataset.e; if (b.dataset.e === "fechado") { c.status = "cliente"; A.aviso("Agora é cliente."); } A.salvar("cliente", c); A.render(); };
  A.ACOES.zapLivre = (b) => { const c = A.doc("cliente", b.dataset.cli); A.zap(c.fone, "Olá, " + c.nome.split(" ")[0] + "! "); };
  A.ACOES.criarPortal = (b) => { const c = A.doc("cliente", b.dataset.cli); c.portalToken = novoToken(); c.portalAtivo = true; A.salvar("cliente", c); A.aviso("Portal criado."); A.render(); };
  A.ACOES.portalNovo = async (b) => { if (!(await A.confirmar("Trocar o link? O link antigo para de funcionar.", "Trocar"))) return; const c = A.doc("cliente", b.dataset.cli); c.portalToken = novoToken(); A.salvar("cliente", c); A.render(); };
  A.ACOES.portalLiga = (b) => { const c = A.doc("cliente", b.dataset.cli); c.portalAtivo = c.portalAtivo === false; A.salvar("cliente", c); A.render(); };
  A.ACOES.zapPortal = (b) => { const c = A.doc("cliente", b.dataset.cli); A.zap(c.fone, `Olá, ${c.nome.split(" ")[0]}! Este é o seu portal no ${(A.aj().empresa || {}).nome || "escritório"}: acompanhe seus processos, audiências e pagamentos, mande documentos e fale com a gente.\n${A.CFG.portal}#${c.portalToken}\nGuarde este link: ele é só seu.`); };
  A.FORMS.responderCliente = (f, d) => { A.salvar("mensagem", { clienteId: f.dataset.cli, texto: d.texto, de: "escritorio", autor: (A.S.usuario || {}).nome, em: A.agora(), lida: true }); A.render(); };
  A.ACOES.lgpdCliente = (b) => {
    const id = b.dataset.cli, c = A.doc("cliente", id);
    const dados = { cliente: c, processos: A.lista("processo").filter((p) => p.clienteId === id).map((p) => ({ numero: p.numero, titulo: p.titulo, classe: p.classe, status: p.status })), compromissos: A.lista("compromisso").filter((x) => x.clienteId === id), financeiro: A.lista("financeiro").filter((x) => x.clienteId === id), documentos: A.lista("documento").filter((x) => x.clienteId === id).map((x) => ({ titulo: x.titulo, arquivo: x.arquivoNome, em: x.criado })), mensagens: A.lista("mensagem").filter((x) => x.clienteId === id) };
    delete dados.cliente.portalToken;
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" })); a.download = "dados-" + N.semAcento(c.nome).replace(/\s+/g, "-") + ".json"; a.click();
  };
  A.ACOES.apagarCliente = async (b) => { if (await A.confirmar("Apagar este cliente? Processos e lançamentos continuam, sem ligação.", "Apagar")) { A.apagar("cliente", b.dataset.cli); location.hash = "#clientes"; } };

  // ================================================================ ATENDIMENTO E TRIAGEM
  A.TELAS.atendimento = function () {
    const naoLidas = A.lista("mensagem").filter((m) => m.de === "cliente").sort((a, b) => String(b.em).localeCompare(String(a.em)));
    const porCli = {}; naoLidas.forEach((m) => { if (!porCli[m.clienteId]) porCli[m.clienteId] = m; });
    const tr = A.S.triagem;
    return A.topo("Atendimento e triagem") + `<div class="colunas"><div class="larga">
      <form class="cartao" data-form="triagem"><h2>${A.ico("ia")} Triagem de contato novo</h2><p class="mini suave">Cole a mensagem que chegou (WhatsApp, e-mail, site) ou resuma a ligação. A IA aponta a área, a urgência, os documentos a pedir e sugere a resposta.</p>
        <textarea class="caixa" name="texto" required style="min-height:120px" placeholder="Ex.: Boa tarde, fui demitido ontem e a empresa não pagou minha rescisão...">${esc(tr ? tr.texto : "")}</textarea>
        <div class="campos-2"><label class="campo">Nome de quem escreveu<input name="nome" value="${esc(tr ? tr.nome : "")}"></label><label class="campo">WhatsApp<input name="fone" value="${esc(tr ? tr.fone : "")}" inputmode="tel"></label></div>
        <button class="btn forte">Fazer triagem</button></form>
      ${tr && tr.r ? `<section class="cartao ia"><div class="rotulo-ia">${A.ico("ia")} Resultado</div>
        <p style="margin:8px 0"><span class="etiqueta ${tr.r.urgencia === "critica" || tr.r.urgencia === "alta" ? "" : "azul"}" style="${tr.r.urgencia === "critica" ? "color:var(--perigo)" : ""}">urgência ${esc(tr.r.urgencia || "?")}</span> <span class="etiqueta">${esc(tr.r.area || "")}</span></p>
        <p>${esc(tr.r.resumo || "")}</p>${tr.r.motivo_urgencia ? `<p class="mini">${esc(tr.r.motivo_urgencia)}</p>` : ""}
        ${(tr.r.documentos || []).length ? `<h3>Documentos para pedir</h3><ul class="mini">${tr.r.documentos.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
        ${(tr.r.perguntas || []).length ? `<h3>Perguntas que faltam</h3><ul class="mini">${tr.r.perguntas.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
        <h3>Resposta sugerida</h3><textarea class="caixa" id="triResp" style="min-height:90px">${esc(tr.r.resposta || "")}</textarea>
        <div class="linha-btns" style="margin-top:10px">${tr.fone ? '<button class="btn zap" data-acao="triZap">Responder no WhatsApp</button>' : ""}<button class="btn" data-acao="triCopiar">Copiar resposta</button><button class="btn forte" data-acao="triContato">Salvar como contato</button></div></section>` : ""}
    </div><aside class="estreita"><section class="cartao"><h2>Mensagens do portal</h2><div class="lista">${Object.values(porCli).map((m) => { const c = A.doc("cliente", m.clienteId); return c ? `<a class="item ${m.lida ? "" : "alta"}" href="#cliente/${c.id}"><div class="meio"><b>${esc(c.nome)} ${m.lida ? "" : '<span class="etiqueta azul">nova</span>'}</b><div class="mini">${esc(String(m.texto).slice(0, 80))}</div><div class="mini fraco">${new Date(m.em).toLocaleString("pt-BR")}</div></div></a>` : ""; }).join("") || '<div class="vazio">Nenhuma mensagem de cliente.</div>'}</div></section></aside></div>`;
  };
  A.FORMS.triagem = (f, d) => A.ocupado(f.querySelector("button"), async () => {
    const r = await A.nuvem("ia", { tarefa: "triagem", texto: (d.nome ? "Nome: " + d.nome + "\n" : "") + d.texto });
    A.S.triagem = { texto: d.texto, nome: d.nome, fone: d.fone, r: r.dados || { resumo: r.texto } }; A.render();
  });
  A.ACOES.triZap = () => A.zap(A.S.triagem.fone, $("#triResp").value);
  A.ACOES.triCopiar = () => A.copiar($("#triResp").value);
  A.ACOES.triContato = () => {
    const t = A.S.triagem, r = t.r || {};
    const c = A.salvar("cliente", { nome: t.nome || "Contato " + N.dataBr(N.hoje()), fone: t.fone, status: "lead", etapaLead: "conversando", origem: "WhatsApp", area: r.area, urgencia: r.urgencia, obs: t.texto, triagem: { resumo: r.resumo, documentos: r.documentos || [], perguntas: r.perguntas || [] } });
    A.S.triagem = null; location.hash = "#cliente/" + c.id;
  };

  // ================================================================ PEÇAS
  const linhaEsc = () => { const e = A.aj().empresa || {}; return e.oabTexto || e.nome || "Advogado(a)"; };
  const qualif = (c) => [c.nome ? c.nome.toUpperCase() : "[NOME]", c.qualificacao || "[nacionalidade, estado civil, profissão]", c.rg ? "RG " + c.rg : "", c.doc ? (N.soDigitos(c.doc).length === 14 ? "inscrita no CNPJ sob o nº " : "inscrito(a) no CPF sob o nº ") + c.doc : "[CPF]", "residente e domiciliado(a) em " + (c.endereco || "[endereço]")].filter(Boolean).join(", ");
  const localData = () => ((A.aj().empresa || {}).cidade || "Aracaju/SE").split("/")[0] + ", " + N.porExtensoData(N.hoje()) + ".";
  A.MODELOS = [
    { id: "procuracao", nome: "Procuração", texto: (c) => `PROCURAÇÃO AD JUDICIA ET EXTRA\n\nOUTORGANTE: ${qualif(c)}.\n\nOUTORGADO(S): ${linhaEsc()}, com escritório em ${(A.aj().empresa || {}).endereco || "[endereço do escritório]"}.\n\nPODERES: pelo presente instrumento, o(a) outorgante nomeia e constitui o(s) outorgado(s) seu(s) bastante(s) procurador(es), conferindo-lhe(s) os poderes da cláusula ad judicia et extra para o foro em geral, em qualquer juízo, instância ou tribunal, podendo propor as ações competentes e defendê-lo(a) nas contrárias, seguindo umas e outras até final decisão, usando os recursos legais e acompanhando-os, conferindo-lhe(s) ainda poderes especiais para confessar, desistir, transigir, firmar acordos e compromissos, receber e dar quitação, levantar alvarás, declarar hipossuficiência econômica e substabelecer esta a outrem, com ou sem reservas de iguais poderes, especialmente para [FINALIDADE].\n\n${localData()}\n\n\n______________________________________\n${(c.nome || "[NOME]").toUpperCase()}` },
    { id: "honorarios", nome: "Contrato de honorários", texto: (c) => `CONTRATO DE PRESTAÇÃO DE SERVIÇOS ADVOCATÍCIOS E HONORÁRIOS\n\nCONTRATANTE: ${qualif(c)}.\n\nCONTRATADO(S): ${linhaEsc()}, com escritório em ${(A.aj().empresa || {}).endereco || "[endereço]"}.\n\nCLÁUSULA 1ª – DO OBJETO. O CONTRATADO prestará serviços advocatícios ao CONTRATANTE para [DESCREVER O SERVIÇO], em todas as instâncias, até o trânsito em julgado.\n\nCLÁUSULA 2ª – DOS HONORÁRIOS. Pelos serviços, o CONTRATANTE pagará: (a) honorários iniciais de R$ [VALOR], em [NÚMERO] parcelas de R$ [VALOR], com vencimento todo dia [DIA]; e (b) honorários de êxito de [PERCENTUAL]% sobre o proveito econômico obtido. Os honorários de sucumbência pertencem ao CONTRATADO (Lei 8.906/1994, art. 23).\n\nCLÁUSULA 3ª – DAS DESPESAS. Custas, emolumentos, perícias e deslocamentos fora da comarca correm por conta do CONTRATANTE, mediante prestação de contas.\n\nCLÁUSULA 4ª – DO ATRASO. Parcela em atraso terá multa de 2% e juros de 1% ao mês, com correção monetária.\n\nCLÁUSULA 5ª – DA RESCISÃO. A revogação do mandato não desobriga o pagamento dos honorários proporcionais ao trabalho realizado nem dos de êxito, se obtido o resultado.\n\nCLÁUSULA 6ª – DA PROTEÇÃO DE DADOS. Os dados do CONTRATANTE serão usados apenas para a prestação do serviço, guardados com sigilo profissional e conforme a Lei 13.709/2018 (LGPD).\n\nCLÁUSULA 7ª – DO FORO. Fica eleito o foro de ${((A.aj().empresa || {}).cidade || "Aracaju/SE").split("/")[0]} para dirimir questões deste contrato.\n\n${localData()}\n\n\n______________________________________\nCONTRATANTE\n\n\n______________________________________\nCONTRATADO\n\nTestemunhas:\n1) __________________________  2) __________________________` },
    { id: "hipossuficiencia", nome: "Declaração de hipossuficiência", texto: (c) => `DECLARAÇÃO DE HIPOSSUFICIÊNCIA ECONÔMICA\n\n${qualif(c)}, DECLARA, para os fins do art. 98 e seguintes do Código de Processo Civil, que não possui condições de arcar com as custas do processo e os honorários advocatícios sem prejuízo do próprio sustento e do de sua família, razão pela qual requer os benefícios da gratuidade da justiça.\n\nDeclara ainda estar ciente de que a falsidade desta declaração sujeita o declarante às sanções civis, administrativas e penais cabíveis.\n\n${localData()}\n\n\n______________________________________\n${(c.nome || "[NOME]").toUpperCase()}` },
    { id: "substabelecimento", nome: "Substabelecimento", texto: (c) => `SUBSTABELECIMENTO\n\nPelo presente instrumento, ${linhaEsc()}, SUBSTABELECE, COM RESERVA de iguais poderes, ao(à) Dr(a). [NOME], OAB/[UF] nº [NÚMERO], os poderes que lhe foram conferidos por ${(c.nome || "[CLIENTE]").toUpperCase()} nos autos do processo nº [NÚMERO], para [FINALIDADE].\n\n${localData()}\n\n\n______________________________________\n${linhaEsc()}` },
    { id: "recibo", nome: "Recibo de honorários", texto: (c) => `RECIBO\n\nRecebi de ${(c.nome || "[NOME]").toUpperCase()}${c.doc ? ", " + c.doc : ""}, a importância de R$ [VALOR] ([VALOR POR EXTENSO]), referente a honorários advocatícios de [DESCRIÇÃO / PARCELA], dando plena quitação desse valor.\n\n${localData()}\n\n\n______________________________________\n${linhaEsc()}` },
  ];
  A.ACOES.modeloCliente = (b) => {
    const m = A.MODELOS.find((x) => x.id === b.dataset.m), c = A.doc("cliente", b.dataset.cli) || {};
    const p = A.salvar("peca", { titulo: m.nome + " · " + (c.nome || ""), modelo: m.nome, clienteId: c.id || "", texto: m.texto(c) });
    location.hash = "#peca/" + p.id;
  };
  const TIPOS_PECA = ["Petição inicial", "Contestação", "Réplica", "Recurso de apelação", "Agravo de instrumento", "Embargos de declaração", "Recurso inominado", "Contrarrazões", "Manifestação", "Petição simples (juntada, prazo, endereço)", "Notificação extrajudicial", "Parecer", "Reclamação trabalhista", "Outra"];
  A.TELAS.pecas = function (sub, procId) {
    if (sub === "nova") return telaNovaPeca(procId);
    const l = A.lista("peca").sort((a, b) => String(b.atualizado).localeCompare(String(a.atualizado)));
    return A.topo("Peças com IA", null, `<a class="btn" href="#modelos">Meus modelos</a><a class="btn forte" href="#pecas/nova">+ Nova peça</a>`) +
      `<div class="colunas"><div class="larga"><div class="lista">${l.map((x) => `<a class="item" href="#peca/${x.id}"><div class="meio"><b>${esc(x.titulo)}</b><div class="mini">${esc([x.modelo, A.procTitulo(A.doc("processo", x.processoId)), A.nomeCliente(x.clienteId), N.dataBr(String(x.atualizado).slice(0, 10))].filter(Boolean).join(" · "))}${x.paraAssinar ? (x.assinatura ? ' · <span class="ok">assinado</span>' : " · aguardando assinatura") : ""}</div></div></a>`).join("") || '<div class="vazio">Nenhuma peça. Crie com IA ou use um modelo pronto.</div>'}</div></div>
      <aside class="estreita"><section class="cartao"><h2>Modelos prontos (sem IA)</h2><p class="mini suave">Preenchidos com os dados do cliente e do escritório.</p><div class="linha-btns">${A.MODELOS.map((m) => `<button class="btn peq" data-acao="modeloEscolher" data-m="${m.id}">${esc(m.nome)}</button>`).join("")}</div></section>
      ${A.blocoJuris("")}<section class="cartao"><h2>${A.ico("escudo")} Conferência de citações</h2><p class="mini suave">Toda lei ou jurisprudência citada pela IA vem marcada [CONFERIR]. A peça só fica "pronta" quando você confere todas.</p></section></aside></div>`;
  };
  A.ACOES.modeloEscolher = (b) => {
    A.janela(`<h2>Para qual cliente?</h2><select class="caixa" id="mCli">${A.opcoesCliente()}</select><button class="btn forte cheio" style="margin-top:10px" id="mOk">Criar</button>`, (f) => {
      f.querySelector("#mOk").onclick = () => { A.fecharJanela(); A.ACOES.modeloCliente({ dataset: { m: b.dataset.m, cli: f.querySelector("#mCli").value } }); };
    });
  };
  function telaNovaPeca(procId) {
    const p = A.doc("processo", procId);
    return A.topo("Nova peça com IA", "#pecas") + `<form class="cartao" data-form="novaPeca" style="max-width:820px">
      <div class="campos-2"><label class="campo">Tipo de peça<select name="modelo">${TIPOS_PECA.map((t) => `<option>${t}</option>`).join("")}</select></label><label class="campo">Processo<select name="processoId">${A.opcoesProcesso(procId)}</select></label></div>
      <label class="campo">Cliente<select name="clienteId">${A.opcoesCliente(p ? p.clienteId : "")}</select></label>
      <label class="campo">Fatos e pedido (o que aconteceu e o que você quer pedir)<textarea class="caixa" name="fatos" required style="min-height:160px" placeholder="Ex.: cliente teve o nome negativado por dívida já paga em 10/03; pedir exclusão, danos morais de R$ 10.000 e tutela de urgência."></textarea></label>
      <label class="campo">Teses ou observações (opcional)<textarea class="caixa" name="teses"></textarea></label>
      ${p && p.sigilo ? '<p class="aviso-t mini">Processo em segredo de justiça: os dados do processo não serão mandados para a IA, só o que você escrever aqui.</p>' : ""}
      <button class="btn forte">${A.ico("ia")} Gerar rascunho</button><p class="mini fraco" style="margin-top:8px">A IA escreve um rascunho; a responsabilidade e a revisão são do advogado.</p></form>`;
  }
  A.FORMS.novaPeca = (f, d) => A.ocupado(f.querySelector("button"), async () => {
    const p = A.doc("processo", d.processoId), c = A.doc("cliente", d.clienteId) || {};
    const ctx = `Peça: ${d.modelo}\nEscritório: ${linhaEsc()} · ${(A.aj().empresa || {}).cidade || ""}\nCliente: ${qualif(c)}\n` + (p && !p.sigilo ? `Processo: ${p.numero} · ${p.classe || ""} · ${p.orgao || ""} · ${p.tribunalNome || ""}\nParte contrária: ${p.parteContraria || ""}\nÚltimos andamentos: ${(p.movimentos || []).slice(-8).map((m) => m.data_hora.slice(0, 10) + " " + m.nome).join("; ")}\n` : "") + `Fatos e pedido:\n${d.fatos}\nTeses/observações:\n${d.teses || ""}`;
    const r = await A.nuvem("ia", { tarefa: "peca", texto: ctx });
    const x = A.salvar("peca", { titulo: d.modelo + (c.nome ? " · " + c.nome : ""), modelo: d.modelo, processoId: d.processoId, clienteId: d.clienteId, texto: r.texto, fatos: d.fatos, geradaIA: true });
    location.hash = "#peca/" + x.id;
  });
  A.TELAS.peca = function (id) {
    const x = A.doc("peca", id);
    if (!x) return A.topo("Peça não encontrada", "#pecas");
    const conferir = (String(x.texto || "").match(/\[CONFERIR\]/g) || []).length, preencher = (String(x.texto || "").match(/\[PREENCHER[^\]]*\]|\[[A-ZÇÃÕÉÊÍÓÚ ]{3,}\]/g) || []).length;
    const an = x.analise;
    return A.topo(x.titulo, x.processoId ? "#processo/" + x.processoId + "/arquivos" : "#pecas", `<button class="btn" data-acao="salvarComoModelo" data-id="${x.id}">Salvar como modelo</button><button class="btn" data-acao="imprimirPeca" data-id="${x.id}">Imprimir / PDF</button><button class="btn" data-acao="copiarPeca" data-id="${x.id}">Copiar</button>`) +
      `<div class="colunas"><div class="larga"><section class="cartao">
        <input class="caixa" data-campo-peca="titulo" data-id="${x.id}" value="${esc(x.titulo)}" style="font-weight:600;margin-bottom:10px">
        <textarea class="caixa peca-texto" id="pecaTexto" data-campo-peca="texto" data-id="${x.id}" ${x.assinatura ? "readonly" : ""}>${esc(x.texto || "")}</textarea>
        <p class="mini ${conferir ? "aviso-t" : "ok"}" style="margin-top:8px">${conferir ? conferir + " citação(ões) marcada(s) [CONFERIR]: confira cada uma e apague a marca." : "Nenhuma citação pendente de conferência."}${preencher ? " · " + preencher + " campo(s) para preencher." : ""}</p>
        ${x.assinatura ? `<p class="ok mini">Assinado eletronicamente por ${esc(x.assinatura.nome)} em ${new Date(x.assinatura.em).toLocaleString("pt-BR")} · impressão SHA-256 ${esc(String(x.assinatura.hash).slice(0, 16))}… (texto travado)</p>` : ""}
      </section></div><aside class="estreita">
        <section class="cartao ia"><div class="rotulo-ia">${A.ico("ia")} Revisões com IA</div><div class="linha-btns" style="margin-top:10px">
          <button class="btn peq" data-acao="iaPeca" data-t="juiz" data-id="${x.id}">Visão do juiz</button><button class="btn peq" data-acao="iaPeca" data-t="adversario" data-id="${x.id}">Visão do adversário</button><button class="btn peq" data-acao="iaPeca" data-t="checklist" data-id="${x.id}">Checklist de protocolo</button>${x.assinatura ? "" : `<button class="btn peq" data-acao="iaPeca" data-t="revisar" data-id="${x.id}">Revisar o português</button>`}</div>
          ${an ? `<h3 style="margin-top:12px">${esc({ juiz: "Visão do juiz", adversario: "Visão do adversário", checklist: "Checklist", revisar: "Revisão" }[an.tipo])}</h3><div class="texto-ia mini" style="max-height:420px;overflow:auto">${esc(an.texto)}</div>${an.tipo === "revisar" ? `<button class="btn peq forte" data-acao="aplicarRevisao" data-id="${x.id}" style="margin-top:8px">Usar o texto revisado</button>` : ""}` : ""}</section>
        <section class="cartao"><h2>Ligações</h2><label class="campo">Processo<select class="caixa" data-campo-peca="processoId" data-id="${x.id}">${A.opcoesProcesso(x.processoId)}</select></label><label class="campo">Cliente<select class="caixa" data-campo-peca="clienteId" data-id="${x.id}">${A.opcoesCliente(x.clienteId)}</select></label></section>
        <section class="cartao"><h2>Assinatura do cliente</h2><p class="mini suave">Assinatura eletrônica simples (Lei 14.063/2020): o cliente lê no portal, confirma nome e CPF, e o sistema guarda data, hora e a impressão digital (SHA-256) do texto.</p>
          ${x.assinatura ? '<p class="ok">Assinado.</p>' : x.paraAssinar ? `<p class="aviso-t mini">Aguardando o cliente assinar no portal.</p><button class="btn peq" data-acao="paraAssinar" data-id="${x.id}">Cancelar pedido</button>` : `<button class="btn contorno" data-acao="paraAssinar" data-id="${x.id}" ${x.clienteId ? "" : "disabled"}>Pedir assinatura no portal</button>${x.clienteId ? "" : '<p class="mini fraco">Ligue a peça a um cliente.</p>'}`}</section>
        ${A.blocoJuris("")}
        <button class="btn peq perigo" data-acao="apagarPeca" data-id="${x.id}">Apagar peça</button>
      </aside></div>`;
  };
  let tPeca = null;
  document.addEventListener("input", (ev) => {
    const el = ev.target; if (!el.dataset || !el.dataset.campoPeca || el.tagName === "SELECT") return;
    clearTimeout(tPeca); tPeca = setTimeout(() => { const x = A.doc("peca", el.dataset.id); if (x && !x.assinatura) { x[el.dataset.campoPeca] = el.value; A.salvar("peca", x); } }, 700);
  });
  document.addEventListener("change", (ev) => { const el = ev.target; if (el.dataset && el.dataset.campoPeca && el.tagName === "SELECT") { const x = A.doc("peca", el.dataset.id); x[el.dataset.campoPeca] = el.value; A.salvar("peca", x); A.aviso("Salvo."); } });
  A.ACOES.iaPeca = (b) => A.ocupado(b, async () => {
    const x = A.doc("peca", b.dataset.id); const t = $("#pecaTexto").value;
    const r = await A.nuvem("ia", { tarefa: b.dataset.t, texto: t });
    x.texto = t; x.analise = { tipo: b.dataset.t, texto: r.texto, em: A.agora() }; A.salvar("peca", x); A.render();
  });
  A.ACOES.aplicarRevisao = (b) => { const x = A.doc("peca", b.dataset.id); x.textoAnterior = x.texto; x.texto = x.analise.texto; x.analise = null; A.salvar("peca", x); A.render(); };
  A.ACOES.paraAssinar = async (b) => {
    const x = A.doc("peca", b.dataset.id);
    if (!x.paraAssinar) { const c = A.doc("cliente", x.clienteId); if (!c || !c.portalToken) { A.aviso("Crie o portal do cliente primeiro (ficha do cliente)."); return; } if (/\[CONFERIR\]|\[PREENCHER/.test(x.texto) && !(await A.confirmar("Ainda há marcas [CONFERIR] ou [PREENCHER] no texto. Pedir assinatura assim mesmo?", "Pedir"))) return; }
    x.texto = $("#pecaTexto").value; x.paraAssinar = !x.paraAssinar; A.salvar("peca", x);
    if (x.paraAssinar) { const c = A.doc("cliente", x.clienteId); if (c.fone && (await A.confirmar("Avisar o cliente no WhatsApp?", "Avisar"))) A.zap(c.fone, `Olá, ${c.nome.split(" ")[0]}! O documento "${x.titulo}" está no seu portal para você ler e assinar:\n${A.CFG.portal}#${c.portalToken}`); }
    A.render();
  };
  A.ACOES.copiarPeca = (b) => A.copiar(A.doc("peca", b.dataset.id).texto);
  A.ACOES.imprimirPeca = (b) => { const x = A.doc("peca", b.dataset.id); A.imprimir(A.cabecalhoDoc() + `<div class="peca-impressa">${esc(x.texto).replace(/\n/g, "<br>")}</div>${x.assinatura ? `<p style="font-size:9pt;margin-top:20px">Assinado eletronicamente por ${esc(x.assinatura.nome)} (CPF ${esc(N.mascaraDoc(x.assinatura.cpf))}) em ${new Date(x.assinatura.em).toLocaleString("pt-BR")}. Impressão SHA-256 do texto: ${esc(x.assinatura.hash)}</p>` : ""}`); };
  A.ACOES.apagarPeca = async (b) => { if (await A.confirmar("Apagar esta peça?", "Apagar")) { A.apagar("peca", b.dataset.id); location.hash = "#pecas"; } };

  // ================================================================ CÁLCULOS
  A.TELAS.calculos = function () {
    const aba = A.S.abaCalc || "atualizacao";
    let corpo = "";
    if (aba === "atualizacao") corpo = `<form class="cartao" data-form="atualizar" style="max-width:820px"><h2>Atualização de débito</h2><p class="mini suave">Correção monetária pelo IPCA ou INPC (dados oficiais do IBGE, buscados na hora) + juros + multa + honorários.</p>
      <div class="campos-2"><label class="campo">Valor original<input name="valor" inputmode="decimal" required></label><label class="campo">Data do vencimento/evento<input type="date" name="inicio" required></label></div>
      <div class="campos-2"><label class="campo">Atualizar até<input type="date" name="fim" value="${N.hoje()}" required></label><label class="campo">Índice de correção<select name="indice"><option value="ipca">IPCA (IBGE)</option><option value="inpc">INPC (IBGE)</option><option value="">Sem correção</option></select></label></div>
      <div class="campos-2"><label class="campo">Juros de mora<select name="juros"><option value="1">1% ao mês (simples)</option><option value="0.5">0,5% ao mês (simples)</option><option value="0">Sem juros</option><option value="outro">Outra taxa mensal</option></select></label><label class="campo">Outra taxa (% ao mês)<input name="jurosOutro" inputmode="decimal"></label></div>
      <div class="campos-2"><label class="campo">Multa (%)<input name="multa" inputmode="decimal" value="0"></label><label class="campo">Honorários (%)<input name="honor" inputmode="decimal" value="0"></label></div>
      <button class="btn forte">Calcular</button><div id="resAtual" style="margin-top:14px"></div>
      <p class="mini fraco">Desde a Lei 14.905/2024, quando não há taxa combinada, os juros legais seguem a SELIC menos o IPCA (CC, art. 406) [CONFERIR]. Use "Outra taxa" para aplicar o percentual que o seu caso exigir. É uma estimativa: confira com o cálculo oficial do tribunal.</p></form>`;
    else if (aba === "rescisao") corpo = `<form class="cartao" data-form="rescisao" style="max-width:820px"><h2>Rescisão trabalhista (estimativa)</h2>
      <div class="campos-2"><label class="campo">Último salário<input name="salario" inputmode="decimal" required></label><label class="campo">Tipo de saída<select name="tipo"><option value="sem_justa">Dispensa sem justa causa</option><option value="pedido">Pedido de demissão</option><option value="acordo">Acordo (art. 484-A)</option><option value="justa">Justa causa</option></select></label></div>
      <div class="campos-2"><label class="campo">Admissão<input type="date" name="admissao" required></label><label class="campo">Demissão (último dia)<input type="date" name="demissao" required></label></div>
      <div class="campos-2"><label class="campo">Aviso prévio<select name="aviso"><option value="indenizado">Indenizado</option><option value="trabalhado">Trabalhado</option></select></label><label class="campo">Saldo do FGTS (para a multa)<input name="saldoFgts" inputmode="decimal"></label></div>
      <label class="marcar"><input type="checkbox" name="feriasVencidas"> Tem férias vencidas (não tiradas)</label>
      <button class="btn forte">Calcular</button><div id="resResc" style="margin-top:14px"></div><p class="mini fraco">Estimativa sem descontos de INSS/IR e sem horas extras, adicionais ou médias. Confira com o TRCT e a convenção coletiva.</p></form>`;
    else if (aba === "honorarios") corpo = `<form class="cartao" data-form="calcHonor" style="max-width:820px"><h2>Honorários e parcelamento</h2>
      <div class="campos-2"><label class="campo">Valor base (causa, condenação ou proveito)<input name="base" inputmode="decimal" required></label><label class="campo">Percentual (%)<input name="pct" inputmode="decimal" value="20" required></label></div>
      <div class="campos-2"><label class="campo">Entrada (R$)<input name="entrada" inputmode="decimal" value="0"></label><label class="campo">Parcelas do restante<input type="number" name="parcelas" min="1" max="60" value="1"></label></div>
      <label class="campo">Primeiro vencimento<input type="date" name="primeiro" value="${N.somarDias(N.hoje(), 30)}"></label>
      <button class="btn forte">Calcular</button><div id="resHon" style="margin-top:14px"></div></form>`;
    return A.topo("Cálculos") + `<div class="abas">${[["atualizacao", "Atualização de débito"], ["rescisao", "Rescisão trabalhista"], ["honorarios", "Honorários"]].map((x) => `<button data-acao="abaCalc" data-a="${x[0]}" class="${aba === x[0] ? "ativo" : ""}">${x[1]}</button>`).join("")}<a class="btn peq" href="#prazos" style="margin-left:auto">Calculadora de prazo ›</a></div>` + corpo;
  };
  A.ACOES.abaCalc = (b) => { A.S.abaCalc = b.dataset.a; A.render(); };
  // índices do IBGE (variação mensal %): IPCA = agregado 1737 / variável 63; INPC = 1736 / 44
  const IBGE = { ipca: [1737, 63], inpc: [1736, 44] };
  A.indiceIBGE = async function (indice, deMes, ateMes) {
    const [ag, va] = IBGE[indice];
    const meses = []; let y = Number(deMes.slice(0, 4)), m = Number(deMes.slice(5, 7));
    while (y * 100 + m <= Number(ateMes.replace("-", ""))) { meses.push(y + String(m).padStart(2, "0")); m++; if (m > 12) { m = 1; y++; } }
    if (meses.length > 600) throw new Error("Período longo demais (máximo 50 anos).");
    const out = {};
    for (let i = 0; i < meses.length; i += 120) {
      const r = await fetch(`https://servicodados.ibge.gov.br/api/v3/agregados/${ag}/periodos/${meses.slice(i, i + 120).join("|")}/variaveis/${va}?localidades=N1[all]`);
      if (!r.ok) throw new Error("O IBGE não respondeu agora. Tente de novo.");
      const j = await r.json(); const s = (((j[0] || {}).resultados || [])[0] || {}).series; const serie = ((s || [])[0] || {}).serie || {};
      Object.entries(serie).forEach(([k, v]) => { const n = parseFloat(String(v).replace(",", ".")); if (!isNaN(n)) out[k] = n; });
    }
    return out;
  };
  A.FORMS.atualizar = (f, d) => A.ocupado(f.querySelector("button"), async () => {
    const v = N.lerDinheiro(d.valor); if (!v) throw new Error("Digite o valor.");
    if (d.fim < d.inicio) throw new Error("A data final é antes da inicial.");
    let fator = 1, usados = 0, falt = [];
    if (d.indice) {
      const ate = N.somarDias(d.fim.slice(0, 7) + "-01", -1).slice(0, 7); // até o mês anterior ao da atualização
      if (ate >= d.inicio.slice(0, 7)) {
        const s = await A.indiceIBGE(d.indice, d.inicio.slice(0, 7), ate);
        let y = Number(d.inicio.slice(0, 4)), m = Number(d.inicio.slice(5, 7));
        while (y * 100 + m <= Number(ate.replace("-", ""))) { const k = y + String(m).padStart(2, "0"); if (s[k] != null) { fator *= 1 + s[k] / 100; usados++; } else falt.push(k.slice(4) + "/" + k.slice(0, 4)); m++; if (m > 12) { m = 1; y++; } }
      }
    }
    const corrigido = v * fator;
    const taxa = d.juros === "outro" ? N.lerDinheiro(d.jurosOutro) : Number(d.juros);
    const mesesJ = N.diasEntre(d.inicio, d.fim) / 30;
    const juros = corrigido * (taxa / 100) * Math.max(0, mesesJ);
    const multa = (corrigido + juros) * (N.lerDinheiro(d.multa) / 100);
    const sub = corrigido + juros + multa, hon = sub * (N.lerDinheiro(d.honor) / 100), total = sub + hon;
    const linhas = [["Valor original", v], [`Correção ${d.indice ? d.indice.toUpperCase() : ""} (fator ${fator.toFixed(6)}, ${usados} meses)`, corrigido - v], ["Valor corrigido", corrigido], [`Juros ${String(taxa).replace(".", ",")}% a.m. (${mesesJ.toFixed(1).replace(".", ",")} meses)`, juros], ["Multa", multa], ["Honorários", hon]];
    A.S.ultimoCalculo = { titulo: "Atualização de débito", linhas, total, obs: `De ${N.dataBr(d.inicio)} até ${N.dataBr(d.fim)}. Fonte do índice: IBGE (SIDRA).${falt.length ? " Meses ainda sem índice publicado: " + falt.join(", ") + "." : ""}` };
    f.querySelector("#resAtual").innerHTML = blocoCalculo(A.S.ultimoCalculo);
  });
  function blocoCalculo(c) {
    return `<table class="tabela"><tbody>${c.linhas.map((l) => `<tr><td>${esc(l[0])}</td><td style="text-align:right">${N.dinheiro(l[1])}</td></tr>`).join("")}<tr><td><b>TOTAL</b></td><td style="text-align:right"><b style="color:var(--acento);font-size:18px">${N.dinheiro(c.total)}</b></td></tr></tbody></table><p class="mini suave">${esc(c.obs || "")}</p><div class="linha-btns"><button type="button" class="btn peq" data-acao="imprimirCalculo">Imprimir / PDF</button><button type="button" class="btn peq" data-acao="copiarCalculo">Copiar</button></div>`;
  }
  A.ACOES.imprimirCalculo = () => { const c = A.S.ultimoCalculo; A.imprimir(A.cabecalhoDoc() + `<h2>${esc(c.titulo)}</h2>` + `<table style="width:100%;border-collapse:collapse">${c.linhas.map((l) => `<tr><td style="border-bottom:1px solid #ccc;padding:4px">${esc(l[0])}</td><td style="border-bottom:1px solid #ccc;text-align:right">${N.dinheiro(l[1])}</td></tr>`).join("")}<tr><td><b>TOTAL</b></td><td style="text-align:right"><b>${N.dinheiro(c.total)}</b></td></tr></table><p style="font-size:9pt">${esc(c.obs || "")}</p><p style="font-size:9pt">${esc(N.dataExtenso(N.hoje()))}</p>`); };
  A.ACOES.copiarCalculo = () => { const c = A.S.ultimoCalculo; A.copiar(c.titulo + "\n" + c.linhas.map((l) => l[0] + ": " + N.dinheiro(l[1])).join("\n") + "\nTOTAL: " + N.dinheiro(c.total) + "\n" + (c.obs || "")); };
  A.FORMS.rescisao = (f, d) => {
    const r = N.rescisao({ salario: N.lerDinheiro(d.salario), admissao: d.admissao, demissao: d.demissao, tipo: d.tipo, aviso: d.aviso, saldoFgts: N.lerDinheiro(d.saldoFgts), feriasVencidas: !!d.feriasVencidas });
    if (r.erro) { f.querySelector("#resResc").textContent = r.erro; return; }
    A.S.ultimoCalculo = { titulo: "Rescisão trabalhista (estimativa)", linhas: r.itens, total: r.total, obs: "Tempo de casa: " + r.tempo + ". Valores brutos, sem descontos." };
    f.querySelector("#resResc").innerHTML = blocoCalculo(A.S.ultimoCalculo);
  };
  A.FORMS.calcHonor = (f, d) => {
    const base = N.lerDinheiro(d.base), hon = base * N.lerDinheiro(d.pct) / 100, ent = Math.min(hon, N.lerDinheiro(d.entrada)), n = Math.max(1, Number(d.parcelas) || 1);
    const resto = hon - ent, parc = Math.floor((resto / n) * 100) / 100, ult = Math.round((resto - parc * (n - 1)) * 100) / 100;
    const linhas = [["Valor base", base], ["Honorários (" + d.pct + "%)", hon]]; if (ent) linhas.push(["Entrada", ent]);
    for (let i = 0; i < n; i++) linhas.push([`Parcela ${i + 1}/${n} · vence ${somarMes(d.primeiro, i)}`, i === n - 1 ? ult : parc]);
    A.S.ultimoCalculo = { titulo: "Honorários", linhas, total: hon, obs: "" };
    f.querySelector("#resHon").innerHTML = blocoCalculo(A.S.ultimoCalculo);
  };
  function somarMes(data, n) { const y = Number(data.slice(0, 4)), m = Number(data.slice(5, 7)) - 1 + n, d = Number(data.slice(8, 10)); const ano = y + Math.floor(m / 12), mes = (m % 12) + 1; const ultimo = new Date(Date.UTC(ano, mes, 0)).getUTCDate(); return N.dataBr(ano + "-" + String(mes).padStart(2, "0") + "-" + String(Math.min(d, ultimo)).padStart(2, "0")); }
  A.somarMesIso = function (data, n) { const y = Number(data.slice(0, 4)), m = Number(data.slice(5, 7)) - 1 + n, d = Number(data.slice(8, 10)); const ano = y + Math.floor(m / 12), mes = (m % 12) + 1; const ultimo = new Date(Date.UTC(ano, mes, 0)).getUTCDate(); return ano + "-" + String(mes).padStart(2, "0") + "-" + String(Math.min(d, ultimo)).padStart(2, "0"); };

  // ================================================================ DOCUMENTOS
  async function enviarArquivo(arq, extra) {
    if (arq.size > 20 * 1048576) throw new Error("Arquivo grande demais (máximo 20 MB).");
    const b64 = await lerBase64(arq);
    const r = await A.nuvem("enviar_arquivo", { nome: arq.name, mime: arq.type || "application/octet-stream", base64: b64 });
    const d = A.salvar("documento", Object.assign({ titulo: arq.name.replace(/\.[^.]+$/, ""), arquivoId: r.id, arquivoNome: r.nome, mime: r.mime, tamanho: r.tamanho }, extra || {}));
    A.S.ultimoArquivo = { id: d.id, b64, mime: arq.type };
    return d;
  }
  A.ARQUIVOS.docProcesso = (arq, el) => A.ocupado(null, async () => { A.aviso("Enviando…", 20000); const p = A.doc("processo", el.dataset.proc); const d = await enviarArquivo(arq, { processoId: p.id, clienteId: p.clienteId }); A.aviso("Documento guardado."); location.hash = "#documentos/" + d.id; });
  A.ARQUIVOS.docNovo = (arq) => A.ocupado(null, async () => { A.aviso("Enviando…", 20000); const d = await enviarArquivo(arq, {}); A.aviso("Documento guardado."); location.hash = "#documentos/" + d.id; });
  A.TELAS.documentos = function (id) {
    if (id) return telaDocumento(id);
    const q = N.semAcento(A.S.buscaDoc || "");
    const l = A.lista("documento").filter((d) => !q || N.semAcento([d.titulo, d.arquivoNome, d.texto].join(" ")).indexOf(q) >= 0).sort((a, b) => String(b.criado || b.em).localeCompare(String(a.criado || a.em)));
    return A.topo("Documentos", null, `<label class="btn forte">+ Enviar documento<input type="file" hidden data-acao-arquivo="docNovo"></label>`) +
      `<input class="caixa" placeholder="Buscar no nome e no texto lido (OCR)" value="${esc(A.S.buscaDoc || "")}" id="buscaDoc" style="margin-bottom:12px">
      <div class="lista">${l.map((d) => `<a class="item" href="#documentos/${d.id}"><div class="meio"><b>${esc(d.titulo)} ${d.peloCliente && !d.visto ? '<span class="etiqueta azul">novo do cliente</span>' : ""}${d.texto ? ' <span class="etiqueta">texto lido</span>' : ""}</b><div class="mini">${esc([d.arquivoNome, d.tamanho ? tamanho(d.tamanho) : "", A.nomeCliente(d.clienteId), A.procTitulo(A.doc("processo", d.processoId))].filter(Boolean).join(" · "))}</div></div></a>`).join("") || '<div class="vazio">Nenhum documento.</div>'}</div>`;
  };
  document.addEventListener("change", (ev) => { if (ev.target.id === "buscaDoc") { A.S.buscaDoc = ev.target.value; A.render(); } });
  function telaDocumento(id) {
    const d = A.doc("documento", id); if (!d) return A.topo("Documento não encontrado", "#documentos");
    if (d.peloCliente && !d.visto) A.depois.push(() => { d.visto = true; A.salvar("documento", d); });
    return A.topo(d.titulo, "#documentos", `${d.arquivoId ? `<button class="btn" data-acao="abrirArquivo" data-id="${d.id}">Abrir arquivo</button>` : ""}`) +
      `<div class="colunas"><div class="larga"><section class="cartao"><p class="suave">${esc([d.arquivoNome, d.tamanho ? tamanho(d.tamanho) : "", d.peloCliente ? "enviado pelo cliente pelo portal" : "enviado por " + (d.criadoPor || "")].filter(Boolean).join(" · "))}</p>
        ${d.texto ? `<h2>Texto lido</h2><div class="texto-ia" style="max-height:520px;overflow:auto">${esc(d.texto)}</div>` : `<p class="mini suave">Use "Ler documento" para a IA extrair o texto (também de fotos e documentos escaneados) e fazer um resumo. Depois a busca encontra o documento pelo conteúdo.</p>`}
        ${d.arquivoId ? `<button class="btn contorno" data-acao="ocrDoc" data-id="${d.id}" style="margin-top:10px">${A.ico("ia")} ${d.texto ? "Ler de novo" : "Ler documento (OCR)"}</button>` : ""}</section></div>
      <aside class="estreita"><section class="cartao"><h2>Dados</h2><label class="campo">Título<input class="caixa" data-campo-doc="titulo" data-id="${d.id}" value="${esc(d.titulo)}"></label><label class="campo">Processo<select class="caixa" data-campo-doc="processoId" data-id="${d.id}">${A.opcoesProcesso(d.processoId)}</select></label><label class="campo">Cliente<select class="caixa" data-campo-doc="clienteId" data-id="${d.id}">${A.opcoesCliente(d.clienteId)}</select></label></section>
        <button class="btn peq perigo" data-acao="apagarDoc" data-id="${d.id}">Apagar da lista</button></aside></div>`;
  }
  document.addEventListener("change", (ev) => { const el = ev.target; if (el.dataset && el.dataset.campoDoc) { const d = A.doc("documento", el.dataset.id); d[el.dataset.campoDoc] = el.value; A.salvar("documento", d); A.aviso("Salvo."); } });
  A.ACOES.abrirArquivo = (b) => A.ocupado(b, async () => { const d = A.doc("documento", b.dataset.id); const r = await A.nuvem("baixar_arquivo", { id: d.arquivoId }); window.open(r.url, "_blank", "noopener"); });
  A.ACOES.ocrDoc = (b) => A.ocupado(b, async () => {
    const d = A.doc("documento", b.dataset.id);
    const proc = A.doc("processo", d.processoId); if (proc && proc.sigilo) throw new Error("Processo em segredo de justiça: a IA não é usada.");
    let b64, mime = d.mime;
    if (A.S.ultimoArquivo && A.S.ultimoArquivo.id === d.id) { b64 = A.S.ultimoArquivo.b64; mime = A.S.ultimoArquivo.mime || mime; }
    else { const r = await A.nuvem("baixar_arquivo", { id: d.arquivoId }); const blob = await (await fetch(r.url)).blob(); b64 = await lerBase64(blob); mime = mime || blob.type; }
    if (!/pdf|image\//.test(mime || "")) throw new Error("A leitura funciona com PDF e fotos (JPG, PNG).");
    const r = await A.nuvem("ia", { tarefa: "ocr", texto: "Documento: " + d.titulo, arquivo: { base64: b64, mime } });
    d.texto = r.texto; A.salvar("documento", d); A.render();
  });
  A.ACOES.apagarDoc = async (b) => { if (await A.confirmar("Tirar este documento da lista?", "Tirar")) { A.apagar("documento", b.dataset.id); location.hash = "#documentos"; } };

  // ================================================================ FINANCEIRO
  A.tabelaFinanceiro = function (l, curto) {
    if (!l.length) return '<div class="vazio">Nenhum lançamento.</div>';
    const hoje = N.hoje();
    return `<div class="lista">${l.sort((a, b) => String(a.vencimento).localeCompare(String(b.vencimento))).map((f) => `<div class="item ${!f.pago && f.vencimento < hoje ? "alta" : ""}"><div class="quando"><b style="color:${f.pago ? "var(--ok)" : f.vencimento < hoje ? "var(--perigo)" : "inherit"}">${f.pago ? "PAGO" : N.dataCurta(f.vencimento)}</b><span>${f.natureza === "pagar" ? "despesa" : "receber"}</span></div>
      <div class="meio"><b>${esc(f.descricao)} · ${N.dinheiro(f.valor)}</b>${curto ? "" : `<div class="mini">${esc([A.nomeCliente(f.clienteId), A.procTitulo(A.doc("processo", f.processoId)), f.categoria].filter(Boolean).join(" · "))}</div>`}</div>
      <div class="linha-btns"><button class="btn peq ${f.pago ? "" : "forte"}" data-acao="finPago" data-id="${f.id}">${f.pago ? "Desfazer" : "Recebi"}</button>${!f.pago && f.natureza === "receber" && f.clienteId ? `<button class="btn peq zap" data-acao="finCobrar" data-id="${f.id}">Cobrar</button>` : ""}${f.pago && f.natureza === "receber" ? `<button class="btn peq" data-acao="finRecibo" data-id="${f.id}">Recibo</button>` : ""}<button class="btn peq" data-acao="finEditar" data-id="${f.id}">Editar</button></div></div>`).join("")}</div>`;
  };
  A.TELAS.financeiro = function () {
    const mes = A.S.mesFin || N.hoje().slice(0, 7), hoje = N.hoje(), todos = A.lista("financeiro");
    const doMes = todos.filter((f) => (f.vencimento || "").slice(0, 7) === mes || (f.pago && (f.pagoEm || "").slice(0, 7) === mes && (f.vencimento || "").slice(0, 7) !== mes));
    const soma = (l) => l.reduce((s, f) => s + Number(f.valor || 0), 0);
    const rec = doMes.filter((f) => f.natureza === "receber"), pag = doMes.filter((f) => f.natureza === "pagar");
    const atras = todos.filter((f) => f.natureza === "receber" && !f.pago && f.vencimento < hoje);
    const [ay, am] = mes.split("-").map(Number);
    return A.topo("Financeiro", null, `<button class="btn" data-acao="novoLancamento" data-nat="pagar">+ Despesa</button><button class="btn forte" data-acao="novoLancamento">+ Honorário a receber</button>`) +
      `<div class="linha-btns" style="margin-bottom:12px"><button class="btn peq" data-acao="mesFin" data-d="-1">‹</button><b>${N.MESES[am - 1]} de ${ay}</b><button class="btn peq" data-acao="mesFin" data-d="1">›</button></div>
      <section class="grade-4"><div class="kpi"><div class="suave">Recebido no mês</div><div class="numero-grande ok">${N.dinheiro(soma(rec.filter((f) => f.pago)))}</div></div><div class="kpi"><div class="suave">A receber no mês</div><div class="numero-grande">${N.dinheiro(soma(rec.filter((f) => !f.pago)))}</div></div><div class="kpi"><div class="suave">Despesas do mês</div><div class="numero-grande">${N.dinheiro(soma(pag))}</div></div><div class="kpi"><div class="suave">Atrasado (total)</div><div class="numero-grande perigo-t">${N.dinheiro(soma(atras))}</div><div class="mini fraco">${atras.length} parcela(s)</div></div></section>
      ${atras.length ? `<section class="cartao" style="margin-top:16px"><h2>Atrasados</h2>${A.tabelaFinanceiro(atras)}</section>` : ""}
      <section class="cartao" style="margin-top:16px"><h2>Lançamentos do mês</h2>${A.tabelaFinanceiro(doMes)}</section>`;
  };
  A.ACOES.mesFin = (b) => { A.S.mesFin = A.somarMesIso((A.S.mesFin || N.hoje().slice(0, 7)) + "-01", Number(b.dataset.d)).slice(0, 7); A.render(); };
  function abrirLancamento(f) {
    A.janela(`<h2>${f.id ? "Editar lançamento" : f.natureza === "pagar" ? "Nova despesa" : "Honorário a receber"}</h2><form id="fFin">
      <label class="campo">Descrição<input name="descricao" value="${esc(f.descricao || "")}" required placeholder="${f.natureza === "pagar" ? "Custas, aluguel, perícia…" : "Honorários iniciais, êxito…"}"></label>
      <div class="campos-2"><label class="campo">Valor ${f.id ? "" : "total"}<input name="valor" inputmode="decimal" value="${f.valor ? String(f.valor).replace(".", ",") : ""}" required></label><label class="campo">${f.id ? "Vencimento" : "1º vencimento"}<input type="date" name="vencimento" value="${esc(f.vencimento || N.hoje())}" required></label></div>
      ${f.id ? "" : '<label class="campo">Dividir em quantas parcelas (mensais)<input type="number" name="parcelas" min="1" max="60" value="1"></label>'}
      <div class="campos-2"><label class="campo">Cliente<select name="clienteId">${A.opcoesCliente(f.clienteId)}</select></label><label class="campo">Processo<select name="processoId">${A.opcoesProcesso(f.processoId)}</select></label></div>
      <label class="campo">Categoria<input name="categoria" list="cats" value="${esc(f.categoria || "")}"><datalist id="cats"><option>Honorários contratuais</option><option>Honorários de êxito</option><option>Sucumbência</option><option>Custas</option><option>Despesas do escritório</option></datalist></label>
      <div class="linha-btns" style="margin-top:8px"><button class="btn forte">Salvar</button>${f.id ? '<button type="button" class="btn perigo" id="finApagar">Apagar</button>' : ""}</div></form>`, (j) => {
      j.querySelector("#fFin").onsubmit = (ev) => {
        ev.preventDefault(); const d = Object.fromEntries(new FormData(ev.target).entries()); const total = N.lerDinheiro(d.valor);
        if (!total) { A.aviso("Digite o valor."); return; }
        if (f.id) { A.salvar("financeiro", Object.assign(f, d, { valor: total })); }
        else {
          const n = Math.max(1, Number(d.parcelas) || 1), parc = Math.floor((total / n) * 100) / 100;
          for (let i = 0; i < n; i++) A.salvar("financeiro", { natureza: f.natureza || "receber", descricao: d.descricao + (n > 1 ? ` (${i + 1}/${n})` : ""), valor: i === n - 1 ? Math.round((total - parc * (n - 1)) * 100) / 100 : parc, vencimento: A.somarMesIso(d.vencimento, i), clienteId: d.clienteId, processoId: d.processoId, categoria: d.categoria, pago: false });
        }
        A.fecharJanela(); A.render();
      };
      const ap = j.querySelector("#finApagar"); if (ap) ap.onclick = () => { A.apagar("financeiro", f.id); A.fecharJanela(); A.render(); };
    });
  }
  A.ACOES.novoLancamento = (b) => abrirLancamento({ natureza: b.dataset.nat || "receber", clienteId: b.dataset.cli || "", processoId: b.dataset.proc || "" });
  A.ACOES.finEditar = (b) => abrirLancamento(A.doc("financeiro", b.dataset.id));
  A.ACOES.finPago = (b) => { const f = A.doc("financeiro", b.dataset.id); f.pago = !f.pago; f.pagoEm = f.pago ? N.hoje() : null; A.salvar("financeiro", f); A.render(); };
  A.ACOES.finCobrar = (b) => { const f = A.doc("financeiro", b.dataset.id), c = A.doc("cliente", f.clienteId), e = A.aj().empresa || {}; if (!c || !c.fone) { A.aviso("O cliente não tem WhatsApp cadastrado."); return; } A.zap(c.fone, `Olá, ${c.nome.split(" ")[0]}! Lembrete do ${e.nome || "escritório"}: a parcela "${f.descricao}" de ${N.dinheiro(f.valor)} ${f.vencimento < N.hoje() ? "venceu em" : "vence em"} ${N.dataBr(f.vencimento)}.${e.pix ? "\nChave Pix: " + e.pix : ""}\nSe já pagou, desconsidere. Obrigado!`); };
  A.ACOES.finRecibo = (b) => { const f = A.doc("financeiro", b.dataset.id), c = A.doc("cliente", f.clienteId) || {}; A.imprimir(A.cabecalhoDoc() + `<h2 style="text-align:center">RECIBO · ${N.dinheiro(f.valor)}</h2><p style="font-size:12pt;line-height:1.7">Recebi de <b>${esc((c.nome || "").toUpperCase())}</b>${c.doc ? ", " + esc(c.doc) : ""}, a importância de <b>${N.dinheiro(f.valor)}</b>, referente a ${esc(f.descricao)}, dando plena quitação deste valor.</p><p>${esc(((A.aj().empresa || {}).cidade || "Aracaju/SE").split("/")[0])}, ${esc(N.porExtensoData(f.pagoEm || N.hoje()))}.</p><br><br><p style="text-align:center">______________________________________<br>${esc(linhaEsc())}</p>`); };

  // ================================================================ GRAVAÇÕES
  let gravador = null, pedacos = [], tGrav = null, inicioGrav = 0;
  A.TELAS.gravacoes = function () {
    const l = A.lista("gravacao").sort((a, b) => String(b.criado).localeCompare(String(a.criado)));
    return A.topo("Gravações") + `<div class="colunas"><div class="larga">${l.map((g) => `<section class="cartao"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><b>${esc(g.titulo)}</b><div class="mini suave">${new Date(g.criado).toLocaleString("pt-BR")} · ${esc(g.duracao || "")}${g.processoId ? " · " + esc(A.procTitulo(A.doc("processo", g.processoId))) : ""}</div></div><div class="linha-btns">${g.documentoId ? `<a class="btn peq" href="#documentos/${g.documentoId}">Áudio</a>` : ""}<button class="btn peq" data-acao="copiarGrav" data-id="${g.id}">Copiar</button><button class="btn peq perigo" data-acao="apagarGrav" data-id="${g.id}">Apagar</button></div></div>
      <details ${l.indexOf(g) === 0 ? "open" : ""}><summary class="mini">Transcrição e resumo</summary><div class="texto-ia mini" style="margin-top:8px">${esc(g.texto || "")}</div></details></section>`).join("") || '<div class="vazio">Nenhuma gravação ainda.</div>'}</div>
      <aside class="estreita"><section class="cartao ia"><div class="rotulo-ia">${A.ico("microfone")} Gravar reunião ou audiência</div><p class="mini suave">Peça autorização a quem está sendo gravado. A IA transcreve, resume e lista as providências. Máximo de uns 25 minutos por gravação.</p>
        <label class="campo">Título<input id="gravTitulo" placeholder="Reunião com cliente"></label><label class="campo">Processo<select id="gravProc" class="caixa">${A.opcoesProcesso()}</select></label>
        <div id="gravPainel">${gravador ? `<p class="perigo-t"><b>● Gravando</b> <span id="gravTempo"></span></p><button class="btn perigo cheio" data-acao="gravParar">Parar e transcrever</button>` : '<button class="btn forte cheio" data-acao="gravIniciar">Começar a gravar</button>'}</div>
        <label class="btn peq" style="margin-top:10px">Ou enviar um áudio pronto<input type="file" accept="audio/*" hidden data-acao-arquivo="audioPronto"></label></section></aside></div>`;
  };
  A.ACOES.gravIniciar = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      const tipo = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || "";
      gravador = new MediaRecorder(s, tipo ? { mimeType: tipo, audioBitsPerSecond: 32000 } : undefined);
      pedacos = []; gravador.ondataavailable = (e) => { if (e.data.size) pedacos.push(e.data); };
      gravador.start(1000); inicioGrav = Date.now();
      A.render();
      tGrav = setInterval(() => { const el = $("#gravTempo"); const s2 = Math.floor((Date.now() - inicioGrav) / 1000); if (el) el.textContent = Math.floor(s2 / 60) + ":" + String(s2 % 60).padStart(2, "0"); if (s2 > 1500) A.ACOES.gravParar(); }, 1000);
    } catch (e) { A.aviso("Não consegui usar o microfone. Libere a permissão do microfone no navegador.", 6000); }
  };
  A.ACOES.gravParar = () => {
    if (!gravador) return; clearInterval(tGrav);
    const titulo = ($("#gravTitulo") || {}).value || "Gravação " + new Date().toLocaleString("pt-BR"), proc = ($("#gravProc") || {}).value || "";
    const dur = Math.round((Date.now() - inicioGrav) / 1000);
    gravador.onstop = () => { gravador.stream.getTracks().forEach((t) => t.stop()); const blob = new Blob(pedacos, { type: gravador.mimeType || "audio/webm" }); gravador = null; transcrever(blob, titulo, proc, Math.floor(dur / 60) + "min" + String(dur % 60).padStart(2, "0")); };
    gravador.stop();
  };
  A.ARQUIVOS.audioPronto = (arq) => transcrever(arq, arq.name.replace(/\.[^.]+$/, ""), ($("#gravProc") || {}).value || "", "");
  async function transcrever(blob, titulo, procId, duracao) {
    A.render();
    const p = $("#gravPainel"); if (p) p.innerHTML = '<p><span class="carregando"></span> Guardando o áudio e transcrevendo… pode levar alguns minutos.</p>';
    try {
      if (blob.size > 14 * 1048576) throw new Error("Áudio grande demais para transcrever (máximo de uns 14 MB).");
      const nomeArq = "gravacao-" + new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-") + (/(mp4|m4a)/.test(blob.type) ? ".m4a" : /ogg/.test(blob.type) ? ".ogg" : /mpeg|mp3/.test(blob.type) ? ".mp3" : ".webm");
      const arq = new File([blob], nomeArq, { type: blob.type || "audio/webm" });
      let docId = "";
      try { const d = await enviarArquivo(arq, { titulo: "Áudio · " + titulo, processoId: procId }); docId = d.id; } catch (e) { /* segue só com a transcrição */ }
      const b64 = await lerBase64(blob);
      const r = await A.nuvem("ia", { tarefa: "transcrever", texto: "Gravação: " + titulo, arquivo: { base64: b64, mime: (blob.type || "audio/webm").split(";")[0] } });
      A.salvar("gravacao", { titulo, processoId: procId, duracao, texto: r.texto, documentoId: docId });
      A.aviso("Transcrição pronta.");
    } catch (e) { A.aviso(e.message, 7000); }
    A.render();
  }
  A.ACOES.copiarGrav = (b) => A.copiar(A.doc("gravacao", b.dataset.id).texto);
  A.ACOES.apagarGrav = async (b) => { if (await A.confirmar("Apagar esta transcrição?", "Apagar")) { A.apagar("gravacao", b.dataset.id); A.render(); } };

  // ================================================================ ASSISTENTE IA
  A.TELAS.assistente = function () {
    const conv = A.S.conversa || [];
    return A.topo("Assistente IA") + `<div class="colunas"><div class="larga"><section class="cartao"><div class="conversa" id="convIA">${conv.map((m) => `<div class="balao ${m.eu ? "meu" : "dele ia"}">${esc(m.t)}</div>`).join("") || '<p class="suave">Pergunte sobre um caso, peça uma tese, um roteiro de audiência, perguntas para testemunha, um e-mail ao cliente… Escolha um processo para a IA usar o contexto dele.</p>'}</div>
      <form data-form="perguntaIA" style="margin-top:12px"><label class="campo">Usar o contexto do processo<select class="caixa" name="processoId">${A.opcoesProcesso(A.S.ctxIA)}</select></label><textarea class="caixa" name="texto" required placeholder="Sua pergunta"></textarea><div class="linha-btns" style="margin-top:8px"><button class="btn forte">${A.ico("ia")} Perguntar</button>${conv.length ? '<button type="button" class="btn" data-acao="limparIA">Nova conversa</button>' : ""}</div></form>
      <p class="mini fraco">Respostas da IA podem ter erros, principalmente em leis e julgados: sempre confira na fonte oficial. Processos em segredo de justiça nunca são enviados.</p></section></div><aside class="estreita">${A.blocoJuris("")}</aside></div>`;
  };
  A.FORMS.perguntaIA = (f, d) => A.ocupado(f.querySelector("button"), async () => {
    A.S.ctxIA = d.processoId; const p = A.doc("processo", d.processoId);
    const hist = (A.S.conversa || []).slice(-8).map((m) => (m.eu ? "ADVOGADO: " : "ASSISTENTE: ") + m.t).join("\n\n");
    const ctx = p && !p.sigilo ? `Contexto do processo ${p.numero} (${p.classe || ""}, ${p.orgao || ""}): cliente ${A.nomeCliente(p.clienteId)} como ${p.polo === "passivo" ? "réu" : "autor"}; parte contrária ${p.parteContraria || "?"}. Andamentos recentes: ${(p.movimentos || []).slice(-10).map((m) => m.data_hora.slice(0, 10) + " " + m.nome).join("; ")}. Anotações: ${p.notas || ""}\n\n` : "";
    const r = await A.nuvem("ia", { tarefa: "livre", texto: ctx + (hist ? "Conversa até aqui:\n" + hist + "\n\n" : "") + "Pergunta: " + d.texto });
    A.S.conversa = (A.S.conversa || []).concat([{ eu: true, t: d.texto }, { eu: false, t: r.texto }]); A.render();
    const c = $("#convIA"); if (c) c.scrollTop = c.scrollHeight;
  });
  A.ACOES.limparIA = () => { A.S.conversa = []; A.render(); };
})();
