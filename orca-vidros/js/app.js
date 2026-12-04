/* RMD Orça-Vidros — telas, armazenamento no aparelho, PDF, WhatsApp e voz. */
(function () {
  "use strict";
  const D = window.OV_DADOS, C = window.OV_CALC, DES = window.OV_DESENHO;
  const CHAVE = "rmd_orcavidros_v1";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const R$ = C.fmtR, num = C.fmtNum;

  // ------------------------------------------------------------------ dados no aparelho
  function mesclar(base, extra) {
    if (Array.isArray(base) || typeof base !== "object" || base === null) return extra === undefined ? base : extra;
    const out = Object.assign({}, base);
    Object.keys(extra || {}).forEach((k) => { out[k] = (k in base) ? mesclar(base[k], extra[k]) : extra[k]; });
    return out;
  }
  function carregar() {
    try {
      const b = JSON.parse(localStorage.getItem(CHAVE));
      if (b && b.ajustes) {
        const antigo = b.ajustes.precos && b.ajustes.precos.base !== 2;
        if (antigo) {
          if (b.ajustes.precos.exemplo !== false) { b.ajustes.precos = clone(D.AJUSTES_INICIAIS.precos); (b.ajustes.roldanas || []).forEach((r) => { const n = D.AJUSTES_INICIAIS.roldanas.find((x) => x.id === r.id); if (n && !r.preco) r.preco = n.preco; }); }
          else { b.ajustes.precos.margem = 0; b.ajustes.precos.base = 2; } // quem já pôs preço de venda continua igual
        }
        b.ajustes = mesclar(clone(D.AJUSTES_INICIAIS), b.ajustes); b.orcamentos = b.orcamentos || []; return b;
      }
    } catch (e) { /* começa do zero */ }
    return { ajustes: clone(D.AJUSTES_INICIAIS), orcamentos: [], seq: 0 };
  }
  let banco = carregar();
  const aj = () => banco.ajustes;
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(banco)); } catch (e) { aviso("Não deu para salvar: memória do aparelho cheia."); } }
  window.OV_APP = { ajustes: aj };

  function aviso(t) { const a = $("#aviso"); a.textContent = t; a.classList.add("ver"); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove("ver"), 2600); }
  function tema() { document.documentElement.dataset.tema = aj().tema || "escuro"; const m = $('meta[name="theme-color"]'); if (m) m.content = getComputedStyle(document.documentElement).getPropertyValue("--fundo").trim() || "#070F22"; }
  function hoje() { return new Date().toISOString(); }
  function dataBr(iso) { const d = new Date(iso); return d.toLocaleDateString("pt-BR"); }
  function orc(id) { return banco.orcamentos.find((o) => o.id === id); }
  function digitos(s) { return String(s || "").replace(/\D/g, ""); }

  // ------------------------------------------------------------------ ícones (traço)
  const I = {
    voltar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    mais: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    lista: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
    gente: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.5-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 14.6c2.6.2 4.5 1.9 5.2 4.9"/></svg>',
    preco: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 12l9-9h8v8l-9 9z"/><circle cx="16" cy="8" r="1.5"/></svg>',
    ajuste: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
    pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 14h6M9 18h4"/></svg>',
    zap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9c0 3 2.5 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z"/></svg>',
    fabrica: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 21V10l6 4V10l6 4V6h6v15z"/><path d="M7 18h2M12 18h2M17 18h2"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    copiar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    lixo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    escudo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    vidro: '<svg viewBox="0 0 34 34" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5EE7FF"/><stop offset="1" stop-color="#2B6BE0"/></linearGradient></defs><rect x="1" y="1" width="32" height="32" rx="9" fill="#0B1630" stroke="url(#lg)" stroke-width="2"/><rect x="8" y="7" width="18" height="20" rx="1.5" fill="rgba(94,231,255,.18)" stroke="#5EE7FF" stroke-width="1.5"/><path d="M11 15l6-6M11 21l11-11" stroke="#B8F4FF" stroke-width="1.6" stroke-linecap="round"/></svg>'
  };

  function topo(sub, voltar) {
    const e = aj().empresa, logo = e.logo ? `<img src="${esc(e.logo)}" alt="">` : I.vidro;
    return `<header class="topo">${voltar ? `<a class="btn-ico" href="${voltar}" aria-label="Voltar">${I.voltar}</a>` : ""}
      <div class="marca">${logo}<div class="nomes"><b>${esc(e.nome || "Minha Vidraçaria")}</b><span>${esc(aj().dev.nomeApp || "Orça-Vidros")}${sub ? " · " + esc(sub) : ""}</span></div></div>
      ${voltar ? "" : `<a class="btn-ico" href="#ajustes" aria-label="Ajustes">${I.ajuste}</a>`}</header>`;
  }
  const rodapeRMD = '<div class="marca-rmd">RMD Orça-Vidros · sistema RMD</div>';

  // ------------------------------------------------------------------ peça nova
  function pecaPadrao(modeloId) {
    const m = C.modelo(modeloId || "box-fm");
    const vidro = m.tipo === "espelho" ? { tipo: "espelho", esp: 4, cor: "prata" } : m.tipo === "guarda" ? { tipo: "lamtemp", esp: 10, cor: "incolor" } : m.tipo === "tampo" ? { tipo: "temp", esp: 8, cor: "incolor" } : { tipo: "temp", esp: 8, cor: "incolor" };
    const pux = m.tipo === "correr" || m.tipo === "canto" ? (m.grupo === "janela" || m.id === "sacada" ? { tipo: "concha", cm: 0 } : m.grupo === "box" ? { tipo: "box1", cm: 0 } : { tipo: "tubH", cm: 40 }) : m.tipo === "pivotante" ? (m.grupo === "box" ? { tipo: "box1", cm: 0 } : { tipo: "tubH", cm: m.grupo === "porta" ? 60 : 40 }) : m.tipo === "maxim" || m.tipo === "basculante" ? { tipo: "janela", cm: 0 } : m.tipo === "camarao" ? { tipo: m.grupo === "box" ? "box1" : "botao", cm: 0 } : { tipo: "nenhum", cm: 0 };
    return { modeloId: m.id, ambiente: "", L: m.L, A: m.A, L2: m.L2 || 900, nFolhas: m.mm ? 4 : (m.folhas || m.divisoes || (m.padrao ? m.padrao.length : 1)), lado: "dir", qtd: 1, vidro, puxador: pux, ferragem: "preto", roldanaId: "auto", obs: "" };
  }
  function mini(p, w, h) { const c = C.calcular(p, aj()); return DES.desenhar(p, c, { w: w || 84, h: h || 66, mini: true, cotas: false }); }


  // ------------------------------------------------------------------ vitrine da empresa (topo da entrada)
  const DIAS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const saudacao = (h) => h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
  const dois = (n) => String(n).padStart(2, "0");
  function vitrine() {
    const e = aj().empresa, d = new Date();
    const chip = (ic, txt) => txt ? `<span class="chip">${ic}${esc(txt)}</span>` : "";
    return `<section class="vitrine">
      <div class="vit-fundo" aria-hidden="true">${e.logo ? `<img src="${esc(e.logo)}" alt="">` : I.vidro}</div>
      <div class="vit-grade" aria-hidden="true"></div>
      <div class="vit-linha1">
        <div class="relogio"><div class="hora" id="relHora">${dois(d.getHours())}<span class="pisca">:</span>${dois(d.getMinutes())}</div><div class="data" id="relData">${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}</div></div>
        <div class="tempo" id="tempo">${htmlTempo(tempoGuardado())}</div>
      </div>
      <div class="vit-risco" aria-hidden="true"></div>
      <div class="vit-empresa">
        ${e.logo ? `<img class="vit-logo" src="${esc(e.logo)}" alt="Logo ${esc(e.nome)}">` : ""}
        <div class="vit-nomes"><span class="rot" id="saudacao">${saudacao(d.getHours())}!</span><h1 class="vit-nome">${esc(e.nome || "Minha Vidraçaria")}</h1>${e.slogan ? `<p class="vit-slogan">${esc(e.slogan)}</p>` : ""}</div>
      </div>
      <div class="chips">${chip("CNPJ ", e.doc)}${chip("📞 ", e.fone)}${chip("@ ", e.instagram ? e.instagram.replace(/^@/, "") : "")}${chip("📍 ", e.endereco || e.cidade)}</div>
    </section>`;
  }
  function atualizarRelogio() {
    const h = $("#relHora"); if (!h) return;
    const d = new Date();
    h.innerHTML = `${dois(d.getHours())}<span class="pisca">:</span>${dois(d.getMinutes())}`;
    $("#relData").textContent = `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`;
    const s = $("#saudacao"); if (s) s.textContent = saudacao(d.getHours()) + "!";
  }
  setInterval(atualizarRelogio, 15000);
  // previsão do tempo (Open-Meteo, gratuito, sem chave) da cidade da empresa; guarda 30 minutos
  const CODIGOS = { 0: ["☀️", "Céu limpo"], 1: ["🌤️", "Poucas nuvens"], 2: ["⛅", "Parcialmente nublado"], 3: ["☁️", "Nublado"], 45: ["🌫️", "Neblina"], 48: ["🌫️", "Neblina"], 51: ["🌦️", "Garoa"], 53: ["🌦️", "Garoa"], 55: ["🌦️", "Garoa forte"], 61: ["🌧️", "Chuva fraca"], 63: ["🌧️", "Chuva"], 65: ["🌧️", "Chuva forte"], 80: ["🌦️", "Pancadas de chuva"], 81: ["🌧️", "Pancadas de chuva"], 82: ["⛈️", "Chuva muito forte"], 95: ["⛈️", "Trovoada"], 96: ["⛈️", "Trovoada"], 99: ["⛈️", "Trovoada"] };
  function tempoGuardado() { try { const t = JSON.parse(localStorage.getItem("ov_tempo")); return t && t.cidade === cidadeTempo() ? t : null; } catch (e) { return null; } }
  function cidadeTempo() { return (aj().empresa.cidade || "Aracaju").split(/[·,\-\/]/)[0].trim() || "Aracaju"; }
  function htmlTempo(t) {
    if (!t) return `<div class="tempo-ic">🌡️</div><div><b>--°</b><span>previsão…</span></div>`;
    const [ic, txt] = CODIGOS[t.cod] || ["🌡️", ""];
    const chuva = t.chuva >= 60 ? "Vai chover" : t.chuva >= 30 ? "Pode chover" : "Sem chuva";
    return `<div class="tempo-ic">${t.dia === 0 && t.cod <= 1 ? "🌙" : ic}</div><div><b>${Math.round(t.temp)}°</b><span>${esc(txt)}</span><span class="tempo-chuva ${t.chuva >= 30 ? "sim" : ""}">${chuva} · ${t.chuva}%</span><span class="tempo-mm">mín ${Math.round(t.min)}° · máx ${Math.round(t.max)}°</span></div>`;
  }
  async function buscarTempo() {
    const g = tempoGuardado(); if (g && Date.now() - g.quando < 30 * 60000) return;
    try {
      const cidade = cidadeTempo();
      let lat = -10.9472, lon = -37.0731;
      if (!/^aracaju$/i.test(cidade)) {
        const r = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cidade)}&count=1&language=pt&countryCode=BR`)).json();
        if (r.results && r.results[0]) { lat = r.results[0].latitude; lon = r.results[0].longitude; }
      }
      const p = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1`)).json();
      const t = { cidade, quando: Date.now(), temp: p.current.temperature_2m, cod: p.current.weather_code, dia: p.current.is_day, max: p.daily.temperature_2m_max[0], min: p.daily.temperature_2m_min[0], chuva: p.daily.precipitation_probability_max[0] || 0 };
      localStorage.setItem("ov_tempo", JSON.stringify(t));
      const el = $("#tempo"); if (el) el.innerHTML = htmlTempo(t);
    } catch (e) { const el = $("#tempo"); if (el && !tempoGuardado()) el.innerHTML = `<div class="tempo-ic">🌡️</div><div><b>--°</b><span>sem internet</span></div>`; }
  }
  setInterval(buscarTempo, 30 * 60000);

  // efeito de toque (onda de luz) em todos os botões
  document.addEventListener("pointerdown", (ev) => {
    const b = ev.target.closest(".btn, .menu a, .pilula, .btn-ico, .item"); if (!b) return;
    const r = b.getBoundingClientRect(), o = document.createElement("span"), t = Math.max(r.width, r.height) * 2;
    o.className = "onda"; o.style.cssText = `width:${t}px;height:${t}px;left:${ev.clientX - r.left - t / 2}px;top:${ev.clientY - r.top - t / 2}px`;
    b.appendChild(o); setTimeout(() => o.remove(), 650);
  });

  // ------------------------------------------------------------------ telas
  function telaInicio() {
    const agora = new Date(), mes = agora.getMonth(), ano = agora.getFullYear();
    const doMes = banco.orcamentos.filter((o) => { const d = new Date(o.criado); return d.getMonth() === mes && d.getFullYear() === ano; });
    const tot = (lista) => lista.reduce((s, o) => s + C.totalOrcamento(o, aj()).total, 0);
    const aprov = doMes.filter((o) => o.status === "aprovado");
    const espera = banco.orcamentos.filter((o) => o.status === "enviado");
    const M = aj().dev.modulos;
    return `${topo()}
    ${vitrine()}
    <div class="linha-btns acoes-inicio"><button class="btn forte grande" data-acao="novo">${I.mais}Novo orçamento</button>${M.voz ? `<button class="btn vidro-btn grande" data-acao="novoVoz">${I.mic}Falar o serviço</button>` : ""}</div>
    <div class="numeros">
      <div class="numero"><b>${R$(tot(doMes))}</b><span>orçado no mês</span></div>
      <div class="numero"><b>${aprov.length}</b><span>aprovado(s) · ${R$(tot(aprov))}</span></div>
      <div class="numero"><b>${espera.length}</b><span>esperando resposta</span></div>
    </div>
    <div class="titulo-sec"><h2>Menu</h2></div>
    <nav class="menu" aria-label="Menu principal">
      <a href="#lista">${I.lista}<b>Orçamentos</b><span>${banco.orcamentos.length} no total</span></a>
      ${M.clientes ? `<a href="#clientes">${I.gente}<b>Clientes</b><span>Contatos e histórico</span></a>` : ""}
      ${M.precos ? `<a href="#precos">${I.preco}<b>Tabela de preços</b><span>Vidro, kits, puxadores e mão de obra</span></a>` : ""}
      <a href="#ajustes">${I.ajuste}<b>Ajustes</b><span>Empresa, tema e regras técnicas</span></a>
    </nav>
    ${banco.orcamentos.length ? `<div class="titulo-sec"><h2>Últimos orçamentos</h2><a href="#lista">Ver todos</a></div>${banco.orcamentos.slice(-4).reverse().map(itemOrc).join("")}` : ""}
    ${rodapeRMD}`;
  }

  function itemOrc(o) {
    const t = C.totalOrcamento(o, aj()), p0 = o.pecas[0];
    return `<a class="item" href="#ver/${o.id}"><div class="mini-des">${p0 ? mini(p0, 64, 52) : ""}</div><div class="meio"><b>${esc(o.cliente.nome || "Cliente sem nome")}</b><span>Nº ${o.num} · ${o.pecas.length} peça(s) · ${dataBr(o.criado)}</span></div><div class="val">${R$(t.total)}<br><span class="selo ${o.status}">${rotuloStatus(o.status)}</span></div></a>`;
  }
  const rotuloStatus = (s) => ({ rascunho: "Rascunho", enviado: "Enviado", aprovado: "Aprovado", recusado: "Recusado" }[s] || s);

  function telaLista(filtro) {
    filtro = filtro || "todos";
    const lista = banco.orcamentos.filter((o) => filtro === "todos" || o.status === filtro).slice().reverse();
    return `${topo("Orçamentos", "#inicio")}<h1>Orçamentos</h1>
    <div class="pilulas bloco">${["todos", "rascunho", "enviado", "aprovado", "recusado"].map((s) => `<a class="pilula" href="#lista/${s}" aria-pressed="${s === filtro}">${s === "todos" ? "Todos" : rotuloStatus(s)}</a>`).join("")}</div>
    <div class="bloco">${lista.length ? lista.map(itemOrc).join("") : '<p class="suave">Nenhum orçamento aqui ainda.</p>'}</div>
    <div class="bloco"><button class="btn forte cheio" data-acao="novo">${I.mais}Novo orçamento</button></div>${rodapeRMD}`;
  }

  function telaClientes() {
    const mapa = {};
    banco.orcamentos.forEach((o) => { const k = digitos(o.cliente.fone) || (o.cliente.nome || "").toLowerCase(); if (!k) return; (mapa[k] = mapa[k] || { c: o.cliente, l: [] }).l.push(o); });
    const lista = Object.values(mapa);
    return `${topo("Clientes", "#inicio")}<h1>Clientes</h1>
    <div class="bloco">${lista.length ? lista.map((x) => { const tot = x.l.reduce((s, o) => s + C.totalOrcamento(o, aj()).total, 0); const tel = digitos(x.c.fone);
      return `<div class="card"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><div><b>${esc(x.c.nome || "Sem nome")}</b><div class="mini suave">${esc(x.c.fone || "")} ${x.c.bairro ? "· " + esc(x.c.bairro) : ""}</div><div class="mini suave">${x.l.length} orçamento(s) · ${R$(tot)}</div></div>${tel ? `<a class="btn verde" href="https://wa.me/55${tel}" target="_blank" rel="noopener" aria-label="WhatsApp de ${esc(x.c.nome)}">${I.zap}</a>` : ""}</div>
      <div class="pilulas" style="margin-top:10px">${x.l.map((o) => `<a class="pilula" href="#ver/${o.id}">Nº ${o.num} · ${rotuloStatus(o.status)}</a>`).join("")}</div></div>`; }).join("") : '<p class="suave">Os clientes aparecem aqui quando você faz orçamentos.</p>'}</div>${rodapeRMD}`;
  }

  // -------- orçamento: cliente e lista de peças
  function telaOrc(id) {
    const o = orc(id); if (!o) return telaInicio();
    const t = C.totalOrcamento(o, aj());
    return `${topo("Orçamento nº " + o.num, "#inicio")}<h1>Orçamento nº ${o.num}</h1>
    <section class="card bloco" aria-labelledby="tc"><h2 id="tc" style="margin-bottom:10px">Cliente</h2>
      <div class="grade2"><label class="campo">Nome<input data-alvo="orc" data-campo="cliente.nome" value="${esc(o.cliente.nome)}" autocomplete="name"></label>
      <label class="campo">WhatsApp<input data-alvo="orc" data-campo="cliente.fone" value="${esc(o.cliente.fone)}" inputmode="tel" autocomplete="tel"></label></div>
      <div class="grade2" style="margin-top:10px"><label class="campo">Endereço<input data-alvo="orc" data-campo="cliente.endereco" value="${esc(o.cliente.endereco)}"></label>
      <label class="campo">Bairro<input data-alvo="orc" data-campo="cliente.bairro" value="${esc(o.cliente.bairro)}"></label></div>
    </section>
    <div class="titulo-sec"><h2>Peças</h2><span class="suave peq">${num(t.m2, 2)} m² de vidro</span></div>
    ${o.pecas.length ? o.pecas.map((p, i) => { const c = C.calcular(p, aj()); return `<a class="item" href="#peca/${o.id}/${i}"><div class="mini-des">${mini(p, 64, 52)}</div><div class="meio"><b>${esc(c.m.nome)}</b><span>${esc(p.ambiente || "")}${p.ambiente ? " · " : ""}${p.L} × ${p.A} mm · ${p.qtd} un · ${p.vidro.esp} mm</span></div><div class="val">${R$(c.precos.total)}</div></a>`; }).join("") : '<p class="suave">Nenhuma peça ainda.</p>'}
    <div class="bloco"><button class="btn forte cheio" data-acao="addPeca">${I.mais}Adicionar peça</button></div>
    <details class="fold bloco"><summary>Desconto, frete e observações</summary><div>
      <div class="grade2"><label class="campo">Desconto (%)<input data-alvo="orc" data-campo="descontoPct" data-num="1" inputmode="decimal" value="${o.descontoPct || 0}"></label>
      <label class="campo">Frete / deslocamento (R$)<input data-alvo="orc" data-campo="frete" data-num="1" inputmode="decimal" value="${o.frete || 0}"></label></div>
      <label class="campo" style="margin-top:10px">Observações para o cliente<textarea data-alvo="orc" data-campo="obs">${esc(o.obs)}</textarea></label>
    </div></details>
    <div class="rodape-fixo"><div><div class="tot"><b id="totOrc">${R$(t.total)}</b><span>total do orçamento</span></div><a class="btn forte" href="#ver/${o.id}">${I.pdf}Ver orçamento</a></div></div>`;
  }

  // -------- peça: modelo, medidas, vidro, puxador e o painel técnico ao vivo
  let ctxPeca = null;
  function telaPeca(id, idx) {
    const o = orc(id); if (!o || !o.pecas[idx]) return telaOrc(id);
    const p = o.pecas[idx]; ctxPeca = { o, p, idx };
    const m = C.modelo(p.modeloId), dev = aj().dev;
    const grupoAtual = m.grupo;
    const grupos = D.GRUPOS.filter((g) => dev.grupos[g.id] !== false);
    const modelos = D.MODELOS.filter((x) => x.grupo === grupoAtual);
    const vid = D.VIDROS.find((v) => v.id === p.vidro.tipo) || D.VIDROS[0];
    const pux = D.PUXADORES.find((x) => x.id === p.puxador.tipo) || D.PUXADORES[0];
    const temLado = (m.tipo === "correr" && C.padraoDaPeca(p, m) && /^(FM|MF)$/.test(C.padraoDaPeca(Object.assign({}, p, { lado: "dir" }), m))) || m.tipo === "pivotante" || m.tipo === "camarao" || m.tipo === "canto";
    const folhasOpc = m.mm ? [2, 3, 4, 5, 6, 8] : m.tipo === "correr" ? [2, 3, 4, 6] : m.tipo === "camarao" ? [2, 3, 4, 5, 6] : m.tipo === "fixo" ? [1, 2, 3, 4, 5, 6] : null;
    const pil = (campo, valor, rot, atual, extra) => `<button type="button" class="pilula" data-acao="set" data-campo="${campo}" data-valor="${esc(valor)}" aria-pressed="${String(atual) === String(valor)}">${extra || ""}${esc(rot)}</button>`;
    return `${topo("Peça " + (idx + 1), "#orc/" + o.id)}
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h1>${esc(m.nome)}</h1>${dev.modulos.voz ? `<button class="btn-ico" data-acao="voz" aria-label="Falar o serviço" id="btVoz">${I.mic}</button>` : ""}</div>
    <label class="campo bloco">Onde fica (opcional)<input data-alvo="peca" data-campo="ambiente" value="${esc(p.ambiente)}" placeholder="Ex.: banheiro da suíte"></label>
    <section class="bloco" aria-labelledby="tm"><h2 id="tm" class="sr">Modelo</h2>
      <div class="pilulas">${grupos.map((g) => `<button type="button" class="pilula" data-acao="grupo" data-valor="${g.id}" aria-pressed="${g.id === grupoAtual}">${esc(g.nome)}</button>`).join("")}</div>
      <div class="modelos bloco">${modelos.map((x) => { const pp = Object.assign(pecaPadrao(x.id), { ferragem: p.ferragem, vidro: Object.assign({}, p.vidro, { cor: x.tipo === "espelho" ? "prata" : p.vidro.cor }) }); return `<button type="button" class="modelo" data-acao="modelo" data-valor="${x.id}" aria-pressed="${x.id === p.modeloId}"><div class="mini-des">${mini(pp)}</div><span>${esc(x.nome)}</span></button>`; }).join("")}</div>
    </section>
    <section class="card bloco" aria-labelledby="tmed"><h2 id="tmed" style="margin-bottom:10px">Medida do vão (mm)</h2>
      <div class="grade2 medida"><label class="campo">${m.tipo === "tampo" ? "Comprimento" : "Largura"}<input data-alvo="peca" data-campo="L" data-num="1" inputmode="numeric" value="${p.L}"></label>
      <label class="campo">${m.tipo === "tampo" ? "Profundidade" : "Altura"}<input data-alvo="peca" data-campo="A" data-num="1" inputmode="numeric" value="${p.A}"></label></div>
      ${m.tipo === "canto" ? `<div class="grade2 medida" style="margin-top:10px"><label class="campo">Largura da lateral<input data-alvo="peca" data-campo="L2" data-num="1" inputmode="numeric" value="${p.L2}"></label><span></span></div>` : ""}
      <div class="grade2" style="margin-top:10px"><label class="campo">Quantidade de peças iguais<input data-alvo="peca" data-campo="qtd" data-num="1" inputmode="numeric" value="${p.qtd}"></label>
      ${folhasOpc ? `<label class="campo">${m.tipo === "fixo" ? "Divisões" : "Número de folhas"}<select data-alvo="peca" data-campo="nFolhas" data-num="1">${folhasOpc.map((n) => `<option value="${n}" ${+p.nFolhas === n ? "selected" : ""}>${n}</option>`).join("")}</select></label>` : "<span></span>"}</div>
      ${temLado ? `<div class="rot" style="margin-top:12px">${m.tipo === "pivotante" || m.tipo === "camarao" ? "Dobradiças / pivôs" : "Folha de correr"}</div><div class="pilulas" style="margin-top:6px">${pil("lado", "esq", "À esquerda", p.lado)}${pil("lado", "dir", "À direita", p.lado)}</div>` : ""}
    </section>
    <section class="card bloco" aria-labelledby="tv"><h2 id="tv" style="margin-bottom:10px">Vidro</h2>
      <div class="pilulas">${D.VIDROS.map((v) => pil("vidro.tipo", v.id, v.nome, p.vidro.tipo)).join("")}</div>
      <div class="rot" style="margin-top:12px">Espessura</div><div class="pilulas" style="margin-top:6px">${vid.esp.map((e) => pil("vidro.esp", e, e + " mm", p.vidro.esp)).join("")}</div>
      <div class="rot" style="margin-top:12px">Cor</div><div class="pilulas" style="margin-top:6px">${D.CORES.map((c) => pil("vidro.cor", c.id, c.nome, p.vidro.cor, `<span class="bolinha" style="background:${c.tinta}"></span>`)).join("")}</div>
    </section>
    <section class="card bloco" aria-labelledby="tp"><h2 id="tp" style="margin-bottom:10px">Puxador e ferragem</h2>
      <div class="pilulas">${D.PUXADORES.map((x) => pil("puxador.tipo", x.id, x.nome, p.puxador.tipo)).join("")}</div>
      ${pux.tamanhos && pux.tamanhos[0].cm ? `<div class="rot" style="margin-top:12px">Tamanho</div><div class="pilulas" style="margin-top:6px">${pux.tamanhos.map((t) => pil("puxador.cm", t.cm, t.cm + " cm", p.puxador.cm)).join("")}</div>` : ""}
      <div class="rot" style="margin-top:12px">Cor da ferragem</div><div class="pilulas" style="margin-top:6px">${D.FERRAGEM.map((f) => pil("ferragem", f.id, f.nome, p.ferragem, `<span class="bolinha" style="background:${f.cor}"></span>`)).join("")}</div>
      ${m.tipo === "correr" || m.tipo === "canto" ? `<label class="campo" style="margin-top:12px">Roldanas<select data-alvo="peca" data-campo="roldanaId"><option value="auto" ${p.roldanaId === "auto" ? "selected" : ""}>Escolher sozinho pelo peso</option>${aj().roldanas.map((r) => `<option value="${r.id}" ${p.roldanaId === r.id ? "selected" : ""}>${esc(r.nome)}${r.parKg ? " · par " + r.parKg + " kg" : " · sem carga informada"}</option>`).join("")}</select></label>` : ""}
      <label class="campo" style="margin-top:12px">Observação para a têmpera (furos, recortes)<input data-alvo="peca" data-campo="obs" value="${esc(p.obs)}" placeholder="Ex.: recorte para tomada a 1,10 m do piso"></label>
    </section>
    <div id="painel" class="bloco">${painelTecnico(p)}</div>
    <div class="linha-btns bloco"><button class="btn" data-acao="dupPeca">${I.copiar}Duplicar peça</button><button class="btn perigo" data-acao="delPeca">${I.lixo}Excluir peça</button></div>
    <div class="rodape-fixo"><div><div class="tot"><b id="totPeca">${R$(C.calcular(p, aj()).precos.total)}</b><span>esta peça</span></div><a class="btn forte" href="#orc/${o.id}">Salvar peça</a></div></div>`;
  }

  function painelTecnico(p) {
    const c = C.calcular(p, aj());
    if (c.vazio) return `<div class="caixa-alerta">${esc(c.alertas[0])}</div>`;
    const cortes = c.cortes.map((k) => `<tr><td>${k.qtd} × ${esc(k.rotulo.replace(/^(Frente|Lateral) · /, ""))}</td><td>${k.w} × ${k.h} mm</td></tr>`).join("");
    const exemplo = aj().precos.exemplo ? '<div class="faixa-exemplo">Preços de exemplo. Coloque os seus em Tabela de preços.</div>' : "";
    return `<div class="desenho">${DES.desenhar(p, c, { w: 380, h: 340 })}</div>
    <div class="tec bloco">
      <div class="card"><span class="rot">Vidro</span><b>${num(c.areaVidro, 2)} m²</b><span class="mini suave">medida de corte</span></div>
      <div class="card"><span class="rot">Peso total</span><b>${num(c.pesoTotal, 1)} kg</b><span class="mini suave">${p.vidro.esp} mm × 2,5 kg por m²</span></div>
    </div>
    <div class="card bloco"><h3>Medidas de corte (para a têmpera)</h3><table class="tabela" style="margin-top:6px">${cortes}</table></div>
    ${c.roldanas.length ? `<div class="caixa-rold bloco"><h3 style="margin-bottom:6px">Roldanas pelo peso da folha</h3>${c.roldanas.map((r) => `<div class="peq" style="margin-top:4px">${esc(r.txt)}</div>`).join("")}</div>` : ""}
    ${c.alertas.length ? `<div class="bloco">${c.alertas.map((a) => `<div class="caixa-alerta">${esc(a)}</div>`).join("")}</div>` : ""}
    <details class="fold bloco"><summary>Como foi calculado</summary><div>${c.formulas.map((f) => `<div class="formula">${esc(f)}</div>`).join("")}</div></details>
    <div class="card bloco"><h3 style="margin-bottom:6px">Valores desta peça</h3>${exemplo}<table class="tabela">${c.precos.itens.map((i) => `<tr><td>${esc(i.nome)}<div class="mini suave">${esc(i.det)}</div>${i.semPreco ? '<div class="sem-preco">sem preço na tabela</div>' : ""}</td><td>${R$(i.valor)}</td></tr>`).join("")}<tr class="total"><td>Total</td><td>${R$(c.precos.total)}</td></tr></table></div>`;
  }
  function atualizarPainel() {
    if (!ctxPeca) return;
    const el = $("#painel"); if (el) el.innerHTML = painelTecnico(ctxPeca.p);
    const t = $("#totPeca"); if (t) t.textContent = R$(C.calcular(ctxPeca.p, aj()).precos.total);
  }

  // -------- orçamento pronto (o que o cliente vê) e pedido da têmpera
  function telaVer(id) {
    const o = orc(id); if (!o) return telaInicio();
    const t = C.totalOrcamento(o, aj()), M = aj().dev.modulos;
    return `${topo("Orçamento nº " + o.num, "#orc/" + o.id)}
    <h1>${esc(o.cliente.nome || "Cliente sem nome")}</h1><p class="suave">Nº ${o.num} · ${dataBr(o.criado)} · válido por ${aj().condicoes.validade} dias</p>
    <div class="pilulas">${["rascunho", "enviado", "aprovado", "recusado"].map((s) => `<button type="button" class="pilula" data-acao="status" data-valor="${s}" aria-pressed="${o.status === s}">${rotuloStatus(s)}</button>`).join("")}</div>
    ${t.pecas.map(({ p, c }, i) => `<div class="card bloco"><div class="desenho">${DES.desenhar(p, c, { w: 380, h: 300 })}</div>
      <div style="display:flex;justify-content:space-between;gap:10px;margin-top:10px"><div><b>${i + 1}. ${esc(c.m.nome)}</b><div class="mini suave">${esc(p.ambiente || "")} ${p.L} × ${p.A} mm · ${p.qtd} un · ${descVidro(p)}</div></div><b>${R$(c.precos.total)}</b></div></div>`).join("")}
    <div class="card bloco"><table class="tabela"><tr><td>Subtotal</td><td>${R$(t.sub)}</td></tr>${t.desc ? `<tr><td>Desconto (${o.descontoPct}%)</td><td>− ${R$(t.desc)}</td></tr>` : ""}${t.frete ? `<tr><td>Frete / deslocamento</td><td>${R$(t.frete)}</td></tr>` : ""}<tr class="total"><td>Total</td><td>${R$(t.total)}</td></tr></table></div>
    ${t.custo ? `<details class="fold so-voce bloco"><summary>Só para você: custo e lucro</summary><div><table class="tabela"><tr><td>Custo do material</td><td>${R$(t.custo)}</td></tr><tr><td>Mão de obra cobrada</td><td>${R$(t.mao)}</td></tr><tr class="total"><td>Fica para a vidraçaria</td><td>${R$(t.lucro)}</td></tr></table><p class="mini suave">Margem + mão de obra, já tirado o desconto. Não aparece no PDF nem no WhatsApp.</p></div></details>` : ""}
    <div class="linha-btns bloco"><button class="btn forte" data-acao="pdf">${I.pdf}Gerar PDF</button><button class="btn verde" data-acao="zapCliente">${I.zap}Enviar no WhatsApp</button></div>
    ${M.tempera ? `<div class="bloco"><a class="btn alerta cheio" href="#tempera/${o.id}">${I.fabrica}Pedido de corte para a têmpera</a></div>` : ""}
    <div class="linha-btns bloco"><a class="btn" href="#orc/${o.id}">Editar</a><button class="btn" data-acao="dupOrc">${I.copiar}Duplicar</button><button class="btn perigo" data-acao="delOrc">${I.lixo}Excluir</button></div>${rodapeRMD}`;
  }
  function descVidro(p) { const v = D.VIDROS.find((x) => x.id === p.vidro.tipo), c = D.CORES.find((x) => x.id === p.vidro.cor); return `${v ? v.nome.toLowerCase() : ""} ${p.vidro.esp} mm ${c ? c.nome.toLowerCase() : ""}`; }

  function linhasTempera(o) {
    const linhas = [];
    o.pecas.forEach((p, i) => {
      const c = C.calcular(p, aj()); if (c.vazio) return;
      const pux = D.PUXADORES.find((x) => x.id === p.puxador.tipo);
      const tam = pux && pux.tamanhos ? pux.tamanhos.find((t) => t.cm === +p.puxador.cm) : null;
      c.cortes.forEach((k) => {
        const furos = [];
        if (k.tipo === "M") furos.push("furação de roldanas conforme gabarito do kit");
        if ((k.tipo === "M" || k.tipo === "P") && pux && pux.id !== "nenhum" && pux.id !== "concha") furos.push(`puxador ${pux.nome}${p.puxador.cm ? " " + p.puxador.cm + " cm" : ""}${tam && tam.entreFuros ? ", " + tam.entreFuros + " mm entre furos" : ""}`);
        if (k.tipo === "P" || k.tipo === "A") furos.push("recortes de pivô/dobradiça conforme o kit");
        if (k.tipo === "E" || k.tipo === "T") furos.push("lapidar as bordas");
        if (p.obs) furos.push(p.obs);
        linhas.push({ peca: i + 1, nome: c.m.nome, qtd: k.qtd, w: k.w, h: k.h, rot: k.rotulo, vidro: descVidro(p), area: (k.w / 1000) * (k.h / 1000) * k.qtd, peso: (k.w / 1000) * (k.h / 1000) * p.vidro.esp * 2.5 * k.qtd, obs: furos.join("; ") });
      });
    });
    return linhas;
  }
  function telaTempera(id) {
    const o = orc(id); if (!o) return telaInicio();
    const L = linhasTempera(o);
    const m2 = L.reduce((s, x) => s + x.area, 0), kg = L.reduce((s, x) => s + x.peso, 0);
    return `${topo("Pedido da têmpera", "#ver/" + o.id)}<h1>Pedido de corte</h1><p class="suave">Orçamento nº ${o.num} · ${esc(o.cliente.nome || "")} · medidas em milímetros</p>
    <div class="card bloco"><table class="tabela"><tr><th>Peça</th><th>Medida (L × A)</th></tr>${L.map((x) => `<tr><td><b>${x.qtd} × ${esc(x.vidro)}</b><div class="mini suave">${x.peca}. ${esc(x.nome)} · ${esc(x.rot)}</div>${x.obs ? `<div class="mini">${esc(x.obs)}</div>` : ""}</td><td><b>${x.w} × ${x.h}</b></td></tr>`).join("")}
    <tr class="total"><td>${num(m2, 2)} m² · ${num(kg, 1)} kg</td><td>${L.reduce((s, x) => s + x.qtd, 0)} vidro(s)</td></tr></table></div>
    <label class="campo bloco">WhatsApp da têmpera / distribuidora<input data-alvo="aj" data-campo="empresa.foneTempera" value="${esc(aj().empresa.foneTempera || "")}" inputmode="tel" placeholder="DDD e número"></label>
    <div class="linha-btns bloco"><button class="btn verde" data-acao="zapTempera">${I.zap}Mandar para a têmpera</button><button class="btn" data-acao="pdfTempera">${I.pdf}PDF do pedido</button><button class="btn" data-acao="copiarTempera">${I.copiar}Copiar texto</button></div>${rodapeRMD}`;
  }
  function textoTempera(o) {
    const L = linhasTempera(o), e = aj().empresa;
    return [`Olá! Aqui é ${e.nome}. Pedido de vidro temperado/corte:`, `Ref.: orçamento nº ${o.num}${o.cliente.nome ? " · " + o.cliente.nome : ""}`, ""]
      .concat(L.map((x) => `• ${x.qtd} un · ${x.w} × ${x.h} mm · ${x.vidro}${x.obs ? " (" + x.obs + ")" : ""}`))
      .concat(["", `Total: ${num(L.reduce((s, x) => s + x.area, 0), 2)} m²`, "Medidas em milímetros (largura × altura)."]).join("\n");
  }
  function textoCliente(o, comPdf) {
    const t = C.totalOrcamento(o, aj()), e = aj().empresa, cd = aj().condicoes;
    return [`Olá${o.cliente.nome ? ", " + o.cliente.nome.split(" ")[0] : ""}! Segue o orçamento nº ${o.num} da ${e.nome}:`, ""]
      .concat(t.pecas.map(({ p, c }, i) => `${i + 1}. ${c.m.nome}${p.ambiente ? " (" + p.ambiente + ")" : ""}: ${p.L} × ${p.A} mm, ${descVidro(p)}${p.qtd > 1 ? ", " + p.qtd + " un" : ""} · ${R$(c.precos.total)}`))
      .concat(["", t.desc ? `Desconto: − ${R$(t.desc)}` : "", t.frete ? `Frete: ${R$(t.frete)}` : "", `*Total: ${R$(t.total)}*`, "", `Pagamento: ${cd.pagamento}`, `Prazo: ${cd.prazo}`, `Garantia: ${cd.garantia}`, `Válido por ${cd.validade} dias.`].concat(comPdf ? ["", "O PDF com o desenho de cada peça vai em seguida."] : [])).filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
  }

  // -------- PDF (impressão)
  function imprimir(html) { $("#impressao").innerHTML = html; setTimeout(() => window.print(), 60); }
  function cabPdf(titulo, o) {
    const e = aj().empresa;
    return `<div class="cab"><div class="emp">${e.logo ? `<img src="${esc(e.logo)}" alt="">` : ""}<div><h1>${esc(e.nome)}</h1><div style="font-size:10pt;color:#4A5878">${[e.endereco, e.cidade].filter(Boolean).map(esc).join(" · ")}</div><div style="font-size:9.5pt;color:#4A5878">${[e.doc ? "CNPJ/CPF " + e.doc : "", e.fone ? "WhatsApp " + e.fone : "", e.email, e.instagram ? "@" + e.instagram.replace(/^@/, "") : ""].filter(Boolean).map(esc).join(" · ")}</div></div></div><div class="num">${esc(titulo)}<b>Nº ${o.num}</b>${dataBr(o.criado)}</div></div>`;
  }
  function pdfOrcamento(o) {
    const t = C.totalOrcamento(o, aj()), cd = aj().condicoes;
    let h = `<div class="pdf">${cabPdf("ORÇAMENTO", o)}<div class="cli"><div><b>Cliente:</b> ${esc(o.cliente.nome || "")}</div><div><b>WhatsApp:</b> ${esc(o.cliente.fone || "")}</div><div><b>Endereço:</b> ${esc(o.cliente.endereco || "")}</div><div><b>Bairro:</b> ${esc(o.cliente.bairro || "")}</div></div>`;
    t.pecas.forEach(({ p, c }, i) => {
      const pux = D.PUXADORES.find((x) => x.id === p.puxador.tipo), fer = D.FERRAGEM.find((x) => x.id === p.ferragem);
      h += `<div class="peca"><div>${DES.desenhar(p, c, { w: 300, h: 260, tema: "papel" })}</div><div><h3>${i + 1}. ${esc(c.m.nome)}${p.ambiente ? " · " + esc(p.ambiente) : ""}</h3>
      <ul><li>Vão: ${p.L} × ${p.A} mm${c.m.tipo === "canto" ? " + lateral " + p.L2 + " mm" : ""} · ${p.qtd} un</li><li>Vidro ${descVidro(p)} · ${num(c.areaVidro, 2)} m²</li>
      ${pux && pux.id !== "nenhum" ? `<li>Puxador ${esc(pux.nome)}${p.puxador.cm ? " " + p.puxador.cm + " cm" : ""}</li>` : ""}<li>Ferragem ${esc(fer ? fer.nome.toLowerCase() : "")}${c.roldanas.length ? ` · ${c.roldanas.reduce((s, r) => s + r.qtd, 0) * p.qtd} roldanas` : ""}</li></ul>
      <table style="margin-top:6px">${c.precos.itens.filter((x) => x.valor > 0).map((x) => `<tr><td>${esc(x.nome)}</td><td>${R$(x.valor)}</td></tr>`).join("")}<tr><td><b>Total da peça</b></td><td><b>${R$(c.precos.total)}</b></td></tr></table></div></div>`;
    });
    h += `<div class="totais"><div><span>Subtotal</span><span>${R$(t.sub)}</span></div>${t.desc ? `<div><span>Desconto (${o.descontoPct}%)</span><span>− ${R$(t.desc)}</span></div>` : ""}${t.frete ? `<div><span>Frete</span><span>${R$(t.frete)}</span></div>` : ""}<div class="grande"><span>Total</span><span>${R$(t.total)}</span></div></div>`;
    h += `<div class="cond"><b>Pagamento:</b> ${esc(cd.pagamento)} · <b>Prazo:</b> ${esc(cd.prazo)} · <b>Garantia:</b> ${esc(cd.garantia)} · <b>Validade:</b> ${cd.validade} dias.${o.obs ? "<br><b>Observações:</b> " + esc(o.obs) : ""}<br>Medidas finais conferidas na medição. Desenho ilustrativo, sem escala.</div>`;
    h += `<div class="assina"><div>${esc(aj().empresa.nome)}</div><div>Cliente: ${esc(o.cliente.nome || "")}</div></div><div class="rodape">Feito com RMD Orça-Vidros · sistema RMD</div></div>`;
    return h;
  }
  function pdfTempera(o) {
    const L = linhasTempera(o);
    return (`<div class="pdf">${cabPdf("PEDIDO DE CORTE", o)}<p style="font-size:10pt">Medidas em milímetros (largura × altura). Ref. cliente: ${esc(o.cliente.nome || "")}</p>
    <table><tr><th>Qtd</th><th>Medida (mm)</th><th>Vidro</th><th>Peça</th><th>Furos / observações</th></tr>${L.map((x) => `<tr><td>${x.qtd}</td><td><b>${x.w} × ${x.h}</b></td><td>${esc(x.vidro)}</td><td>${x.peca}. ${esc(x.rot)}</td><td>${esc(x.obs)}</td></tr>`).join("")}</table>
    <div class="totais"><div class="grande"><span>Total</span><span>${num(L.reduce((s, x) => s + x.area, 0), 2)} m²</span></div><div><span>Peso</span><span>${num(L.reduce((s, x) => s + x.peso, 0), 1)} kg</span></div></div>
    ${o.pecas.map((p, i) => { const c = C.calcular(p, aj()); return `<div class="peca"><div>${DES.desenhar(p, c, { w: 300, h: 240, tema: "papel" })}</div><div><h3>${i + 1}. ${esc(c.m.nome)}</h3><div style="font-size:9pt">${c.formulas.map(esc).join("<br>")}</div></div></div>`; }).join("")}
    <div class="rodape">Feito com RMD Orça-Vidros · sistema RMD</div></div>`);
  }


  // -------- arquivo PDF de verdade (para baixar e mandar no WhatsApp)
  let libsPdf = null;
  function carregarLibsPdf() {
    if (libsPdf) return libsPdf;
    const js = (src) => new Promise((ok, erro) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { libsPdf = null; erro(new Error("sem internet")); }; document.head.appendChild(s); });
    libsPdf = Promise.all([js("js/vendor/jspdf.umd.min.js"), js("js/vendor/html2canvas.min.js")]);
    return libsPdf;
  }
  async function arquivoPdf(html, nome) {
    await carregarLibsPdf();
    const caixa = document.createElement("div");
    caixa.className = "pdf-render";
    caixa.innerHTML = html;
    document.body.appendChild(caixa);
    try {
      await new Promise((r) => setTimeout(r, 80));
      const tela = await window.html2canvas(caixa, { scale: 2, backgroundColor: "#ffffff", useCORS: true, logging: false });
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
      const mg = 10, largura = 210 - 2 * mg, alturaPag = 297 - 2 * mg;
      const pxPorMm = tela.width / largura, fatiaPx = Math.floor(alturaPag * pxPorMm);
      // corta as páginas fora dos blocos (peça, totais) para nada ficar partido ao meio
      const topoCaixa = caixa.getBoundingClientRect().top, escala = tela.width / caixa.offsetWidth;
      const blocos = [...caixa.querySelectorAll(".peca, .totais, .cond, .assina, tr")].map((b) => { const r = b.getBoundingClientRect(); return [(r.top - topoCaixa) * escala, (r.bottom - topoCaixa) * escala]; });
      let y = 0, pag = 0;
      while (y < tela.height - 2) {
        let fim = Math.min(y + fatiaPx, tela.height);
        if (fim < tela.height) { const corta = blocos.find(([a, b]) => a < fim && b > fim && a > y + 40); if (corta) fim = Math.floor(corta[0]) - 4; }
        const pedaco = document.createElement("canvas"); pedaco.width = tela.width; pedaco.height = fim - y;
        pedaco.getContext("2d").drawImage(tela, 0, y, tela.width, fim - y, 0, 0, tela.width, fim - y);
        if (pag) doc.addPage();
        doc.addImage(pedaco.toDataURL("image/jpeg", 0.92), "JPEG", mg, mg, largura, (fim - y) / pxPorMm);
        y = fim; pag++;
      }
      return new File([doc.output("blob")], nome, { type: "application/pdf" });
    } finally { caixa.remove(); }
  }
  const nomeArq = (prefixo, o) => `${prefixo}-${o.num}${o.cliente.nome ? "-" + o.cliente.nome.normalize("NFD").replace(/[^\w ]/g, "").trim().split(/\s+/)[0] : ""}.pdf`;
  function baixar(arq) { const a = document.createElement("a"); a.href = URL.createObjectURL(arq); a.download = arq.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  function abrirZap(fone, texto) { const tel = digitos(fone); window.open(`https://wa.me/${tel ? "55" + tel.replace(/^55/, "") : ""}?text=${encodeURIComponent(texto)}`, "_blank", "noopener"); }
  async function enviarPdf(arq, fone, texto) {
    if (navigator.canShare && navigator.canShare({ files: [arq] })) {
      try { await navigator.share({ files: [arq], text: texto }); return "ok"; }
      catch (e) { if (e && e.name === "AbortError") return "cancelou"; }
    }
    // computador ou aparelho sem compartilhamento de arquivo: baixa o PDF e abre a conversa
    baixar(arq);
    abrirZap(fone, texto + "\n\n(PDF em anexo)");
    aviso("PDF salvo nos Downloads. Anexe na conversa do WhatsApp.");
    return "ok";
  }
  // escolha: PDF ou só texto
  function escolherEnvio(para) {
    const f = document.createElement("div");
    f.className = "folha-fundo";
    f.innerHTML = `<div class="folha" role="dialog" aria-modal="true" aria-label="Como enviar">
      <h2>Como enviar ${para === "tempera" ? "para a têmpera" : "para o cliente"}?</h2>
      <button class="btn forte cheio" data-envio="pdf">${I.pdf}PDF com os desenhos</button>
      <button class="btn verde cheio" data-envio="texto">${I.zap}Só o texto</button>
      <button class="btn cheio" data-envio="">Cancelar</button></div>`;
    document.body.appendChild(f);
    return new Promise((ok) => {
      f.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-envio]");
        if (!b && ev.target !== f) return;
        f.remove(); ok(b ? b.dataset.envio : "");
      });
    });
  }
  async function enviar(para) {
    const o = orc(location.hash.split("/")[1]);
    const modo = await escolherEnvio(para);
    if (!modo) return;
    const fone = para === "tempera" ? aj().empresa.foneTempera : o.cliente.fone;
    if (modo === "texto") abrirZap(fone, para === "tempera" ? textoTempera(o) : textoCliente(o, false));
    else {
      aviso("Gerando o PDF…");
      try {
        const arq = para === "tempera" ? await arquivoPdf(pdfTempera(o), nomeArq("pedido-tempera", o)) : await arquivoPdf(pdfOrcamento(o), nomeArq("orcamento", o));
        const r = await enviarPdf(arq, fone, para === "tempera" ? `Pedido de corte · orçamento nº ${o.num}` : textoCurto(o));
        if (r !== "ok") return;
      } catch (e) { aviso("Não deu para gerar o PDF agora. Tente de novo com internet."); return; }
    }
    if (para === "cliente" && o.status === "rascunho") { o.status = "enviado"; salvar(); render(); }
  }
  async function baixarPdf(para) {
    const o = orc(location.hash.split("/")[1]);
    aviso("Gerando o PDF…");
    try { baixar(para === "tempera" ? await arquivoPdf(pdfTempera(o), nomeArq("pedido-tempera", o)) : await arquivoPdf(pdfOrcamento(o), nomeArq("orcamento", o))); aviso("PDF salvo."); }
    catch (e) { aviso("Não deu para gerar o PDF agora. Tente de novo com internet."); }
  }
  function textoCurto(o) {
    const t = C.totalOrcamento(o, aj()), e = aj().empresa;
    return `Olá${o.cliente.nome ? ", " + o.cliente.nome.split(" ")[0] : ""}! Segue o orçamento nº ${o.num} da ${e.nome}, com o desenho de cada peça. Total: ${R$(t.total)}.`;
  }

  // -------- tabela de preços
  function telaPrecos() {
    const P = aj().precos;
    const linha = (campo, rot, valor, sufixo) => `<div class="precos-linha"><span>${esc(rot)}${sufixo ? ` <span class="mini suave">${sufixo}</span>` : ""}</span><input data-alvo="preco" data-campo="${campo}" data-num="1" inputmode="decimal" value="${valor || 0}" aria-label="${esc(rot)}"></div>`;
    const kits = {}; D.MODELOS.forEach((m) => { (kits[m.kit] = kits[m.kit] || []).push(m.nome); });
    const mg = +P.margem || 0, margemReal = mg ? Math.round(mg / (100 + mg) * 100) : 0;
    return `${topo("Tabela de preços", "#inicio")}<h1>Tabela de preços</h1><p class="suave">Coloque o que você <b>paga</b> (custo). O app soma a sua margem no material e a mão de obra, e o cliente vê só o preço final.</p>
    ${P.exemplo ? '<div class="faixa-exemplo">Banco de preços inicial: custos médios levantados em dezembro de 2026 (Aracaju e lojas do Brasil). Confira com a sua têmpera e o seu distribuidor; quando você mudar qualquer valor, o aviso some.</div>' : ""}
    <div class="card bloco margem-card"><div class="precos-linha"><span><b>Margem sobre o material</b> <span class="mini suave">% somado ao custo</span></span><input data-alvo="preco" data-campo="margem" data-num="1" inputmode="decimal" value="${mg}" aria-label="Margem sobre o material"></div>
      <p class="mini suave" style="margin-top:8px">Com ${mg}%: um material que custa R$ 100,00 sai por ${R$(100 * (1 + mg / 100))}. Do preço de venda do material, ${margemReal}% fica com você. O comum no ramo é de 60% a 100%, mais a mão de obra cobrada à parte.</p></div>
    <details class="fold" open><summary>Vidro (custo em R$ por m²)</summary><div>${D.VIDROS.map((v) => v.esp.map((e) => linha(`vidro.${v.id}-${e}`, `${v.nome} ${e} mm`, P.vidro[v.id + "-" + e], "/m²")).join("")).join("")}</div></details>
    <details class="fold"><summary>Acréscimo por cor (%)</summary><div>${D.CORES.map((c) => linha(`corAdicional.${c.id}`, c.nome, P.corAdicional[c.id], "%")).join("")}</div></details>
    <details class="fold"><summary>Kits de ferragem e perfis (custo por conjunto)</summary><div>${Object.keys(kits).filter((k) => k !== "kitNenhum").map((k) => linha(`kit.${k}`, kits[k].join(" / "), P.kit[k])).join("")}</div></details>
    <details class="fold"><summary>Puxadores (custo de cada)</summary><div>${D.PUXADORES.filter((x) => x.id !== "nenhum").map((x) => linha(`puxador.${x.id}`, x.nome, P.puxador[x.id])).join("")}</div></details>
    <details class="fold"><summary>Mão de obra e serviços</summary><div>${linha("maoObraM2", "Mão de obra por m² de vidro", P.maoObraM2, "/m²")}${linha("maoObraPeca", "Mão de obra fixa por peça", P.maoObraPeca)}${linha("lapidacaoMetro", "Lapidação de borda: custo (espelho, tampo)", P.lapidacaoMetro, "/m")}</div></details>
    <details class="fold"><summary>Roldana extra (custo de cada)</summary><div>${aj().roldanas.map((r, i) => `<div class="precos-linha"><span>${esc(r.nome)}</span><input data-alvo="rold" data-i="${i}" data-campo="preco" data-num="1" inputmode="decimal" value="${r.preco || 0}" aria-label="Preço ${esc(r.nome)}"></div>`).join("")}<p class="mini suave">Cobrada só quando a folha precisa de mais de 2 roldanas pelo peso (com a margem somada).</p></div></details>${rodapeRMD}`;
  }

  // -------- ajustes
  function telaAjustes() {
    const a = aj(), e = a.empresa, R = a.regras, cd = a.condicoes;
    const reg = (campo, rot, ajuda) => `<label class="campo" style="margin-top:10px">${esc(rot)}<input data-alvo="aj" data-campo="regras.${campo}" data-num="1" inputmode="decimal" value="${campo.split(".").reduce((o, k) => o[k], R)}"><span class="mini">${esc(ajuda)}</span></label>`;
    return `${topo("Ajustes", "#inicio")}<h1>Ajustes</h1>
    <section class="card bloco"><h2>Aparência</h2><div class="rot" style="margin-top:10px">Tema</div><div class="pilulas" style="margin-top:6px">${[["escuro", "Escuro"], ["medio", "Médio"], ["claro", "Claro"]].map(([v, r]) => `<button type="button" class="pilula" data-acao="tema" data-valor="${v}" aria-pressed="${a.tema === v}">${r}</button>`).join("")}</div></section>
    <section class="card bloco"><h2>Sua empresa</h2><p class="mini suave">Aparece em destaque na entrada do app, no PDF e nas mensagens. A cidade também serve para a previsão do tempo.</p>
      <label class="campo">Nome da empresa<input data-alvo="aj" data-campo="empresa.nome" value="${esc(e.nome)}"></label>
      <label class="campo" style="margin-top:10px">Frase / slogan<input data-alvo="aj" data-campo="empresa.slogan" value="${esc(e.slogan || "")}" placeholder="Ex.: Box, espelhos e vidros temperados"></label>
      <div class="grade2" style="margin-top:10px"><label class="campo">CNPJ ou CPF<input data-alvo="aj" data-campo="empresa.doc" value="${esc(e.doc)}" inputmode="numeric"></label><label class="campo">WhatsApp<input data-alvo="aj" data-campo="empresa.fone" value="${esc(e.fone)}" inputmode="tel"></label></div>
      <div class="grade2" style="margin-top:10px"><label class="campo">E-mail<input data-alvo="aj" data-campo="empresa.email" value="${esc(e.email || "")}" inputmode="email" autocomplete="email"></label><label class="campo">Instagram<input data-alvo="aj" data-campo="empresa.instagram" value="${esc(e.instagram || "")}" placeholder="@suavidracaria"></label></div>
      <label class="campo" style="margin-top:10px">Endereço<input data-alvo="aj" data-campo="empresa.endereco" value="${esc(e.endereco || "")}" placeholder="Rua, número, bairro"></label>
      <label class="campo" style="margin-top:10px">Cidade<input data-alvo="aj" data-campo="empresa.cidade" value="${esc(e.cidade)}" placeholder="Aracaju · SE"></label>
      <div class="campo" style="margin-top:10px">Logo da empresa<label class="btn" style="margin-top:2px">Escolher a logo<input type="file" accept="image/*" data-acao-arquivo="logo" class="sr"></label></div>
      ${e.logo ? `<div style="display:flex;align-items:center;gap:10px;margin-top:8px"><img src="${esc(e.logo)}" alt="Logo atual" style="width:56px;height:56px;border-radius:12px;object-fit:contain;background:#fff"><button class="btn" data-acao="tirarLogo">Tirar logo</button></div>` : ""}
    </section>
    <section class="card bloco"><h2>Condições do orçamento</h2>
      <div class="grade2" style="margin-top:10px"><label class="campo">Validade (dias)<input data-alvo="aj" data-campo="condicoes.validade" data-num="1" inputmode="numeric" value="${cd.validade}"></label><label class="campo">Prazo<input data-alvo="aj" data-campo="condicoes.prazo" value="${esc(cd.prazo)}"></label></div>
      <label class="campo" style="margin-top:10px">Pagamento<input data-alvo="aj" data-campo="condicoes.pagamento" value="${esc(cd.pagamento)}"></label>
      <label class="campo" style="margin-top:10px">Garantia<input data-alvo="aj" data-campo="condicoes.garantia" value="${esc(cd.garantia)}"></label>
    </section>
    <details class="fold bloco"><summary>Regras técnicas de corte</summary><div>
      <p class="mini suave">Confira com o fabricante do seu kit: cada um tem o seu desconto.</p>
      ${reg("transpasse", "Transpasse entre folhas de correr (mm)", "Sobreposição entre a fixa e a de correr. Ficha de kit: mínimo 50 mm.")}
      ${reg("desconto.box", "Desconto na altura · box (mm)", "Altura do vidro = altura do vão menos este valor.")}
      ${reg("desconto.elegance", "Desconto na altura · box Elegance (mm)", "")}
      ${reg("desconto.janela", "Desconto na altura · janela e sacada (mm)", "")}
      ${reg("desconto.porta", "Desconto na altura · porta de correr (mm)", "")}
      ${reg("folgaLateral", "Folga lateral da porta de abrir (mm)", "ORSE/SE: 3 a 5 mm entre peça móvel e fixa.")}
      ${reg("folgaPiso", "Folga no piso (mm)", "ORSE/SE: 7 a 8 mm entre peça móvel e piso.")}
      ${reg("folgaTopo", "Folga no topo (mm)", "")}
      ${reg("folgaFixas", "Folga entre peças fixas (mm)", "ORSE/SE: 2 a 3 mm.")}
      ${reg("folgaCaixilho", "Folga do vidro no caixilho (mm de cada lado)", "ORSE/SE: 6 mm em cada direção.")}
      ${reg("folgaCamarao", "Folga entre folhas do camarão (mm)", "ORSE/SE: 2 a 4 mm entre peças móveis.")}
      ${reg("guardaPainelMax", "Guarda-corpo: largura máxima de cada painel (mm)", "")}
      ${reg("guardaVao", "Guarda-corpo: vão entre painéis (mm)", "")}
      ${reg("fatorSeguranca", "Margem de segurança no peso das roldanas", "1,2 = considera 20% a mais que o peso da folha.")}
      ${reg("arredondaCobranca", "Arredondar a medida cobrada para cima (mm)", "0 = cobra a medida exata. Ex.: 50 cobra de 5 em 5 cm.")}
      ${reg("minimoPeca", "Área mínima cobrada por peça (m²)", "0 = desligado.")}
    </div></details>
    <details class="fold"><summary>Roldanas e carga</summary><div>
      ${a.roldanas.map((r, i) => `<div class="card" style="margin-top:10px"><label class="campo">Nome<input data-alvo="rold" data-i="${i}" data-campo="nome" value="${esc(r.nome)}"></label>
        <div class="grade2" style="margin-top:8px"><label class="campo">O par aguenta (kg)<input data-alvo="rold" data-i="${i}" data-campo="parKg" data-num="1" inputmode="decimal" value="${r.parKg == null ? "" : r.parKg}"></label><label class="campo">Preço unitário (R$)<input data-alvo="rold" data-i="${i}" data-campo="preco" data-num="1" inputmode="decimal" value="${r.preco || 0}"></label></div>
        <p class="mini suave" style="margin:6px 0 0">${esc(r.fonte || "")}</p><button class="btn perigo" style="margin-top:8px" data-acao="delRold" data-i="${i}">${I.lixo}Tirar</button></div>`).join("")}
      <button class="btn cheio" style="margin-top:10px" data-acao="addRold">${I.mais}Adicionar roldana</button>
    </div></details>
    <details class="fold"><summary>Cópia de segurança</summary><div>
      <p class="mini suave">Os orçamentos ficam guardados neste aparelho. Faça uma cópia de vez em quando.</p>
      <div class="linha-btns"><button class="btn" data-acao="exportar">Baixar cópia</button><label class="btn">Restaurar cópia<input type="file" accept="application/json" data-acao-arquivo="importar" class="sr"></label></div>
    </div></details>
    <div class="bloco"><a class="btn cheio" href="#dev">${I.escudo}Área do Desenvolvedor RMD</a></div>${rodapeRMD}`;
  }

  // -------- Área do Desenvolvedor RMD (senha inicial 1234, trocável; nunca mostrada na tela)
  async function hash(t) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ov:" + t)); return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join(""); }
  function telaDev() {
    if (sessionStorage.getItem("ov_dev") !== "1") {
      return `${topo("Desenvolvedor RMD", "#ajustes")}<h1>Área do Desenvolvedor RMD</h1><p class="suave">Liberação de funções para cada cliente.</p>
      <form class="card bloco" data-form="devEntrar"><label class="campo">Senha<input type="password" name="senha" autocomplete="current-password" inputmode="numeric" required></label><p class="mini" id="devErro" role="alert" style="color:var(--perigo)"></p><button class="btn forte cheio" type="submit">Entrar</button></form>`;
    }
    const dv = aj().dev;
    const chk = (grupo, k, rot) => `<label style="display:flex;align-items:center;gap:10px;min-height:44px"><input type="checkbox" data-acao-chk="${grupo}.${k}" ${dv[grupo][k] !== false ? "checked" : ""} style="width:22px;height:22px;accent-color:var(--acento)"> ${esc(rot)}</label>`;
    return `${topo("Desenvolvedor RMD", "#ajustes")}<h1>Área do Desenvolvedor RMD</h1>
    <section class="card bloco"><h2>Nome do app para este cliente</h2><label class="campo" style="margin-top:8px">Nome<input data-alvo="aj" data-campo="dev.nomeApp" value="${esc(dv.nomeApp)}"></label></section>
    <section class="card bloco"><h2>Grupos liberados</h2>${D.GRUPOS.map((g) => chk("grupos", g.id, g.nome)).join("")}</section>
    <section class="card bloco"><h2>Funções liberadas</h2>${chk("modulos", "tempera", "Pedido para a têmpera")}${chk("modulos", "clientes", "Clientes")}${chk("modulos", "precos", "Tabela de preços")}${chk("modulos", "voz", "Orçamento por voz")}</section>
    <form class="card bloco" data-form="devSenha"><h2>Trocar a senha</h2><label class="campo" style="margin-top:8px">Nova senha<input type="password" name="nova" autocomplete="new-password" minlength="4" required></label><button class="btn cheio" style="margin-top:10px" type="submit">Salvar nova senha</button></form>
    <section class="card bloco"><h2>Manutenção</h2><div class="linha-btns" style="margin-top:8px"><button class="btn perigo" data-acao="zerarOrc">Apagar todos os orçamentos</button><button class="btn perigo" data-acao="fabrica">Voltar ao padrão de fábrica</button></div></section>
    <div class="bloco"><button class="btn cheio" data-acao="devSair">Sair da área</button></div>${rodapeRMD}`;
  }

  // ------------------------------------------------------------------ rotas
  function render() {
    tema();
    const h = (location.hash || "#inicio").slice(1).split("/");
    const app = $("#app");
    ctxPeca = null;
    const M = aj().dev.modulos;
    let html;
    switch (h[0]) {
      case "orc": html = telaOrc(h[1]); break;
      case "peca": html = telaPeca(h[1], +h[2]); break;
      case "ver": html = telaVer(h[1]); break;
      case "tempera": html = M.tempera ? telaTempera(h[1]) : telaVer(h[1]); break;
      case "lista": html = telaLista(h[1]); break;
      case "clientes": html = M.clientes ? telaClientes() : telaInicio(); break;
      case "precos": html = M.precos ? telaPrecos() : telaInicio(); break;
      case "ajustes": html = telaAjustes(); break;
      case "dev": html = telaDev(); break;
      default: html = telaInicio();
    }
    const y = render.mesma === location.hash ? window.scrollY : 0;
    app.innerHTML = html;
    render.mesma = location.hash;
    window.scrollTo(0, y);
    caber();
    if ($("#tempo")) buscarTempo();
  }
  // diminui a letra do valor até caber no quadrinho (valores grandes não saem da caixa)
  function caber() {
    document.querySelectorAll(".numero b, .caber").forEach((b) => {
      b.style.fontSize = "";
      let t = parseFloat(getComputedStyle(b).fontSize);
      while (b.scrollWidth > b.clientWidth + 1 && t > 11) { t -= 1; b.style.fontSize = t + "px"; }
    });
  }
  window.addEventListener("resize", () => { clearTimeout(caber.t); caber.t = setTimeout(caber, 120); });
  window.addEventListener("hashchange", () => { render.mesma = null; render(); });

  // ------------------------------------------------------------------ ações
  function setCaminho(obj, caminho, valor) { const ks = caminho.split("."); let o = obj; ks.slice(0, -1).forEach((k) => { o = o[k] = o[k] || {}; }); o[ks[ks.length - 1]] = valor; }
  function novoOrc() {
    banco.seq = (banco.seq || 0) + 1;
    const o = { id: Date.now().toString(36), num: banco.seq, criado: hoje(), status: "rascunho", cliente: { nome: "", fone: "", endereco: "", bairro: "" }, pecas: [], descontoPct: 0, frete: 0, obs: "" };
    banco.orcamentos.push(o); salvar(); return o;
  }

  const ACOES = {
    novo() { const o = novoOrc(); o.pecas.push(pecaPadrao()); salvar(); location.hash = `#peca/${o.id}/0`; },
    novoVoz() { const o = novoOrc(); o.pecas.push(pecaPadrao()); salvar(); location.hash = `#peca/${o.id}/0`; setTimeout(() => ouvir(), 300); },
    addPeca() { const o = orc(location.hash.split("/")[1]); const ult = o.pecas[o.pecas.length - 1]; const p = pecaPadrao(ult ? ult.modeloId : "box-fm"); if (ult) { p.vidro = clone(ult.vidro); p.ferragem = ult.ferragem; } o.pecas.push(p); salvar(); location.hash = `#peca/${o.id}/${o.pecas.length - 1}`; },
    grupo(el) { const g = el.dataset.valor; const m = D.MODELOS.find((x) => x.grupo === g); ACOES.modelo({ dataset: { valor: m.id } }); },
    modelo(el) {
      const { o, idx, p } = ctxPeca; const novo = pecaPadrao(el.dataset.valor);
      // mantém o que já foi escolhido quando faz sentido
      novo.ambiente = p.ambiente; novo.qtd = p.qtd; novo.ferragem = p.ferragem; novo.obs = p.obs;
      const ma = C.modelo(p.modeloId), mb = C.modelo(novo.modeloId);
      if (ma.tipo === mb.tipo) { novo.L = p.L; novo.A = p.A; }
      if (ma.grupo === mb.grupo && mb.tipo !== "espelho" && ma.tipo !== "espelho" && mb.tipo !== "guarda") novo.vidro = clone(p.vidro);
      o.pecas[idx] = novo; salvar(); render();
    },
    set(el) {
      const p = ctxPeca.p, c = el.dataset.campo; let v = el.dataset.valor;
      if (c === "vidro.esp" || c === "puxador.cm") v = +v;
      setCaminho(p, c, v);
      if (c === "vidro.tipo") { const vd = D.VIDROS.find((x) => x.id === v); if (!vd.esp.includes(+p.vidro.esp)) p.vidro.esp = vd.esp.includes(8) ? 8 : vd.esp[0]; if (v === "espelho") p.vidro.cor = "prata"; else if (p.vidro.cor === "prata") p.vidro.cor = "incolor"; }
      if (c === "puxador.tipo") { const px = D.PUXADORES.find((x) => x.id === v); p.puxador.cm = px.tamanhos ? (px.tamanhos.find((t) => t.cm === 40) || px.tamanhos[0]).cm : 0; }
      salvar(); render();
    },
    dupPeca() { const { o, p } = ctxPeca; o.pecas.push(clone(p)); salvar(); aviso("Peça duplicada."); location.hash = `#peca/${o.id}/${o.pecas.length - 1}`; },
    delPeca() { const { o, idx } = ctxPeca; if (!confirm("Excluir esta peça do orçamento?")) return; o.pecas.splice(idx, 1); salvar(); location.hash = `#orc/${o.id}`; },
    status(el) { const o = orc(location.hash.split("/")[1]); o.status = el.dataset.valor; salvar(); render(); },
    pdf() { baixarPdf("cliente"); },
    pdfTempera() { baixarPdf("tempera"); },
    zapCliente() { enviar("cliente"); },
    zapTempera() { enviar("tempera"); },
    copiarTempera() { const o = orc(location.hash.split("/")[1]); navigator.clipboard.writeText(textoTempera(o)).then(() => aviso("Pedido copiado."), () => aviso("Não deu para copiar.")); },
    dupOrc() { const o = orc(location.hash.split("/")[1]); const n = novoOrc(); Object.assign(n, clone(o), { id: n.id, num: n.num, criado: n.criado, status: "rascunho" }); banco.orcamentos[banco.orcamentos.length - 1] = n; salvar(); aviso("Orçamento duplicado."); location.hash = `#orc/${n.id}`; },
    delOrc() { const id = location.hash.split("/")[1]; if (!confirm("Excluir este orçamento? Não tem como desfazer.")) return; banco.orcamentos = banco.orcamentos.filter((o) => o.id !== id); salvar(); location.hash = "#lista"; },
    tema(el) { aj().tema = el.dataset.valor; salvar(); render(); },
    tirarLogo() { aj().empresa.logo = ""; salvar(); render(); },
    addRold() { aj().roldanas.push({ id: "r" + Date.now().toString(36), nome: "Nova roldana", parKg: null, preco: 0, fonte: "Preencha com a ficha do fornecedor" }); salvar(); render(); },
    delRold(el) { if (!confirm("Tirar esta roldana da lista?")) return; aj().roldanas.splice(+el.dataset.i, 1); salvar(); render(); },
    exportar() { const b = new Blob([JSON.stringify(banco, null, 1)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "orca-vidros-copia-" + new Date().toISOString().slice(0, 10) + ".json"; a.click(); },
    voz() { ouvir(); },
    devSair() { sessionStorage.removeItem("ov_dev"); location.hash = "#ajustes"; },
    zerarOrc() { if (!confirm("Apagar TODOS os orçamentos deste aparelho?")) return; banco.orcamentos = []; banco.seq = 0; salvar(); aviso("Orçamentos apagados."); },
    fabrica() { if (!confirm("Voltar tudo ao padrão de fábrica? Orçamentos, preços e ajustes serão apagados.")) return; localStorage.removeItem(CHAVE); banco = carregar(); sessionStorage.removeItem("ov_dev"); location.hash = "#inicio"; render(); }
  };

  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-acao]"); if (!el) return;
    const f = ACOES[el.dataset.acao]; if (f) { ev.preventDefault(); f(el); }
  });
  document.addEventListener("input", (ev) => {
    const el = ev.target; if (!el.dataset || !el.dataset.alvo) return;
    let v = el.value; if (el.dataset.num) { v = el.value === "" ? null : parseFloat(String(el.value).replace(",", ".")); if (v !== null && isNaN(v)) return; }
    const alvo = el.dataset.alvo;
    if (alvo === "orc") { const o = orc(location.hash.split("/")[1]); setCaminho(o, el.dataset.campo, v); salvar(); const t = $("#totOrc"); if (t) t.textContent = R$(C.totalOrcamento(o, aj()).total); }
    else if (alvo === "peca" && ctxPeca) { setCaminho(ctxPeca.p, el.dataset.campo, v == null ? 0 : v); salvar(); atualizarPainel(); }
    else if (alvo === "aj") { setCaminho(aj(), el.dataset.campo, v); salvar(); if (/^empresa\.nome|^dev\.nomeApp/.test(el.dataset.campo)) { const b = $(".topo .nomes b"); if (b) b.textContent = aj().empresa.nome; } }
    else if (alvo === "preco") { setCaminho(aj().precos, el.dataset.campo, v || 0); aj().precos.exemplo = false; salvar(); }
    else if (alvo === "rold") { aj().roldanas[+el.dataset.i][el.dataset.campo] = v; salvar(); }
  });
  document.addEventListener("change", (ev) => {
    const el = ev.target;
    if (el.tagName === "SELECT" && el.dataset.alvo === "peca") { render(); return; }
    if (el.dataset && el.dataset.acaoChk) { const [g, k] = el.dataset.acaoChk.split("."); aj().dev[g][k] = el.checked; salvar(); return; }
    if (el.dataset && el.dataset.acaoArquivo === "logo" && el.files[0]) {
      const img = new Image(), rd = new FileReader();
      rd.onload = () => { img.onload = () => { const cv = document.createElement("canvas"), s = Math.min(1, 256 / Math.max(img.width, img.height)); cv.width = img.width * s; cv.height = img.height * s; cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); aj().empresa.logo = cv.toDataURL("image/png"); salvar(); render(); aviso("Logo salva."); }; img.src = rd.result; };
      rd.readAsDataURL(el.files[0]);
    }
    if (el.dataset && el.dataset.acaoArquivo === "importar" && el.files[0]) {
      const rd = new FileReader();
      rd.onload = () => { try { const b = JSON.parse(rd.result); if (!b.ajustes || !Array.isArray(b.orcamentos)) throw 0; if (!confirm("Trocar os dados deste aparelho pela cópia?")) return; localStorage.setItem(CHAVE, JSON.stringify(b)); banco = carregar(); render(); aviso("Cópia restaurada."); } catch (e) { aviso("Esse arquivo não é uma cópia do Orça-Vidros."); } };
      rd.readAsText(el.files[0]);
    }
  });
  document.addEventListener("submit", async (ev) => {
    const f = ev.target; if (!f.dataset.form) return; ev.preventDefault();
    if (f.dataset.form === "devEntrar") {
      const h = await hash(f.senha.value), salvo = aj().dev.senhaHash || await hash("1234");
      if (h === salvo) { sessionStorage.setItem("ov_dev", "1"); render(); } else { $("#devErro").textContent = "Senha incorreta."; }
    }
    if (f.dataset.form === "devSenha") { aj().dev.senhaHash = await hash(f.nova.value); salvar(); f.reset(); aviso("Senha trocada."); }
  });

  // ------------------------------------------------------------------ orçamento por voz
  function interpretar(texto, p) {
    const t = " " + texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "") + " ";
    const tem = (re) => re.test(t);
    let mod = null;
    if (tem(/canto/)) mod = "box-canto"; else if (tem(/elegance/)) mod = "box-elegance";
    else if (tem(/box/) && tem(/abrir|pivot/)) mod = "box-abrir"; else if (tem(/box/) && tem(/camarao|articulado/)) mod = "box-camarao";
    else if (tem(/box/) && tem(/(4|quatro) folhas|2 fixos|dois fixos/)) mod = "box-ffmm"; else if (tem(/box/)) mod = "box-fm";
    else if (tem(/maxim/)) mod = "jan-maxim"; else if (tem(/basculant/)) mod = "jan-bascula";
    else if (tem(/janela/) && tem(/(4|quatro) folhas/)) mod = "jan-4"; else if (tem(/janela/) && tem(/pivot/)) mod = "jan-pivo"; else if (tem(/janela/) && tem(/fixa/)) mod = "jan-fixa"; else if (tem(/janela/)) mod = "jan-2";
    else if (tem(/porta/) && tem(/pivot/)) mod = "porta-pivo"; else if (tem(/porta/) && tem(/mola/)) mod = "porta-mola"; else if (tem(/porta/) && tem(/camarao/)) mod = "porta-camarao";
    else if (tem(/porta/) && tem(/(4|quatro) folhas/)) mod = "porta-4"; else if (tem(/porta/)) mod = "porta-2";
    else if (tem(/espelho/)) mod = "espelho"; else if (tem(/guarda/)) mod = "guarda"; else if (tem(/sacada/)) mod = "sacada";
    else if (tem(/tampo|mesa/)) mod = "tampo"; else if (tem(/prateleira/)) mod = "prateleira"; else if (tem(/vitrine|fachada/)) mod = "porta-vitrine"; else if (tem(/divisoria/)) mod = "divisoria";
    let q = mod ? Object.assign(pecaPadrao(mod), { ambiente: p.ambiente }) : clone(p);
    const nums = (t.replace(/(\d),(\d)/g, "$1.$2").match(/\d+(\.\d+)?\s*(mm|milimetros?|cm|centimetros?|m|metros?)?/g) || []).map((x) => x.trim());
    const medidas = [];
    nums.forEach((x) => {
      const v = parseFloat(x), u = (x.match(/[a-z]+/) || [""])[0];
      if (/^(mm|milimetro)/.test(u) && v <= 20) { q.vidro.esp = v; return; }
      let mmv = u.startsWith("c") ? v * 10 : u.startsWith("mi") || u === "mm" ? v : (u.startsWith("m") || v < 10) ? v * 1000 : v < 400 ? v * 10 : v;
      if (mmv >= 150) medidas.push(Math.round(mmv));
    });
    if (medidas[0]) q.L = medidas[0]; if (medidas[1]) q.A = medidas[1];
    const esp = t.match(/(\d{1,2})\s*(mm|milimetros?)\b/); if (esp && +esp[1] <= 20) q.vidro.esp = +esp[1];
    if (tem(/laminado temperado/)) q.vidro.tipo = "lamtemp"; else if (tem(/laminado/)) q.vidro.tipo = "lam"; else if (tem(/comum|float/)) q.vidro.tipo = "comum"; else if (tem(/temperado/)) q.vidro.tipo = "temp";
    [["incolor", /incolor|transparente/], ["verde", /vidro verde|verde/], ["fume", /fume/], ["bronze", /vidro bronze/], ["jateado", /jateado/], ["refletivo", /refletivo/]].forEach(([c, re]) => { if (tem(re)) q.vidro.cor = c; });
    const fer = t.match(/(ferragem|kit|perfil)\s+(preta?|cromad[oa]|branc[oa]|fosc[oa]|dourad[oa]|bronze)/);
    if (fer) q.ferragem = { pret: "preto", prev: "preto", crom: "cromado", bran: "branco", fosc: "fosco", dour: "dourado", bron: "bronze" }[fer[2].slice(0, 4)] || q.ferragem;
    if (tem(/puxador (h|tubular)/)) q.puxador = { tipo: "tubH", cm: 40 }; else if (tem(/concha/)) q.puxador = { tipo: "concha", cm: 0 }; else if (tem(/botao|bola/)) q.puxador = { tipo: "botao", cm: 0 }; else if (tem(/barra chata/)) q.puxador = { tipo: "chata", cm: 40 };
    const pc = t.match(/puxador[^0-9]{0,20}(\d{2,3})\s*(cm|centimetros)/); if (pc) q.puxador.cm = +pc[1];
    const qn = t.match(/(\d+)\s*(pecas|unidades|iguais)/); if (qn) q.qtd = +qn[1];
    const vd = D.VIDROS.find((v) => v.id === q.vidro.tipo); if (vd && !vd.esp.includes(+q.vidro.esp)) q.vidro.esp = vd.esp[0];
    return q;
  }
  function ouvir() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { aviso("Este navegador não reconhece voz. Use o Chrome."); return; }
    if (!ctxPeca) return;
    const r = new SR(); r.lang = "pt-BR"; r.interimResults = false; r.maxAlternatives = 1;
    const bt = $("#btVoz"); if (bt) bt.classList.add("voz-on");
    aviso("Pode falar: ex. \"box de correr 1,20 por 1,90, 8 milímetros incolor, ferragem preta\"");
    r.onresult = (e) => { const txt = e.results[0][0].transcript; const { o, idx, p } = ctxPeca; o.pecas[idx] = interpretar(txt, p); salvar(); render(); aviso("Entendi: " + txt); };
    r.onerror = () => aviso("Não ouvi. Toque no microfone e fale de novo.");
    r.onend = () => { const b = $("#btVoz"); if (b) b.classList.remove("voz-on"); };
    r.start();
  }
  window.OV_VOZ = { interpretar };

  render();
})();
