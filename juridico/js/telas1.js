/* RMD Jurídico — telas: Radar do dia, Processos, Intimações (DJEN), Prazos e as rotinas automáticas (DataJud e DJEN). */
(function () {
  "use strict";
  const A = window.APP, N = window.RJ, esc = A.esc, $ = A.$;
  const nomeCliente = (id) => { const c = A.doc("cliente", id); return c ? c.nome : ""; };
  A.nomeCliente = nomeCliente;
  const procTitulo = (p) => (p ? p.titulo || p.numero || "Processo" : "");
  A.procTitulo = procTitulo;
  const opcoesProcesso = (sel) => '<option value="">— nenhum —</option>' + A.lista("processo").sort((a, b) => procTitulo(a).localeCompare(procTitulo(b))).map((p) => `<option value="${p.id}" ${p.id === sel ? "selected" : ""}>${esc(procTitulo(p))}${p.numero ? " · " + esc(p.numero) : ""}</option>`).join("");
  const opcoesCliente = (sel) => '<option value="">— nenhum —</option>' + A.lista("cliente").sort((a, b) => a.nome.localeCompare(b.nome)).map((c) => `<option value="${c.id}" ${c.id === sel ? "selected" : ""}>${esc(c.nome)}</option>`).join("");
  A.opcoesProcesso = opcoesProcesso; A.opcoesCliente = opcoesCliente;
  const opcoesPessoa = (sel) => { const nomes = new Set([(A.S.usuario || {}).nome].concat(A.lista("tarefa").map((t) => t.responsavel)).concat(A.lista("prazo").map((t) => t.responsavel)).filter(Boolean)); return '<option value="">—</option>' + Array.from(nomes).map((n) => `<option ${n === sel ? "selected" : ""}>${esc(n)}</option>`).join(""); };
  A.opcoesPessoa = opcoesPessoa;
  const limites = () => ({ prazo_dias_media: (A.aj().dev || {}).prazoMedia || 3 });

  // ================================================================ RADAR DO DIA
  A.itensRadar = function () {
    const hoje = N.hoje(), it = [];
    A.lista("prazo").filter((p) => !p.feito && p.vencimento).forEach((p) => it.push({ tipo: "prazo", vencimento: p.vencimento, titulo: p.descricao, sub: procTitulo(A.doc("processo", p.processoId)), link: "#prazos/" + p.id, id: p.id }));
    A.lista("intimacao").filter((i) => !i.lida && !i.cancelada).forEach((i) => it.push({ tipo: "intimacao", detectada: i.detectada || i.criado, publicacao: i.data_publicacao, titulo: (i.tipo_comunicacao || "Intimação") + (i.tipo_documento ? " · " + i.tipo_documento : ""), sub: i.numero_cnj + " · " + (i.sigla_tribunal || ""), link: "#intimacoes/" + i.id }));
    A.lista("tarefa").filter((t) => t.coluna !== "feito").forEach((t) => it.push({ tipo: "tarefa", vencimento: t.vencimento, titulo: t.titulo, sub: t.responsavel || "", link: "#tarefas" }));
    A.lista("compromisso").forEach((c) => it.push({ tipo: "compromisso", inicio: c.inicio, titulo: c.titulo, sub: (c.local || "") + (c.link ? " · on-line" : ""), link: "#agenda" }));
    if (A.modAtivo("financeiro")) A.lista("financeiro").filter((f) => f.natureza === "receber" && !f.pago && f.vencimento).forEach((f) => it.push({ tipo: "cobranca", vencimento: f.vencimento, titulo: f.descricao + " · " + N.dinheiro(f.valor), sub: nomeCliente(f.clienteId), link: "#financeiro" }));
    A.lista("mensagem").filter((m) => m.de === "cliente" && !m.lida).forEach((m) => it.push({ tipo: "mensagem", em: m.em, titulo: nomeCliente(m.clienteId) + " escreveu", sub: String(m.texto || "").slice(0, 90), link: "#atendimento" }));
    A.lista("processo").filter((p) => p.novosMovs > 0 && p.status !== "arquivado").forEach((p) => it.push({ tipo: "movimentacao", relevante: !!p.novoRelevante, nomeTipo: p.novoRelevante || "andamento", quando: p.ultimaConsulta, titulo: procTitulo(p), sub: p.novosMovs + " andamento(s) novo(s) no DataJud", link: "#processo/" + p.id }));
    A.conferencias().forEach((c) => it.push(Object.assign({ tipo: "conferencia" }, c)));
    return N.ordenarRadar(it, hoje, limites());
  };
  // DUPLA CHECAGEM DE PRAZOS: o que apareceu numa fonte e não virou prazo
  A.conferencias = function () {
    const out = [], prazos = A.lista("prazo");
    A.lista("intimacao").filter((i) => !i.cancelada && !i.prazoId && !i.semPrazo && (!i.lida || i.precisaPrazo)).forEach((i) => {
      out.push({ motivo: "intimação do DJEN ainda sem prazo cadastrado", quando: i.detectada || i.criado, titulo: (i.tipo_comunicacao || "Intimação") + " · " + N.dataBr(i.data_disponibilizacao), sub: i.numero_cnj, link: "#intimacoes/" + i.id });
    });
    A.lista("processo").filter((p) => p.status !== "arquivado").forEach((p) => {
      const pend = (p.movimentos || []).filter((m) => m.sugestao && !m.tratado && m.data_hora > (p.vistoDesde || "0"));
      pend.slice(-1).forEach((m) => {
        const temIntim = A.lista("intimacao").some((i) => N.soDigitos(i.numero_cnj) === N.soDigitos(p.numero) && (i.data_disponibilizacao || "") >= m.data_hora.slice(0, 10));
        const temPrazo = prazos.some((z) => z.processoId === p.id && (z.criado || "") >= m.data_hora.slice(0, 10));
        if (!temPrazo) out.push({ motivo: temIntim ? "o DataJud e o DJEN mostram ato novo e não há prazo" : "andamento no DataJud sem intimação no DJEN e sem prazo: confira", quando: m.data_hora, titulo: procTitulo(p) + " · " + m.nome, sub: p.numero, link: "#processo/" + p.id });
      });
    });
    return out;
  };
  A.TELAS.radar = function () {
    const hoje = N.hoje(), itens = A.itensRadar(), u = A.S.usuario || {};
    const prazosHoje = A.lista("prazo").filter((p) => !p.feito && p.vencimento && p.vencimento <= hoje).length;
    const aud = A.lista("compromisso").filter((c) => (c.inicio || "").slice(0, 10) === hoje);
    const intim = A.lista("intimacao").filter((i) => !i.lida && !i.cancelada).length;
    const movs = A.lista("processo").reduce((s, p) => s + (p.novosMovs || 0), 0);
    const mes = hoje.slice(0, 7), fin = A.lista("financeiro").filter((f) => f.natureza === "receber");
    const recebido = fin.filter((f) => f.pago && (f.pagoEm || "").slice(0, 7) === mes).reduce((s, f) => s + Number(f.valor || 0), 0);
    const aReceber = fin.filter((f) => !f.pago && (f.vencimento || "").slice(0, 7) === mes).reduce((s, f) => s + Number(f.valor || 0), 0);
    const atrasado = fin.filter((f) => !f.pago && f.vencimento && f.vencimento < hoje).reduce((s, f) => s + Number(f.valor || 0), 0);
    const saud = new Date().getHours() < 12 ? "Bom dia" : new Date().getHours() < 18 ? "Boa tarde" : "Boa noite";
    const cor = { critica: "var(--perigo)", alta: "var(--aviso)", media: "var(--acento)", baixa: "var(--ok)" };
    const linha = (x) => `<a class="item ${x.urgencia}" href="${x.link}"><div class="quando"><b style="color:${cor[x.urgencia]}">${x.tipo === "prazo" ? (N.diasEntre(hoje, x.vencimento) <= 0 ? "HOJE" : N.diasEntre(hoje, x.vencimento) + "d") : x.tipo === "compromisso" ? N.horaDe(x.inicio) : esc(N.NOME_NIVEL[x.urgencia])}</b><span>${esc({ prazo: "prazo", intimacao: "intimação", tarefa: "tarefa", compromisso: "agenda", cobranca: "cobrança", mensagem: "portal", movimentacao: "DataJud", conferencia: "conferir" }[x.tipo] || "")}</span></div>
      <div class="meio"><b>${esc(x.titulo)}</b><div class="mini">${esc(x.motivo)}${x.sub ? " · " + esc(x.sub) : ""}</div></div></a>`;
    const conf = itens.filter((x) => x.tipo === "conferencia");
    return A.topo(saud + ", " + (/^(dr|dra)\.?$/i.test((u.nome || "").split(" ")[0]) ? (u.nome || "").split(" ").slice(0, 2).join(" ") : (u.nome || "").split(" ")[0]), null, `<a class="btn forte" href="#processos/novo">+ Novo processo</a>`) +
      `<p class="suave" style="margin-top:-8px">${esc(N.dataExtenso(hoje))} · ${esc((A.aj().empresa || {}).cidade || "")}</p>
      <section class="grade-4" aria-label="Resumo">
        <a class="kpi" href="#prazos"><div class="suave">Prazos vencendo hoje</div><div class="numero-grande" style="color:${prazosHoje ? "var(--perigo)" : "inherit"}">${prazosHoje}</div><div class="mini fraco">contados em dias úteis</div></a>
        <a class="kpi" href="#agenda"><div class="suave">Audiências e compromissos hoje</div><div class="numero-grande">${aud.length}</div><div class="mini fraco">${aud[0] ? "próximo às " + N.horaDe(aud[0].inicio) : "agenda livre"}</div></a>
        <a class="kpi" href="#intimacoes"><div class="suave">Intimações novas (DJEN)</div><div class="numero-grande" style="color:var(--acento)">${intim}</div><div class="mini fraco">${(A.aj().empresa || {}).oabs && A.aj().empresa.oabs.length ? "busca automática ligada" : "cadastre a OAB em Ajustes"}</div></a>
        <a class="kpi" href="#processos"><div class="suave">Andamentos novos (DataJud)</div><div class="numero-grande">${movs}</div><div class="mini fraco">${A.lista("processo").length} processos acompanhados</div></a>
      </section>
      <div class="colunas" style="margin-top:16px"><div class="larga">
        ${conf.length ? `<section class="cartao" style="border-color:color-mix(in srgb,var(--aviso) 50%,transparent)"><h2>${A.ico("escudo")} Conferência de prazos</h2><p class="mini suave">Dupla checagem: o sistema compara o DataJud com as intimações do DJEN e avisa o que ainda não virou prazo.</p><div class="lista">${conf.slice(0, 6).map(linha).join("")}</div></section>` : ""}
        <section class="cartao"><h2>Por ordem de urgência</h2><div class="lista">${itens.filter((x) => x.tipo !== "conferencia").slice(0, 30).map(linha).join("") || '<div class="vazio">Nada pendente. Bom trabalho!</div>'}</div></section>
      </div><aside class="estreita">
        ${A.modAtivo("assistente") ? `<section class="cartao ia"><div class="rotulo-ia">${A.ico("ia")} Assistente RMD · resumo do dia</div><div id="resumoDia" class="texto-ia" style="margin-top:10px">${A.S.resumoDia && A.S.resumoDia.dia === hoje ? esc(A.S.resumoDia.texto) : '<span class="suave">Toque para a IA ler o seu dia e dizer por onde começar.</span>'}</div><button class="btn contorno peq" style="margin-top:10px" data-acao="resumoDia">${A.S.resumoDia && A.S.resumoDia.dia === hoje ? "Atualizar" : "Gerar resumo do dia"}</button><p class="mini fraco" style="margin-top:8px">Sempre conferido pelo advogado antes de agir.</p></section>` : ""}
        <section class="cartao"><h2>Agenda de hoje</h2>${aud.sort((a, b) => a.inicio.localeCompare(b.inicio)).map((c) => `<div style="display:flex;gap:12px;margin-bottom:8px"><b style="color:var(--acento);min-width:48px">${N.horaDe(c.inicio)}</b><span>${esc(c.titulo)}${c.local ? '<br><span class="mini suave">' + esc(c.local) + "</span>" : ""}</span></div>`).join("") || '<p class="suave">Nada marcado para hoje.</p>'}<a class="btn peq" href="#agenda">Abrir agenda</a></section>
        ${A.modAtivo("financeiro") ? `<section class="cartao"><h2>Honorários do mês</h2><div style="display:flex;justify-content:space-between"><span class="suave">Recebido</span><b class="ok">${N.dinheiro(recebido)}</b></div><div style="display:flex;justify-content:space-between;margin-top:6px"><span class="suave">A receber</span><b class="aviso-t">${N.dinheiro(aReceber)}</b></div><div style="display:flex;justify-content:space-between;margin-top:6px"><span class="suave">Atrasado</span><b class="perigo-t">${N.dinheiro(atrasado)}</b></div></section>` : ""}
        <nav class="menu-celular" aria-label="Menu">${[["#processos", "Processos", A.lista("processo").length], ["#intimacoes", "Intimações", intim ? intim + " novas" : ""], ["#prazos", "Prazos", prazosHoje ? prazosHoje + " hoje" : ""], ["#agenda", "Agenda", ""], ["#tarefas", "Tarefas", ""], ["#clientes", "Clientes e contatos", ""], ["#atendimento", "Atendimento e triagem", ""], ["#pecas", "Peças com IA", ""], ["#calculos", "Cálculos", ""], ["#documentos", "Documentos", ""], ["#financeiro", "Financeiro", ""], ["#horas", "Controle de horas", ""], ["#relatorios", "Relatórios", ""], ["#gravacoes", "Gravações", ""], ["#assistente", "Assistente IA", ""], ["#equipe", "Equipe", ""], ["#ajustes", "Ajustes e aparência", ""]].filter((m) => { const k = m[0].slice(1); return ["equipe", "ajustes"].indexOf(k) >= 0 || A.modAtivo(k); }).map((m) => `<a href="${m[0]}">${m[1]} <span class="fraco">${m[2] || "›"}</span></a>`).join("")}</nav>
      </aside></div>`;
  };
  A.ACOES.resumoDia = (b) => A.ocupado(b, async () => {
    const it = A.itensRadar().slice(0, 40).map((x) => `- [${N.NOME_NIVEL[x.urgencia]}] ${x.titulo} (${x.motivo}${x.sub ? "; " + x.sub : ""})`).join("\n");
    const r = await A.nuvem("ia", { tarefa: "dia", texto: "Hoje é " + N.dataExtenso(N.hoje()) + ".\nItens do dia:\n" + (it || "(nenhum)") });
    A.S.resumoDia = { dia: N.hoje(), texto: r.texto }; A.persistir(); A.render();
  });

  // ================================================================ PROCESSOS
  A.TELAS.processos = function (sub) {
    if (sub === "novo") return telaNovoProcesso();
    const filtro = A.S.filtroProc || "ativos";
    let l = A.lista("processo");
    if (filtro === "ativos") l = l.filter((p) => p.status !== "arquivado"); else if (filtro === "arquivados") l = l.filter((p) => p.status === "arquivado"); else if (filtro === "novidades") l = l.filter((p) => p.novosMovs > 0);
    l.sort((a, b) => (b.novosMovs || 0) - (a.novosMovs || 0) || String(b.ultimoMov || "").localeCompare(String(a.ultimoMov || "")));
    return A.topo("Processos", null, `${A.modAtivo("datajud") ? '<button class="btn contorno" data-acao="consultarTodos">Consultar todos no DataJud</button>' : ""}<a class="btn forte" href="#processos/novo">+ Novo processo</a>`) +
      `<div class="abas">${[["ativos", "Ativos"], ["novidades", "Com novidade"], ["arquivados", "Arquivados"], ["todos", "Todos"]].map((x) => `<button data-acao="filtroProc" data-f="${x[0]}" class="${filtro === x[0] ? "ativo" : ""}">${x[1]}</button>`).join("")}</div>
      <div class="lista">${l.map((p) => `<a class="item" href="#processo/${p.id}"><div class="meio"><b>${esc(procTitulo(p))} ${p.sigilo ? '<span class="etiqueta">segredo</span>' : ""} ${p.novosMovs ? `<span class="etiqueta azul">${p.novosMovs} novo(s)</span>` : ""}</b>
        <div class="mini">${esc(p.numero || "sem número")} · ${esc(p.tribunalNome || "")}${p.classe ? " · " + esc(p.classe) : ""}${p.clienteId ? " · " + esc(nomeCliente(p.clienteId)) : ""}</div>
        <div class="mini fraco">${p.ultimoMov ? "último andamento: " + esc(p.ultimoMovNome || "") + " em " + N.dataBr(p.ultimoMov.slice(0, 10)) : "ainda não consultado"}</div></div><span class="fraco">›</span></a>`).join("") || '<div class="vazio">Nenhum processo aqui. Toque em "Novo processo" e digite o número CNJ: o sistema busca o resto no DataJud.</div>'}</div>`;
  };
  A.ACOES.filtroProc = (b) => { A.S.filtroProc = b.dataset.f; A.render(); };
  function telaNovoProcesso() {
    return A.topo("Novo processo", "#processos") + `<form class="cartao" data-form="novoProcesso" style="max-width:760px">
      <label class="campo">Número do processo (CNJ)<input name="numero" id="npNumero" inputmode="numeric" placeholder="0000000-00.0000.0.00.0000" autocomplete="off"></label>
      <p id="npInfo" class="mini suave" style="margin-top:-6px"></p>
      <label class="campo">Título (como você chama o caso)<input name="titulo" placeholder="Ex.: Maria Souza × Banco Alfa"></label>
      <div class="campos-2"><label class="campo">Cliente<select name="clienteId">${opcoesCliente()}</select></label><label class="campo">Posição do cliente<select name="polo"><option value="ativo">Autor / requerente</option><option value="passivo">Réu / requerido</option><option value="outro">Outro</option></select></label></div>
      <div class="campos-2"><label class="campo">Parte contrária<input name="parteContraria"></label><label class="campo">Área<select name="area">${["Cível", "Consumidor", "Família", "Trabalhista", "Previdenciário", "Tributário", "Criminal", "Empresarial", "Administrativo", "Outro"].map((x) => `<option>${x}</option>`).join("")}</select></label></div>
      <div class="campos-2"><label class="campo">Valor da causa<input name="valorCausa" inputmode="decimal"></label><label class="campo">Advogado responsável<select name="responsavel">${opcoesPessoa((A.S.usuario || {}).nome)}</select></label></div>
      <label class="marcar"><input type="checkbox" name="sigilo"> Segredo de justiça (não aparece no portal do cliente e não vai para a IA)</label>
      <label class="marcar"><input type="checkbox" name="consultar" checked> Buscar os andamentos no DataJud agora</label>
      <p class="mini fraco">Sem número ainda (caso novo, extrajudicial)? Deixe o número em branco e preencha o título.</p>
      <button class="btn forte" style="margin-top:8px">Salvar processo</button></form>`;
  }
  document.addEventListener("input", (ev) => {
    if (ev.target.id !== "npNumero") return;
    const el = ev.target, k = N.lerCnj(el.value), info = $("#npInfo");
    if (N.soDigitos(el.value).length === 20) { el.value = N.mascaraCnj(el.value); info.innerHTML = k.erro ? `<span class="perigo-t">${esc(k.erro)}</span>` : `<span class="ok">Número válido · ${esc(N.SEGMENTOS[k.segmento])} · ${esc(k.tribunalNome)}</span>`; }
    else info.textContent = "";
  });
  A.FORMS.novoProcesso = (f, d) => A.ocupado(f.querySelector("button"), async () => {
    let k = null;
    if (N.soDigitos(d.numero)) { k = N.lerCnj(d.numero); if (k.erro) throw new Error(k.erro); if (A.lista("processo").some((p) => N.soDigitos(p.numero) === k.limpo)) throw new Error("Este processo já está cadastrado."); }
    else if (!d.titulo) throw new Error("Digite o número do processo ou um título.");
    const p = A.salvar("processo", { numero: k ? k.formatado : "", titulo: d.titulo || "", clienteId: d.clienteId, polo: d.polo, parteContraria: d.parteContraria, area: d.area, valorCausa: N.lerDinheiro(d.valorCausa), responsavel: d.responsavel, sigilo: !!d.sigilo, tribunal: k ? k.tribunal : "", tribunalNome: k ? k.tribunalNome : "", segmento: k ? k.segmento : null, status: "ativo", etapaCliente: 0, faseCliente: "Em andamento", movimentos: [], novidadesCliente: [] });
    if (k && d.consultar && A.modAtivo("datajud")) { try { await A.consultarDataJud(p, true); } catch (e) { A.aviso(e.message, 6000); } }
    location.hash = "#processo/" + p.id;
  });
  // consulta no DataJud e junta os andamentos novos (com relevância e prazo sugerido)
  A.consultarDataJud = async function (p, primeira) {
    if (p.demo) { p.ultimaConsulta = A.agora(); return { novos: 0 }; } // processo de demonstração: não consulta o tribunal
    const r = await A.nuvem("datajud", { numero: p.numero });
    if (r.erro) throw new Error(r.erro);
    p.ultimaConsulta = A.agora();
    if (!r.encontrado) { p.naoEncontrado = true; A.salvar("processo", p); return { novos: 0, naoEncontrado: true }; }
    p.naoEncontrado = false;
    Object.assign(p, { classe: r.classe || p.classe, orgao: r.orgao_julgador || p.orgao, assuntos: (r.assuntos || []).map((a) => a.nome), grau: r.grau, sistema: r.sistema, dataAjuizamento: r.data_ajuizamento, sigilo: p.sigilo || (r.nivel_sigilo > 0) });
    if (!p.titulo) p.titulo = (r.classe || "Processo") + (r.orgao_julgador ? " · " + r.orgao_julgador : "");
    const vistos = new Set((p.movimentos || []).map((m) => m.data_hora + "|" + m.nome));
    let novos = 0, relev = null;
    for (const m of r.movimentos || []) {
      if (vistos.has(m.data_hora + "|" + m.nome)) continue;
      const c = N.classificarMov(m), sug = N.sugerirPrazo(m, { segmento: p.segmento, grau: m.grau });
      p.movimentos = (p.movimentos || []).concat([{ data_hora: m.data_hora, nome: m.nome, codigo: m.codigo, grau: m.grau, orgao: m.orgao, complementos: (m.complementos || []).slice(0, 4), tipo: c.tipo, relevante: c.relevante, sugestao: sug, tratado: !!primeira }]);
      novos++;
      if (!primeira && c.relevante) relev = c.tipo;
    }
    p.movimentos = (p.movimentos || []).sort((a, b) => a.data_hora.localeCompare(b.data_hora)).slice(-400);
    const ult = p.movimentos[p.movimentos.length - 1];
    if (ult) { p.ultimoMov = ult.data_hora; p.ultimoMovNome = ult.nome; }
    if (!primeira && novos) { p.novosMovs = (p.novosMovs || 0) + novos; if (relev) p.novoRelevante = relev; }
    if (primeira) { p.vistoDesde = ult ? ult.data_hora : ""; }
    // etapa para o portal do cliente (a mais avançada já vista)
    for (const m of p.movimentos) { const e = N.etapaPorTipo[m.tipo]; if (e != null && e > (p.etapaCliente || 0)) p.etapaCliente = e; }
    A.salvar("processo", p);
    return { novos };
  };
  A.ACOES.consultarTodos = (b) => A.ocupado(b, async () => {
    const l = A.lista("processo").filter((p) => p.numero && !p.demo && p.status !== "arquivado");
    let n = 0, i = 0;
    for (const p of l) { i++; b.innerHTML = `<span class="carregando"></span> ${i}/${l.length}`; try { n += (await A.consultarDataJud(p)).novos; } catch (e) { /* segue */ } await new Promise((ok) => setTimeout(ok, 1200)); }
    A.aviso(n + " andamento(s) novo(s) encontrados."); A.render();
  });

  A.TELAS.processo = function (id, aba) {
    const p = A.doc("processo", id);
    if (!p) return A.topo("Processo não encontrado", "#processos");
    aba = aba || "resumo";
    const cli = A.doc("cliente", p.clienteId);
    const prazos = A.lista("prazo").filter((z) => z.processoId === p.id).sort((a, b) => String(a.vencimento).localeCompare(String(b.vencimento)));
    const intims = A.lista("intimacao").filter((i) => p.numero && N.soDigitos(i.numero_cnj) === N.soDigitos(p.numero)).sort((a, b) => String(b.data_disponibilizacao).localeCompare(String(a.data_disponibilizacao)));
    const docs = A.lista("documento").filter((x) => x.processoId === p.id), pecas = A.lista("peca").filter((x) => x.processoId === p.id);
    const fin = A.lista("financeiro").filter((x) => x.processoId === p.id);
    if (p.novosMovs) { A.depois.push(() => { p.novosMovs = 0; p.novoRelevante = null; A.salvar("processo", p); }); }
    const abas = [["resumo", "Resumo"], ["andamentos", "Andamentos (" + (p.movimentos || []).length + ")"], ["intimacoes", "Intimações (" + intims.length + ")"], ["cliente", "O que o cliente vê"], ["arquivos", "Peças e documentos"], ["financeiro", "Financeiro"]];
    const cab = `<div class="cartao" style="display:flex;flex-wrap:wrap;gap:16px;justify-content:space-between">
      <div style="min-width:0"><div class="mini suave">${esc(p.numero || "sem número")}${p.classe ? " · " + esc(p.classe) : ""}</div><h1 style="margin:6px 0 4px">${esc(procTitulo(p))}</h1>
      <div class="suave">${esc([p.orgao, p.tribunalNome, p.area, p.responsavel ? "resp. " + p.responsavel : ""].filter(Boolean).join(" · "))}</div>
      <div class="mini fraco">${p.ultimaConsulta ? "DataJud consultado em " + new Date(p.ultimaConsulta).toLocaleString("pt-BR") : ""}${p.naoEncontrado ? ' · <span class="aviso-t">não encontrado no DataJud (pode ser novo, sigiloso ou de tribunal que atrasa o envio)</span>' : ""}</div></div>
      <div class="linha-btns" style="align-items:flex-start">${p.sigilo ? '<span class="etiqueta">segredo de justiça</span>' : ""}${cli ? `<a class="etiqueta ok" href="#cliente/${cli.id}">${esc(cli.nome)}</a>` : ""}<span class="etiqueta ${p.status === "arquivado" ? "" : "azul"}">${p.status === "arquivado" ? "arquivado" : "ativo"}</span></div></div>`;
    const botoes = `<div class="linha-btns" style="margin:12px 0">${p.numero && A.modAtivo("datajud") ? `<button class="btn contorno" data-acao="consultarUm" data-id="${p.id}">Consultar DataJud agora</button>` : ""}${p.numero ? `<button class="btn contorno" data-acao="djenProcesso" data-id="${p.id}">Buscar intimações deste processo</button>` : ""}
      <button class="btn" data-acao="novoPrazo" data-proc="${p.id}">+ Prazo</button><button class="btn" data-acao="novoCompromisso" data-proc="${p.id}">+ Audiência</button>${A.modAtivo("horas") ? `<button class="btn" data-acao="novaHora" data-proc="${p.id}">+ Horas</button>` : ""}<a class="btn" href="#pecas/nova/${p.id}">+ Peça</a><button class="btn" data-acao="editarProcesso" data-id="${p.id}">Editar</button></div>`;
    let corpo = "";
    if (aba === "resumo") {
      corpo = `<div class="colunas"><div class="larga">
        <section class="cartao ia"><div class="rotulo-ia">${A.ico("ia")} Resumo da IA · para o advogado</div>${p.sigilo ? '<p class="suave">Processo em segredo de justiça: a IA não é usada.</p>' : `<div class="texto-ia" style="margin-top:10px">${p.resumoIA ? esc(p.resumoIA.texto) : '<span class="suave">Gere um resumo da situação com base nos andamentos e intimações.</span>'}</div>${p.resumoIA ? `<p class="mini fraco">Gerado em ${new Date(p.resumoIA.em).toLocaleString("pt-BR")}.</p>` : ""}<button class="btn contorno peq" style="margin-top:10px" data-acao="resumoProcesso" data-id="${p.id}">${p.resumoIA ? "Atualizar resumo" : "Gerar resumo"}</button>`}</section>
        <section class="cartao"><h2>Prazos</h2><div class="lista">${prazos.map((z) => A.linhaPrazo(z)).join("") || '<div class="vazio">Nenhum prazo.</div>'}</div></section>
        <section class="cartao"><h2>Últimos andamentos</h2>${linhaTempo((p.movimentos || []).slice(-6).reverse(), p)}<a class="btn peq" href="#processo/${p.id}/andamentos">Ver todos</a></section>
      </div><aside class="estreita">
        <section class="cartao"><h2>Dados</h2><table class="tabela"><tbody>
          <tr><td class="suave">Cliente</td><td>${cli ? `<a href="#cliente/${cli.id}">${esc(cli.nome)}</a>` : "—"} ${p.polo ? "(" + esc({ ativo: "autor", passivo: "réu", outro: "outro" }[p.polo] || "") + ")" : ""}</td></tr>
          <tr><td class="suave">Parte contrária</td><td>${esc(p.parteContraria || "—")}</td></tr>
          <tr><td class="suave">Assuntos</td><td>${esc((p.assuntos || []).join(", ") || "—")}</td></tr>
          <tr><td class="suave">Ajuizamento</td><td>${p.dataAjuizamento ? N.dataBr(p.dataAjuizamento) : "—"}</td></tr>
          <tr><td class="suave">Valor da causa</td><td>${p.valorCausa ? N.dinheiro(p.valorCausa) : "—"}</td></tr>
          <tr><td class="suave">Sistema</td><td>${esc(p.sistema || "—")}</td></tr></tbody></table>
          <label class="campo" style="margin-top:12px">Anotações internas<textarea class="caixa" data-campo-proc="notas" data-id="${p.id}">${esc(p.notas || "")}</textarea></label></section>
        <section class="cartao"><h2>Compromissos</h2>${A.lista("compromisso").filter((c) => c.processoId === p.id).sort((a, b) => a.inicio.localeCompare(b.inicio)).map((c) => `<div class="mini" style="margin-bottom:6px"><b>${N.dataBr(c.inicio)} ${N.horaDe(c.inicio)}</b> · ${esc(c.titulo)}</div>`).join("") || '<p class="suave mini">Nenhum.</p>'}</section>
        <div class="linha-btns"><button class="btn peq" data-acao="arquivarProcesso" data-id="${p.id}">${p.status === "arquivado" ? "Reabrir" : "Arquivar"}</button><button class="btn peq perigo" data-acao="apagarProcesso" data-id="${p.id}">Apagar</button></div>
      </aside></div>`;
    } else if (aba === "andamentos") {
      corpo = `<section class="cartao"><h2>Todos os andamentos (DataJud)</h2><p class="mini suave">Os marcados em laranja pedem atenção. "Criar prazo" usa a sugestão do sistema (CPC/CLT/Lei 9.099), que você confere.</p>${linhaTempo((p.movimentos || []).slice().reverse(), p, true)}</section>`;
    } else if (aba === "intimacoes") {
      corpo = `<section class="cartao"><h2>Intimações deste processo (DJEN)</h2><div class="lista">${intims.map((i) => A.linhaIntimacao(i)).join("") || '<div class="vazio">Nenhuma intimação encontrada para este número. Toque em "Buscar intimações deste processo".</div>'}</div></section>`;
    } else if (aba === "cliente") {
      corpo = telaClienteVe(p, cli);
    } else if (aba === "arquivos") {
      corpo = `<div class="colunas"><div class="larga"><section class="cartao"><h2>Peças</h2><div class="lista">${pecas.map((x) => `<a class="item" href="#peca/${x.id}"><div class="meio"><b>${esc(x.titulo)}</b><div class="mini">${esc(x.modelo || "")} · ${N.dataBr((x.atualizado || "").slice(0, 10))}${x.assinatura ? " · assinado pelo cliente" : ""}</div></div></a>`).join("") || '<div class="vazio">Nenhuma peça.</div>'}</div><a class="btn peq" style="margin-top:10px" href="#pecas/nova/${p.id}">+ Nova peça com IA</a></section></div>
        <div class="estreita"><section class="cartao"><h2>Documentos</h2><div class="lista">${docs.map((x) => `<a class="item" href="#documentos/${x.id}"><div class="meio"><b>${esc(x.titulo)}</b><div class="mini">${esc(x.arquivoNome || "")}${x.peloCliente ? " · enviado pelo cliente" : ""}</div></div></a>`).join("") || '<div class="vazio">Nenhum documento.</div>'}</div><label class="btn peq" style="margin-top:10px">+ Enviar documento<input type="file" hidden data-acao-arquivo="docProcesso" data-proc="${p.id}"></label></section></div></div>`;
    } else if (aba === "financeiro") {
      corpo = `<section class="cartao"><h2>Honorários e despesas deste processo</h2>${A.tabelaFinanceiro ? A.tabelaFinanceiro(fin) : ""}<button class="btn peq" style="margin-top:10px" data-acao="novoLancamento" data-proc="${p.id}" data-cli="${p.clienteId || ""}">+ Lançamento</button></section>`;
    }
    return A.topo("", "#processos") + cab + botoes + `<div class="abas">${abas.map((x) => `<button data-acao="abaProc" data-id="${p.id}" data-aba="${x[0]}" class="${aba === x[0] ? "ativo" : ""}">${esc(x[1])}</button>`).join("")}</div>` + corpo;
  };
  A.ACOES.abaProc = (b) => { location.hash = "#processo/" + b.dataset.id + "/" + b.dataset.aba; };
  function linhaTempo(movs, p, botoes) {
    if (!movs.length) return '<div class="vazio">Sem andamentos ainda. Toque em "Consultar DataJud agora".</div>';
    return `<div class="tempo">${movs.map((m) => `<div class="ev"><div class="bolinha"><i class="${m.relevante ? "forte" : ""}"></i><span></span></div><div class="txt"><div class="mini suave">${N.dataBr(m.data_hora.slice(0, 10))} ${new Date(m.data_hora).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}${m.grau ? " · " + esc(m.grau) : ""}</div><b>${esc(m.nome)}</b>${(m.complementos || []).length ? `<div class="mini suave">${esc(m.complementos.map((c) => c.nome || c.descricao).filter(Boolean).join(" · "))}</div>` : ""}
      ${m.sugestao ? `<div class="mini" style="margin-top:4px">Sugestão: <b>${esc(m.sugestao.descricao)}</b> — ${m.sugestao.dias} dias ${m.sugestao.diasUteis ? "úteis" : "corridos"} <span class="fraco">(${esc(m.sugestao.base)})</span></div>${botoes && !m.tratado ? `<div class="linha-btns" style="margin-top:6px"><button class="btn peq contorno" data-acao="prazoDeMov" data-id="${p.id}" data-mov="${esc(m.data_hora)}">Criar prazo</button><button class="btn peq" data-acao="movTratado" data-id="${p.id}" data-mov="${esc(m.data_hora)}">Não precisa</button></div>` : m.tratado ? '<span class="mini ok">conferido</span>' : ""}` : ""}</div></div>`).join("")}</div>`;
  }
  A.ACOES.consultarUm = (b) => A.ocupado(b, async () => { const p = A.doc("processo", b.dataset.id); const r = await A.consultarDataJud(p, !(p.movimentos || []).length); A.aviso(r.naoEncontrado ? "Não encontrado no DataJud." : r.novos + " andamento(s) novo(s)."); A.render(); });
  A.ACOES.prazoDeMov = function (b) {
    const p = A.doc("processo", b.dataset.id), m = (p.movimentos || []).find((x) => x.data_hora === b.dataset.mov);
    if (!m) return;
    A.abrirPrazo({ processoId: p.id, descricao: m.sugestao.descricao, dias: m.sugestao.dias, diasUteis: m.sugestao.diasUteis, inicio: m.data_hora.slice(0, 10), base: m.sugestao.base, origem: "datajud" }, () => { m.tratado = true; A.salvar("processo", p); });
  };
  A.ACOES.movTratado = (b) => { const p = A.doc("processo", b.dataset.id), m = (p.movimentos || []).find((x) => x.data_hora === b.dataset.mov); if (m) { m.tratado = true; A.salvar("processo", p); A.render(); } };
  A.ACOES.resumoProcesso = (b) => A.ocupado(b, async () => {
    const p = A.doc("processo", b.dataset.id);
    const intims = A.lista("intimacao").filter((i) => N.soDigitos(i.numero_cnj) === N.soDigitos(p.numero)).slice(0, 5);
    const fatos = `Processo: ${p.numero} · ${p.classe || ""} · ${p.orgao || ""} · ${p.tribunalNome || ""}\nCliente: ${nomeCliente(p.clienteId)} (${p.polo === "passivo" ? "réu" : "autor"}) · Parte contrária: ${p.parteContraria || "?"}\nAssuntos: ${(p.assuntos || []).join(", ")}\nAnotações: ${p.notas || ""}\n\nAndamentos (mais recentes primeiro):\n${(p.movimentos || []).slice(-30).reverse().map((m) => `${m.data_hora.slice(0, 10)} - ${m.nome}${(m.complementos || []).length ? " (" + m.complementos.map((c) => c.nome || c.descricao).join("; ") + ")" : ""}`).join("\n")}\n\nIntimações recentes:\n${intims.map((i) => `${i.data_disponibilizacao} - ${i.tipo_comunicacao || ""}: ${String(i.texto || "").slice(0, 2500)}`).join("\n\n")}\n\nPrazos abertos: ${A.lista("prazo").filter((z) => z.processoId === p.id && !z.feito).map((z) => z.descricao + " até " + z.vencimento).join("; ") || "nenhum"}`;
    const r = await A.nuvem("ia", { tarefa: "resumo_processo", texto: fatos });
    p.resumoIA = { texto: r.texto, em: A.agora() }; A.salvar("processo", p); A.render();
  });
  A.ACOES.arquivarProcesso = (b) => { const p = A.doc("processo", b.dataset.id); p.status = p.status === "arquivado" ? "ativo" : "arquivado"; A.salvar("processo", p); A.render(); };
  A.ACOES.apagarProcesso = async (b) => { if (await A.confirmar("Apagar este processo? Os prazos e compromissos dele continuam, sem ligação.", "Apagar")) { A.apagar("processo", b.dataset.id); location.hash = "#processos"; } };
  document.addEventListener("change", (ev) => {
    const el = ev.target;
    if (el.dataset && el.dataset.campoProc) { const p = A.doc("processo", el.dataset.id); if (p) { p[el.dataset.campoProc] = el.value; A.salvar("processo", p); A.aviso("Salvo."); } }
  });
  A.ACOES.editarProcesso = function (b) {
    const p = A.doc("processo", b.dataset.id);
    A.janela(`<h2>Editar processo</h2><form id="fEd"><label class="campo">Título<input name="titulo" value="${esc(p.titulo || "")}"></label>
      <label class="campo">Número CNJ<input name="numero" value="${esc(p.numero || "")}"></label>
      <div class="campos-2"><label class="campo">Cliente<select name="clienteId">${opcoesCliente(p.clienteId)}</select></label><label class="campo">Posição<select name="polo">${[["ativo", "Autor"], ["passivo", "Réu"], ["outro", "Outro"]].map((x) => `<option value="${x[0]}" ${p.polo === x[0] ? "selected" : ""}>${x[1]}</option>`).join("")}</select></label></div>
      <div class="campos-2"><label class="campo">Parte contrária<input name="parteContraria" value="${esc(p.parteContraria || "")}"></label><label class="campo">Valor da causa<input name="valorCausa" value="${p.valorCausa ? String(p.valorCausa).replace(".", ",") : ""}"></label></div>
      <div class="campos-2"><label class="campo">Área<input name="area" value="${esc(p.area || "")}"></label><label class="campo">Responsável<input name="responsavel" value="${esc(p.responsavel || "")}"></label></div>
      <label class="marcar"><input type="checkbox" name="sigilo" ${p.sigilo ? "checked" : ""}> Segredo de justiça</label>
      <button class="btn forte cheio" style="margin-top:10px">Salvar</button></form>`, (f) => {
      f.querySelector("#fEd").onsubmit = (ev) => {
        ev.preventDefault(); const d = Object.fromEntries(new FormData(ev.target).entries());
        if (N.soDigitos(d.numero)) { const k = N.lerCnj(d.numero); if (k.erro) { A.aviso(k.erro); return; } Object.assign(p, { numero: k.formatado, tribunal: k.tribunal, tribunalNome: k.tribunalNome, segmento: k.segmento }); } else p.numero = "";
        Object.assign(p, { titulo: d.titulo, clienteId: d.clienteId, polo: d.polo, parteContraria: d.parteContraria, valorCausa: N.lerDinheiro(d.valorCausa), area: d.area, responsavel: d.responsavel, sigilo: !!d.sigilo });
        A.salvar("processo", p); A.fecharJanela(); A.render();
      };
    });
  };
  // ---- o que o cliente vê (portal + WhatsApp)
  function textoModelo(p, cli) {
    const ev = (p.movimentos || []).filter((m) => m.relevante).slice(-3).reverse();
    const prim = cli ? cli.nome.split(" ")[0] : "";
    if (p.sigilo) return `Olá${prim ? ", " + prim : ""}! Seu processo corre em segredo de justiça. Por segurança, um advogado do escritório vai falar com você.`;
    if (!ev.length) return `Olá${prim ? ", " + prim : ""}! Ainda não há novidades no seu processo. O escritório está acompanhando e avisa você quando houver.`;
    return `Olá${prim ? ", " + prim : ""}! Novidades do seu processo${p.numero ? " (" + p.numero + ")" : ""}:\n${ev.map((m) => "• " + N.dataBr(m.data_hora.slice(0, 10)) + ": " + (N.LEIGO[m.tipo] || m.nome.toLowerCase()) + ".").join("\n")}\n${N.PROXIMO[ev[0].tipo] || ""} O escritório está acompanhando e avisa você se precisar fazer alguma coisa.`;
  }
  function telaClienteVe(p, cli) {
    const rasc = A.S.rascunhoCliente && A.S.rascunhoCliente.id === p.id ? A.S.rascunhoCliente.texto : textoModelo(p, cli);
    const link = cli && cli.portalToken ? A.CFG.portal + "#" + cli.portalToken : "";
    return `<div class="colunas"><div class="larga"><section class="cartao"><h2>Mensagem para o cliente</h2><p class="mini suave">Texto simples, sem juridiquês. Você revisa e aprova antes de sair: vai para o portal do cliente e, se quiser, pelo WhatsApp.</p>
      <textarea class="caixa" id="txtCliente" style="min-height:150px">${esc(rasc)}</textarea>
      <div class="linha-btns" style="margin-top:10px">${p.sigilo ? "" : `<button class="btn contorno" data-acao="iaCliente" data-id="${p.id}">${A.ico("ia")} Deixar mais simples com IA</button>`}<button class="btn forte" data-acao="publicarCliente" data-id="${p.id}">Aprovar e publicar no portal</button>${cli && cli.fone ? `<button class="btn zap" data-acao="zapCliente" data-id="${p.id}">Enviar no WhatsApp</button>` : ""}</div>
      <label class="campo" style="margin-top:14px">Fase mostrada ao cliente<select class="caixa" data-campo-proc="etapaCliente" data-id="${p.id}">${N.ETAPAS.map((e, i) => `<option value="${i}" ${Number(p.etapaCliente || 0) === i ? "selected" : ""}>${e}</option>`).join("")}</select></label></section>
      <section class="cartao"><h2>Já publicado no portal</h2>${(p.novidadesCliente || []).slice().reverse().map((n) => `<div style="margin-bottom:10px"><div class="mini suave">${N.dataBr(n.data)}</div><div style="white-space:pre-wrap">${esc(n.texto)}</div></div>`).join("") || '<p class="suave">Nada ainda.</p>'}</section></div>
      <aside class="estreita"><section class="cartao"><h2>Portal do cliente</h2>${cli ? (link ? `<p class="mini suave">O cliente acompanha tudo por este link, sem senha (o link é secreto).</p><div class="linha-btns"><button class="btn peq" data-acao="copiar" data-t="${esc(link)}">Copiar link</button>${cli.fone ? `<button class="btn peq zap" data-acao="zapPortal" data-cli="${cli.id}">Mandar link</button>` : ""}</div>` : `<button class="btn contorno" data-acao="criarPortal" data-cli="${cli.id}">Criar o portal deste cliente</button>`) : '<p class="suave">Ligue um cliente ao processo (Editar) para usar o portal.</p>'}</section></aside></div>`;
  }
  A.ACOES.iaCliente = (b) => A.ocupado(b, async () => {
    const p = A.doc("processo", b.dataset.id), cli = A.doc("cliente", p.clienteId);
    const r = await A.nuvem("ia", { tarefa: "cliente", texto: `Primeiro nome do cliente: ${cli ? cli.nome.split(" ")[0] : ""}\nTexto-base com os fatos:\n${$("#txtCliente").value}` });
    A.S.rascunhoCliente = { id: p.id, texto: r.texto }; A.render();
  });
  A.ACOES.publicarCliente = (b) => { const p = A.doc("processo", b.dataset.id), t = $("#txtCliente").value.trim(); if (!t) return; p.novidadesCliente = (p.novidadesCliente || []).concat([{ data: N.hoje(), texto: t }]).slice(-30); A.salvar("processo", p); A.S.rascunhoCliente = null; A.aviso("Publicado no portal do cliente."); A.render(); };
  A.ACOES.zapCliente = (b) => { const p = A.doc("processo", b.dataset.id), cli = A.doc("cliente", p.clienteId); A.zap(cli.fone, $("#txtCliente").value + (cli.portalToken ? "\n\nAcompanhe pelo seu portal: " + A.CFG.portal + "#" + cli.portalToken : "")); };
  A.ACOES.copiar = (b) => A.copiar(b.dataset.t);

  // ================================================================ INTIMAÇÕES (DJEN)
  A.linhaIntimacao = (i) => `<a class="item ${!i.lida ? "alta" : ""}" href="#intimacoes/${i.id}"><div class="quando"><b>${N.dataCurta(i.data_disponibilizacao)}</b><span>${esc(i.sigla_tribunal || "")}</span></div><div class="meio"><b>${esc(i.tipo_comunicacao || "Comunicação")}${i.tipo_documento ? " · " + esc(i.tipo_documento) : ""} ${!i.lida ? '<span class="etiqueta azul">nova</span>' : ""} ${i.prazoId ? '<span class="etiqueta ok">prazo criado</span>' : ""}${i.cancelada ? '<span class="etiqueta">cancelada</span>' : ""}</b><div class="mini">${esc(i.numero_cnj || "")} · ${esc(i.nome_orgao || "")}</div><div class="mini fraco">${esc(i.ia ? i.ia.resumo : String(i.texto || "").replace(/\s+/g, " ").slice(0, 140))}</div></div></a>`;
  A.TELAS.intimacoes = function (id) {
    if (id) return telaIntimacao(id);
    const f = A.S.filtroInt || "novas";
    let l = A.lista("intimacao");
    if (f === "novas") l = l.filter((i) => !i.lida); else if (f === "semPrazo") l = l.filter((i) => !i.prazoId && !i.semPrazo && !i.cancelada);
    l.sort((a, b) => String(b.data_disponibilizacao).localeCompare(String(a.data_disponibilizacao)));
    const oabs = (A.aj().empresa || {}).oabs || [];
    return A.topo("Intimações (DJEN)", null, `<button class="btn forte" data-acao="buscarDjen">Buscar agora</button>`) +
      `<p class="suave" style="margin-top:-6px">${oabs.length ? "Buscando automaticamente para: " + oabs.map((o) => "OAB " + o.numero + "/" + o.uf).join(", ") + (A.aj().djenUltima ? " · última busca " + new Date(A.aj().djenUltima).toLocaleString("pt-BR") : "") : 'Cadastre a OAB em <a href="#ajustes">Ajustes</a> para buscar as intimações automaticamente no Diário de Justiça Eletrônico Nacional.'}</p>
      <div class="abas">${[["novas", "Novas"], ["semPrazo", "Sem prazo"], ["todas", "Todas"]].map((x) => `<button data-acao="filtroInt" data-f="${x[0]}" class="${f === x[0] ? "ativo" : ""}">${x[1]}</button>`).join("")}</div>
      <div class="lista">${l.slice(0, 200).map(A.linhaIntimacao).join("") || '<div class="vazio">Nenhuma intimação aqui.</div>'}</div>`;
  };
  A.ACOES.filtroInt = (b) => { A.S.filtroInt = b.dataset.f; A.render(); };
  function telaIntimacao(id) {
    const i = A.doc("intimacao", id);
    if (!i) return A.topo("Intimação não encontrada", "#intimacoes");
    if (!i.lida) A.depois.push(() => { i.lida = true; i.lidaPor = (A.S.usuario || {}).nome; i.lidaEm = A.agora(); A.salvar("intimacao", i); });
    const proc = A.lista("processo").find((p) => N.soDigitos(p.numero) === N.soDigitos(i.numero_cnj));
    const pz = i.prazoId ? A.doc("prazo", i.prazoId) : null;
    return A.topo((i.tipo_comunicacao || "Intimação") + (i.tipo_documento ? " · " + i.tipo_documento : ""), "#intimacoes") +
      `<div class="colunas"><div class="larga"><section class="cartao"><div class="mini suave">${esc(i.numero_cnj)} · ${esc(i.sigla_tribunal || "")} · ${esc(i.nome_orgao || "")}${i.nome_classe ? " · " + esc(i.nome_classe) : ""}</div>
        <p style="margin:8px 0"><b>Disponibilizada:</b> ${N.dataBr(i.data_disponibilizacao)} · <b>Publicada:</b> ${N.dataBr(i.data_publicacao)} <span class="mini fraco">(1º dia útil seguinte; o prazo conta a partir do dia útil depois da publicação)</span></p>
        <div class="texto-ia" style="max-height:480px;overflow:auto;border-top:1px solid var(--borda);padding-top:10px">${esc(String(i.texto || "").replace(/<[^>]+>/g, " "))}</div>
        ${i.link ? `<a class="btn peq" href="${esc(i.link)}" target="_blank" rel="noopener" style="margin-top:10px">Abrir no sistema do tribunal</a>` : ""}</section></div>
      <aside class="estreita">
        <section class="cartao ia"><div class="rotulo-ia">${A.ico("ia")} Leitura da IA</div>${i.ia ? `<p style="margin:8px 0 4px"><b>${esc(i.ia.resumo || "")}</b></p><p class="mini">O que fazer: ${esc(i.ia.o_que_fazer || "")}</p><p class="mini">${i.ia.prazo_dias ? "Prazo citado no texto: <b>" + i.ia.prazo_dias + " dias " + (i.ia.dias_uteis === false ? "corridos" : "úteis") + "</b>" : "O texto não fixa prazo."}${i.ia.data_audiencia ? "<br>Audiência: <b>" + esc(i.ia.data_audiencia) + "</b>" : ""}</p>` : '<p class="suave mini">A IA lê o texto e diz o que foi decidido, o que fazer e se há prazo.</p>'}<button class="btn contorno peq" data-acao="iaIntimacao" data-id="${i.id}">${i.ia ? "Ler de novo" : "Ler com IA"}</button></section>
        <section class="cartao"><h2>Prazo</h2>${pz ? A.linhaPrazo(pz) : `<p class="mini suave">Prazo contado a partir da publicação (${N.dataBr(i.data_publicacao)}).</p><div class="linha-btns"><button class="btn forte" data-acao="prazoDeIntimacao" data-id="${i.id}">Criar prazo</button><button class="btn" data-acao="intimSemPrazo" data-id="${i.id}">Não gera prazo</button></div>`}
          ${i.ia && i.ia.data_audiencia && !i.compromissoId ? `<button class="btn peq" style="margin-top:8px" data-acao="audDeIntimacao" data-id="${i.id}">+ Pôr a audiência na agenda</button>` : ""}</section>
        <section class="cartao"><h2>Processo</h2>${proc ? `<a class="item" href="#processo/${proc.id}"><div class="meio"><b>${esc(procTitulo(proc))}</b><div class="mini">${esc(nomeCliente(proc.clienteId))}</div></div></a>` : `<p class="mini suave">Este processo ainda não está cadastrado.</p><button class="btn contorno peq" data-acao="procDeIntimacao" data-id="${i.id}">Cadastrar o processo</button>`}</section>
        <button class="btn peq" data-acao="intimNaoLida" data-id="${i.id}">Marcar como não lida</button>
      </aside></div>`;
  }
  A.ACOES.iaIntimacao = (b) => A.ocupado(b, async () => {
    const i = A.doc("intimacao", b.dataset.id);
    const proc = A.lista("processo").find((p) => N.soDigitos(p.numero) === N.soDigitos(i.numero_cnj));
    if (proc && proc.sigilo) throw new Error("Processo em segredo de justiça: a IA não é usada.");
    const r = await A.nuvem("ia", { tarefa: "intimacao", texto: `Tribunal: ${i.sigla_tribunal} · Órgão: ${i.nome_orgao} · Tipo: ${i.tipo_comunicacao} ${i.tipo_documento || ""}\nTexto:\n${String(i.texto || "").replace(/<[^>]+>/g, " ").slice(0, 30000)}` });
    i.ia = r.dados || { resumo: r.texto }; A.salvar("intimacao", i); A.render();
  });
  A.ACOES.prazoDeIntimacao = function (b) {
    const i = A.doc("intimacao", b.dataset.id);
    const proc = A.lista("processo").find((p) => N.soDigitos(p.numero) === N.soDigitos(i.numero_cnj));
    A.abrirPrazo({ processoId: proc ? proc.id : "", descricao: i.ia && i.ia.o_que_fazer ? i.ia.o_que_fazer.slice(0, 120) : "Manifestação (" + (i.tipo_documento || i.tipo_comunicacao || "intimação") + ")", dias: (i.ia && i.ia.prazo_dias) || 15, diasUteis: !(i.ia && i.ia.dias_uteis === false), inicio: i.data_publicacao, base: "Contado da publicação no DJEN (" + N.dataBr(i.data_publicacao) + ")", origem: "djen", intimacaoId: i.id }, (z) => { i.prazoId = z.id; A.salvar("intimacao", i); });
  };
  A.ACOES.intimSemPrazo = (b) => { const i = A.doc("intimacao", b.dataset.id); i.semPrazo = true; A.salvar("intimacao", i); A.render(); };
  A.ACOES.intimNaoLida = (b) => { const i = A.doc("intimacao", b.dataset.id); i.lida = false; A.salvar("intimacao", i); location.hash = "#intimacoes"; };
  A.ACOES.audDeIntimacao = function (b) {
    const i = A.doc("intimacao", b.dataset.id), proc = A.lista("processo").find((p) => N.soDigitos(p.numero) === N.soDigitos(i.numero_cnj));
    const dt = String(i.ia.data_audiencia || "").replace(" ", "T");
    A.abrirCompromisso({ titulo: "Audiência · " + (proc ? procTitulo(proc) : i.numero_cnj), tipo: "audiencia", inicio: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(dt) ? dt.slice(0, 16) : "", processoId: proc ? proc.id : "", clienteId: proc ? proc.clienteId : "", visivelCliente: true }, (c) => { i.compromissoId = c.id; A.salvar("intimacao", i); });
  };
  A.ACOES.procDeIntimacao = (b) => A.ocupado(b, async () => {
    const i = A.doc("intimacao", b.dataset.id), k = N.lerCnj(i.numero_cnj);
    if (k.erro) throw new Error("O número desta intimação não é um número CNJ válido.");
    const dest = (i.destinatarios || []).map((d) => d.nome).filter(Boolean);
    const p = A.salvar("processo", { numero: k.formatado, titulo: dest.join(" × ") || i.nome_classe || "", tribunal: k.tribunal, tribunalNome: k.tribunalNome, segmento: k.segmento, status: "ativo", movimentos: [], novidadesCliente: [], etapaCliente: 0, classe: i.nome_classe });
    try { await A.consultarDataJud(p, true); } catch (e) { /* depois */ }
    location.hash = "#processo/" + p.id;
  });
  A.ACOES.djenProcesso = (b) => A.ocupado(b, async () => { const p = A.doc("processo", b.dataset.id); const n = await A.buscarDjen({ numero: p.numero }); A.aviso(n + " intimação(ões) nova(s)."); A.render(); });
  // grava as comunicações do DJEN (id fixo pelo número do DJEN: dois aparelhos não duplicam)
  A.gravarComunicacoes = function (itens, marcarLidasAntes) {
    let novas = 0;
    const fer = A.feriadosLista();
    for (const c of itens || []) {
      if (!c.djen_id || !c.data_disponibilizacao) continue;
      const id = "dj" + c.djen_id;
      if ((A.S.docs.intimacao || {})[id]) continue;
      const lida = !!marcarLidasAntes && c.data_disponibilizacao < marcarLidasAntes;
      A.salvar("intimacao", Object.assign({}, c, { id, data_publicacao: N.dataPublicacao(c.data_disponibilizacao, fer), lida: lida || /distribui/i.test(c.tipo_comunicacao || ""), detectada: A.agora(), texto: String(c.texto || "").slice(0, 40000) }));
      if (!lida) novas++;
    }
    return novas;
  };
  A.buscarDjen = async function (filtro) {
    const hoje = N.hoje();
    let novas = 0;
    if (filtro && filtro.numero) {
      const r = await A.nuvem("djen", { numero: filtro.numero });
      novas += A.gravarComunicacoes(r.itens);
      if (r.erro) A.aviso(r.erro, 6000);
      return novas;
    }
    const oabs = (A.aj().empresa || {}).oabs || [];
    if (!oabs.length) throw new Error("Cadastre a OAB em Ajustes para buscar as intimações.");
    const ult = A.aj().djenUltima, diasPrimeira = (A.aj().dev || {}).djenDias || 15;
    const inicio = ult ? N.somarDias(String(ult).slice(0, 10), -3) : N.somarDias(hoje, -diasPrimeira);
    for (const o of oabs) {
      const r = await A.nuvem("djen", { oab: o.numero, uf: o.uf, inicio, fim: hoje });
      novas += A.gravarComunicacoes(r.itens, ult ? null : N.somarDias(hoje, -5));
      if (r.erro) { A.aviso(r.erro, 6000); return novas; }
    }
    if (A.S.usuario && A.S.usuario.papel === "dono") A.salvarAjustes({ djenUltima: A.agora() }); else A.S.ajustes.djenUltima = A.agora();
    return novas;
  };
  A.ACOES.buscarDjen = (b) => A.ocupado(b, async () => { const n = await A.buscarDjen(); A.aviso(n + " intimação(ões) nova(s)."); A.render(); });

  // ================================================================ PRAZOS
  A.linhaPrazo = function (z) {
    const hoje = N.hoje(), d = z.vencimento ? N.diasEntre(hoje, z.vencimento) : null;
    const cls = z.feito ? "" : d != null && d <= 0 ? "critica" : d === 1 ? "alta" : "";
    return `<div class="item ${cls}"><div class="quando"><b style="color:${z.feito ? "var(--ok)" : d <= 0 ? "var(--perigo)" : d <= 3 ? "var(--aviso)" : "var(--ok)"}">${z.feito ? "OK" : d < 0 ? "VENCIDO" : d === 0 ? "HOJE" : d + " d"}</b><span>${N.dataCurta(z.vencimento)}</span></div>
      <div class="meio"><b>${esc(z.descricao)}</b><div class="mini">${esc(procTitulo(A.doc("processo", z.processoId)) || "sem processo")} · ${z.dias} dias ${z.diasUteis === false ? "corridos" : "úteis"} desde ${N.dataBr(z.inicio)}${z.responsavel ? " · " + esc(z.responsavel) : ""}</div>${z.base ? `<div class="mini fraco">${esc(z.base)}</div>` : ""}</div>
      <div class="linha-btns">${z.feito ? `<button class="btn peq" data-acao="prazoFeito" data-id="${z.id}">Reabrir</button>` : `<button class="btn peq forte" data-acao="prazoFeito" data-id="${z.id}">Cumprido</button>`}<button class="btn peq" data-acao="editarPrazo" data-id="${z.id}">Editar</button></div></div>`;
  };
  A.TELAS.prazos = function (id) {
    if (id) A.depois.push(() => A.ACOES.editarPrazo({ dataset: { id } }));
    const f = A.S.filtroPrazo || "abertos";
    let l = A.lista("prazo");
    l = f === "abertos" ? l.filter((z) => !z.feito) : f === "meus" ? l.filter((z) => !z.feito && z.responsavel === (A.S.usuario || {}).nome) : l.filter((z) => z.feito);
    l.sort((a, b) => String(a.vencimento).localeCompare(String(b.vencimento)));
    return A.topo("Prazos", null, `<button class="btn forte" data-acao="novoPrazo">+ Novo prazo</button>`) +
      `<div class="colunas"><div class="larga"><div class="abas">${[["abertos", "Em aberto"], ["meus", "Meus"], ["cumpridos", "Cumpridos"]].map((x) => `<button data-acao="filtroPrazo" data-f="${x[0]}" class="${f === x[0] ? "ativo" : ""}">${x[1]}</button>`).join("")}</div><div class="lista">${l.map(A.linhaPrazo).join("") || '<div class="vazio">Nenhum prazo.</div>'}</div></div>
      <aside class="estreita"><form class="cartao" data-form="calcPrazo"><h2>Calculadora de prazo</h2><p class="mini suave">Conta dias úteis (CPC, art. 219), pula feriados nacionais e locais cadastrados e a suspensão de 20/12 a 20/01 (art. 220).</p>
        <label class="campo">Data da intimação/publicação<input type="date" name="inicio" value="${N.hoje()}" required></label>
        <div class="campos-2"><label class="campo">Dias<input type="number" name="dias" value="15" min="1" max="3650" required></label><label class="campo">Contagem<select name="uteis"><option value="1">Dias úteis</option><option value="0">Dias corridos</option></select></label></div>
        <label class="marcar"><input type="checkbox" name="dobro"> Prazo em dobro (Fazenda Pública, MP, Defensoria, litisconsortes com procuradores diferentes em autos físicos)</label>
        <button class="btn contorno cheio">Calcular</button><div id="calcRes" style="margin-top:12px"></div></form></aside></div>`;
  };
  A.ACOES.filtroPrazo = (b) => { A.S.filtroPrazo = b.dataset.f; A.render(); };
  A.FORMS.calcPrazo = (f, d) => {
    try {
      const dias = Number(d.dias) * (d.dobro ? 2 : 1);
      const r = N.calcularVencimento(d.inicio, dias, { diasUteis: d.uteis === "1", feriados: A.feriadosLista() });
      f.querySelector("#calcRes").innerHTML = `<div class="numero-grande" style="color:var(--acento)">${N.dataBr(r.vencimento)}</div><div class="suave">${esc(N.dataExtenso(r.vencimento))} · ${dias} dias ${d.uteis === "1" ? "úteis" : "corridos"}</div>${r.pulados.length ? `<details style="margin-top:8px"><summary class="mini">${r.pulados.length} dia(s) que não contaram</summary><div class="mini suave">${r.pulados.slice(0, 60).map((x) => N.dataBr(x[0]) + " — " + esc(x[1])).join("<br>")}</div></details>` : ""}<p class="mini fraco" style="margin-top:8px">Estimativa: confira suspensões de expediente do seu tribunal.</p>`;
    } catch (e) { f.querySelector("#calcRes").textContent = e.message; }
  };
  A.abrirPrazo = function (z, depoisDeSalvar) {
    z = Object.assign({ dias: 15, diasUteis: true, inicio: N.hoje(), responsavel: (A.S.usuario || {}).nome }, z);
    A.janela(`<h2>${z.id ? "Editar prazo" : "Novo prazo"}</h2><form id="fPrazo">
      <label class="campo">O que precisa ser feito<input name="descricao" value="${esc(z.descricao || "")}" required></label>
      <label class="campo">Processo<select name="processoId">${opcoesProcesso(z.processoId)}</select></label>
      <div class="campos-2"><label class="campo">Contar a partir de (publicação/intimação)<input type="date" name="inicio" value="${esc(z.inicio || "")}" required></label><label class="campo">Dias<input type="number" name="dias" min="1" max="3650" value="${esc(z.dias)}" required></label></div>
      <div class="campos-2"><label class="campo">Contagem<select name="uteis"><option value="1" ${z.diasUteis !== false ? "selected" : ""}>Dias úteis</option><option value="0" ${z.diasUteis === false ? "selected" : ""}>Dias corridos</option></select></label><label class="campo">Responsável<select name="responsavel">${opcoesPessoa(z.responsavel)}</select></label></div>
      <label class="campo">Fundamento / observação<input name="base" value="${esc(z.base || "")}"></label>
      <p id="pzVence" class="suave"></p>
      <label class="marcar"><input type="checkbox" name="conferido" ${z.conferido ? "checked" : ""}> Conferi a contagem (dupla checagem)</label>
      <div class="linha-btns" style="margin-top:10px"><button class="btn forte">Salvar</button>${z.id ? '<button type="button" class="btn perigo" id="pzApagar">Apagar</button>' : ""}</div></form>`, (f) => {
      const form = f.querySelector("#fPrazo");
      const calc = () => { const d = Object.fromEntries(new FormData(form).entries()); try { const r = N.calcularVencimento(d.inicio, Number(d.dias), { diasUteis: d.uteis === "1", feriados: A.feriadosLista() }); f.querySelector("#pzVence").innerHTML = "Vence em <b style='color:var(--acento)'>" + N.dataBr(r.vencimento) + "</b> (" + esc(N.dataExtenso(r.vencimento)) + ")"; return r.vencimento; } catch (e) { f.querySelector("#pzVence").textContent = e.message; return null; } };
      form.oninput = calc; calc();
      form.onsubmit = (ev) => {
        ev.preventDefault(); const d = Object.fromEntries(new FormData(form).entries()), v = calc(); if (!v) return;
        const novo = A.salvar("prazo", Object.assign(z, { descricao: d.descricao, processoId: d.processoId, inicio: d.inicio, dias: Number(d.dias), diasUteis: d.uteis === "1", responsavel: d.responsavel, base: d.base, vencimento: v, conferido: !!d.conferido }));
        if (depoisDeSalvar) depoisDeSalvar(novo);
        A.fecharJanela(); A.aviso("Prazo salvo: vence em " + N.dataBr(v) + "."); A.render();
      };
      const ap = f.querySelector("#pzApagar"); if (ap) ap.onclick = () => { A.apagar("prazo", z.id); A.fecharJanela(); A.render(); };
    });
  };
  A.ACOES.novoPrazo = (b) => A.abrirPrazo({ processoId: b && b.dataset ? b.dataset.proc : "" });
  A.ACOES.editarPrazo = (b) => { const z = A.doc("prazo", b.dataset.id); if (z) A.abrirPrazo(z); };
  A.ACOES.prazoFeito = (b) => { const z = A.doc("prazo", b.dataset.id); z.feito = !z.feito; z.feitoEm = z.feito ? A.agora() : null; z.feitoPor = (A.S.usuario || {}).nome; A.salvar("prazo", z); A.render(); };

  // ================================================================ rotinas automáticas
  A.rotinas = async function () {
    if (!A.sessao()) return;
    // DJEN: a cada 6 horas, para as OABs cadastradas
    const oabs = (A.aj().empresa || {}).oabs || [];
    if (oabs.length && A.modAtivo("intimacoes") && (!A.aj().djenUltima || Date.now() - new Date(A.aj().djenUltima).getTime() > 6 * 3600000)) {
      try { const n = await A.buscarDjen(); if (n) { A.aviso(n + " intimação(ões) nova(s) no DJEN."); A.render(); } } catch (e) { /* tenta depois */ }
    }
    // DataJud: processos não consultados há 24 h (até 12 por vez, devagar)
    if (A.avisarDia) A.avisarDia();
    if (!A.modAtivo("datajud")) return;
    const velhos = A.lista("processo").filter((p) => p.numero && !p.demo && p.status !== "arquivado" && (!p.ultimaConsulta || Date.now() - new Date(p.ultimaConsulta).getTime() > 24 * 3600000)).slice(0, 12);
    let novos = 0;
    for (const p of velhos) { try { novos += (await A.consultarDataJud(p, !(p.movimentos || []).length)).novos; } catch (e) { break; } await new Promise((ok) => setTimeout(ok, 2500)); }
    if (novos) { A.aviso(novos + " andamento(s) novo(s) no DataJud."); if (!A.editando()) A.render(); }
  };
  setInterval(() => { if (document.visibilityState === "visible") A.rotinas(); }, 30 * 60000);
})();
