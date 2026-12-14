/* RMD Sentinela — vigilância de segurança dos sistemas da RMD (celular e computador).
   Ideias de detecção baseadas no CrowdSec (MIT) e no Wazuh (só ideias). Tudo roda na nuvem da RMD (Supabase). */
(function () {
  "use strict";
  const CFG = { url: "https://cxzzutbijljjteapowuv.supabase.co", chave: "sb_publishable_aMDO3LAivnM7dSonKxzOKg_3eLGaNwy" };
  const VERSAO = "1.1.0";
  const $app = document.getElementById("app");
  const E = { tela: "painel", dados: null, carregando: false, filtro: "pendentes", erro: "" };

  // ---------- utilidades ----------
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ler = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  const gravar = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* sem espaço */ } };
  const token = () => ler("rmd_sent_token", null);
  function aplicarTema() { document.documentElement.setAttribute("data-tema", ler("rmd_sent_tema", "escuro")); }
  aplicarTema();
  function avisar(t) {
    const d = document.createElement("div"); d.className = "aviso"; d.textContent = t; document.body.appendChild(d);
    setTimeout(() => d.remove(), 3200);
  }
  const ERROS = {
    LOGIN_INVALIDO: "Senha não confere.", MUITAS_TENTATIVAS: "Muitas tentativas. Espere 15 minutos.", SESSAO_INVALIDA: "Sua entrada venceu. Entre de novo.",
    SENHA_ATUAL_ERRADA: "A senha atual não confere.", SENHA_CURTA: "A senha precisa ter pelo menos 4 caracteres.", IP_INVALIDO: "Endereço inválido.", URL_INVALIDA: "Endereço do site inválido (use https://).",
  };
  async function rpc(nome, args) {
    let r;
    try { r = await fetch(CFG.url + "/rest/v1/rpc/" + nome, { method: "POST", cache: "no-store", headers: { apikey: CFG.chave, Authorization: "Bearer " + CFG.chave, "Content-Type": "application/json" }, body: JSON.stringify(args || {}) }); }
    catch (e) { throw new Error("Sem internet agora."); }
    const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { /* texto */ }
    const cod = !r.ok ? String((j && j.message) || "ERRO").trim() : (j && j.erro) || null;
    if (cod) {
      if (cod === "SESSAO_INVALIDA") { gravar("rmd_sent_token", null); E.dados = null; render(); }
      const er = new Error(ERROS[cod] || "Não deu certo agora. Tente de novo."); er.cod = cod; throw er;
    }
    return j;
  }
  const acao = (a, d) => rpc("seg_acao", { p_token: token(), p_acao: a, p_dados: d || {} });
  function quando(iso) {
    const d = new Date(iso), s = (Date.now() - d.getTime()) / 1000;
    if (s < 60) return "agora";
    if (s < 3600) return "há " + Math.floor(s / 60) + " min";
    if (s < 86400) return "há " + Math.floor(s / 3600) + " h";
    return d.toLocaleDateString("pt-BR") + " " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }
  const NOMES = {
    senha_errada: "Senha errada", forca_bruta: "Ataque de força bruta bloqueado", ip_bloqueado: "Endereço bloqueado tentou de novo",
    aparelho_novo: "Entrada de aparelho novo", fora_horario: "Entrada fora do horário", site_fora: "Site fora do ar", site_volta: "Site voltou",
    acesso_negado: "Acesso negado (código ou chave errada)", conta_nova: "Conta nova criada", erro_sistema: "Erro em um sistema",
  };
  const NIVEL = { critico: "CRÍTICO", atencao: "ATENÇÃO", info: "INFO" };
  const ICO = {
    escudo: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--verde)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
    escudoAlerta: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--vermelho)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 8v5M12 16.5v.5"/></svg>',
  };

  // ---------- entrar ----------
  function telaEntrar() {
    $app.innerHTML = `<div class="entrar"><form class="cartao" id="fEntrar">
      <div class="escudo" style="margin:0 auto">${ICO.escudo}</div>
      <h1>RMD Sentinela</h1><p>Vigilância de segurança dos sistemas da RMD</p>
      <div class="campo"><label for="usu">Acesso</label><input id="usu" value="Desenvolvedor RMD" readonly></div>
      <div class="campo"><label for="sen">Senha</label><input id="sen" type="password" autocomplete="current-password" required></div>
      <div class="erro" id="erro">${esc(E.erro)}</div>
      <button class="btn verde" style="width:100%">Entrar</button>
      <p class="rodape" style="margin-top:16px">Versão ${VERSAO}</p></form></div>`;
    const f = document.getElementById("fEntrar");
    f.onsubmit = async (ev) => {
      ev.preventDefault(); const b = f.querySelector("button"); b.disabled = true;
      try {
        const r = await rpc("seg_entrar", { p_senha: f.sen.value, p_aparelho: aparelho() });
        gravar("rmd_sent_token", r.token); E.erro = ""; E.senhaInicial = r.senha_inicial;
        await carregar(); if (E.senhaInicial) { E.tela = "ajustes"; render(); avisar("Troque a senha inicial em Ajustes."); }
      } catch (e) { E.erro = e.message; document.getElementById("erro").textContent = e.message; b.disabled = false; }
    };
    setTimeout(() => f.sen && f.sen.focus(), 50);
  }
  function aparelho() { return (/Android/i.test(navigator.userAgent) ? "Android" : /iPhone|iPad/i.test(navigator.userAgent) ? "iPhone" : /Windows/i.test(navigator.userAgent) ? "Computador Windows" : "Computador"); }

  // ---------- dados ----------
  let ultimoCritico = Number(ler("rmd_sent_ultimo", "0"));
  async function carregar(silencioso) {
    if (!token()) return render();
    E.carregando = true;
    try {
      E.dados = await rpc("seg_painel", { p_token: token() });
      const novos = (E.dados.eventos || []).filter((e) => e.gravidade === "critico" && e.id > ultimoCritico);
      if (novos.length) {
        if (silencioso && "Notification" in window && Notification.permission === "granted") {
          try { new Notification("RMD Sentinela: " + (NOMES[novos[0].tipo] || novos[0].tipo), { body: novos[0].app + " · " + (novos[0].detalhe || ""), icon: "icones/icone-192.png" }); } catch (e) { /* ok */ }
        }
        ultimoCritico = Math.max(...novos.map((e) => e.id)); gravar("rmd_sent_ultimo", String(ultimoCritico));
      }
    } catch (e) { if (!silencioso) avisar(e.message); }
    E.carregando = false; render();
  }
  setInterval(() => { if (token() && document.visibilityState === "visible") carregar(true); }, 30000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && token()) carregar(true); });

  // ---------- telas ----------
  function render() {
    if (!token()) return telaEntrar();
    if (!E.dados) { $app.innerHTML = `<div class="entrar"><div class="cartao"><div class="escudo" style="margin:0 auto">${ICO.escudo}</div><h1>RMD Sentinela</h1><p>Carregando a vigilância…</p></div></div>`; return; }
    const d = E.dados, k = d.kpi;
    const empresa = (d.empresa && d.empresa.nome) || "RMD";
    const situacao = k.pendentes > 0 && d.eventos.some((e) => e.gravidade === "critico" && e.situacao === "novo") ? ["alerta", "● Ataque detectado · veja os alertas"]
      : k.pendentes > 0 ? ["atencao", "● " + k.pendentes + " alerta(s) para conferir"] : ["ok", "● Protegido · nenhuma invasão"];
    const ult = d.eventos[0] ? quando(d.eventos[0].em) : "sem registros ainda";
    const telas = [["painel", "Painel"], ["alertas", "Alertas"], ["bloqueios", "Bloqueios"], ["sistemas", "Sistemas e sites"], ["dev", "Desenvolvedor RMD"], ["ajustes", "Ajustes"]];
    $app.innerHTML = `<div class="casca">
      <header class="topo">
        <div class="escudo">${situacao[0] === "alerta" ? ICO.escudoAlerta : ICO.escudo}</div>
        <div class="titulo"><h1>${esc(empresa)} · Sentinela</h1><div class="sub">Vigilância de segurança de todos os sistemas · último registro ${esc(ult)}</div></div>
        <div class="selo ${situacao[0]}">${situacao[1]}</div>
        <div class="acoes-topo"><button class="btn" data-a="atualizar" ${E.carregando ? "disabled" : ""}>${E.carregando ? "Varrendo…" : "Varrer agora"}</button></div>
      </header>
      <nav class="menu" aria-label="Menu">${telas.map(([t, n]) => `<button data-tela="${t}" class="${E.tela === t ? "ativo" : ""}">${n}${t === "alertas" && k.pendentes ? ` <span class="conta">${k.pendentes}</span>` : ""}</button>`).join("")}</nav>
      ${({ painel: telaPainel, alertas: telaAlertas, bloqueios: telaBloqueios, sistemas: telaSistemas, dev: telaDev, ajustes: telaAjustes })[E.tela](d)}
      <div class="rodape">RMD Sentinela ${VERSAO} · atualiza sozinho a cada 30 segundos</div>
    </div>`;
    ligar();
  }
  function kpis(k) {
    const c = (cor, rot, num, det) => `<div class="kpi" style="--cor:var(${cor})"><div class="rot">${rot}</div><div class="num">${num}</div><div class="det">${det}</div></div>`;
    return `<section class="kpis">
      ${c(k.senhas ? "--ambar" : "--verde", "Senhas erradas (24 h)", k.senhas, "em " + k.sistemas_senhas + " sistema(s)")}
      ${c(k.bloqueados ? "--vermelho" : "--verde", "Endereços bloqueados", k.bloqueados, k.bloqueados_24h + " bloqueio(s) automático(s) em 24 h")}
      ${c("--ciano", "Aparelhos novos (24 h)", k.aparelhos, k.aparelhos_ok + " confirmado(s) pelo dono")}
      ${c(k.criticos_30d ? "--vermelho" : "--verde", "Ataques graves (30 dias)", k.criticos_30d, k.criticos_30d ? "todos bloqueados na hora" : "nenhum ataque grave")}
      ${c(k.sites && k.sites_ok < k.sites ? "--vermelho" : "--verde", "Sites no ar", k.sites_ok + "/" + k.sites, k.sites_ms ? "resposta média " + k.sites_ms + " ms" : "aguardando verificação")}
    </section>`;
  }
  function alertaHtml(e, compacto) {
    const titulo = NOMES[e.tipo] || e.tipo;
    const quem = [e.app, e.usuario ? '"' + e.usuario + '"' : "", e.ip ? "IP " + e.ip : "", e.aparelho || ""].filter(Boolean).join(" · ");
    const pend = e.situacao === "novo" && e.gravidade !== "info";
    let acoes = "";
    if (pend && e.tipo === "aparelho_novo") acoes = `<button class="btn verde peq" data-a="liberar" data-id="${e.id}">Foi a pessoa, liberar</button><button class="btn verm peq" data-a="bloquear" data-id="${e.id}">Bloquear endereço</button>`;
    else if (pend) acoes = `<button class="btn neutro peq" data-a="liberar" data-id="${e.id}">Já vi</button>${e.ip && e.tipo !== "forca_bruta" ? `<button class="btn verm peq" data-a="bloquear" data-id="${e.id}">Bloquear endereço</button>` : ""}`;
    else if (e.situacao !== "novo") acoes = `<span class="${e.situacao === "bloqueado" ? "er-t" : "ok-t"}" style="font-size:13px">${e.situacao === "bloqueado" ? "Bloqueado" : "Conferido"}</span>`;
    return `<div class="alerta ${e.gravidade} ${e.situacao !== "novo" && e.gravidade !== "info" ? "resolvido" : ""}">
      <div class="nivel">${NIVEL[e.gravidade] || e.gravidade}</div>
      <div class="corpo"><b>${esc(titulo)}</b><small>${esc(e.detalhe || "")}${compacto ? "" : ""}</small><small>${esc(quem)} · ${esc(quando(e.em))}</small></div>
      <div class="acoes">${acoes}</div></div>`;
  }
  function telaPainel(d) {
    const pend = d.eventos.filter((e) => e.situacao === "novo" && e.gravidade !== "info").slice(0, 5);
    const lista = pend.length ? pend : d.eventos.slice(0, 4);
    const max = Math.max(1, ...d.horas.map((h) => h.n));
    const barras = d.horas.map((h) => `<div class="${h.n >= 8 ? "alto" : h.n >= 3 ? "medio" : ""}" style="height:${Math.round((h.n / max) * 100)}%" title="${h.h}h: ${h.n}"></div>`).join("");
    const ch = d.checagens, r = d.regras;
    const senhaIni = ch.senha_inicial_jur + ch.senha_inicial_ov;
    return `${kpis(d.kpi)}
    <div class="grade">
      <div class="col g">
        <section class="cartao"><h2>${pend.length ? "Precisa de você" : "Últimos registros"} <button class="btn neutro peq" data-tela="alertas">Ver tudo</button></h2>
          <div class="alertas">${lista.length ? lista.map((e) => alertaHtml(e)).join("") : `<div class="vazio">Nenhuma tentativa registrada ainda. Quando alguém errar a senha ou entrar de aparelho novo, aparece aqui.</div>`}</div></section>
        ${tabelaSistemas(d)}
      </div>
      <div class="col p">
        <section class="cartao"><h2>Tentativas nas últimas 24 h</h2><div class="barras">${barras}</div>
          <div class="eixo"><span>${d.horas[0].h}h</span><span>${d.horas[6].h}h</span><span>${d.horas[12].h}h</span><span>${d.horas[18].h}h</span><span>agora</span></div></section>
        <section class="cartao"><h2>Regras de vigilância</h2><div class="lista">
          ${regraLinha("Força bruta: " + r.limite + " senhas erradas em " + r.janela_min + " min", r.forca_bruta)}
          ${regraLinha("Aparelho novo pede confirmação do dono", r.aparelho_novo)}
          ${regraLinha("Entrada fora do horário (" + r.hora_ini + "h às " + r.hora_fim + "h)", r.fora_horario)}
          ${regraLinha("Endereço bloqueado fica " + r.bloqueio_horas + " h sem entrar", true)}
        </div></section>
        <section class="cartao"><h2>Verificação da configuração</h2><div class="lista">
          ${chk(ch.tabelas_sem_protecao === 0, "Proteção das tabelas ligada em todo o banco", ch.tabelas_sem_protecao + " tabela(s) sem proteção")}
          ${chk(senhaIni === 0, "Todas as pessoas já trocaram a senha inicial", senhaIni + " pessoa(s) ainda com a senha inicial (Jurídico " + ch.senha_inicial_jur + ", Orça-Vidros " + ch.senha_inicial_ov + ")")}
          ${chk(!ch.senha_inicial_seg, "Senha do Sentinela já trocada", "Troque a senha inicial do Sentinela em Ajustes")}
          ${chk(ch.push > 0, "Avisos no celular ligados (" + ch.push + " aparelho(s))", "Ligue os avisos no celular em Ajustes")}
          ${chk(d.kpi.erros_24h === 0, "Nenhum erro nos sistemas em 24 h", d.kpi.erros_24h + " erro(s) registrados nos sistemas em 24 h")}
        </div></section>
      </div>
    </div>`;
  }
  const regraLinha = (t, on) => `<div class="item"><span>${esc(t)}</span><b class="${on ? "ok-t" : "av-t"}">${on ? "ligada" : "desligada"}</b></div>`;
  const chk = (ok, bom, ruim) => `<div class="item"><span>${esc(ok ? bom : ruim)}</span><b class="${ok ? "ok-t" : "av-t"}">${ok ? "✓" : "!"}</b></div>`;
  function tabelaSistemas(d) {
    const linhas = d.por_sistema.map((s) => `<tr><td>${esc(s.app)}</td><td class="${s.senhas >= 10 ? "av-t" : ""}">${s.senhas}</td><td>${s.bloqueios}</td><td>${s.aparelhos}</td><td class="${s.criticos ? "er-t" : "ok-t"}">${s.criticos ? "C" : s.senhas >= 10 ? "B" : "A"}</td></tr>`).join("");
    return `<section class="cartao"><h2>Por sistema (7 dias)</h2>${linhas ? `<div class="tabela"><table><thead><tr><th>Sistema</th><th>Senhas erradas</th><th>Bloqueios</th><th>Aparelhos novos</th><th>Nota</th></tr></thead><tbody>${linhas}</tbody></table></div>` : `<div class="vazio">Todos os sistemas da RMD estão ligados ao Sentinela. Nenhuma tentativa nos últimos 7 dias.</div>`}</section>`;
  }
  function telaAlertas(d) {
    const f = E.filtro;
    const lista = d.eventos.filter((e) => f === "todos" ? true : f === "pendentes" ? e.situacao === "novo" && e.gravidade !== "info" : e.gravidade === f);
    const op = [["pendentes", "Para conferir"], ["critico", "Críticos"], ["atencao", "Atenção"], ["info", "Informação"], ["todos", "Todos"]];
    return `<section class="cartao"><h2>Alertas <span style="display:flex;gap:8px;flex-wrap:wrap">${d.kpi.pendentes ? `<button class="btn neutro peq" data-a="todosvistos">Marcar todos como vistos</button>` : ""}</span></h2>
      <div class="menu" style="margin-bottom:12px">${op.map(([v, n]) => `<button data-filtro="${v}" class="${f === v ? "ativo" : ""}">${n}</button>`).join("")}</div>
      <div class="alertas">${lista.length ? lista.map((e) => alertaHtml(e)).join("") : `<div class="vazio">Nada aqui.</div>`}</div></section>`;
  }
  function telaBloqueios(d) {
    const linhas = d.bloqueios.map((b) => `<tr><td>${esc(b.ip)}</td><td>${esc(b.motivo || "")}</td><td>${esc(b.app || "Todos")}</td><td>${b.expira_em ? "até " + new Date(b.expira_em).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "permanente"}</td><td><button class="btn neutro peq" data-a="desbloquear" data-ip="${esc(b.ip)}">Desbloquear</button></td></tr>`).join("");
    return `<section class="cartao"><h2>Endereços bloqueados</h2>
      <p style="color:var(--suave);margin:0 0 12px;font-size:14px">Um endereço bloqueado não consegue entrar em nenhum sistema da RMD ligado ao Sentinela.</p>
      ${linhas ? `<div class="tabela"><table><thead><tr><th>Endereço (IP)</th><th>Motivo</th><th>Sistema</th><th>Validade</th><th></th></tr></thead><tbody>${linhas}</tbody></table></div>` : `<div class="vazio">Nenhum endereço bloqueado agora.</div>`}</section>
    <form class="cartao" id="fBloq"><h2>Bloquear um endereço na mão</h2>
      <div class="linha2"><div class="campo"><label for="bip">Endereço (IP)</label><input id="bip" required placeholder="ex.: 45.155.10.20"></div>
      <div class="campo"><label for="bmot">Motivo</label><input id="bmot" placeholder="opcional"></div></div>
      <button class="btn verm">Bloquear</button></form>`;
  }
  function telaSistemas(d) {
    const sites = d.sites.map((s) => `<tr><td>${esc(s.nome)}</td><td class="${s.ok == null ? "" : s.ok ? "ok-t" : "er-t"}">${s.ok == null ? "aguardando" : s.ok ? "no ar" : "FORA (" + (s.status || "sem resposta") + ")"}</td><td>${s.ms != null ? s.ms + " ms" : "–"}</td><td>${s.verificado_em ? quando(s.verificado_em) : "–"}</td></tr>`).join("");
    return `${tabelaSistemas(d)}
    <section class="cartao"><h2>Sites e nuvem</h2><div class="tabela"><table><thead><tr><th>Site</th><th>Situação</th><th>Resposta</th><th>Verificado</th></tr></thead><tbody>${sites}</tbody></table></div></section>
    <section class="cartao"><h2>Sistemas ligados ao Sentinela</h2><div class="lista">
      ${regraLinha("RMD Jurídico, Orça-Vidros e Rede Vidro: senha errada, força bruta com bloqueio, aparelho novo, horário", true)}
      ${regraLinha("AudioLab, NeuroTrilha, Obra 360 e cópias do Atendimento/Church: código ou chave errada, com bloqueio", true)}
      ${regraLinha("Contas de e-mail (BETA/ALFA, Aterrisse, Pede Sul, NeuroTrilha, PontoFace): aparelho novo, horário, conta nova", true)}
      ${regraLinha("RMD Vendas Auto: senha errada e trava do painel", true)}
      ${regraLinha("Erros de todos os sistemas (Aterrisse, Pede Sul, NeuroTrilha e registro central)", true)}
      ${regraLinha("Sites, aplicativos e funções da nuvem no ar (a cada 5 minutos)", true)}
    </div></section>`;
  }
  function telaDev(d) {
    const r = d.regras;
    const ch = (id, t, v) => `<label class="chave"><span>${t}</span><input type="checkbox" id="${id}" ${v ? "checked" : ""}></label>`;
    return `<form class="cartao" id="fRegras"><h2>Regras de vigilância (Desenvolvedor RMD)</h2>
      ${ch("r_fb", "Bloquear força bruta automaticamente", r.forca_bruta)}
      <div class="linha2" style="margin-top:10px">
        <div class="campo"><label for="r_lim">Senhas erradas para bloquear</label><input id="r_lim" type="number" min="3" max="50" value="${r.limite}"></div>
        <div class="campo"><label for="r_jan">Dentro de quantos minutos</label><input id="r_jan" type="number" min="1" max="240" value="${r.janela_min}"></div>
        <div class="campo"><label for="r_hb">Horas de bloqueio</label><input id="r_hb" type="number" min="1" max="720" value="${r.bloqueio_horas}"></div>
      </div>
      ${ch("r_ap", "Avisar entrada de aparelho novo", r.aparelho_novo)}
      ${ch("r_fh", "Avisar entrada fora do horário", r.fora_horario)}
      <div class="linha2" style="margin-top:10px">
        <div class="campo"><label for="r_hi">Horário normal começa (h)</label><input id="r_hi" type="number" min="0" max="23" value="${r.hora_ini}"></div>
        <div class="campo"><label for="r_hf">Horário normal termina (h)</label><input id="r_hf" type="number" min="1" max="24" value="${r.hora_fim}"></div>
      </div>
      ${ch("r_aa", "Mandar aviso no celular também para alertas de atenção (não só críticos)", r.avisar_atencao)}
      <button class="btn verde" style="margin-top:12px">Salvar regras</button></form>
    <form class="cartao" id="fSite"><h2>Vigiar mais um site</h2>
      <div class="linha2"><div class="campo"><label for="s_nome">Nome</label><input id="s_nome" required placeholder="ex.: RMD AudioLab"></div>
      <div class="campo"><label for="s_url">Endereço</label><input id="s_url" required placeholder="https://..."></div></div>
      <button class="btn">Adicionar site</button></form>`;
  }
  function telaAjustes(d) {
    const tema = ler("rmd_sent_tema", "escuro");
    const pushOk = "serviceWorker" in navigator && "PushManager" in window;
    return `<section class="cartao"><h2>Aparência</h2>
      <div class="temas">${[["escuro", "Escuro"], ["medio", "Médio"], ["claro", "Claro"]].map(([v, n]) => `<button class="btn neutro ${tema === v ? "ativo" : ""}" data-tema="${v}">${n}</button>`).join("")}</div></section>
    <form class="cartao" id="fEmpresa"><h2>Nome da empresa no cabeçalho</h2>
      <div class="campo"><label for="e_nome">Nome</label><input id="e_nome" value="${esc((d.empresa && d.empresa.nome) || "RMD")}" maxlength="60"></div>
      <button class="btn verde">Salvar nome</button></form>
    <section class="cartao"><h2>Avisos no celular</h2>
      <p style="color:var(--suave);margin:0 0 12px;font-size:14px">Recebe o alerta mesmo com o Sentinela fechado (no iPhone, só com o ícone na Tela de Início).</p>
      ${pushOk ? `<button class="btn verde" data-a="push">Ligar avisos neste aparelho</button>` : `<div class="vazio">Este navegador não aceita avisos.</div>`}</section>
    <form class="cartao" id="fSenha"><h2>Trocar senha</h2>
      <div class="linha2"><div class="campo"><label for="s_at">Senha atual</label><input id="s_at" type="password" required autocomplete="current-password"></div>
      <div class="campo"><label for="s_nv">Senha nova</label><input id="s_nv" type="password" required minlength="4" autocomplete="new-password"></div></div>
      <button class="btn">Trocar senha</button></form>
    <section class="cartao"><button class="btn verm" data-a="sair">Sair deste aparelho</button></section>`;
  }

  // ---------- ações ----------
  function ligar() {
    $app.querySelectorAll("[data-tela]").forEach((b) => b.onclick = () => { E.tela = b.dataset.tela; render(); window.scrollTo(0, 0); });
    $app.querySelectorAll("[data-filtro]").forEach((b) => b.onclick = () => { E.filtro = b.dataset.filtro; render(); });
    $app.querySelectorAll("[data-tema]").forEach((b) => b.onclick = () => { gravar("rmd_sent_tema", b.dataset.tema); aplicarTema(); render(); });
    $app.querySelectorAll("[data-a]").forEach((b) => b.onclick = () => executar(b));
    const on = (id, fn) => { const f = document.getElementById(id); if (f) f.onsubmit = async (ev) => { ev.preventDefault(); const bt = f.querySelector("button"); bt.disabled = true; try { await fn(f); } catch (e) { avisar(e.message); } bt.disabled = false; }; };
    on("fBloq", async () => { await acao("bloquear_ip", { ip: document.getElementById("bip").value, motivo: document.getElementById("bmot").value }); avisar("Endereço bloqueado."); await carregar(); });
    on("fRegras", async () => {
      const v = (id) => document.getElementById(id), n = (id) => Number(v(id).value);
      await acao("regras", { forca_bruta: v("r_fb").checked, limite: n("r_lim"), janela_min: n("r_jan"), bloqueio_horas: n("r_hb"), aparelho_novo: v("r_ap").checked, fora_horario: v("r_fh").checked, hora_ini: n("r_hi"), hora_fim: n("r_hf"), avisar_atencao: v("r_aa").checked });
      avisar("Regras salvas."); await carregar();
    });
    on("fSite", async () => { await acao("site_add", { nome: document.getElementById("s_nome").value, url: document.getElementById("s_url").value }); avisar("Site adicionado. A verificação roda a cada 5 minutos."); await carregar(); });
    on("fEmpresa", async () => { await acao("empresa", { nome: document.getElementById("e_nome").value }); avisar("Nome salvo."); await carregar(); });
    on("fSenha", async (f) => { await acao("senha", { atual: document.getElementById("s_at").value, nova: document.getElementById("s_nv").value }); f.reset(); avisar("Senha trocada. Os outros aparelhos precisam entrar de novo."); await carregar(); });
  }
  async function executar(b) {
    const a = b.dataset.a; b.disabled = true;
    try {
      if (a === "atualizar") await carregar();
      else if (a === "liberar") { await acao("liberar_evento", { id: Number(b.dataset.id) }); await carregar(); }
      else if (a === "bloquear") { await acao("bloquear_evento", { id: Number(b.dataset.id) }); avisar("Endereço bloqueado."); await carregar(); }
      else if (a === "todosvistos") { await acao("resolver_todos"); await carregar(); }
      else if (a === "desbloquear") { await acao("desbloquear_ip", { ip: b.dataset.ip }); avisar("Endereço liberado."); await carregar(); }
      else if (a === "push") await ligarPush();
      else if (a === "sair") { try { await acao("sair"); } catch (e) { /* ok */ } gravar("rmd_sent_token", null); E.dados = null; render(); }
    } catch (e) { avisar(e.message); }
    b.disabled = false;
  }
  async function nuvem(corpo) {
    const r = await fetch(CFG.url + "/functions/v1/sentinela", { method: "POST", headers: { apikey: CFG.chave, "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ token: token() }, corpo)) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.erro) throw new Error(j.erro || "Não deu certo agora.");
    return j;
  }
  async function ligarPush() {
    if (Notification.permission !== "granted" && (await Notification.requestPermission()) !== "granted") throw new Error("Os avisos foram recusados neste aparelho. Libere nas configurações do navegador.");
    const reg = await navigator.serviceWorker.ready;
    const { chave } = await nuvem({ acao: "chave" });
    const b = atob(chave.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((chave.length + 3) % 4));
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(b, (c) => c.charCodeAt(0)) });
    await nuvem({ acao: "inscrever", sub: sub.toJSON() });
    avisar("Avisos ligados. Chegou uma mensagem de teste?"); await carregar();
  }

  if (token()) carregar(); else render();
})();
