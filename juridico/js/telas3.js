/* RMD Jurídico — telas extras (15/12/2026): Controle de horas (timesheet), Relatórios, Meus modelos de documentos,
   pesquisa de jurisprudência nas fontes oficiais e avisos de prazo no aparelho. */
(function () {
  "use strict";
  const A = window.APP, N = window.RJ, esc = A.esc, $ = A.$;

  // ================================================================ CONTROLE DE HORAS
  const fmtDur = (min) => { min = Math.round(min || 0); return Math.floor(min / 60) + "h" + String(min % 60).padStart(2, "0"); };
  A.fmtDur = fmtDur;
  const crono = () => { try { return JSON.parse(localStorage.getItem("rmd_jur_crono")) || null; } catch (e) { return null; } };
  let tCrono = null;
  function tickCrono() {
    clearInterval(tCrono);
    const c = crono(); if (!c) return;
    tCrono = setInterval(() => { const el = $("#cronoTempo"); if (!el) return; const s = Math.floor((Date.now() - c.inicio) / 1000); el.textContent = Math.floor(s / 3600) + ":" + String(Math.floor(s / 60) % 60).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }, 1000);
  }
  A.TELAS.horas = function () {
    const c = crono(), mes = A.S.mesHoras || N.hoje().slice(0, 7);
    const l = A.lista("hora").filter((h) => (h.data || "").slice(0, 7) === mes).sort((a, b) => String(b.data).localeCompare(String(a.data)));
    const soma = (f) => l.filter(f).reduce((s, h) => s + Number(h.minutos || 0), 0);
    const valorAberto = l.filter((h) => h.cobravel && !h.faturado).reduce((s, h) => s + (Number(h.minutos) / 60) * Number(h.valorHora || 0), 0);
    const porPessoa = {}; l.forEach((h) => { porPessoa[h.responsavel || "—"] = (porPessoa[h.responsavel || "—"] || 0) + Number(h.minutos || 0); });
    const [ay, am] = mes.split("-").map(Number);
    A.depois.push(tickCrono);
    return A.topo("Controle de horas", null, `<button class="btn forte" data-acao="novaHora">+ Lançar horas</button>`) +
      `<div class="colunas"><div class="larga">
        <div class="linha-btns" style="margin-bottom:12px"><button class="btn peq" data-acao="mesHoras" data-d="-1">‹</button><b>${N.MESES[am - 1]} de ${ay}</b><button class="btn peq" data-acao="mesHoras" data-d="1">›</button></div>
        <section class="grade-4"><div class="kpi"><div class="suave">Horas no mês</div><div class="numero-grande">${fmtDur(soma(() => true))}</div></div><div class="kpi"><div class="suave">Cobráveis</div><div class="numero-grande">${fmtDur(soma((h) => h.cobravel))}</div></div><div class="kpi"><div class="suave">A faturar</div><div class="numero-grande ok">${N.dinheiro(valorAberto)}</div></div><div class="kpi"><div class="suave">Por pessoa</div><div class="mini" style="margin-top:6px">${Object.entries(porPessoa).map(([p, m]) => esc(p) + ": <b>" + fmtDur(m) + "</b>").join("<br>") || "—"}</div></div></section>
        <section class="cartao" style="margin-top:16px"><h2>Lançamentos</h2><div class="lista">${l.map((h) => `<div class="item"><div class="quando"><b>${fmtDur(h.minutos)}</b><span>${N.dataCurta(h.data)}</span></div><div class="meio"><b>${esc(h.descricao)}</b><div class="mini">${esc([h.responsavel, A.nomeCliente(h.clienteId), A.procTitulo(A.doc("processo", h.processoId)), h.cobravel ? N.dinheiro((h.minutos / 60) * (h.valorHora || 0)) + (h.faturado ? " · faturado" : " · a faturar") : "não cobrável"].filter(Boolean).join(" · "))}</div></div><button class="btn peq" data-acao="editarHora" data-id="${h.id}">Editar</button></div>`).join("") || '<div class="vazio">Nenhuma hora lançada neste mês.</div>'}</div></section>
      </div><aside class="estreita">
        <section class="cartao ia"><div class="rotulo-ia">${A.ico("prazo")} Cronômetro</div>
          ${c ? `<p style="margin:10px 0"><b id="cronoTempo" style="font-size:28px;font-family:'Space Grotesk'">0:00:00</b></p><p class="mini">${esc(c.descricao || "")}${c.processoId ? " · " + esc(A.procTitulo(A.doc("processo", c.processoId))) : ""}</p><button class="btn perigo cheio" data-acao="pararCrono">Parar e lançar</button>`
            : `<label class="campo" style="margin-top:10px">O que vai fazer<input id="cronoDesc" placeholder="Ex.: estudo do caso, audiência"></label><label class="campo">Processo<select id="cronoProc" class="caixa">${A.opcoesProcesso()}</select></label><button class="btn forte cheio" data-acao="iniciarCrono">Iniciar</button>`}</section>
        <section class="cartao"><h2>Faturar horas</h2><p class="mini suave">Junta as horas cobráveis ainda não faturadas de um cliente e cria o lançamento a receber no Financeiro.</p><select class="caixa" id="fatCli">${A.opcoesCliente()}</select><button class="btn contorno cheio" style="margin-top:8px" data-acao="faturarHoras">Faturar</button></section>
      </aside></div>`;
  };
  A.ACOES.mesHoras = (b) => { A.S.mesHoras = A.somarMesIso((A.S.mesHoras || N.hoje().slice(0, 7)) + "-01", Number(b.dataset.d)).slice(0, 7); A.render(); };
  A.ACOES.iniciarCrono = () => { localStorage.setItem("rmd_jur_crono", JSON.stringify({ inicio: Date.now(), descricao: $("#cronoDesc").value, processoId: $("#cronoProc").value })); A.render(); };
  A.ACOES.pararCrono = () => {
    const c = crono(); if (!c) return; localStorage.removeItem("rmd_jur_crono"); clearInterval(tCrono);
    const p = A.doc("processo", c.processoId);
    abrirHora({ descricao: c.descricao, processoId: c.processoId, clienteId: p ? p.clienteId : "", minutos: Math.max(1, Math.round((Date.now() - c.inicio) / 60000)), data: N.hoje() });
  };
  function abrirHora(h) {
    h = Object.assign({ data: N.hoje(), minutos: 60, responsavel: (A.S.usuario || {}).nome, cobravel: true, valorHora: (A.aj().valorHora || 0) }, h);
    A.janela(`<h2>${h.id ? "Editar horas" : "Lançar horas"}</h2><form id="fHora"><label class="campo">O que foi feito<input name="descricao" value="${esc(h.descricao || "")}" required></label>
      <div class="campos-2"><label class="campo">Data<input type="date" name="data" value="${esc(h.data)}" required></label><label class="campo">Tempo (horas:minutos)<input name="tempo" value="${fmtDur(h.minutos).replace("h", ":")}" placeholder="1:30" required></label></div>
      <div class="campos-2"><label class="campo">Processo<select name="processoId">${A.opcoesProcesso(h.processoId)}</select></label><label class="campo">Cliente<select name="clienteId">${A.opcoesCliente(h.clienteId)}</select></label></div>
      <div class="campos-2"><label class="campo">Responsável<input name="responsavel" value="${esc(h.responsavel || "")}"></label><label class="campo">Valor da hora (R$)<input name="valorHora" inputmode="decimal" value="${h.valorHora ? String(h.valorHora).replace(".", ",") : ""}"></label></div>
      <label class="marcar"><input type="checkbox" name="cobravel" ${h.cobravel ? "checked" : ""}> Hora cobrável do cliente</label>
      <div class="linha-btns" style="margin-top:8px"><button class="btn forte">Salvar</button>${h.id ? '<button type="button" class="btn perigo" id="hApagar">Apagar</button>' : ""}</div></form>`, (f) => {
      f.querySelector("#fHora").onsubmit = (ev) => {
        ev.preventDefault(); const d = Object.fromEntries(new FormData(ev.target).entries());
        const m = String(d.tempo).match(/^(\d{1,3})(?:[:h,.](\d{1,2}))?$/); if (!m) { A.aviso("Tempo no formato 1:30"); return; }
        const vh = N.lerDinheiro(d.valorHora);
        if (vh && !A.aj().valorHora && A.S.usuario && A.S.usuario.papel === "dono") A.salvarAjustes({ valorHora: vh });
        A.salvar("hora", Object.assign(h, { descricao: d.descricao, data: d.data, minutos: Number(m[1]) * 60 + Number(m[2] || 0), processoId: d.processoId, clienteId: d.clienteId, responsavel: d.responsavel, valorHora: vh, cobravel: !!d.cobravel }));
        A.fecharJanela(); A.render();
      };
      const ap = f.querySelector("#hApagar"); if (ap) ap.onclick = () => { A.apagar("hora", h.id); A.fecharJanela(); A.render(); };
    });
  }
  A.ACOES.novaHora = (b) => abrirHora({ processoId: b && b.dataset ? b.dataset.proc || "" : "" });
  A.ACOES.editarHora = (b) => abrirHora(A.doc("hora", b.dataset.id));
  A.ACOES.faturarHoras = async () => {
    const cli = $("#fatCli").value; if (!cli) { A.aviso("Escolha o cliente."); return; }
    const l = A.lista("hora").filter((h) => h.clienteId === cli && h.cobravel && !h.faturado);
    if (!l.length) { A.aviso("Este cliente não tem horas a faturar."); return; }
    const total = Math.round(l.reduce((s, h) => s + (h.minutos / 60) * (h.valorHora || 0), 0) * 100) / 100;
    if (!total) { A.aviso("As horas estão sem valor da hora."); return; }
    if (!(await A.confirmar(`Faturar ${fmtDur(l.reduce((s, h) => s + h.minutos, 0))} = ${N.dinheiro(total)} para ${A.nomeCliente(cli)}?`, "Faturar"))) return;
    const f = A.salvar("financeiro", { natureza: "receber", descricao: "Honorários por hora (" + l.length + " lançamento(s))", valor: total, vencimento: N.somarDias(N.hoje(), 10), clienteId: cli, categoria: "Honorários por hora", pago: false });
    l.forEach((h) => { h.faturado = true; h.faturaId = f.id; A.salvar("hora", h); });
    A.aviso("Lançado no Financeiro."); A.render();
  };

  // ================================================================ RELATÓRIOS
  A.TELAS.relatorios = function () {
    const hoje = N.hoje(), ano = (A.S.anoRel || hoje.slice(0, 4));
    const procs = A.lista("processo"), cli = A.lista("cliente"), fin = A.lista("financeiro"), pz = A.lista("prazo");
    const meses = Array.from({ length: 12 }, (_, i) => ano + "-" + String(i + 1).padStart(2, "0"));
    const rec = meses.map((m) => fin.filter((f) => f.natureza === "receber" && f.pago && (f.pagoEm || "").slice(0, 7) === m).reduce((s, f) => s + Number(f.valor || 0), 0));
    const des = meses.map((m) => fin.filter((f) => f.natureza === "pagar" && (f.vencimento || "").slice(0, 7) === m).reduce((s, f) => s + Number(f.valor || 0), 0));
    const max = Math.max(1, ...rec, ...des);
    const porArea = {}; procs.filter((p) => p.status !== "arquivado").forEach((p) => { porArea[p.area || "Sem área"] = (porArea[p.area || "Sem área"] || 0) + 1; });
    const leads = cli.filter((c) => c.status === "lead" || c.etapaLead), fech = cli.filter((c) => c.etapaLead === "fechado" || (c.status === "cliente" && c.origem && c.etapaLead)).length;
    const cumpridos = pz.filter((z) => z.feito), noPrazo = cumpridos.filter((z) => (z.feitoEm || "").slice(0, 10) <= z.vencimento).length;
    const porResp = {}; pz.filter((z) => !z.feito).forEach((z) => { porResp[z.responsavel || "—"] = (porResp[z.responsavel || "—"] || 0) + 1; });
    const origens = {}; cli.forEach((c) => { if (c.origem) origens[c.origem] = (origens[c.origem] || 0) + 1; });
    const barra = (v, cor) => `<div style="flex:1;height:${Math.max(2, Math.round((v / max) * 120))}px;background:${cor};border-radius:6px 6px 2px 2px" title="${N.dinheiro(v)}"></div>`;
    const tabela = (obj) => Object.entries(obj).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<tr><td>${esc(k)}</td><td style="text-align:right"><b>${v}</b></td></tr>`).join("") || '<tr><td class="suave">—</td></tr>';
    return A.topo("Relatórios", null, `<button class="btn" data-acao="imprimirRel">Imprimir / PDF</button>`) +
      `<div class="linha-btns" style="margin-bottom:12px"><button class="btn peq" data-acao="anoRel" data-d="-1">‹</button><b>${ano}</b><button class="btn peq" data-acao="anoRel" data-d="1">›</button></div>
      <section class="grade-4"><div class="kpi"><div class="suave">Processos ativos</div><div class="numero-grande">${procs.filter((p) => p.status !== "arquivado").length}</div></div><div class="kpi"><div class="suave">Clientes</div><div class="numero-grande">${cli.filter((c) => c.status !== "lead").length}</div></div><div class="kpi"><div class="suave">Recebido no ano</div><div class="numero-grande ok">${N.dinheiro(rec.reduce((a, b) => a + b, 0))}</div></div><div class="kpi"><div class="suave">Prazos cumpridos no prazo</div><div class="numero-grande">${cumpridos.length ? Math.round((noPrazo / cumpridos.length) * 100) + "%" : "—"}</div><div class="mini fraco">${noPrazo} de ${cumpridos.length}</div></div></section>
      <section class="cartao" style="margin-top:16px" id="relGrafico"><h2>Recebido × despesas por mês</h2><div style="display:grid;grid-template-columns:repeat(12,1fr);gap:6px;align-items:end;height:140px">${meses.map((m, i) => `<div style="display:flex;gap:2px;align-items:end;height:100%">${barra(rec[i], "var(--acento)")}${barra(des[i], "var(--perigo)")}</div>`).join("")}</div>
        <div style="display:grid;grid-template-columns:repeat(12,1fr);gap:6px" class="mini fraco">${N.MESES.map((m) => `<span style="text-align:center">${m.slice(0, 3)}</span>`).join("")}</div><p class="mini suave"><span style="color:var(--acento)">■</span> recebido &nbsp; <span style="color:var(--perigo)">■</span> despesas</p></section>
      <div class="colunas" style="margin-top:16px"><div class="larga"><section class="cartao"><h2>Processos por área</h2><table class="tabela"><tbody>${tabela(porArea)}</tbody></table></section>
        <section class="cartao"><h2>Prazos em aberto por responsável</h2><table class="tabela"><tbody>${tabela(porResp)}</tbody></table></section></div>
      <aside class="estreita"><section class="cartao"><h2>Captação</h2><p>Contatos: <b>${leads.length}</b> · viraram cliente: <b>${fech}</b>${leads.length ? " (" + Math.round((fech / leads.length) * 100) + "%)" : ""}</p><h3>De onde vieram</h3><table class="tabela"><tbody>${tabela(origens)}</tbody></table></section>
        <section class="cartao"><h2>Inadimplência</h2><p>${N.dinheiro(fin.filter((f) => f.natureza === "receber" && !f.pago && f.vencimento < hoje).reduce((s, f) => s + Number(f.valor || 0), 0))} em atraso</p></section></aside></div>`;
  };
  A.ACOES.anoRel = (b) => { A.S.anoRel = String(Number(A.S.anoRel || N.hoje().slice(0, 4)) + Number(b.dataset.d)); A.render(); };
  A.ACOES.imprimirRel = () => { const el = $(".principal"); A.imprimir(A.cabecalhoDoc() + `<h2>Relatório ${esc(A.S.anoRel || N.hoje().slice(0, 4))}</h2>` + Array.from(el.querySelectorAll(".kpi, .cartao")).map((c) => `<div style="margin-bottom:10px">${c.innerText.replace(/\n/g, "<br>")}</div>`).join("")); };

  // ================================================================ MEUS MODELOS (com campos automáticos)
  const CAMPOS = [["{cliente}", "nome do cliente"], ["{cliente_qualificacao}", "qualificação completa"], ["{cliente_cpf}", "CPF/CNPJ"], ["{cliente_endereco}", "endereço"], ["{processo}", "número do processo"], ["{vara}", "órgão julgador"], ["{parte_contraria}", "parte contrária"], ["{escritorio}", "nome do escritório"], ["{advogado}", "linha da OAB"], ["{cidade}", "cidade"], ["{data_extenso}", "data de hoje por extenso"]];
  A.preencherModelo = function (texto, cli, proc) {
    const e = A.aj().empresa || {}; cli = cli || {}; proc = proc || {};
    const qual = [cli.nome ? cli.nome.toUpperCase() : "", cli.qualificacao, cli.rg ? "RG " + cli.rg : "", cli.doc ? "inscrito(a) no CPF/CNPJ " + cli.doc : "", cli.endereco ? "residente em " + cli.endereco : ""].filter(Boolean).join(", ");
    const m = { cliente: cli.nome || "[CLIENTE]", cliente_qualificacao: qual || "[QUALIFICAÇÃO]", cliente_cpf: cli.doc || "[CPF]", cliente_endereco: cli.endereco || "[ENDEREÇO]", processo: proc.numero || "[PROCESSO]", vara: proc.orgao || "[VARA]", parte_contraria: proc.parteContraria || "[PARTE CONTRÁRIA]", escritorio: e.nome || "[ESCRITÓRIO]", advogado: e.oabTexto || e.nome || "[ADVOGADO]", cidade: (e.cidade || "Aracaju/SE").split("/")[0], data_extenso: N.porExtensoData(N.hoje()) };
    return String(texto || "").replace(/\{(\w+)\}/g, (x, k) => (k in m ? m[k] : x));
  };
  A.TELAS.modelos = function () {
    const l = A.lista("modelo").sort((a, b) => a.nome.localeCompare(b.nome));
    return A.topo("Meus modelos", "#pecas", `<button class="btn forte" data-acao="novoModelo">+ Novo modelo</button>`) +
      `<div class="colunas"><div class="larga"><div class="lista">${l.map((m) => `<div class="item"><div class="meio"><b>${esc(m.nome)}</b><div class="mini">${esc(m.categoria || "")} · ${String(m.texto || "").length} caracteres</div></div><div class="linha-btns"><button class="btn peq forte" data-acao="usarModelo" data-id="${m.id}">Usar</button><button class="btn peq" data-acao="editarModelo" data-id="${m.id}">Editar</button></div></div>`).join("") || '<div class="vazio">Nenhum modelo seu ainda. Crie um, ou abra uma peça pronta e toque em "Salvar como modelo".</div>'}</div></div>
      <aside class="estreita"><section class="cartao"><h2>Campos automáticos</h2><p class="mini suave">Escreva estes códigos no modelo e o sistema troca pelos dados do cliente e do processo:</p><table class="tabela mini"><tbody>${CAMPOS.map((c) => `<tr><td><code>${c[0]}</code></td><td>${c[1]}</td></tr>`).join("")}</tbody></table></section></aside></div>`;
  };
  function abrirModelo(m) {
    A.janela(`<h2>${m.id ? "Editar modelo" : "Novo modelo"}</h2><form id="fMod"><div class="campos-2"><label class="campo">Nome<input name="nome" value="${esc(m.nome || "")}" required></label><label class="campo">Categoria<input name="categoria" value="${esc(m.categoria || "")}" placeholder="Família, Trabalhista…"></label></div>
      <label class="campo">Texto (use os campos automáticos, ex.: {cliente})<textarea class="caixa peca-texto" name="texto" style="min-height:300px" required>${esc(m.texto || "")}</textarea></label>
      <div class="linha-btns"><button class="btn forte">Salvar</button>${m.id ? '<button type="button" class="btn perigo" id="mApagar">Apagar</button>' : ""}</div></form>`, (f) => {
      f.querySelector("#fMod").onsubmit = (ev) => { ev.preventDefault(); A.salvar("modelo", Object.assign(m, Object.fromEntries(new FormData(ev.target).entries()))); A.fecharJanela(); A.render(); };
      const ap = f.querySelector("#mApagar"); if (ap) ap.onclick = () => { A.apagar("modelo", m.id); A.fecharJanela(); A.render(); };
    });
  }
  A.ACOES.novoModelo = () => abrirModelo({});
  A.ACOES.editarModelo = (b) => abrirModelo(A.doc("modelo", b.dataset.id));
  A.ACOES.usarModelo = (b) => {
    const m = A.doc("modelo", b.dataset.id);
    A.janela(`<h2>${esc(m.nome)}</h2><label class="campo">Cliente<select class="caixa" id="umCli">${A.opcoesCliente()}</select></label><label class="campo">Processo<select class="caixa" id="umProc">${A.opcoesProcesso()}</select></label><button class="btn forte cheio" id="umOk" style="margin-top:8px">Criar documento</button>`, (f) => {
      f.querySelector("#umProc").onchange = (ev) => { const p = A.doc("processo", ev.target.value); if (p && p.clienteId) f.querySelector("#umCli").value = p.clienteId; };
      f.querySelector("#umOk").onclick = () => {
        const cli = A.doc("cliente", f.querySelector("#umCli").value), proc = A.doc("processo", f.querySelector("#umProc").value);
        const x = A.salvar("peca", { titulo: m.nome + (cli ? " · " + cli.nome : ""), modelo: m.nome, clienteId: cli ? cli.id : "", processoId: proc ? proc.id : "", texto: A.preencherModelo(m.texto, cli, proc) });
        A.fecharJanela(); location.hash = "#peca/" + x.id;
      };
    });
  };
  A.ACOES.salvarComoModelo = (b) => {
    const x = A.doc("peca", b.dataset.id); const c = A.doc("cliente", x.clienteId) || {}, p = A.doc("processo", x.processoId) || {};
    let t = String(($("#pecaTexto") || {}).value || x.texto || "");
    // troca os dados deste cliente pelos campos automáticos
    [[c.nome && c.nome.toUpperCase(), "{cliente}"], [c.nome, "{cliente}"], [c.doc, "{cliente_cpf}"], [c.endereco, "{cliente_endereco}"], [p.numero, "{processo}"], [p.parteContraria, "{parte_contraria}"], [p.orgao, "{vara}"]].forEach(([v, k]) => { if (v && v.length > 3) t = t.split(v).join(k); });
    abrirModelo({ nome: x.modelo || x.titulo, texto: t });
  };

  // ================================================================ PESQUISA DE JURISPRUDÊNCIA (fontes oficiais)
  A.FONTES_JURIS = [
    ["STF", "https://jurisprudencia.stf.jus.br/pages/search?base=acordaos&queryString="], ["STJ", "https://scon.stj.jus.br/SCON/pesquisar.jsp?livre="],
    ["TST", "https://jurisprudencia.tst.jus.br/?q="], ["TJSE", "https://www.tjse.jus.br/portal/consultas/jurisprudencia?q="],
    ["TRF5", "https://juliapesquisa.trf5.jus.br/julia-pesquisa/#consulta?q="], ["Planalto (leis)", "https://www.google.com/search?q=site%3Aplanalto.gov.br+"],
  ];
  A.blocoJuris = (termo) => `<section class="cartao"><h2>${A.ico("balanca")} Pesquisar jurisprudência</h2><p class="mini suave">Abre a pesquisa oficial do tribunal. Use para conferir as citações marcadas [CONFERIR].</p>
    <form data-form="juris" style="display:flex;gap:8px"><input class="caixa" name="q" value="${esc(termo || "")}" placeholder="Ex.: negativação indevida dano moral" required><button class="btn">Ir</button></form>
    <div class="linha-btns" id="jurisFontes" style="margin-top:8px">${A.FONTES_JURIS.map((f, i) => `<label class="marcar" style="margin:0"><input type="radio" name="fonteJ" value="${i}" ${i === 1 ? "checked" : ""}> ${f[0]}</label>`).join("")}</div></section>`;
  A.FORMS.juris = (f, d) => { const i = Number((document.querySelector('input[name="fonteJ"]:checked') || {}).value || 1); window.open(A.FONTES_JURIS[i][1] + encodeURIComponent(d.q), "_blank", "noopener"); };

  // ================================================================ AVISOS NO APARELHO (prazos do dia)
  A.ACOES.ligarAvisos = async () => {
    if (!("Notification" in window)) { A.aviso("Este navegador não mostra avisos."); return; }
    const r = await Notification.requestPermission();
    localStorage.setItem("rmd_jur_avisos", r === "granted" ? "1" : "0");
    A.aviso(r === "granted" ? "Avisos ligados neste aparelho." : "Os avisos ficaram bloqueados no navegador.");
    if (r === "granted") { localStorage.removeItem("rmd_jur_aviso_dia"); A.avisarDia(); }
    A.render();
  };
  A.avisarDia = async function () {
    if (localStorage.getItem("rmd_jur_avisos") !== "1" || !("Notification" in window) || Notification.permission !== "granted") return;
    const hoje = N.hoje(); if (localStorage.getItem("rmd_jur_aviso_dia") === hoje) return;
    const pz = A.lista("prazo").filter((z) => !z.feito && z.vencimento && z.vencimento <= N.somarDias(hoje, 1));
    const aud = A.lista("compromisso").filter((c) => (c.inicio || "").slice(0, 10) === hoje);
    const intim = A.lista("intimacao").filter((i) => !i.lida && !i.cancelada).length;
    if (!pz.length && !aud.length && !intim) return;
    localStorage.setItem("rmd_jur_aviso_dia", hoje);
    const txt = [pz.length ? pz.length + " prazo(s) vencendo hoje/amanhã" : "", aud.length ? aud.length + " compromisso(s) hoje" : "", intim ? intim + " intimação(ões) nova(s)" : ""].filter(Boolean).join(" · ");
    try { const reg = await navigator.serviceWorker.getRegistration(); const op = { body: txt, icon: "icones/icone-192.png", badge: "icones/icone-192.png", tag: "rmd-jur-dia" }; if (reg) reg.showNotification(A.nomeApp(), op); else new Notification(A.nomeApp(), op); } catch (e) { /* sem aviso */ }
  };
})();
