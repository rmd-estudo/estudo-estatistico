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
        if (b.ajustes.impostos && !b.ajustes.impostos.v) { b.ajustes.impostos.mostrar = false; b.ajustes.impostos.v = 2; } // o cliente não vê os impostos
        b.ajustes = mesclar(clone(D.AJUSTES_INICIAIS), b.ajustes); b.orcamentos = b.orcamentos || []; return b;
      }
    } catch (e) { /* começa do zero */ }
    return { ajustes: clone(D.AJUSTES_INICIAIS), orcamentos: [], seq: 0 };
  }
  let banco = carregar();
  (function limparNaoSalvos() {   // o que não foi salvo (app fechado no meio) não fica guardado
    let mudou = false;
    banco.orcamentos.forEach((o) => { const n = o.pecas.length; o.pecas = o.pecas.filter((p) => !p.naoSalvo); if (o.pecas.length !== n) mudou = true; });
    const n = banco.orcamentos.length; banco.orcamentos = banco.orcamentos.filter((o) => !o.naoSalvo);
    if (banco.orcamentos.length !== n) { mudou = true; banco.seq = banco.orcamentos.reduce((m, o) => Math.max(m, o.num || 0), 0); }
    if (mudou) try { localStorage.setItem(CHAVE, JSON.stringify(banco)); } catch (e) {}
  })();
  const aj = () => banco.ajustes;
  // 12/12/2026: tabelas das fábricas da Rede Vidro. O orçamento pode usar o material de uma fábrica (o vidraceiro não vê a tabela:
  // o app junta o preço da fábrica com a margem e a mão de obra dele e mostra só o resultado).
  const FAB = { guarda: "rmd_ov_fab", lista: null, em: 0, emCurso: null };
  (function fabLerGuardado() { try { const g = JSON.parse(decodeURIComponent(escape(atob(localStorage.getItem(FAB.guarda) || "")))); if (g && Array.isArray(g.l)) { FAB.lista = g.l; FAB.em = g.em || 0; } } catch (e) {} })();
  const GRUPOS_FAB = ["vidro", "corAdicional", "kit", "puxador", "acessorio"];
  function fabDe(cod) { return (FAB.lista || []).find((f) => f.codigo === cod) || null; }
  function ajFab(f) {
    const a = aj(); if (!f || !f.tabela) return a;
    const P = Object.assign({}, a.precos);
    GRUPOS_FAB.forEach((k) => { if (f.tabela[k]) P[k] = Object.assign({}, a.precos[k], f.tabela[k]); });
    ["lapidacaoMetro", "bisoteMetro"].forEach((k) => { if (f.tabela[k] != null) P[k] = f.tabela[k]; });
    return Object.assign({}, a, { precos: P });
  }
  function ajDe(o) { return o && o.precoFab && fabDe(o.precoFab) ? ajFab(fabDe(o.precoFab)) : aj(); }
  function ajAqui() { return ajDe(orc((location.hash || "").split("/")[1])); }
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(banco)); } catch (e) { aviso("Não deu para salvar: memória do aparelho cheia."); } if (typeof eqAgendar === "function") eqAgendar(); }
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
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>',
    enviarIc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg>',
    mais: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    lista: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
    gente: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.5-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 14.6c2.6.2 4.5 1.9 5.2 4.9"/></svg>',
    preco: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 12l9-9h8v8l-9 9z"/><circle cx="16" cy="8" r="1.5"/></svg>',
    ajuste: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
    imprimir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/></svg>',
    pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 14h6M9 18h4"/></svg>',
    zap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9c0 3 2.5 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z"/></svg>',
    fabrica: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 21V10l6 4V10l6 4V6h6v15z"/><path d="M7 18h2M12 18h2M17 18h2"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    copiar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    lixo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    os: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v3h6V3M8.5 12l2 2 4-4M8.5 17h7"/></svg>',
    recibo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M12 14v4M10.5 15.5c0-.8.7-1.5 1.5-1.5s1.5.4 1.5 1"/></svg>',
    chave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>',
    escudo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    vidro: '<svg viewBox="0 0 34 34" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5EE7FF"/><stop offset="1" stop-color="#2B6BE0"/></linearGradient></defs><rect x="1" y="1" width="32" height="32" rx="9" fill="#0B1630" stroke="url(#lg)" stroke-width="2"/><rect x="8" y="7" width="18" height="20" rx="1.5" fill="rgba(94,231,255,.18)" stroke="#5EE7FF" stroke-width="1.5"/><path d="M11 15l6-6M11 21l11-11" stroke="#B8F4FF" stroke-width="1.6" stroke-linecap="round"/></svg>'
  };

  function topo(sub, voltar) {
    const e = aj().empresa, logo = e.logo ? `<img src="${esc(e.logo)}" alt="" class="${logoLarga(e) ? "larga" : ""}" style="${e.logoFundo ? "background:" + e.logoFundo : ""}">` : I.vidro;
    return `<header class="topo">${voltar ? `<a class="btn-ico" href="${voltar}" aria-label="Voltar">${I.voltar}</a>` : ""}
      <div class="marca">${logo}<div class="nomes"><b>${esc(e.nome || "Minha Vidraçaria")}</b><span>${esc(aj().dev.nomeApp || "Orça-Vidros")}${sub ? " · " + esc(sub) : ""}</span></div></div>
      ${voltar ? "" : `<a class="btn-ico" href="#ajustes" aria-label="Ajustes">${I.ajuste}</a>`}</header>`;
  }
  const VERSAO = "26";
  const rodapeRMD = '<div class="marca-rmd">RMD Orça-Vidros · sistema RMD · versão ' + VERSAO + '</div>';

  // ------------------------------------------------------------------ peça nova
  function pecaPadrao(modeloId) {
    const m = C.modelo(modeloId || "box-fm");
    const vidro = m.tipo === "espelho" ? { tipo: "espelho", esp: 4, cor: "prata" } : m.tipo === "guarda" ? { tipo: "lamtemp", esp: 10, cor: "incolor" } : m.vidroPadrao ? Object.assign({ cor: "incolor" }, m.vidroPadrao) : { tipo: "temp", esp: 8, cor: "incolor" };
    const pux = m.tipo === "correr" || m.tipo === "canto" ? (m.grupo === "janela" || m.id === "sacada" ? { tipo: "concha", cm: 0 } : m.grupo === "box" ? { tipo: "box1", cm: 0 } : { tipo: "tubH", cm: 40 }) : m.tipo === "pivotante" ? (m.grupo === "box" ? { tipo: "box1", cm: 0 } : { tipo: "tubH", cm: m.grupo === "porta" ? 60 : 40 }) : m.tipo === "maxim" || m.tipo === "basculante" ? { tipo: "janela", cm: 0 } : m.tipo === "camarao" ? { tipo: m.grupo === "box" ? "box1" : "botao", cm: 0 } : { tipo: "nenhum", cm: 0 };
    return { modeloId: m.id, ambiente: "", L: m.L, A: m.A, L2: m.L2 || 900, nFolhas: m.mm ? 4 : (m.folhas || m.divisoes || (m.padrao ? m.padrao.length : 1)), lado: "dir", qtd: 1, vidro, puxador: m.grupo === "mesa" || m.tipo === "espelho" ? { tipo: "nenhum", cm: 0 } : pux, ferragem: "preto", roldanaId: "auto", obs: "", forma: "retangular", borda: "lapidado", acessorios: (m.acess || []).map(([id, qtd]) => ({ id, qtd })) };
  }
  function mini(p, w, h) {   // desenho pequeno vira imagem pronta (alguns celulares tremiam e borravam a tela com o desenho vivo)
    const c = C.calcular(p, ajAqui()); w = w || 84; h = h || 66;
    const svg = DES.desenhar(p, c, { w, h, mini: true, cotas: false }).replace('width="100%"', `width="${w}" height="${h}"`);
    return `<img class="mini-img" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}" width="${w}" height="${h}" alt="" decoding="sync" draggable="false">`;
  }


  // ------------------------------------------------------------------ vitrine da empresa (topo da entrada)
  const DIAS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const saudacao = (h) => h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
  const dois = (n) => String(n).padStart(2, "0");
  function vitrine() {
    const e = aj().empresa, d = new Date();
    const chip = (ic, txt) => txt ? `<span class="chip">${ic}${esc(txt)}</span>` : "";
    return `<section class="vitrine">
      ${e.logo && logoLarga(e) ? "" : `<div class="vit-fundo" aria-hidden="true">${e.logo ? `<img src="${esc(e.logo)}" alt="">` : I.vidro}</div>`}
      <div class="vit-grade" aria-hidden="true"></div>
      <div class="vit-linha1">
        <div class="relogio"><div class="hora" id="relHora">${dois(d.getHours())}<span class="pisca">:</span>${dois(d.getMinutes())}</div><div class="data" id="relData">${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}</div></div>
        <div class="tempo" id="tempo">${htmlTempo(tempoGuardado())}</div>
      </div>
      <div class="vit-risco" aria-hidden="true"></div>
      <div class="vit-palco ${redeAvisos().length ? "tem-rede" : ""}" id="palco"><div class="vit-marca">
      ${e.logo && logoLarga(e) ? `<div class="vit-banner" style="${e.logoFundo ? "background:" + e.logoFundo : ""}"><img src="${esc(e.logo)}" alt="Logo ${esc(e.nome)}"></div>` : ""}
      <div class="vit-empresa">
        ${e.logo && !logoLarga(e) ? `<img class="vit-logo" src="${esc(e.logo)}" alt="Logo ${esc(e.nome)}" style="${e.logoFundo ? "background:" + e.logoFundo : ""}">` : ""}
        <div class="vit-nomes"><span class="rot" id="saudacao">${saudacao(d.getHours())}!</span><h1 class="vit-nome">${esc(e.nome || "Minha Vidraçaria")}</h1>${e.slogan ? `<p class="vit-slogan">${esc(e.slogan)}</p>` : ""}</div>
      </div></div><div class="vit-recado" aria-live="polite"></div></div>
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
    if (!t) return `<div class="tempo-ic">🌡️</div><b>--°</b><div class="tempo-txt"><span>previsão…</span></div>`;
    const [ic, txt] = CODIGOS[t.cod] || ["🌡️", ""];
    const chuva = t.chuva >= 60 ? "Vai chover" : t.chuva >= 30 ? "Pode chover" : "Sem chuva";
    return `<div class="tempo-ic">${t.dia === 0 && t.cod <= 1 ? "🌙" : ic}</div><b>${Math.round(t.temp)}°</b><div class="tempo-txt"><span>${esc(txt)}</span><span class="tempo-chuva ${t.chuva >= 30 ? "sim" : ""}">${chuva} · ${t.chuva}%</span><span class="tempo-mm">mín ${Math.round(t.min)}° · máx ${Math.round(t.max)}°</span></div>`;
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
    } catch (e) { const el = $("#tempo"); if (el && !tempoGuardado()) el.innerHTML = `<div class="tempo-ic">🌡️</div><b>--°</b><div class="tempo-txt"><span>sem internet</span></div>`; }
  }
  setInterval(buscarTempo, 30 * 60000);

  // ---------------- RMD Rede Vidro: avisos das fábricas e distribuidoras na tela inicial
  const REDE = { guarda: "ov_rede_avisos", lidos: "ov_rede_lidos", contados: "ov_rede_contados" };
  const TIPOS_AV = { promocao: ["Promoção", "🏷️"], aumento: ["Aumento de preço", "📈"], evento: ["Evento", "📅"], aviso: ["Aviso", "📢"] };
  const redeLigada = () => aj().dev.modulos.rede !== false;
  async function fabCarregar(forcar) {
    const l = licLer(); if (!redeLigada() || !l || !l.codigo) return;
    if (!forcar && FAB.lista && Date.now() - FAB.em < 30 * 60000) return;
    if (FAB.emCurso) return FAB.emCurso;
    FAB.emCurso = (async () => {
      try {
        const r = await fetch(`${LIC.url}/rest/v1/rpc/rede_tabelas_orcavidros`, { method: "POST", cache: "no-store", headers: { apikey: LIC.chave, Authorization: "Bearer " + LIC.chave, "Content-Type": "application/json" }, body: JSON.stringify({ p_cod: l.codigo }) });
        if (!r.ok) return;
        const lista = await r.json(), mudou = JSON.stringify(lista) !== JSON.stringify(FAB.lista);
        FAB.lista = lista; FAB.em = Date.now();
        try { localStorage.setItem(FAB.guarda, btoa(unescape(encodeURIComponent(JSON.stringify({ l: lista, em: FAB.em }))))); } catch (e) {}
        if (mudou && /^#(ver|orc)\//.test(location.hash) && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) { render.mesma = location.hash; render(); }
      } catch (e) { /* sem internet: usa as guardadas */ } finally { FAB.emCurso = null; }
    })();
    return FAB.emCurso;
  }
  function blocoFabricas(o) {
    if (!redeLigada()) return "";
    const fabs = (FAB.lista || []).filter((f) => f.tabela);
    if (!fabs.length) return "";
    const meu = C.totalOrcamento(o, aj()).total;
    const linhas = fabs.map((f) => ({ f, total: C.totalOrcamento(o, ajFab(f)).total })).sort((a, b) => a.total - b.total);
    const menor = linhas[0].total, atual = o.precoFab && fabDe(o.precoFab) ? o.precoFab : "";
    const linha = (cod, nome, sub, total, barato) => `<div class="fab-linha ${atual === cod ? "usando" : ""}">
      <div class="meio"><b>${esc(nome)}</b><span class="mini suave">${sub}</span>${barato ? '<span class="fab-selo">💰 mais barato</span>' : ""}</div>
      <div class="fab-dir"><b class="fab-total">${R$(total)}</b>${atual === cod ? '<span class="fab-usando">✔ Em uso</span>' : `<button type="button" class="btn eq-mini forte" data-acao="usarFab" data-cod="${esc(cod)}">Usar</button>`}</div></div>`;
    return `<section class="card bloco fab-card"><h2>🏭 Seu orçamento em cada fábrica</h2>
      <p class="mini suave" style="margin:4px 0 10px">Total para o cliente com a <b>sua margem</b> e a <b>sua mão de obra</b>, usando o material de cada têmpera ou distribuidora da Rede Vidro. Escolha a fábrica: o orçamento passa a usar o preço dela${aj().dev.modulos.tempera ? " e o pedido de corte vai para ela" : ""}.</p>
      ${linhas.map((x) => linha(x.f.codigo, x.f.nome, esc(TIPO_FAB[x.f.tipo] || "Fornecedor") + (x.f.cidade ? " · " + esc(x.f.cidade) : "") + (x.f.prazo_dias ? " · entrega em " + x.f.prazo_dias + " dia(s)" : ""), x.total, x.total === menor && linhas.length > 1)).join("")}
      ${linha("", "📒 Meus preços", "a sua própria tabela de preços", meu, false)}
    </section>`;
  }
  const hojeISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const lerLista = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } };
  function redeAvisos() {
    if (!redeLigada()) return [];
    let g = null; try { g = JSON.parse(localStorage.getItem(REDE.guarda)); } catch (e) {}
    const hj = hojeISO();
    return ((g && g.lista) || []).filter((a) => !a.valido_ate || a.valido_ate >= hj);
  }
  const redeNaoLidos = () => { const l = lerLista(REDE.lidos); return redeAvisos().filter((a) => !l.includes(a.id)).length; };
  function cidadeRede() { const c = (aj().empresa.cidade || "").split(/[·,\-\/]/)[0].trim(); return c || null; }
  async function redeChamar(nome, corpo) {
    const r = await fetch(`${LIC.url}/rest/v1/rpc/${nome}`, { method: "POST", cache: "no-store", headers: { apikey: LIC.chave, Authorization: "Bearer " + LIC.chave, "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const t = await r.text(); return t ? JSON.parse(t) : null;
  }
  async function redeBuscar(forcar) {
    if (!redeLigada() || redeBuscar.em) return;
    let g = null; try { g = JSON.parse(localStorage.getItem(REDE.guarda)); } catch (e) {}
    if (!forcar && g && Date.now() - g.quando < 10 * 60000) return;
    redeBuscar.em = true;
    try {
      const lista = await redeChamar("rede_avisos_publicos", { p_cidade: cidadeRede() });
      const mudou = JSON.stringify((g && g.lista) || []) !== JSON.stringify(lista || []);
      localStorage.setItem(REDE.guarda, JSON.stringify({ quando: Date.now(), lista: lista || [] }));
      if (mudou && ($("#palco") || /^#avisos/.test(location.hash))) render();
    } catch (e) { /* sem internet: fica com os avisos guardados */ }
    redeBuscar.em = false;
  }
  function redeContar(id, clique) {
    if (!clique) { const c = lerLista(REDE.contados); if (c.includes(id)) return; c.push(id); localStorage.setItem(REDE.contados, JSON.stringify(c.slice(-300))); }
    redeChamar("rede_aviso_contar", { p_id: id, p_clique: !!clique }).catch(() => {});
  }
  function redeMarcarLidos() { localStorage.setItem(REDE.lidos, JSON.stringify(redeAvisos().map((a) => a.id).concat(lerLista(REDE.lidos)).slice(0, 300))); }
  const ateTxt = (a) => a.valido_ate ? "até " + new Date(a.valido_ate + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) : "";
  function htmlRecado(a, i, n) {
    const [rot, ic] = TIPOS_AV[a.tipo] || TIPOS_AV.aviso;
    return `<button type="button" class="recado t-${a.tipo}" data-acao="abrirAviso" data-id="${a.id}">
      <span class="rec-topo"><span class="rec-tipo">${ic} ${rot}</span><span class="rec-emp">${esc(a.empresa)}</span></span>
      <b class="rec-tit">${esc(a.titulo)}</b>
      <span class="rec-pe"><span>${ateTxt(a) ? ateTxt(a) + " · " : ""}toque para ver</span>${n > 1 ? `<span class="rec-pontos">${Array.from({ length: Math.min(n, 6) }, (_, k) => `<i class="${k === i % Math.min(n, 6) ? "on" : ""}"></i>`).join("")}</span>` : ""}</span></button>`;
  }
  // a logo sobe um pouquinho, chega o aviso, depois a logo volta
  const carr = { t: null, i: 0 };
  function carrossel() {
    clearTimeout(carr.t);
    const av = redeAvisos(); if (!$("#palco") || !av.length) return;
    const reduzido = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const passo = (mostrar) => {
      const p = $("#palco"); if (!p) return;
      if (mostrar) {
        const lista = redeAvisos(); if (!lista.length) return;
        const k = carr.i % lista.length, a = lista[k]; carr.i++;
        p.querySelector(".vit-recado").innerHTML = htmlRecado(a, k, lista.length);
        p.classList.add("com-recado"); redeContar(a.id, false);
        carr.t = setTimeout(() => passo(false), reduzido ? 9000 : 7000);
      } else { p.classList.remove("com-recado"); carr.t = setTimeout(() => passo(true), 5000); }
    };
    carr.t = setTimeout(() => passo(true), 3000);
  }
  function abrirAviso(id) {
    const a = redeAvisos().find((x) => String(x.id) === String(id)); if (!a) return;
    redeContar(a.id, true);
    const l = lerLista(REDE.lidos); if (!l.includes(a.id)) { l.unshift(a.id); localStorage.setItem(REDE.lidos, JSON.stringify(l.slice(0, 300))); }
    const [rot, ic] = TIPOS_AV[a.tipo] || TIPOS_AV.aviso, tel = digitos(a.fone);
    const f = document.createElement("div"); f.className = "folha-fundo";
    f.innerHTML = `<div class="folha folha-aviso" role="dialog" aria-modal="true" aria-label="Aviso de ${esc(a.empresa)}">
      <span class="rec-tipo av-${a.tipo}">${ic} ${rot}</span>
      <div class="suave mini">${esc(a.empresa)}</div><h2 style="text-align:left">${esc(a.titulo)}</h2>
      ${a.texto ? `<p style="margin:0;line-height:1.5">${esc(a.texto)}</p>` : ""}
      ${a.valido_ate ? `<p class="suave mini" style="margin:0">Válido até ${new Date(a.valido_ate + "T12:00:00").toLocaleDateString("pt-BR")}</p>` : ""}
      <div class="linha-btns"><button class="btn forte" data-acao="chatFabrica" data-cod="${esc(a.empresa_cod)}" data-texto="${esc("Olá! Vi o aviso: " + a.titulo)}">${I.chat}Falar no chat</button>${tel ? `<a class="btn" href="tel:${tel}">Ligar</a>` : ""}</div>
      <a class="btn cheio" href="#avisos">Ver todos os avisos</a><button class="btn cheio" data-fechar="1">Fechar</button></div>`;
    document.body.appendChild(f);
    f.addEventListener("click", (ev) => { if (ev.target === f || ev.target.closest("[data-fechar]") || ev.target.closest("a")) f.remove(); });
    const m = $(".menu .num-rede"); const n = redeNaoLidos(); if (m) { if (n) m.textContent = n; else m.remove(); }
  }
  // ---------------- pedido de corte direto para a fábrica (RMD Rede Vidro)
  const ST_PED = { novo: "Enviado", aceito: "Aceito", cortando: "Cortando", tempera: "Na têmpera", pronto: "Pronto p/ retirar", entregue: "Entregue", cancelado: "Cancelado" };
  const ORDEM_PED = ["novo", "aceito", "cortando", "tempera", "pronto", "entregue"];
  const TIPO_FAB = { tempera: "Têmpera", distribuidora: "Distribuidora", aluminio: "Alumínio", outro: "Fornecedor" };
  function redeEmpresas() { try { const g = JSON.parse(localStorage.getItem("ov_rede_empresas")); return (g && g.lista) || []; } catch (e) { return []; } }
  async function redeBuscarEmpresas(forcar) {
    let g = null; try { g = JSON.parse(localStorage.getItem("ov_rede_empresas")); } catch (e) {}
    if (!forcar && g && Date.now() - g.quando < 30 * 60000) return;
    try {
      const lista = (await redeChamar("rede_empresas_lista", { p_uf: null })) || [];
      const mudou = JSON.stringify((g && g.lista) || []) !== JSON.stringify(lista);
      localStorage.setItem("ov_rede_empresas", JSON.stringify({ quando: Date.now(), lista }));
      if (mudou && /^#tempera\//.test(location.hash)) render();
    } catch (e) {}
  }
  const foneRede = () => (aj().empresa.fone || "").trim();
  function blocoRedePedido(o, m2) {
    setTimeout(() => { redeBuscarEmpresas(false); redeAtualizarPedidos(o, false); }, 0);
    const env = o.rede || [];
    let h = `<section class="card bloco rede-ped"><h2>${I.fabrica}Mandar pela RMD Rede Vidro</h2>
      <p class="suave mini" style="margin:4px 0 12px">O pedido chega direto no painel da fábrica e você acompanha a produção aqui, sem precisar mandar mensagem.</p>`;
    if (env.length) h += env.map((r) => {
      const pos = ORDEM_PED.indexOf(r.status || "novo");
      return `<div class="ped-rede ${r.status === "cancelado" ? "cancelado" : ""}"><div class="pr-topo"><b>${esc(r.empresa)}</b><span class="sit-rede s-${r.status || "novo"}">${esc(ST_PED[r.status || "novo"])}</span></div>
        <div class="mini suave">Pedido nº ${r.id} · enviado em ${dataBr(r.enviado)}${r.previsao ? " · previsão " + new Date(r.previsao + "T12:00:00").toLocaleDateString("pt-BR") : ""}</div>
        ${r.status !== "cancelado" ? `<div class="pr-passos">${ORDEM_PED.map((st, i) => `<div class="${i <= pos ? "ok" : ""} ${i === pos ? "agora" : ""}"><i></i><span>${ST_PED[st]}</span></div>`).join("")}</div>` : ""}
        ${r.resposta ? `<div class="pr-recado">💬 ${esc(r.resposta)}</div>` : ""}
        <button class="btn peq-btn" data-acao="chatFabrica" data-cod="${esc(r.cod)}" data-pedido="${r.id}">${I.chat}Conversar sobre este pedido</button></div>`;
    }).join("") + `<button class="btn cheio" data-acao="atualizarPedidosRede">Atualizar situação</button>`;
    const fabs = redeEmpresas();
    const sel = o.redeFab && fabs.some((f) => f.codigo === o.redeFab) ? o.redeFab : (fabs[0] && fabs[0].codigo);
    h += `<div class="titulo-sec" style="margin-top:${env.length ? 16 : 0}px"><h2 style="font-size:15px">${env.length ? "Mandar para outra fábrica" : "Escolha a fábrica"}</h2></div>`;
    if (!fabs.length) h += `<p class="suave mini">Buscando as fábricas da rede… Se não aparecer nenhuma, confira a internet. Ainda não há fábricas cadastradas na sua região?</p><button class="btn cheio" data-acao="buscarFabricas">Buscar fábricas</button>`;
    else h += `<div class="fabs" role="radiogroup" aria-label="Fábrica">${fabs.map((f) => `<button type="button" role="radio" aria-checked="${f.codigo === sel}" class="fab ${f.codigo === sel ? "sel" : ""}" data-acao="escolherFab" data-cod="${esc(f.codigo)}">
        <span class="fab-ini">${esc(String(f.nome).split(/\s+/).slice(0, 2).map((x) => x[0]).join("").toUpperCase())}</span>
        <span class="fab-meio"><b>${esc(f.nome)}</b><span class="mini suave">${esc(TIPO_FAB[f.tipo] || "")}${f.cidade ? " · " + esc(f.cidade) : ""}</span></span>
        <span class="fab-val">${f.preco_m2 ? `<b>${R$(f.preco_m2)}/m²</b><span class="mini">≈ ${R$(f.preco_m2 * m2)}</span>` : `<span class="mini suave">preço a combinar</span>`}${f.prazo_dias != null ? `<span class="mini suave">${f.prazo_dias} dia(s)</span>` : ""}</span></button>`).join("")}</div>
      ${foneRede() ? "" : `<label class="campo" style="margin-top:10px">Telefone da sua vidraçaria (a fábrica usa para falar com você)<input data-alvo="aj" data-campo="empresa.fone" inputmode="tel" placeholder="DDD e número" value=""></label>`}
      <label class="campo" style="margin-top:10px">Observação para a fábrica (opcional)<input id="obsRede" maxlength="300" placeholder="Ex.: incolor, entregar na obra, urgente"></label>
      <button class="btn forte cheio" style="margin-top:12px" data-acao="enviarRede" data-cod="${esc(sel)}">${I.fabrica}Enviar pedido para a fábrica</button>
      <p class="suave mini" style="margin:8px 0 0">Preço por m² e prazo são os informados pela fábrica; o valor final é com ela.</p>`;
    return h + `</section>`;
  }
  async function redeAtualizarPedidos(o, forcar) {
    const abertos = (o.rede || []).filter((r) => !["entregue", "cancelado"].includes(r.status));
    if (!abertos.length || (!forcar && Date.now() - (o.redeConferido || 0) < 60000)) return false;
    o.redeConferido = Date.now(); let mudou = false;
    for (const r of abertos) {
      try {
        const v = await redeChamar("rede_pedido_ver", { p_id: r.id, p_fone: r.fone });
        if (v && (v.status !== r.status || v.previsao !== r.previsao || v.resposta !== r.resposta)) {
          if (v.status !== r.status) aviso(`${r.empresa}: pedido nº ${r.id} ${String(ST_PED[v.status]).toLowerCase()}`);
          Object.assign(r, { status: v.status, previsao: v.previsao, resposta: v.resposta }); mudou = true;
        }
      } catch (e) {}
    }
    salvar();
    if (mudou && (location.hash === "#tempera/" + o.id || location.hash === "#ver/" + o.id)) render();
    return mudou;
  }
  // de tempos em tempos confere os pedidos em produção
  setInterval(() => { if (document.hidden || !redeLigada()) return; banco.orcamentos.filter((o) => (o.rede || []).some((r) => !["entregue", "cancelado"].includes(r.status))).slice(-10).forEach((o) => redeAtualizarPedidos(o, false)); }, 5 * 60000);
  async function enviarRede(el) {
    const o = orc(location.hash.split("/")[1]); if (!o) return;
    const cod = el.dataset.cod, fab = redeEmpresas().find((f) => f.codigo === cod); if (!fab) return aviso("Escolha a fábrica.");
    const fone = foneRede(); if (!fone) { aviso("Coloque o telefone da sua vidraçaria."); const c = $("[data-campo='empresa.fone']"); if (c) c.focus(); return; }
    const L = linhasTempera(o); if (!L.length) return aviso("O orçamento não tem peças para cortar.");
    const lic = licLer() || {};
    const itens = L.map((x) => ({ desc: `${x.peca}. ${x.nome} · ${x.rot}${x.obs ? " — " + x.obs : ""}`, l: x.w, a: x.h, esp: x.vidro, q: x.qtd }));
    const m2 = Math.round(L.reduce((s, x) => s + x.area, 0) * 1000) / 1000;
    const obs = [`Orçamento nº ${o.num}${o.cliente.nome ? " · cliente " + o.cliente.nome : ""}`, ($("#obsRede") || {}).value || ""].filter(Boolean).join(" · ");
    el.disabled = true; el.textContent = "Enviando…";
    try {
      const r = await fetch(`${LIC.url}/rest/v1/rpc/rede_pedido_enviar`, { method: "POST", cache: "no-store", headers: { apikey: LIC.chave, Authorization: "Bearer " + LIC.chave, "Content-Type": "application/json" },
        body: JSON.stringify({ p_empresa_cod: cod, p_nome: aj().empresa.nome || "Vidraçaria", p_fone: fone, p_cod: lic.codigo || "", p_itens: itens, p_m2: m2, p_obs: obs }) });
      const j = await r.json().catch(() => null);
      if (!r.ok) throw new Error((j && j.hint) || "Não foi possível enviar agora.");
      o.rede = o.rede || []; o.rede.unshift({ id: j.id, empresa: j.empresa, cod, fone, status: "novo", enviado: new Date().toISOString(), previsao: null, resposta: null });
      o.redeFab = cod; salvar(); render(); aviso(`Pedido nº ${j.id} enviado para ${j.empresa}!`);
    } catch (e) { el.disabled = false; el.innerHTML = `${I.fabrica}Enviar pedido para a fábrica`; aviso(e.message === "Failed to fetch" ? "Sem internet. Tente de novo." : e.message); }
  }
  // ---------------- Chat RMD (dentro do app, sem WhatsApp)
  const CH = { nao: 0, convs: null, msgs: {}, info: {}, contatos: null, pendente: null, t: null, conv: null };
  try { CH.nao = +localStorage.getItem("ov_chat_nao") || 0; } catch (e) {}
  function chatSessao() { try { return JSON.parse(localStorage.getItem("ov_chat")) || null; } catch (e) { return null; } }
  async function chatToken() {
    const g = chatSessao(); if (g && g.token) return g.token;
    const lic = licLer() || {}, e = aj().empresa;
    const r = await redeChamarErro("rede_vid_entrar", { p_cod: lic.codigo || "", p_nome: e.nome || "Vidraçaria", p_fone: e.fone || null, p_cidade: cidadeRede() });
    localStorage.setItem("ov_chat", JSON.stringify({ token: r.token, id: r.id, visivel: r.visivel }));
    return r.token;
  }
  async function redeChamarErro(nome, corpo) {
    let r; try { r = await fetch(`${LIC.url}/rest/v1/rpc/${nome}`, { method: "POST", cache: "no-store", headers: { apikey: LIC.chave, Authorization: "Bearer " + LIC.chave, "Content-Type": "application/json" }, body: JSON.stringify(corpo) }); }
    catch (e) { throw new Error("Sem internet. Confira a conexão."); }
    const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
    if (!r.ok) { const er = new Error((j && j.hint) || "Não deu certo agora. Tente de novo."); er.cod = j && j.message; throw er; }
    return j;
  }
  async function chatRpc(nome, corpo) {
    try { return await redeChamarErro(nome, Object.assign({ p_vtoken: await chatToken() }, corpo || {})); }
    catch (e) { if (e.cod === "CHAT_SESSAO") { localStorage.removeItem("ov_chat"); return redeChamarErro(nome, Object.assign({ p_vtoken: await chatToken() }, corpo || {})); } throw e; }
  }
  const horaCurta = (iso) => { const d = new Date(iso), h = new Date(); return d.toDateString() === h.toDateString() ? d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) + " " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }); };
  const iniciaisNome = (n) => String(n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join("").toUpperCase();
  function marcarNao(n) {
    if (n === CH.nao) return; const subiu = n > CH.nao; CH.nao = n; try { localStorage.setItem("ov_chat_nao", n); } catch (e) {}
    const b = $(".num-chat"); if (b) { if (n) b.textContent = n; else b.remove(); } else if (n && $(".menu-chat")) $(".menu-chat").insertAdjacentHTML("beforeend", `<em class="num-rede num-chat">${n}</em>`);
    if (subiu && !/^#(conversa|chat)/.test(location.hash)) aviso("💬 Nova mensagem no Chat RMD");
  }
  setInterval(async () => { if (document.hidden || !redeLigada() || !chatSessao() || /^#conversa/.test(location.hash)) return; try { marcarNao(await chatRpc("rede_vid_nao_lidas", {})); if (location.hash === "#chat") carregarConversas(); } catch (e) {} }, 90000 /* 06/12/2026: era 45 s; metade das consultas */);

  function telaChat(sub) {
    if (sub === "novo") return telaChatNovo();
    setTimeout(carregarConversas, 0);
    const vis = (chatSessao() || {}).visivel !== false;
    return `${topo("Chat RMD", "#inicio")}<div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><h1>Chat RMD</h1><a class="btn forte" href="#chat/novo">${I.mais}Nova conversa</a></div>
    <p class="suave" style="margin-top:-4px">Converse com as fábricas e com outros vidraceiros da rede, sem precisar do WhatsApp.</p>
    <div class="bloco" id="listaConv">${htmlConversas()}</div>
    <label class="card bloco" style="display:flex;align-items:center;gap:12px;min-height:56px"><input type="checkbox" id="chatVisivel" ${vis ? "checked" : ""} style="width:22px;height:22px;accent-color:var(--acento)"><span><b>Aparecer para outros vidraceiros</b><br><span class="mini suave">Mostra só o nome e a cidade da sua vidraçaria.</span></span></label>${rodapeRMD}`;
  }
  function htmlConversas() {
    if (!CH.convs) return `<p class="suave">Carregando conversas…</p>`;
    if (!CH.convs.length) return `<div class="card" style="text-align:center"><p class="suave" style="margin:0 0 12px">Nenhuma conversa ainda.</p><a class="btn forte" href="#chat/novo">${I.chat}Começar uma conversa</a></div>`;
    return CH.convs.map((c) => `<a class="item conv ${c.nao_lidas ? "nao-lida" : ""}" href="#conversa/${c.id}"><span class="conv-ava ${c.tipo === "vf" ? "fab" : ""}">${esc(iniciaisNome(c.nome))}</span>
      <span class="meio"><b>${esc(c.nome)}</b><span>${esc(c.ultima_txt || "")}</span></span><span class="conv-dir"><span class="mini suave">${horaCurta(c.ultima_em)}</span>${c.nao_lidas ? `<em class="conv-n">${c.nao_lidas}</em>` : `<span class="mini suave">${c.tipo === "vf" ? "Fábrica" : "Vidraceiro"}</span>`}</span></a>`).join("");
  }
  async function carregarConversas() {
    try { CH.convs = await chatRpc("rede_vid_conversas", {}); marcarNao(CH.convs.reduce((s, c) => s + c.nao_lidas, 0)); }
    catch (e) { const l = $("#listaConv"); if (l) l.innerHTML = `<p class="suave">${esc(e.message)}</p>`; return; }
    const l = $("#listaConv"); if (l) l.innerHTML = htmlConversas();
  }
  function telaChatNovo() {
    setTimeout(() => carregarContatos(""), 0);
    CH.aba = CH.aba || "fabricas";
    return `${topo("Nova conversa", "#chat")}<h1>Nova conversa</h1>
    <div class="pilulas bloco"><button class="pilula" data-acao="abaChat" data-aba="fabricas" aria-pressed="${CH.aba === "fabricas"}">Fábricas e distribuidoras</button><button class="pilula" data-acao="abaChat" data-aba="vidraceiros" aria-pressed="${CH.aba === "vidraceiros"}">Vidraceiros</button></div>
    <label class="campo bloco"><span class="sr">Buscar</span><input id="buscaChat" type="search" placeholder="Buscar pelo nome ou cidade" autocomplete="off"></label>
    <div class="bloco" id="listaContatos">${htmlContatos()}</div>${rodapeRMD}`;
  }
  function htmlContatos() {
    if (!CH.contatos) return `<p class="suave">Carregando…</p>`;
    const l = CH.contatos[CH.aba] || [];
    if (!l.length) return `<p class="suave">${CH.aba === "fabricas" ? "Nenhuma fábrica encontrada." : "Nenhum vidraceiro encontrado. Os vidraceiros aparecem aqui quando abrem o Chat RMD no Orça-Vidros deles."}</p>`;
    return l.map((c) => `<button type="button" class="item conv" data-acao="${CH.aba === "fabricas" ? "chatFabrica" : "chatVidraceiro"}" ${CH.aba === "fabricas" ? `data-cod="${esc(c.codigo)}"` : `data-id="${esc(c.id)}"`}><span class="conv-ava ${CH.aba === "fabricas" ? "fab" : ""}">${esc(iniciaisNome(c.nome))}</span>
      <span class="meio"><b>${esc(c.nome)}</b><span>${CH.aba === "fabricas" ? esc(TIPO_FAB[c.tipo] || "Fábrica") + " · " : ""}${esc(c.cidade || "")}</span></span><span class="conv-dir">${I.chat}</span></button>`).join("");
  }
  async function carregarContatos(busca) {
    try { CH.contatos = await chatRpc("rede_vid_contatos", { p_busca: busca || null }); } catch (e) { const l = $("#listaContatos"); if (l) l.innerHTML = `<p class="suave">${esc(e.message)}</p>`; return; }
    const l = $("#listaContatos"); if (l) l.innerHTML = htmlContatos();
  }
  async function abrirConversa(corpo, pendente) {
    try { const r = await chatRpc("rede_vid_conversa_abrir", corpo); CH.pendente = pendente || null; location.hash = "#conversa/" + r.id; }
    catch (e) { aviso(e.message); }
  }
  function telaConversa(id) {
    const inf = CH.info[id] || {}, pend = CH.pendente;
    return `<div class="tela-conversa">${topo(inf.nome ? "" : "Chat RMD", "#chat").replace('<header class="topo">', '<header class="topo topo-conv">')}
    <div class="conv-cab"><span class="conv-ava ${inf.tipo === "vf" ? "fab" : ""}">${esc(iniciaisNome(inf.nome || "…"))}</span><div><b id="convNome">${esc(inf.nome || "Carregando…")}</b><div class="mini suave" id="convSub">${esc(inf.sub || "")}</div></div></div>
    <div id="faixaAt">${htmlFaixaAt(id)}</div>
    <div class="msgs" id="msgs" aria-live="polite">${htmlMsgs(id)}</div>
    <form class="compor" data-form="chatEnviar" data-conv="${id}">
      ${pend && pend.pedido ? `<div class="anexo-ped">📋 Sobre o pedido nº ${pend.pedido}<button type="button" data-acao="tirarAnexo" aria-label="Tirar o pedido da mensagem">✕</button></div>` : ""}
      <div class="compor-linha"><label style="flex:1"><span class="sr">Mensagem</span><textarea id="txtMsg" rows="1" maxlength="1000" placeholder="Mensagem">${esc(pend && pend.texto ? pend.texto : "")}</textarea></label>
      <button class="btn forte btn-enviar" type="submit" aria-label="Enviar">${I.enviarIc}</button></div></form></div>`;
  }
  function htmlFaixaAt(id) {
    const inf = CH.info[id] || {}, at = inf.atend; if (inf.tipo !== "vf" || !at) return inf.horario ? `<div class="faixa-at">🕒 ${esc(inf.horario)}</div>` : "";
    const txt = at.estado === "finalizado" ? "Atendimento finalizado" : at.estado === "robo" ? "Escolha o assunto abaixo" : at.atendente ? `Atendido por <b>${esc(at.atendente)}</b>${at.fila ? " · " + esc(at.fila) : ""}` : `Na fila${at.fila ? " de " + esc(at.fila) : ""} · já já alguém responde`;
    return `<div class="faixa-at">${txt} · protocolo ${esc(at.protocolo)}${inf.horario ? `<br><span class="mini suave">🕒 ${esc(inf.horario)}</span>` : ""}</div>`;
  }
  function htmlAvaliar(id) {
    const at = (CH.info[id] || {}).atend; if (!at || !at.avaliar) return "";
    return `<div class="avaliar"><b>Como foi o atendimento?</b><div class="estrelas" role="group" aria-label="Nota de 1 a 5">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-acao="avaliar" data-n="${n}" aria-label="${n} estrela${n > 1 ? "s" : ""}">★</button>`).join("")}</div></div>`;
  }
  function htmlMsgs(id) {
    const l = CH.msgs[id]; if (!l) return `<p class="suave" style="text-align:center">Carregando…</p>`;
    if (!l.length) return `<p class="suave" style="text-align:center;margin-top:30px">Nenhuma mensagem ainda. Diga olá! 👋</p>`;
    const lido = (CH.info[id] || {}).lido_outro || 0;
    let dia = "";
    return l.map((m) => {
      const d = new Date(m.criado_em).toLocaleDateString("pt-BR"), sep = d !== dia ? `<div class="msg-dia">${d === new Date().toLocaleDateString("pt-BR") ? "Hoje" : d}</div>` : ""; dia = d;
      const ped = m.pedido_id ? (() => { const r = banco.orcamentos.flatMap((o) => (o.rede || []).map((x) => Object.assign({ orc: o }, x))).find((x) => x.id === m.pedido_id); return `<div class="msg-ped">📋 <b>Pedido nº ${m.pedido_id}</b>${r ? ` · ${esc(ST_PED[r.status] || "")}<br><span class="mini">Orçamento nº ${r.orc.num}</span>` : ""}</div>`; })() : "";
      if (m.tipo === "sistema") return `${sep}<div class="msg-sis">${esc(m.texto)}</div>`;
      if (m.tipo === "robo") { const vivo = (CH.info[id] || {}).atend && CH.info[id].atend.estado === "robo" && m.id === Math.max(...l.filter((x) => x.tipo === "robo").map((x) => x.id));
        return `${sep}<div class="msg"><div class="msg-autor">🤖 Assistente</div><div class="msg-txt">${esc(m.texto)}</div>${(m.opcoes || []).length ? `<div class="opcoes-robo">${m.opcoes.map((o) => `<button type="button" class="op-robo" data-acao="escolherFila" data-f="${o.id}" ${vivo ? "" : "disabled"}>${esc((o.emoji || "") + " " + o.nome)}</button>`).join("")}</div>` : ""}</div>`; }
      return `${sep}<div class="msg ${m.eu ? "eu" : ""}">${!m.eu && m.autor ? `<div class="msg-autor">${esc(m.autor)}</div>` : ""}${ped}${m.texto ? `<div class="msg-txt">${esc(m.texto)}</div>` : ""}<div class="msg-hora">${new Date(m.criado_em).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}${m.eu ? ` <span class="${m.id <= lido ? "lida" : ""}">${m.id <= lido ? "✓✓" : "✓"}</span>` : ""}</div></div>`;
    }).join("") + htmlAvaliar(id);
  }
  async function puxarMsgs(id, primeira) {
    const l = CH.msgs[id] || [], ult = l.length ? l[l.length - 1].id : 0;
    let r; try { r = await chatRpc("rede_vid_mensagens", { p_conv: +id, p_depois: primeira ? 0 : ult }); } catch (e) { if (primeira) { const m = $("#msgs"); if (m) m.innerHTML = `<p class="suave" style="text-align:center">${esc(e.message)}</p>`; } return; }
    if (location.hash !== "#conversa/" + id) return;
    const novos = primeira ? r.msgs : r.msgs.filter((m) => m.id > ult);
    if (novos.length) CH.ativo = Date.now();
    const mudouLido = (CH.info[id] || {}).lido_outro !== r.lido_outro || JSON.stringify((CH.info[id] || {}).atend) !== JSON.stringify(r.atend);
    CH.info[id] = { nome: r.nome, sub: r.sub, tipo: r.tipo, lido_outro: r.lido_outro, cod: r.empresa_cod, atend: r.atend, horario: r.horario };
    const fx = $("#faixaAt"); if (fx) fx.innerHTML = htmlFaixaAt(id);
    if (primeira) { $("#convNome").textContent = r.nome; $("#convSub").textContent = r.sub; const a = $(".conv-cab .conv-ava"); a.textContent = iniciaisNome(r.nome); a.classList.toggle("fab", r.tipo === "vf"); }
    if (primeira || novos.length || mudouLido) {
      CH.msgs[id] = primeira ? r.msgs : l.concat(novos);
      const box = $("#msgs"); const noFim = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
      box.innerHTML = htmlMsgs(id); if (primeira || noFim || novos.some((m) => m.eu)) box.scrollTop = box.scrollHeight;
      if (primeira && CH.convs) { const c = CH.convs.find((x) => String(x.id) === String(id)); if (c && c.nao_lidas) { marcarNao(Math.max(0, CH.nao - c.nao_lidas)); c.nao_lidas = 0; } }
      else if (novos.some((m) => !m.eu)) chatRpc("rede_vid_nao_lidas", {}).then(marcarNao).catch(() => {});
    }
  }
  function chatPoll(id) {
    if (CH.conv === id && CH.t) return;
    chatParar(); CH.conv = id;
    puxarMsgs(id, true).then(() => { if (!CH.msgs[id]) return; chatRpc("rede_vid_nao_lidas", {}).then(marcarNao).catch(() => {}); });
    /* 06/12/2026 (ritmo inteligente): 4 s com a conversa ativa, 8 s depois de 1 min parada, 15 s depois de 5 min.
       Mensagem nova (dos dois lados) ou digitar volta para 4 s. */
    CH.ativo = Date.now();
    const ritmo = () => { const p = Date.now() - (CH.ativo || 0); return p < 60000 ? 4000 : p < 300000 ? 8000 : 15000; };
    const passo = () => { CH.t = setTimeout(async () => { if (CH.conv !== id || !CH.t) return; if (!document.hidden) await puxarMsgs(id, false); if (CH.conv === id && CH.t) passo(); }, ritmo()); };
    passo();
    const t = $("#txtMsg"); if (t) { const aj2 = () => { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 140) + "px"; }; t.addEventListener("input", aj2); t.addEventListener("input", () => { CH.ativo = Date.now(); }); aj2();
      t.addEventListener("keydown", (ev) => { if (ev.key === "Enter" && !ev.shiftKey && window.matchMedia("(pointer:fine)").matches) { ev.preventDefault(); t.form.requestSubmit(); } }); }
  }
  function chatParar() { clearTimeout(CH.t); clearInterval(CH.t); CH.t = null; CH.conv = null; }
  async function chatEnviar(f) {
    const id = f.dataset.conv, t = $("#txtMsg"), txt = t.value.trim(), pend = CH.pendente;
    if (!txt && !(pend && pend.pedido)) return;
    const b = f.querySelector(".btn-enviar"); b.disabled = true;
    try {
      await chatRpc("rede_vid_enviar", { p_conv: +id, p_texto: txt, p_pedido: pend && pend.pedido ? +pend.pedido : null });
      t.value = ""; t.style.height = "auto"; CH.pendente = null; const an = $(".anexo-ped"); if (an) an.remove();
      await puxarMsgs(id, false);
    } catch (e) { aviso(e.message); }
    b.disabled = false; t.focus();
  }
  document.addEventListener("change", (ev) => {
    if (ev.target.id !== "chatVisivel") return;
    const v = ev.target.checked;
    chatRpc("rede_vid_dados", { p_nome: aj().empresa.nome || null, p_cidade: cidadeRede(), p_visivel: v }).then((r) => { const g = chatSessao() || {}; g.visivel = r.visivel; localStorage.setItem("ov_chat", JSON.stringify(g)); aviso(v ? "Sua vidraçaria aparece para os outros vidraceiros." : "Sua vidraçaria não aparece mais na busca."); }).catch((e) => { ev.target.checked = !v; aviso(e.message); });
  });
  document.addEventListener("input", (ev) => {
    if (ev.target.id !== "buscaChat") return;
    clearTimeout(CH.tb); const v = ev.target.value; CH.tb = setTimeout(() => carregarContatos(v), 350);
  });
  document.addEventListener("submit", (ev) => { if (ev.target.dataset.form === "chatEnviar") { ev.preventDefault(); ev.stopImmediatePropagation(); chatEnviar(ev.target); } }, true);

  document.addEventListener("visibilitychange", () => { if (!document.hidden) redeBuscar(false); });
  setInterval(() => { if (!document.hidden) redeBuscar(false); }, 10 * 60000);

  // efeito de toque (onda de luz) em todos os botões
  document.addEventListener("pointerdown", (ev) => {
    const b = ev.target.closest(".btn, .menu a, .pilula, .btn-ico, .item"); if (!b || b.dataset.acao === "grupo" || b.dataset.acao === "modelo") return;   // botões que redesenham a tela na hora: sem onda
    const r = b.getBoundingClientRect(), o = document.createElement("span"), t = Math.max(r.width, r.height) * 2;
    o.className = "onda"; o.style.cssText = `width:${t}px;height:${t}px;left:${ev.clientX - r.left - t / 2}px;top:${ev.clientY - r.top - t / 2}px`;
    b.appendChild(o); setTimeout(() => o.remove(), 650);
  });

  // orçamento aprovado: a ordem de serviço já sai pronta
  function avisoAprovado(o) {
    const os = garantirOS(o);
    const f = document.createElement("div");
    f.className = "folha-fundo";
    f.innerHTML = `<div class="folha" role="dialog" aria-modal="true" aria-label="Orçamento aprovado"><div class="selo-ok">✔</div>
      <h2>Orçamento aprovado!</h2><p class="suave" style="text-align:center;margin:0">A ordem de serviço nº ${os.num} já está pronta.</p>
      <a class="btn forte cheio" href="#os/${o.id}">${I.os}Abrir a ordem de serviço</a>
      <button class="btn cheio" data-fechar="1">Depois</button></div>`;
    document.body.appendChild(f);
    f.addEventListener("click", (ev) => { if (ev.target === f || ev.target.closest("[data-fechar]") || ev.target.closest("a")) f.remove(); });
  }

  // ------------------------------------------------------------------ telas
  function telaInicio() {
    const agora = new Date(), mes = agora.getMonth(), ano = agora.getFullYear();
    const doMes = banco.orcamentos.filter((o) => { const d = new Date(o.criado); return d.getMonth() === mes && d.getFullYear() === ano; });
    const tot = (lista) => lista.reduce((s, o) => s + C.totalOrcamento(o, ajDe(o)).total, 0);
    const aprov = doMes.filter((o) => o.status === "aprovado");
    const espera = banco.orcamentos.filter((o) => o.status === "enviado");
    const M = aj().dev.modulos;
    const eu = eqUsuario();
    return `${topo()}
    ${faixaTeste()}${eu ? `<div class="eq-ola">Olá, <b>${esc(eu.nome.split(" ")[0])}</b>${eu.papel === "dono" ? "" : " · equipe"}</div>` : ""}${vitrine()}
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
      ${M.precos && ehDono() ? `<a href="#precos">${I.preco}<b>Tabela de preços</b><span>Vidro, kits, puxadores e mão de obra</span></a>` : ""}
      ${redeLigada() ? `<a href="#chat" class="menu-rede menu-chat">${I.chat}<b>Chat RMD</b><span>Fábricas e vidraceiros, sem WhatsApp</span>${CH.nao ? `<em class="num-rede num-chat">${CH.nao}</em>` : ""}</a>` : ""}
      ${redeLigada() ? `<a href="#avisos" class="menu-rede"><span class="ico-rede">📣</span><b>Avisos das fábricas</b><span>Promoções, aumentos e eventos</span>${redeNaoLidos() ? `<em class="num-rede">${redeNaoLidos()}</em>` : ""}</a>` : ""}
      <a href="#ajustes">${I.ajuste}<b>Ajustes</b><span>${ehDono() ? "Empresa, equipe, tema e regras técnicas" : "Minha conta e tema"}</span></a>
    </nav>
    ${eqSituacao()}
    ${banco.orcamentos.length ? `<div class="titulo-sec"><h2>Últimos orçamentos</h2><a href="#lista">Ver todos</a></div>${banco.orcamentos.slice(-4).reverse().map(itemOrc).join("")}` : ""}
    ${rodapeRMD}`;
  }

  function telaAvisos(filtro) {
    filtro = filtro || "todos";
    const todos = redeAvisos(), lidos = lerLista(REDE.lidos);
    const lista = todos.filter((a) => filtro === "todos" || a.tipo === filtro);
    redeMarcarLidos();
    return `${topo("Avisos das fábricas", "#inicio")}<h1>Avisos das fábricas</h1>
    <p class="suave" style="margin-top:-4px">Promoções, aumentos de preço e eventos das têmperas e distribuidoras${cidadeRede() ? " que atendem " + esc(cidadeRede()) : ""}.</p>
    <div class="pilulas bloco">${[["todos", "Todos"], ["promocao", "Promoções"], ["aumento", "Aumentos"], ["evento", "Eventos"], ["aviso", "Avisos"]].map(([k, n]) => `<a class="pilula" href="#avisos/${k}" aria-pressed="${k === filtro}">${n}</a>`).join("")}</div>
    <div class="bloco">${lista.length ? lista.map((a) => { const [rot, ic] = TIPOS_AV[a.tipo] || TIPOS_AV.aviso; return `<button type="button" class="card cartao-aviso av-${a.tipo}" data-acao="abrirAviso" data-id="${a.id}">
      <span class="cav-topo"><span class="rec-tipo av-${a.tipo}">${ic} ${rot}</span>${lidos.includes(a.id) ? "" : '<span class="novo-av">novo</span>'}</span>
      <span class="suave mini">${esc(a.empresa)}</span><b>${esc(a.titulo)}</b>${a.texto ? `<span class="cav-txt">${esc(a.texto)}</span>` : ""}
      ${a.valido_ate ? `<span class="suave mini">Válido ${ateTxt(a)}</span>` : ""}</button>`; }).join("")
      : `<p class="suave">${todos.length ? "Nenhum aviso deste tipo agora." : "Nenhum aviso das fábricas agora. Quando uma têmpera ou distribuidora publicar uma promoção, ela aparece aqui e na tela inicial."}</p>`}</div>
    <div class="bloco"><button class="btn cheio" data-acao="atualizarAvisos">Buscar avisos novos</button></div>${rodapeRMD}`;
  }

  function itemOrc(o) {
    const t = C.totalOrcamento(o, ajDe(o)), p0 = o.pecas[0];
    return `<a class="item" href="#ver/${o.id}"><div class="mini-des ${p0 ? "" : "ico-serv"}">${p0 ? mini(p0, 64, 52) : (o.servicos || []).length ? I.chave : ""}</div><div class="meio"><b>${esc(o.cliente.nome || "Cliente sem nome")}</b><span>Nº ${o.num}${o.autor && o.autor.nome ? " · " + esc(o.autor.nome.split(" ")[0]) : ""} · ${o.pecas.length} peça(s)${(o.servicos || []).length ? " · " + o.servicos.length + " manutenção(ões)" : ""} · ${dataBr(o.criado)}</span></div><div class="val">${R$(t.total)}<br><span class="selo ${o.status}">${rotuloStatus(o.status)}</span></div></a>`;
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
    <div class="bloco">${lista.length ? lista.map((x) => { const tot = x.l.reduce((s, o) => s + C.totalOrcamento(o, ajDe(o)).total, 0); const tel = digitos(x.c.fone);
      return `<div class="card"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><div><b>${esc(x.c.nome || "Sem nome")}</b><div class="mini suave">${esc(x.c.fone || "")} ${x.c.bairro ? "· " + esc(x.c.bairro) : ""}</div><div class="mini suave">${x.l.length} orçamento(s) · ${R$(tot)}</div></div>${tel ? `<a class="btn verde" href="https://wa.me/55${tel}" target="_blank" rel="noopener" aria-label="WhatsApp de ${esc(x.c.nome)}">${I.zap}</a>` : ""}</div>
      <div class="pilulas" style="margin-top:10px">${x.l.map((o) => `<a class="pilula" href="#ver/${o.id}">Nº ${o.num} · ${rotuloStatus(o.status)}</a>`).join("")}</div></div>`; }).join("") : '<p class="suave">Os clientes aparecem aqui quando você faz orçamentos.</p>'}</div>${rodapeRMD}`;
  }

  // -------- orçamento: cliente e lista de peças
  function telaOrc(id) {
    const o = orc(id); if (!o) return telaInicio();
    const t = C.totalOrcamento(o, ajDe(o));
    return `${topo("Orçamento nº " + o.num, "#inicio")}<h1>Orçamento nº ${o.num}</h1>
    <section class="card bloco" aria-labelledby="tc"><h2 id="tc" style="margin-bottom:10px">Cliente</h2>
      <div class="grade2"><label class="campo">Nome<input data-alvo="orc" data-campo="cliente.nome" value="${esc(o.cliente.nome)}" autocomplete="name"></label>
      <label class="campo">WhatsApp<input data-alvo="orc" data-campo="cliente.fone" value="${esc(o.cliente.fone)}" inputmode="tel" autocomplete="tel"></label></div>
      <div class="grade2" style="margin-top:10px"><label class="campo">Endereço<input data-alvo="orc" data-campo="cliente.endereco" value="${esc(o.cliente.endereco)}"></label>
      <label class="campo">Bairro<input data-alvo="orc" data-campo="cliente.bairro" value="${esc(o.cliente.bairro)}"></label></div>
    </section>
    <div class="titulo-sec"><h2>Peças de vidro</h2><span class="suave peq">${num(t.m2, 2)} m² de vidro</span></div>
    ${o.pecas.length ? o.pecas.map((p, i) => { const c = C.calcular(p, ajAqui()); return `<a class="item" href="#peca/${o.id}/${i}"><div class="mini-des">${mini(p, 64, 52)}</div><div class="meio"><b>${esc(c.m.nome)}</b><span>${esc(p.ambiente || "")}${p.ambiente ? " · " : ""}${p.L} × ${p.A} mm · ${p.qtd} un · ${p.vidro.esp} mm</span></div><div class="val">${R$(c.precos.total)}</div></a>`; }).join("") : '<p class="suave">Nenhuma peça ainda.</p>'}
    <div class="bloco"><button class="btn forte cheio" data-acao="addPeca">${I.mais}Adicionar peça (vidro)</button></div>
    <div class="titulo-sec"><h2>Manutenção</h2><span class="suave peq">${(o.servicos || []).length ? "" : "troca de roldana, puxador, kit…"}</span></div>
    ${(o.servicos || []).map((sv, i) => { const cs = C.precoServico(sv, ajAqui()); return `<a class="item" href="#serv/${o.id}/${i}"><div class="mini-des ico-serv">${I.chave}</div><div class="meio"><b>Manutenção · ${esc(nomeOnde(sv.onde))}</b><span>${esc(sv.ambiente || "")}${sv.ambiente ? " · " : ""}${resumoServ(sv)}</span></div><div class="val">${R$(cs.total)}</div></a>`; }).join("")}
    <div class="bloco"><button class="btn vidro-btn cheio" data-acao="addServ">${I.chave}Adicionar manutenção</button></div>
    <details class="fold bloco" ${(o.extras || []).length ? "open" : ""}><summary>Desconto, frete, itens a mais e observações</summary><div>
      <div class="grade2"><label class="campo">Desconto (%)<input data-alvo="orc" data-campo="descontoPct" data-num="1" inputmode="decimal" value="${o.descontoPct || 0}"></label>
      <label class="campo">Frete / deslocamento (R$)<input data-alvo="orc" data-campo="frete" data-num="1" inputmode="decimal" value="${o.frete || 0}"></label></div>
      <div class="rot" style="margin-top:12px">Itens a mais no orçamento</div><div class="tabela-edit" style="margin-top:6px">${blocoExtras("orc")}</div>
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
    <section class="card bloco" aria-labelledby="tmed"><h2 id="tmed" style="margin-bottom:10px">${m.grupo === "mesa" || m.tipo === "espelho" ? "Medida da peça (mm)" : "Medida do vão (mm)"}</h2>
      <div class="grade2 medida"><label class="campo">${m.tipo === "cantoneira" ? "Lado na parede 1" : m.tipo === "tampo" ? (p.forma === "redondo" ? "Diâmetro" : "Comprimento") : "Largura"}<input data-alvo="peca" data-campo="L" data-num="1" inputmode="numeric" value="${p.L}"></label>
      ${m.tipo === "tampo" && p.forma === "redondo" ? "<span></span>" : `<label class="campo">${m.tipo === "cantoneira" ? "Lado na parede 2" : m.tipo === "tampo" ? "Largura / profundidade" : "Altura"}<input data-alvo="peca" data-campo="A" data-num="1" inputmode="numeric" value="${p.A}"></label>`}</div>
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
    ${m.tipo === "tampo" || m.tipo === "cantoneira" || m.tipo === "espelho" ? `<section class="card bloco" aria-labelledby="tf"><h2 id="tf" style="margin-bottom:10px">${m.tipo === "tampo" ? "Forma e acabamento" : "Acabamento"}</h2>
      ${m.tipo === "tampo" ? `<div class="rot">Forma</div><div class="pilulas" style="margin-top:6px">${D.FORMAS.map((f) => pil("forma", f.id, f.nome, p.forma || "retangular")).join("")}</div>` : ""}
      <div class="rot" style="margin-top:12px">Borda</div><div class="pilulas" style="margin-top:6px">${D.BORDAS.map((b) => pil("borda", b.id, b.nome, p.borda || "lapidado")).join("")}</div>
      ${m.tipo === "tampo" && (p.forma === "redondo" || p.forma === "oval") ? '<p class="mini suave" style="margin-top:8px">Redondo e oval saem de uma chapa retangular: cobra a chapa inteira; a lapidação é pela volta da peça.</p>' : ""}
      ${m.tipo === "cantoneira" ? '<p class="mini suave" style="margin-top:8px">Cantoneira em triângulo com canto a 90°: cobra metade da chapa (o mesmo corte dá duas).</p>' : ""}
    </section>` : ""}
    ${blocoAcessorios(p, m)}
    ${m.grupo === "mesa" || m.tipo === "espelho" ? "" : `<section class="card bloco" aria-labelledby="tp"><h2 id="tp" style="margin-bottom:10px">Puxador e ferragem</h2>
      <div class="pilulas">${D.PUXADORES.map((x) => pil("puxador.tipo", x.id, x.nome, p.puxador.tipo)).join("")}</div>
      ${pux.tamanhos && pux.tamanhos[0].cm ? `<div class="rot" style="margin-top:12px">Tamanho</div><div class="pilulas" style="margin-top:6px">${pux.tamanhos.map((t) => pil("puxador.cm", t.cm, t.cm + " cm", p.puxador.cm)).join("")}</div>` : ""}
      <div class="rot" style="margin-top:12px">Cor da ferragem</div><div class="pilulas" style="margin-top:6px">${D.FERRAGEM.map((f) => pil("ferragem", f.id, f.nome, p.ferragem, `<span class="bolinha" style="background:${f.cor}"></span>`)).join("")}</div>
      ${m.tipo === "correr" || m.tipo === "canto" ? `<label class="campo" style="margin-top:12px">Roldanas<select data-alvo="peca" data-campo="roldanaId"><option value="auto" ${p.roldanaId === "auto" ? "selected" : ""}>Escolher sozinho pelo peso</option>${aj().roldanas.map((r) => `<option value="${r.id}" ${p.roldanaId === r.id ? "selected" : ""}>${esc(r.nome)}${r.parKg ? " · par " + r.parKg + " kg" : " · sem carga informada"}</option>`).join("")}</select></label>` : ""}
    </section>`}
    <section class="card bloco"><label class="campo">Observação para a têmpera (furos, recortes)<input data-alvo="peca" data-campo="obs" value="${esc(p.obs)}" placeholder="Ex.: recorte para tomada a 1,10 m do piso"></label></section>
    <div id="painel" class="bloco">${painelTecnico(p)}</div>
    <div class="linha-btns bloco"><button class="btn" data-acao="dupPeca">${I.copiar}Duplicar peça</button><button class="btn perigo" data-acao="delPeca">${I.lixo}Excluir peça</button></div>
    <div class="rodape-fixo"><div><div class="tot"><b id="totPeca">${R$(C.calcular(p, ajAqui()).precos.total)}</b><span>esta peça</span></div><button type="button" class="btn forte" data-acao="salvarPeca">Salvar peça</button></div></div>`;
  }

  function painelTecnico(p) {
    const c = C.calcular(p, ajAqui());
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
    <div class="card bloco"><h3 style="margin-bottom:6px">Valores desta peça</h3>${exemplo}${tabelaEditavel(c.precos.itens, c.precos.total, "peca")}</div>`;
  }
  function atualizarPainel() {
    if (!ctxPeca) return;
    const el = $("#painel"); if (el) el.innerHTML = painelTecnico(ctxPeca.p);
    const t = $("#totPeca"); if (t) t.textContent = R$(C.calcular(ctxPeca.p, ajAqui()).precos.total);
  }

  // -------- logo: corta a sobra do fundo, guarda em boa resolução e lembra o formato e a cor do fundo
  function prepararLogo(img) {
    const max = 1400, s0 = Math.min(1, max / Math.max(img.width, img.height));
    const W = Math.max(1, Math.round(img.width * s0)), H = Math.max(1, Math.round(img.height * s0));
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const cx = cv.getContext("2d"); cx.drawImage(img, 0, 0, W, H);
    const d = cx.getImageData(0, 0, W, H).data, px = (x, y) => { const k = (y * W + x) * 4; return [d[k], d[k + 1], d[k + 2], d[k + 3]]; };
    // cor do fundo: média dos 4 cantos
    const cs = [[2, 2], [W - 3, 2], [2, H - 3], [W - 3, H - 3]].map(([x, y]) => px(Math.max(0, x), Math.max(0, y)));
    const fundo = [0, 1, 2, 3].map((c) => Math.round(cs.reduce((a, p) => a + p[c], 0) / 4));
    let transparente = false;
    for (let k = 3; k < d.length; k += 16) if (d[k] < 250) { transparente = true; break; }
    // o que é desenho: pixel bem diferente do fundo (ou visível, se o fundo for transparente)
    const passo = Math.max(1, Math.round(Math.max(W, H) / 700));
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    const lum = (p) => p[0] * 0.299 + p[1] * 0.587 + p[2] * 0.114, lumF = lum(fundo), cont = new Uint16Array(W), contY = new Uint16Array(H);
    for (let y = 0; y < H; y += passo) for (let x = 0; x < W; x += passo) {
      const p = px(x, y);
      const ehDesenho = transparente ? p[3] > 40 : (Math.abs(lum(p) - lumF) > 80 || (Math.abs(p[0] - fundo[0]) + Math.abs(p[1] - fundo[1]) + Math.abs(p[2] - fundo[2])) > 200);
      if (ehDesenho) { cont[x]++; contY[y]++; }
    }
    // ignora brilhinhos soltos: a coluna/linha precisa ter alguns pontos de desenho
    const minX = Math.max(3, (H / passo) * 0.01), minY = Math.max(3, (W / passo) * 0.01);
    for (let x = 0; x < W; x++) if (cont[x] >= minX) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    for (let y = 0; y < H; y++) if (contY[y] >= minY) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0 || y1 < 0 || (x1 - x0) < W * 0.08) { x0 = 0; y0 = 0; x1 = W - 1; y1 = H - 1; }
    const folga = Math.round(Math.max(x1 - x0, y1 - y0) * 0.05);
    x0 = Math.max(0, x0 - folga); y0 = Math.max(0, y0 - folga); x1 = Math.min(W - 1, x1 + folga); y1 = Math.min(H - 1, y1 + folga);
    return { cv, W, H, fundo, transparente, caixa: { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 } };
  }
  // monta a logo final com o ajuste da pessoa: zoom (1 = corte automático), mover e formato
  function montarLogo(an, op) {
    op = Object.assign({ zoom: 1, mx: 0, my: 0, formato: "auto", auto: true }, op || {});
    const base = op.auto ? an.caixa : { x: 0, y: 0, w: an.W, h: an.H };
    let w = base.w / op.zoom, h = base.h / op.zoom;
    if (op.formato === "quadrada") { const m = Math.max(w, h); w = m; h = m; }
    if (op.formato === "larga" && w / h < 2.2) h = w / 2.2;
    const cx = base.x + base.w / 2 + op.mx * base.w / 2, cy = base.y + base.h / 2 + op.my * base.h / 2;
    const x = cx - w / 2, y = cy - h / 2, s1 = Math.min(1, 900 / Math.max(w, h));
    const out = document.createElement("canvas"); out.width = Math.max(1, Math.round(w * s1)); out.height = Math.max(1, Math.round(h * s1));
    const ox = out.getContext("2d"), fundo = an.fundo;
    if (!an.transparente) { ox.fillStyle = `rgb(${fundo[0]},${fundo[1]},${fundo[2]})`; ox.fillRect(0, 0, out.width, out.height); }
    ox.imageSmoothingQuality = "high";
    ox.drawImage(an.cv, x, y, w, h, 0, 0, out.width, out.height);
    return { logo: an.transparente ? out.toDataURL("image/png") : out.toDataURL("image/jpeg", 0.9), logoProp: Math.round(out.width / out.height * 100) / 100,
      logoFundo: an.transparente ? "" : `rgb(${fundo[0]},${fundo[1]},${fundo[2]})` };
  }
  // janela de ajuste: a pessoa vê como fica e mexe antes de salvar
  function ajustarLogo(img) {
    const an = prepararLogo(img), op = { zoom: 1, mx: 0, my: 0, formato: "auto", auto: true };
    const f = document.createElement("div");
    f.className = "folha-fundo";
    f.innerHTML = `<div class="folha folha-logo" role="dialog" aria-modal="true" aria-label="Ajustar a logo">
      <h2>Ajustar a logo</h2>
      <div class="logo-palco"><div class="logo-ver" id="lgVer"></div></div>
      <p class="mini suave" id="lgDica" style="margin:0;text-align:center"></p>
      <label class="campo">Tamanho (zoom) <span class="mini" id="lgZv">100%</span><input type="range" id="lgZoom" min="50" max="300" value="100"></label>
      <div class="grade2"><label class="campo">Mover para os lados<input type="range" id="lgMx" min="-100" max="100" value="0"></label><label class="campo">Mover para cima / baixo<input type="range" id="lgMy" min="-100" max="100" value="0"></label></div>
      <div class="rot">Formato</div><div class="pilulas" id="lgForm">
        <button type="button" class="pilula" data-f="auto" aria-pressed="true">Automático</button><button type="button" class="pilula" data-f="larga" aria-pressed="false">Faixa larga</button><button type="button" class="pilula" data-f="quadrada" aria-pressed="false">Quadrada</button></div>
      <label class="linha-chk"><input type="checkbox" id="lgAuto" checked> Cortar a sobra do fundo automaticamente</label>
      <div class="linha-btns"><button type="button" class="btn" id="lgVolta">↺ Voltar ao automático</button><button type="button" class="btn forte" id="lgSalva">Salvar a logo</button></div>
      <button type="button" class="btn cheio" id="lgCancela">Cancelar</button></div>`;
    document.body.appendChild(f);
    let atual = null;
    const desenhar = () => {
      atual = montarLogo(an, op);
      const larga = atual.logoProp >= 1.5;
      $("#lgVer").innerHTML = `<img src="${atual.logo}" alt="Prévia da logo" class="${larga ? "larga" : "quadrada"}" style="${atual.logoFundo ? "background:" + atual.logoFundo : ""}">`;
      $("#lgDica").textContent = larga ? "Vai aparecer como uma faixa larga no topo da entrada." : "Vai aparecer ao lado do nome da empresa.";
      $("#lgZv").textContent = Math.round(op.zoom * 100) + "%";
    };
    const pegar = () => { op.zoom = +$("#lgZoom").value / 100; op.mx = +$("#lgMx").value / 100; op.my = +$("#lgMy").value / 100; op.auto = $("#lgAuto").checked; desenhar(); };
    f.addEventListener("input", pegar);
    f.addEventListener("change", pegar);
    f.addEventListener("click", (ev) => {
      const bf = ev.target.closest("[data-f]");
      if (bf) { op.formato = bf.dataset.f; f.querySelectorAll("[data-f]").forEach((b) => b.setAttribute("aria-pressed", String(b === bf))); desenhar(); return; }
      if (ev.target.closest("#lgVolta")) { $("#lgZoom").value = 100; $("#lgMx").value = 0; $("#lgMy").value = 0; $("#lgAuto").checked = true; op.formato = "auto"; f.querySelectorAll("[data-f]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.f === "auto"))); pegar(); return; }
      if (ev.target.closest("#lgSalva")) { Object.assign(aj().empresa, atual, { logoOriginal: an.transparente ? an.cv.toDataURL("image/png") : an.cv.toDataURL("image/jpeg", 0.85) }); salvar(); f.remove(); render(); aviso("Logo salva."); return; }
      if (ev.target.closest("#lgCancela") || ev.target === f) f.remove();
    });
    desenhar();
  }
  const logoLarga = (e) => (e.logoProp || 1) >= 1.5;

  // -------- valores editáveis: o vidraceiro pode mudar qualquer valor calculado e pôr itens a mais
  const numBr = (v) => (Math.round((+v || 0) * 100) / 100).toFixed(2).replace(".", ",");
  function tabelaEditavel(itens, total, dono) {
    const linhas = itens.filter((i) => i.tipo !== "extra").map((i) => `<div class="linha-valor ${i.editado ? "editado" : ""}"><div class="lv-nome">${esc(i.nome)}<span class="mini suave">${esc(i.det || "")}${i.editado ? ` · calculado ${R$(i.calculado)}` : ""}</span>${i.semPreco && !i.editado ? '<span class="sem-preco">sem preço na tabela</span>' : ""}</div>
      <div class="lv-campo"><span>R$</span><input data-alvo="valor" data-dono="${dono}" data-chave="${esc(i.chave)}" inputmode="decimal" value="${numBr(i.valor)}" aria-label="Valor de ${esc(i.nome)}">${i.editado ? `<button type="button" class="btn-ico peq-ico" data-acao="resetValor" data-dono="${dono}" data-chave="${esc(i.chave)}" aria-label="Voltar ao valor calculado" title="Voltar ao calculado">↺</button>` : ""}</div></div>`).join("");
    const extras = itens.filter((i) => i.tipo === "extra");
    return `<div class="tabela-edit">${linhas}${blocoExtras(dono, extras.map((x) => ({ nome: x.nome, valor: x.valor })), true)}
      <div class="linha-valor total"><div class="lv-nome">Total</div><b id="totTab">${R$(total)}</b></div></div>
      <p class="mini suave" style="margin-top:6px">Toque no valor para mudar. O cliente vê só o valor final.</p>`;
  }
  function blocoExtras(dono, lista, dentroTabela) {
    const ob = donoObj(dono), arr = (ob && ob.extras) || [];
    return `${arr.map((x, k) => `<div class="linha-valor extra"><input class="lv-texto" data-alvo="extra" data-dono="${dono}" data-i="${k}" data-campo="nome" value="${esc(x.nome || "")}" placeholder="Descrição do item a mais"><div class="lv-campo"><span>R$</span><input data-alvo="extra" data-dono="${dono}" data-i="${k}" data-campo="valor" inputmode="decimal" value="${numBr(x.valor)}" aria-label="Valor do item a mais"><button type="button" class="btn-ico peq-ico" data-acao="delExtra" data-dono="${dono}" data-i="${k}" aria-label="Tirar item">×</button></div></div>`).join("")}
      <button type="button" class="btn cheio peq-btn" data-acao="addExtra" data-dono="${dono}">${I.mais}Pôr um item a mais</button>`;
  }
  function donoObj(dono) {
    if (dono === "peca") return ctxPeca && ctxPeca.p;
    if (dono === "serv") return ctxServ && ctxServ.s;
    if (dono === "orc") return orc(location.hash.split("/")[1]);
    return null;
  }
  function atualizarTotais() {
    const o = orc(location.hash.split("/")[1]); if (!o) return;
    const t = C.totalOrcamento(o, ajDe(o));
    const e1 = $("#totOrc"); if (e1) e1.textContent = R$(t.total);
    if (ctxPeca && $("#totPeca")) { const v = C.calcular(ctxPeca.p, ajAqui()).precos.total; $("#totPeca").textContent = R$(v); const tt = $("#totTab"); if (tt) tt.textContent = R$(v); }
    if (ctxServ && $("#totServ")) { const v = C.precoServico(ctxServ.s, ajAqui()).total; $("#totServ").textContent = R$(v); const tt = $("#totTab"); if (tt) tt.textContent = R$(v); }
  }

  // -------- acessórios (contador − / +)
  function contador(acao, id, qtd, extra) {
    return `<div class="contador"><button type="button" class="btn-ico peq-ico" data-acao="${acao}" data-id="${id}" data-d="-1" ${extra || ""} aria-label="Menos">−</button><b>${num(qtd || 0, (qtd || 0) % 1 ? 1 : 0)}</b><button type="button" class="btn-ico peq-ico" data-acao="${acao}" data-id="${id}" data-d="1" ${extra || ""} aria-label="Mais">+</button></div>`;
  }
  function linhaContador(acao, id, nome, sub, qtd, extra) {
    return `<div class="linha-cont ${qtd > 0 ? "ativo" : ""}"><div><b>${esc(nome)}</b><span class="mini suave">${sub}</span></div>${contador(acao, id, qtd, extra)}</div>`;
  }
  function grupoAcess(m) { return m.tipo === "espelho" ? "espelho" : m.grupo; }
  function blocoAcessorios(p, m) {
    const g = grupoAcess(m), P = aj().precos, mk = 1 + (+P.margem || 0) / 100;
    const qtdDe = (id) => ((p.acessorios || []).find((x) => x.id === id) || {}).qtd || 0;
    const lista = D.ACESSORIOS.slice().sort((a, b) => (b.para.includes(g) - a.para.includes(g)));
    const prim = lista.filter((a) => a.para.includes(g) || qtdDe(a.id)), resto = lista.filter((a) => !prim.includes(a));
    const linha = (a) => linhaContador("acQtd", a.id, a.nome, `${R$(((P.acessorio || {})[a.id] || 0) * mk)} / ${a.un}`, qtdDe(a.id));
    return `<section class="card bloco" aria-labelledby="ta"><h2 id="ta" style="margin-bottom:4px">Acessórios</h2><p class="mini suave" style="margin:0 0 8px">Quantidade por peça. Entram no orçamento com a sua margem.</p>
      ${prim.map(linha).join("")}
      ${resto.length ? `<details class="fold"><summary>Mais acessórios</summary><div>${resto.map(linha).join("")}</div></details>` : ""}</section>`;
  }

  // -------- manutenção (serviço sem vidro novo, ou junto com a instalação)
  function novoServico(onde) { return { onde: onde || "box", ambiente: "", itens: {}, pecas: {}, extraNome: "", extraValor: 0, obs: "" }; }
  function nomeOnde(id) { return (D.ONDE.find((x) => x.id === id) || {}).nome || "Outro"; }
  let ctxServ = null;
  function telaServ(id, idx) {
    const o = orc(id); if (!o || !(o.servicos || [])[idx]) return telaOrc(id);
    const s = o.servicos[idx]; ctxServ = { o, s, idx };
    const P = aj().precos, mk = 1 + (+P.margem || 0) / 100, c = C.precoServico(s, ajAqui());
    const servs = D.SERVICOS.filter((x) => x.para.includes(s.onde) || s.itens[x.id]);
    const pecs = D.ACESSORIOS.filter((x) => x.para.includes(s.onde) || s.pecas[x.id]);
    const outrasPecs = D.ACESSORIOS.filter((x) => !pecs.includes(x));
    const lp = (a) => linhaContador("svQtd", a.id, a.nome, `${R$(((P.acessorio || {})[a.id] || 0) * mk)} / ${a.un}`, s.pecas[a.id] || 0, 'data-tipo="pecas"');
    return `${topo("Manutenção " + (idx + 1), "#orc/" + o.id)}
    <h1>${I.chave}Manutenção</h1><p class="suave">Serviço em peça que o cliente já tem. Pode ir no mesmo orçamento da instalação.</p>
    <section class="bloco"><div class="rot">Em quê?</div><div class="pilulas" style="margin-top:6px">${D.ONDE.map((x) => `<button type="button" class="pilula" data-acao="svOnde" data-valor="${x.id}" aria-pressed="${s.onde === x.id}">${esc(x.nome)}</button>`).join("")}</div></section>
    <label class="campo bloco">Onde fica (opcional)<input data-alvo="serv" data-campo="ambiente" value="${esc(s.ambiente)}" placeholder="Ex.: box do banheiro social"></label>
    <section class="card bloco"><h2 style="margin-bottom:8px">Serviços</h2>${servs.map((x) => linhaContador("svQtd", x.id, x.nome, R$((P.servico || {})[x.id] || 0), s.itens[x.id] || 0, 'data-tipo="itens"')).join("")}
      <div class="grade2" style="margin-top:12px"><label class="campo">Outro serviço<input data-alvo="serv" data-campo="extraNome" value="${esc(s.extraNome || "")}" placeholder="Descreva"></label><label class="campo">Valor (R$)<input data-alvo="serv" data-campo="extraValor" data-num="1" inputmode="decimal" value="${s.extraValor || 0}"></label></div></section>
    <section class="card bloco"><h2 style="margin-bottom:4px">Peças de reposição</h2><p class="mini suave" style="margin:0 0 8px">Entram com a sua margem.</p>${pecs.map(lp).join("")}
      ${outrasPecs.length ? `<details class="fold"><summary>Mais peças</summary><div>${outrasPecs.map(lp).join("")}</div></details>` : ""}</section>
    <label class="campo bloco">Observação<textarea data-alvo="serv" data-campo="obs" placeholder="Ex.: roldanas originais da marca X">${esc(s.obs || "")}</textarea></label>
    <section class="card bloco"><h3 style="margin-bottom:6px">Valores desta manutenção</h3>${c.itens.length ? tabelaEditavel(c.itens, c.total, "serv") : '<p class="mini suave">Escolha os serviços acima.</p>'}</section>
    <div class="linha-btns bloco"><button class="btn perigo" data-acao="delServ">${I.lixo}Tirar esta manutenção</button></div>${rodapeRMD}
    <div class="rodape-fixo"><div><div class="tot"><b id="totServ">${R$(c.total)}</b><span>esta manutenção</span></div><a class="btn forte" href="#orc/${o.id}">Salvar</a></div></div>`;
  }
  function resumoServ(s) {
    const n = Object.values(s.itens || {}).filter((q) => q > 0).length + (s.extraNome || +s.extraValor ? 1 : 0), np = Object.values(s.pecas || {}).filter((q) => q > 0).length;
    return `${n} serviço(s)${np ? " · " + np + " peça(s)" : ""}`;
  }

  // -------- só para o dono: cobrado, custo, imposto e lucro de cada coisa (o cliente não vê)
  function blocoDono(t) {
    const r = C.resumoDono(t, ajAqui()), imp = t.impostos, pc = (v) => num(v, v % 1 ? 1 : 0) + "%";
    const oAq = orc((location.hash || "").split("/")[1]), oculto = !!(oAq && oAq.precoFab && fabDe(oAq.precoFab));
    const card = (l) => `<div class="dono-item"><div class="dono-tit"><b>${esc(l.nome)}</b><span class="dono-lucro ${l.lucro < 0 ? "neg" : ""}">${R$(l.lucro)} <small>${pc(Math.round(l.lucroPct * 10) / 10)}</small></span></div>
      <div class="dono-grade"><span>Cobrado<b>${R$(l.cobrado)}</b></span><span>Custo<b>${oculto ? "🔒 fábrica" : R$(l.custo)}</b></span><span>Imposto ${pc(l.pct)}<b>${R$(l.imposto)}</b></span><span>Lucro<b>${R$(l.lucro)}</b></span></div></div>`;
    return `<details class="fold so-voce bloco" open><summary>🔒 Só para você: custo, impostos e lucro</summary><div>
      <p class="mini suave" style="margin:0 0 10px">Cada coisa que foi cobrada neste orçamento: o que custou, o imposto que vai pagar e o que fica de verdade. O cliente não vê.${t.desc ? " Já com o desconto." : ""}</p>
      ${r.linhas.map(card).join("")}
      <div class="dono-total"><div class="dono-tit"><b>Total do orçamento</b><span class="dono-lucro ${r.tot.lucro < 0 ? "neg" : ""}">${R$(r.tot.lucro)} <small>${pc(Math.round(r.tot.lucroPct * 10) / 10)}</small></span></div>
        <div class="dono-grade"><span>Cobrado<b>${R$(r.tot.cobrado)}</b></span><span>Custo<b>${oculto ? "🔒 fábrica" : R$(r.tot.custo)}</b></span><span>Impostos<b>${R$(r.tot.imposto)}</b></span><span>Lucro real<b>${R$(r.tot.lucro)}</b></span></div></div>
      ${r.tot.imposto ? `<div class="dono-separar"><b>💰 Separe para os impostos: ${R$(r.tot.imposto)}</b><span>Material (${esc(nomeRegime(imp.regime))} ${pc(imp.pm)}): ${R$(r.impMaterial)} · Serviço e mão de obra (${pc(imp.ps)}): ${R$(r.impServico)}</span>${imp.modo === "somar" ? "<span>Este imposto foi somado ao preço do cliente: não sai do seu lucro.</span>" : ""}</div>` : `<div class="dono-separar"><span>${imp.regime === "mei" ? "MEI: o imposto é o valor fixo do mês (DAS); não sai deste orçamento." : 'Sem imposto configurado. Ajuste em <a href="#ajustes">Ajustes → Impostos</a>.'}</span></div>`}
      <p class="mini suave" style="margin-top:8px">Lucro do material = preço − custo − imposto. A mão de obra é toda sua (menos o imposto do serviço).</p>
    </div></details>`;
  }

  // -------- impostos no orçamento, ordem de serviço e recibo
  // tributos da parte paga neste recibo (proporcional ao total do serviço)
  function tribRecibo(t, valor) {
    const imp = t.impostos; if (!imp || !t.total) return null;
    if (imp.modo !== "somar" && !imp.mostrar) return null;
    if (!imp.total) return imp.mostrar && imp.regime === "mei" ? { mei: true } : null;
    return { valor: imp.total * Math.min(1, valor / t.total), txt: txtTributos(imp), somar: imp.modo === "somar" };
  }
  function nomeRegime(id) { return (D.REGIMES.find((r) => r.id === id) || {}).nome || ""; }
  function txtTributos(imp) {
    const p = [];
    if (imp.material) p.push(`material ${num(imp.pm, imp.pm % 1 ? 2 : 0)}%`);
    if (imp.servico) p.push(`serviço ${num(imp.ps, imp.ps % 1 ? 2 : 0)}%`);
    return p.join(" · ");
  }
  // linha dos tributos: "somar" entra no total; "incluso" é a informação da Lei 12.741/2012
  function linhaImpostoHtml(t, tipo) {
    const imp = t.impostos; if (!imp || !imp.total || !imp.mostrar && imp.modo !== "somar") {
      if (imp && imp.mostrar && (imp.regime === "mei")) return tipo === "tabela" ? `<tr><td colspan="2" class="mini suave">Empresa MEI: impostos pagos em valor fixo mensal (DAS).</td></tr>` : `<div class="trib-nota">Empresa MEI: impostos pagos em valor fixo mensal (DAS).</div>`;
      return "";
    }
    if (imp.modo === "somar") return tipo === "tabela" ? `<tr><td>Impostos (${txtTributos(imp)})</td><td>${R$(imp.total)}</td></tr>` : `<div><span>Impostos (${txtTributos(imp)})</span><span>${R$(imp.total)}</span></div>`;
    const tx = `Valor aproximado dos tributos incluídos: ${R$(imp.total)} (${txtTributos(imp)}) · Lei 12.741/2012`;
    return tipo === "tabela" ? `<tr><td colspan="2" class="mini suave">${tx}</td></tr>` : `<div class="trib-nota">${tx}</div>`;
  }
  function linhaImpostoTxt(t) {
    const imp = t.impostos; if (!imp) return "";
    if (imp.modo === "somar" && imp.total) return `Impostos (${txtTributos(imp)}): ${R$(imp.total)}`;
    if (!imp.mostrar) return "";
    if (imp.total) return `Tributos aproximados incluídos: ${R$(imp.total)} (Lei 12.741/2012)`;
    return imp.regime === "mei" ? "Empresa MEI: impostos pagos em valor fixo mensal (DAS)." : "";
  }

  // -------- ordem de serviço e recibo
  function garantirOS(o) {
    if (!o.os) { banco.seqOS = (banco.seqOS || 0) + 1; o.os = { num: banco.seqOS, criada: hoje(), data: "", hora: "", responsavel: "", obs: "", concluida: "" }; salvar(); }
    return o.os;
  }
  const FORMAS_PG = ["Pix", "Dinheiro", "Cartão de crédito", "Cartão de débito", "Transferência", "Boleto"];
  const recebido = (o) => (o.pagamentos || []).reduce((t, x) => t + (+x.valor || 0), 0);
  function telaOS(id) {
    const o = orc(id); if (!o) return telaInicio();
    const os = garantirOS(o), t = C.totalOrcamento(o, ajDe(o));
    return `${topo("Ordem de serviço", "#ver/" + o.id)}
    <h1>Ordem de serviço nº ${os.num}</h1><p class="suave">Orçamento nº ${o.num} · ${esc(o.cliente.nome || "Cliente sem nome")}</p>
    ${os.concluida ? `<div class="caixa-ok bloco">✔ Serviço concluído em ${dataBr(os.concluida)}</div>` : ""}
    <section class="card bloco"><h2 style="margin-bottom:10px">Agendamento</h2>
      <div class="grade2"><label class="campo">Data do serviço<input type="date" data-alvo="os" data-campo="data" value="${esc(os.data)}"></label><label class="campo">Horário<input type="time" data-alvo="os" data-campo="hora" value="${esc(os.hora)}"></label></div>
      <label class="campo" style="margin-top:10px">Responsável / equipe<input data-alvo="os" data-campo="responsavel" value="${esc(os.responsavel)}" placeholder="Quem vai fazer o serviço"></label>
      <label class="campo" style="margin-top:10px">Instruções para a equipe<textarea data-alvo="os" data-campo="obs" placeholder="Ex.: levar escada; cliente pede para ligar antes">${esc(os.obs)}</textarea></label></section>
    <section class="card bloco"><h2 style="margin-bottom:8px">O que vai ser feito</h2><ul class="lista-serv">
      ${t.pecas.map(({ p, c }, i) => `<li><span><b>Instalar ${esc(c.m.nome.toLowerCase())}</b> <span class="mini suave">${medidaTxt(p, c)} · ${p.qtd} un · ${descVidro(p)}${p.ambiente ? " · " + esc(p.ambiente) : ""}</span></span></li>`).join("")}
      ${t.servicos.map(({ s, c }) => `<li><span><b>Manutenção ${esc(nomeOnde(s.onde).toLowerCase())}</b> <span class="mini suave">${c.itens.map((x) => esc(x.nome.toLowerCase())).join(", ")}${s.ambiente ? " · " + esc(s.ambiente) : ""}</span></span></li>`).join("")}
      ${t.extras.map((x) => `<li><span><b>${esc(x.nome || "Item a mais")}</b></span></li>`).join("")}
    </ul><div class="linha-valor total" style="margin-top:8px"><div class="lv-nome">Valor total</div><b>${R$(t.total)}</b></div></section>
    <div class="linha-btns bloco"><button class="btn forte" data-acao="pdfOS">${I.pdf}PDF da ordem</button><button class="btn verde" data-acao="zapOS">${I.zap}Enviar no WhatsApp</button><button class="btn" data-acao="imprimirOS">${I.imprimir}Imprimir</button></div>
    <div class="bloco">${os.concluida ? `<button class="btn cheio" data-acao="osAberta">Voltar para "em andamento"</button>` : `<button class="btn vidro-btn cheio" data-acao="osConcluir">✔ Marcar serviço como concluído</button>`}</div>
    <div class="bloco"><a class="btn cheio" href="#recibo/${o.id}">${I.recibo}Recibo de pagamento</a></div>${rodapeRMD}`;
  }
  function telaRecibo(id) {
    const o = orc(id); if (!o) return telaInicio();
    const t = C.totalOrcamento(o, ajDe(o)), rec = recebido(o), falta = Math.max(0, t.total - rec);
    const n = aj().novoRecibo || {};
    return `${topo("Recibos", "#ver/" + o.id)}
    <h1>Recibo de pagamento</h1><p class="suave">Orçamento nº ${o.num} · ${esc(o.cliente.nome || "Cliente sem nome")}</p>
    <div class="numeros bloco"><div class="numero"><b>${R$(t.total)}</b><span>total</span></div><div class="numero"><b>${R$(rec)}</b><span>recebido</span></div><div class="numero"><b>${R$(falta)}</b><span>falta</span></div></div>
    <section class="card bloco"><h2 style="margin-bottom:10px">Novo recibo</h2>
      <div class="grade2"><label class="campo">Valor recebido (R$)<input id="recValor" inputmode="decimal" value="${numBr(falta)}"></label><label class="campo">Data<input id="recData" type="date" value="${new Date().toISOString().slice(0, 10)}"></label></div>
      <div class="rot" style="margin-top:12px">Forma de pagamento</div><div class="pilulas" style="margin-top:6px" id="recFormas">${FORMAS_PG.map((f, i) => `<button type="button" class="pilula" data-acao="recForma" data-valor="${esc(f)}" aria-pressed="${i === 0}">${esc(f)}</button>`).join("")}</div>
      <label class="campo" style="margin-top:12px">Referente a<input id="recRef" value="${rec > 0 ? "pagamento restante" : falta < t.total ? "sinal" : "pagamento"} do orçamento nº ${o.num}"></label>
      <button class="btn forte cheio bloco" data-acao="recNovo">${I.recibo}Registrar e enviar o recibo</button></section>
    ${(o.pagamentos || []).length ? `<div class="titulo-sec"><h2>Recibos emitidos</h2></div>${o.pagamentos.map((pg, i) => `<div class="item"><div class="mini-des ico-serv">${I.recibo}</div><div class="meio"><b>Recibo nº ${pg.num} · ${R$(pg.valor)}</b><span>${dataBr(pg.data + "T12:00")} · ${esc(pg.forma)}</span></div><div class="acoes-mini"><button class="btn-ico" data-acao="recEnviar" data-i="${i}" aria-label="Enviar recibo">${I.zap}</button><button class="btn-ico" data-acao="recPdf" data-i="${i}" aria-label="Baixar PDF">${I.pdf}</button><button class="btn-ico" data-acao="recImprimir" data-i="${i}" aria-label="Imprimir recibo">${I.imprimir}</button><button class="btn-ico" data-acao="recDel" data-i="${i}" aria-label="Apagar recibo">${I.lixo}</button></div></div>`).join("")}` : ""}
    ${rodapeRMD}`;
  }
  // valor por extenso (reais e centavos)
  function extenso(v) {
    const U = ["", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
    const DZ = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
    const C = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];
    const ate999 = (n) => { if (n === 100) return "cem"; const c = Math.floor(n / 100), r = n % 100, p = []; if (c) p.push(C[c]); if (r) p.push(r < 20 ? U[r] : DZ[Math.floor(r / 10)] + (r % 10 ? " e " + U[r % 10] : "")); return p.join(" e "); };
    const inteiro = (n) => { if (!n) return "zero"; const mi = Math.floor(n / 1e6), mil = Math.floor((n % 1e6) / 1000), r = n % 1000, p = []; if (mi) p.push(ate999(mi) + (mi === 1 ? " milhão" : " milhões")); if (mil) p.push(mil === 1 ? "mil" : ate999(mil) + " mil"); if (r) p.push(ate999(r)); return p.length > 1 && (r < 100 || r % 100 === 0) && r ? p.slice(0, -1).join(", ") + " e " + p[p.length - 1] : p.join(", ").replace(/, (?=[^,]*$)/, " e "); };
    const t = Math.round((+v || 0) * 100), re = Math.floor(t / 100), ce = t % 100;
    const r = re ? inteiro(re) + (re === 1 ? " real" : (re % 1e6 === 0 ? " de reais" : " reais")) : "";
    const c = ce ? ate999(ce) + (ce === 1 ? " centavo" : " centavos") : "";
    return [r, c].filter(Boolean).join(" e ") || "zero real";
  }
  function pdfOS(o) {
    const os = garantirOS(o), t = C.totalOrcamento(o, ajDe(o)), cd = aj().condicoes;
    const quando = os.data ? `${dataBr(os.data + "T12:00")}${os.hora ? " às " + os.hora : ""}` : "a combinar";
    let h = `<div class="pdf">${cabPdf("ORDEM DE SERVIÇO", o, os.num, os.criada)}<div class="cli"><div><b>Cliente:</b> ${esc(o.cliente.nome || "")}</div><div><b>WhatsApp:</b> ${esc(o.cliente.fone || "")}</div><div><b>Endereço:</b> ${esc(o.cliente.endereco || "")}</div><div><b>Bairro:</b> ${esc(o.cliente.bairro || "")}</div><div><b>Data do serviço:</b> ${quando}</div><div><b>Responsável:</b> ${esc(os.responsavel || "")}</div><div><b>Orçamento:</b> nº ${o.num}</div><div><b>Situação:</b> ${os.concluida ? "concluído em " + dataBr(os.concluida) : "a executar"}</div></div>`;
    t.pecas.forEach(({ p, c }, i) => {
      const acs = (p.acessorios || []).map((x) => { const a = D.ACESSORIOS.find((y) => y.id === x.id); return a ? `${x.qtd * p.qtd} ${a.un} ${a.nome.toLowerCase()}` : ""; }).filter(Boolean);
      h += `<div class="peca"><div>${DES.desenhar(p, c, { w: 300, h: 240, tema: "papel" })}</div><div><h3>${i + 1}. Instalar ${esc(c.m.nome.toLowerCase())}${p.ambiente ? " · " + esc(p.ambiente) : ""}</h3><ul><li>${medidaTxt(p, c)} · ${p.qtd} un · vidro ${descVidro(p)}</li>${c.cortes.map((k) => `<li>Corte: ${k.qtd} × ${esc(k.rotulo)} ${k.w} × ${k.h} mm</li>`).join("")}${acs.length ? `<li>Acessórios: ${esc(acs.join(", "))}</li>` : ""}${p.obs ? `<li>${esc(p.obs)}</li>` : ""}</ul><div class="checar">☐ Executado</div></div></div>`;
    });
    t.servicos.forEach(({ s, c }) => {
      h += `<div class="peca serv"><div class="serv-ico">${I.chave}<b>MANUTENÇÃO</b></div><div><h3>${esc(nomeOnde(s.onde))}${s.ambiente ? " · " + esc(s.ambiente) : ""}</h3><ul>${c.itens.map((x) => `<li>☐ ${esc(x.nome)}${x.det && x.tipo === "material" ? " (" + esc(x.det.split(" × ")[0]) + ")" : ""}</li>`).join("")}</ul>${s.obs ? `<p style="font-size:9pt;margin:6px 0 0">${esc(s.obs)}</p>` : ""}</div></div>`;
    });
    if (t.extras.length) h += `<div class="peca serv"><div class="serv-ico">${I.mais}<b>OUTROS</b></div><div><ul>${t.extras.map((x) => `<li>☐ ${esc(x.nome || "Item a mais")}</li>`).join("")}</ul></div></div>`;
    h += `<div class="totais">${t.impostos.modo === "somar" ? linhaImpostoHtml(t, "div") : ""}<div class="grande"><span>Valor total</span><span>${R$(t.total)}</span></div>${t.impostos.modo !== "somar" ? linhaImpostoHtml(t, "div") : ""}${recebido(o) ? `<div><span>Já recebido</span><span>${R$(recebido(o))}</span></div><div><span>A receber</span><span>${R$(Math.max(0, t.total - recebido(o)))}</span></div>` : ""}</div>`;
    h += `<div class="cond"><b>Pagamento:</b> ${esc(cd.pagamento)} · <b>Garantia:</b> ${esc(cd.garantia)}.${os.obs ? "<br><b>Instruções:</b> " + esc(os.obs) : ""}<br>Autorizo a execução dos serviços descritos nesta ordem, conforme o orçamento nº ${o.num}.</div>`;
    h += `<div class="assina"><div>Cliente: ${esc(o.cliente.nome || "")}</div><div>Responsável: ${esc(os.responsavel || aj().empresa.nome)}</div></div><div class="cond" style="text-align:center">Serviço concluído em ____/____/________</div><div class="rodape">Feito com RMD Orça-Vidros · sistema RMD</div></div>`;
    return h;
  }
  function textoOS(o) {
    const os = garantirOS(o), t = C.totalOrcamento(o, ajDe(o)), e = aj().empresa;
    return [`*Ordem de serviço nº ${os.num}* · ${e.nome}`, `Cliente: ${o.cliente.nome || ""}`, o.cliente.endereco ? `Endereço: ${o.cliente.endereco}${o.cliente.bairro ? ", " + o.cliente.bairro : ""}` : "", `Data: ${os.data ? dataBr(os.data + "T12:00") + (os.hora ? " às " + os.hora : "") : "a combinar"}`, os.responsavel ? `Responsável: ${os.responsavel}` : "", "", "Serviços:"]
      .concat(t.pecas.map(({ p, c }) => `• Instalar ${c.m.nome.toLowerCase()} ${medidaTxt(p, c)}${p.qtd > 1 ? " (" + p.qtd + " un)" : ""}`))
      .concat(t.servicos.map(({ s, c }) => `• Manutenção ${nomeOnde(s.onde).toLowerCase()}: ${c.itens.map((x) => x.nome.toLowerCase()).join(", ")}`))
      .concat(t.extras.map((x) => `• ${x.nome || "Item a mais"}`))
      .concat(["", `*Valor total: ${R$(t.total)}*`, "", "Por favor, confirme respondendo esta mensagem para autorizar o serviço."]).filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
  }
  function pdfRecibo(o, pg) {
    const e = aj().empresa, t = C.totalOrcamento(o, ajDe(o)), rec = (o.pagamentos || []).filter((x) => x.num <= pg.num).reduce((s, x) => s + (+x.valor || 0), 0);
    return `<div class="pdf">${cabPdf("RECIBO", o, pg.num, pg.data + "T12:00")}
      <div class="recibo-valor">${R$(pg.valor)}</div>
      <p class="recibo-txt">Recebi(emos) de <b>${esc(o.cliente.nome || "____________________")}</b> a importância de <b>${R$(pg.valor)}</b> (${esc(extenso(pg.valor))}), referente a ${esc(pg.ref || "pagamento do orçamento nº " + o.num)}, paga em <b>${esc(pg.forma)}</b>.</p>
      ${(() => { const tr = tribRecibo(t, pg.valor); if (!tr) return ""; return tr.mei ? '<p class="recibo-txt trib-nota">Empresa MEI: impostos pagos em valor fixo mensal (DAS).</p>' : `<p class="recibo-txt trib-nota">${tr.somar ? "Neste valor estão incluídos impostos de" : "Valor aproximado dos tributos incluídos neste valor:"} <b>${R$(tr.valor)}</b> (${tr.txt}) · Lei 12.741/2012.</p>`; })()}
      <p class="recibo-txt">Para clareza, firmo(amos) o presente recibo.</p>
      <div class="totais"><div><span>Valor do serviço</span><span>${R$(t.total)}</span></div><div><span>Total recebido até este recibo</span><span>${R$(rec)}</span></div><div class="grande"><span>Saldo</span><span>${R$(Math.max(0, t.total - rec))}</span></div></div>
      <p class="recibo-txt" style="text-align:right">${esc((e.cidade || "").split("·")[0].trim() || "")}, ${dataExtenso(pg.data)}</p>
      <div class="assina" style="grid-template-columns:1fr"><div>${esc(e.nome)}${e.doc ? " · CNPJ/CPF " + esc(e.doc) : ""}</div></div>
      <div class="rodape">Feito com RMD Orça-Vidros · sistema RMD</div></div>`;
  }
  function dataExtenso(iso) { const d = new Date(iso + "T12:00"); return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`; }
  function textoRecibo(o, pg) {
    const e = aj().empresa, t = C.totalOrcamento(o, ajDe(o)), rec = (o.pagamentos || []).filter((x) => x.num <= pg.num).reduce((s, x) => s + (+x.valor || 0), 0);
    return [`*Recibo nº ${pg.num}* · ${e.nome}${e.doc ? " (CNPJ/CPF " + e.doc + ")" : ""}`, "", `Recebemos de ${o.cliente.nome || "cliente"} o valor de *${R$(pg.valor)}* (${extenso(pg.valor)}), referente a ${pg.ref || "pagamento do orçamento nº " + o.num}, pago em ${pg.forma}, no dia ${dataBr(pg.data + "T12:00")}.`, (() => { const tr = tribRecibo(t, pg.valor); return !tr ? "" : tr.mei ? "Empresa MEI: impostos pagos em valor fixo mensal (DAS)." : `Tributos ${tr.somar ? "incluídos" : "aproximados"} neste valor: ${R$(tr.valor)} (Lei 12.741/2012).`; })(), "", `Saldo: ${R$(Math.max(0, t.total - rec))}`, "", "Obrigado pela preferência!"].filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
  }

  // -------- orçamento pronto (o que o cliente vê) e pedido da têmpera
  // 12/12/2026: orçamento em nome de outro vidraceiro (sem o nome da empresa nem da RMD).
  // Liberado para a licença do Rinaldo (388137DB) ou para quem o Desenvolvedor RMD liberar.
  const LIC_RINALDO = "388137DB";
  function terceiroLiberado() { const m = aj().dev.modulos; if (m.terceiro === true) return true; if (m.terceiro === false) return false; return ((licLer() || {}).codigo || "").toUpperCase() === LIC_RINALDO; }
  const tercOn = (o) => !!(o && o.terc && o.terc.ligado && terceiroLiberado() && ehDono());
  // total do documento: no modo terceiro, o valor total digitado é dividido entre os itens na mesma proporção
  function totalDoc(o) {
    const t = C.totalOrcamento(o, ajDe(o));
    if (!tercOn(o)) return t;
    const T = Math.round((+o.terc.total || 0) * 100) / 100;
    const semImp = { regime: "", modo: "incluso", mostrar: false, total: 0 };
    if (!(T > 0)) return Object.assign({}, t, { impostos: semImp });
    const refs = [];
    const pecas = t.pecas.map(({ p, c }) => { const itens = c.precos.itens.map((x) => Object.assign({}, x)); itens.forEach((x) => refs.push(x)); return { p, c: Object.assign({}, c, { precos: Object.assign({}, c.precos, { itens }) }) }; });
    const servicos = t.servicos.map(({ s, c }) => { const itens = c.itens.map((x) => Object.assign({}, x)); itens.forEach((x) => refs.push(x)); return { s, c: Object.assign({}, c, { itens }) }; });
    const extras = t.extras.map((x) => { const y = Object.assign({}, x); refs.push(y); return y; });
    const base = refs.reduce((a, x) => a + (+x.valor || 0), 0);
    if (base > 0) {
      const f = T / base; refs.forEach((x) => { x.valor = Math.round((+x.valor || 0) * f * 100) / 100; });
      const dif = Math.round((T - refs.reduce((a, x) => a + x.valor, 0)) * 100) / 100;
      if (dif) { const maior = refs.reduce((m, x) => (x.valor > m.valor ? x : m), refs[0]); maior.valor = Math.round((maior.valor + dif) * 100) / 100; }
    }
    pecas.forEach((x) => { x.c.precos.total = Math.round(x.c.precos.itens.reduce((a, i) => a + i.valor, 0) * 100) / 100; });
    servicos.forEach((x) => { x.c.total = Math.round(x.c.itens.reduce((a, i) => a + i.valor, 0) * 100) / 100; });
    return Object.assign({}, t, { pecas, servicos, extras, sub: T, desc: 0, frete: 0, total: T, semImposto: T, impostos: semImp });
  }
  function tercPartes(o, total) { const pct = Math.min(100, Math.max(0, o.terc && o.terc.entradaPct != null ? +o.terc.entradaPct : 50)); const ent = Math.round(total * pct) / 100; return { pct, ent, resto: Math.round((total - ent) * 100) / 100 }; }
  function tercPagamentoTxt(o, total) { const x = tercPartes(o, total); return x.pct > 0 && x.pct < 100 ? `entrada de ${R$(x.ent)} (${num(x.pct, 0)}%) e o restante de ${R$(x.resto)} na entrega` : x.pct >= 100 ? `à vista, ${R$(total)}` : ""; }
  function blocoTerceiro(o) {
    if (!terceiroLiberado() || !ehDono()) return "";
    const tc = o.terc || {}, lig = !!tc.ligado, t = totalDoc(o), x = tercPartes(o, t.total);
    return `<div class="card bloco terc ${lig ? "ligado" : ""}"><label class="terc-chave"><input type="checkbox" id="tercLigado" ${lig ? "checked" : ""}><span><b>Orçamento em nome de outro vidraceiro</b><span class="mini suave">Sai sem o nome da sua empresa, só com o nome do vidraceiro.</span></span></label>
      ${lig ? `<label class="campo">Nome do vidraceiro<input data-alvo="orc" data-campo="terc.nome" data-terc="1" value="${esc(tc.nome || "")}" placeholder="Ex.: João Vidraceiro"></label>
      <label class="campo">WhatsApp dele (opcional)<input data-alvo="orc" data-campo="terc.fone" data-terc="1" value="${esc(tc.fone || "")}" inputmode="tel" placeholder="DDD e número"></label>
      <div class="terc-linha"><label class="campo">Valor total (R$)<input data-alvo="orc" data-campo="terc.total" data-moeda="1" data-terc="1" value="${tc.total ? String(tc.total).replace(".", ",") : ""}" inputmode="decimal" placeholder="Ex.: 1500"></label>
      <label class="campo">Entrada (%)<input data-alvo="orc" data-campo="terc.entradaPct" data-num="1" data-terc="1" value="${tc.entradaPct != null ? tc.entradaPct : 50}" inputmode="numeric"></label></div>
      <p class="mini suave" style="margin:6px 0 0">${tc.total > 0 ? "O sistema divide o valor total entre o material e a mão de obra de cada peça." : "Sem valor total digitado, vale o valor calculado pelo sistema."}</p>
      <div class="terc-resumo"><div><span class="mini suave">Total</span><b>${R$(t.total)}</b></div>${x.pct > 0 && x.pct < 100 ? `<div><span class="mini suave">Entrada (${num(x.pct, 0)}%)</span><b>${R$(x.ent)}</b></div><div><span class="mini suave">Na entrega</span><b>${R$(x.resto)}</b></div>` : ""}</div>` : ""}</div>`;
  }
  function telaVer(id) {
    const o = orc(id); if (!o) return telaInicio();
    const t = totalDoc(o), M = aj().dev.modulos;
    return `${topo("Orçamento nº " + o.num, "#orc/" + o.id)}
    <h1>${esc(o.cliente.nome || "Cliente sem nome")}</h1><p class="suave">Nº ${o.num} · ${dataBr(o.criado)} · válido por ${aj().condicoes.validade} dias${o.autor && o.autor.nome ? ` · feito por <b>${esc(o.autor.nome)}</b>` : ""}${o.alteradoPor && o.autor && o.alteradoPor !== o.autor.nome ? ` · alterado por ${esc(o.alteradoPor)}` : ""}</p>
    <div class="pilulas">${["rascunho", "enviado", "aprovado", "recusado"].map((s) => `<button type="button" class="pilula" data-acao="status" data-valor="${s}" aria-pressed="${o.status === s}">${rotuloStatus(s)}</button>`).join("")}</div>
    ${t.pecas.map(({ p, c }, i) => `<div class="card bloco"><div class="desenho">${DES.desenhar(p, c, { w: 380, h: 300 })}</div>
      <div style="display:flex;justify-content:space-between;gap:10px;margin-top:10px"><div><b>${i + 1}. ${esc(c.m.nome)}</b><div class="mini suave">${esc(p.ambiente || "")} ${medidaTxt(p, c)} · ${p.qtd} un · ${descVidro(p)}</div></div><b>${R$(c.precos.total)}</b></div></div>`).join("")}
    ${t.servicos.map(({ s, c }) => `<div class="card bloco"><div style="display:flex;justify-content:space-between;gap:10px"><b>${I.chave} Manutenção · ${esc(nomeOnde(s.onde))}${s.ambiente ? " · " + esc(s.ambiente) : ""}</b><b>${R$(c.total)}</b></div><ul class="lista-serv">${c.itens.map((x) => `<li><span>${esc(x.nome)}${x.det ? ` <span class="mini suave">${esc(x.det)}</span>` : ""}</span><span>${R$(x.valor)}</span></li>`).join("")}</ul></div>`).join("")}
    <div class="card bloco"><table class="tabela"><tr><td>Subtotal</td><td>${R$(t.sub)}</td></tr>${t.desc ? `<tr><td>Desconto (${o.descontoPct}%)</td><td>− ${R$(t.desc)}</td></tr>` : ""}${t.frete ? `<tr><td>Frete / deslocamento</td><td>${R$(t.frete)}</td></tr>` : ""}${t.impostos.modo === "somar" ? linhaImpostoHtml(t, "tabela") : ""}<tr class="total"><td>Total</td><td>${R$(t.total)}</td></tr>${t.impostos.modo !== "somar" ? linhaImpostoHtml(t, "tabela") : ""}</table></div>
    ${blocoTerceiro(o)}
    ${tercOn(o) ? "" : blocoFabricas(o)}
    ${t.sub && ehDono() && !tercOn(o) ? blocoDono(t) : ""}
    <div class="linha-btns bloco"><button class="btn forte" data-acao="pdf">${I.pdf}Gerar PDF</button><button class="btn verde" data-acao="zapCliente">${I.zap}Enviar no WhatsApp</button><button class="btn" data-acao="imprimirCliente">${I.imprimir}Imprimir</button></div>
    <div class="linha-btns bloco"><a class="btn vidro-btn ${o.status === "aprovado" ? "destaque" : ""}" href="#os/${o.id}">${I.os}Ordem de serviço${o.os ? " nº " + o.os.num : ""}</a><a class="btn vidro-btn" href="#recibo/${o.id}">${I.recibo}Recibo${(o.pagamentos || []).length ? " (" + o.pagamentos.length + ")" : ""}</a></div>
    ${M.tempera && o.pecas.length ? `<div class="bloco"><a class="btn alerta cheio" href="#tempera/${o.id}">${I.fabrica}Pedido de corte para a têmpera${(o.rede || []).length ? ` · <span class="sit-rede s-${o.rede[0].status || "novo"}">${esc(ST_PED[o.rede[0].status || "novo"])}</span>` : ""}</a></div>` : ""}
    <div class="linha-btns bloco"><a class="btn" href="#orc/${o.id}">Editar</a><button class="btn" data-acao="dupOrc">${I.copiar}Duplicar</button><button class="btn perigo" data-acao="delOrc">${I.lixo}Excluir</button></div>${rodapeRMD}`;
  }
  function medidaTxt(p, c) { return c && c.forma === "redondo" ? `Ø ${p.L} mm` : `${p.L} × ${p.A} mm${c && c.forma && c.forma !== "retangular" && c.forma !== "triangulo" ? " " + ((D.FORMAS.find((f) => f.id === c.forma) || {}).nome || "").toLowerCase() : ""}${c && c.forma === "triangulo" ? " (cantoneira)" : ""}`; }
  function descVidro(p) { const v = D.VIDROS.find((x) => x.id === p.vidro.tipo), c = D.CORES.find((x) => x.id === p.vidro.cor); return `${v ? v.nome.toLowerCase() : ""} ${p.vidro.esp} mm ${c ? c.nome.toLowerCase() : ""}`; }

  function linhasTempera(o) {
    const linhas = [];
    o.pecas.forEach((p, i) => {
      const c = C.calcular(p, ajAqui()); if (c.vazio) return;
      const pux = D.PUXADORES.find((x) => x.id === p.puxador.tipo);
      const tam = pux && pux.tamanhos ? pux.tamanhos.find((t) => t.cm === +p.puxador.cm) : null;
      c.cortes.forEach((k) => {
        const furos = [];
        if (k.tipo === "M") furos.push("furação de roldanas conforme gabarito do kit");
        if ((k.tipo === "M" || k.tipo === "P") && pux && pux.id !== "nenhum" && pux.id !== "concha") furos.push(`puxador ${pux.nome}${p.puxador.cm ? " " + p.puxador.cm + " cm" : ""}${tam && tam.entreFuros ? ", " + tam.entreFuros + " mm entre furos" : ""}`);
        if (k.tipo === "P" || k.tipo === "A") furos.push("recortes de pivô/dobradiça conforme o kit");
        if (k.tipo === "E" || k.tipo === "T" || k.tipo === "C") {
          if (c.forma === "redondo") furos.push(`redondo Ø ${k.w} mm`); else if (c.forma === "oval") furos.push("oval"); else if (c.forma === "cantos") furos.push("cantos arredondados"); else if (c.forma === "triangulo") furos.push("cantoneira em triângulo (canto 90°)");
          const bd = p.borda || "lapidado"; if (bd !== "sem") furos.push(bd === "bisote" ? "bisotê nas bordas" : "lapidar as bordas");
        }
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
    ${redeLigada() ? blocoRedePedido(o, m2) : ""}
    ${redeLigada() ? `<div class="titulo-sec"><h2>Ou mande pelo WhatsApp</h2></div>` : ""}
    <label class="campo bloco">WhatsApp da têmpera / distribuidora<input data-alvo="aj" data-campo="empresa.foneTempera" value="${esc(aj().empresa.foneTempera || "")}" inputmode="tel" placeholder="DDD e número"></label>
    <div class="linha-btns bloco"><button class="btn verde" data-acao="zapTempera">${I.zap}Mandar para a têmpera</button><button class="btn" data-acao="pdfTempera">${I.pdf}PDF do pedido</button><button class="btn" data-acao="imprimirTempera">${I.imprimir}Imprimir</button><button class="btn" data-acao="copiarTempera">${I.copiar}Copiar texto</button></div>${rodapeRMD}`;
  }
  function textoTempera(o) {
    const L = linhasTempera(o), e = aj().empresa;
    return [`Olá! Aqui é ${e.nome}. Pedido de vidro temperado/corte:`, `Ref.: orçamento nº ${o.num}${o.cliente.nome ? " · " + o.cliente.nome : ""}`, ""]
      .concat(L.map((x) => `• ${x.qtd} un · ${x.w} × ${x.h} mm · ${x.vidro}${x.obs ? " (" + x.obs + ")" : ""}`))
      .concat(["", `Total: ${num(L.reduce((s, x) => s + x.area, 0), 2)} m²`, "Medidas em milímetros (largura × altura)."]).join("\n");
  }
  function textoCliente(o, comPdf) {
    const t = totalDoc(o), e = aj().empresa, cd = aj().condicoes, tc = tercOn(o);
    return [`Olá${o.cliente.nome ? ", " + o.cliente.nome.split(" ")[0] : ""}! Segue o orçamento nº ${o.num}${tc ? (o.terc.nome ? " de " + o.terc.nome : "") : " da " + e.nome}:`, ""]
      .concat(t.pecas.map(({ p, c }, i) => `${i + 1}. ${c.m.nome}${p.ambiente ? " (" + p.ambiente + ")" : ""}: ${medidaTxt(p, c)}, ${descVidro(p)}${p.qtd > 1 ? ", " + p.qtd + " un" : ""} · ${R$(c.precos.total)}`))
      .concat(t.servicos.length ? [""].concat(t.servicos.map(({ s, c }, i) => `🔧 Manutenção ${nomeOnde(s.onde).toLowerCase()}${s.ambiente ? " (" + s.ambiente + ")" : ""}: ${c.itens.map((x) => x.nome.toLowerCase()).join(", ")} · ${R$(c.total)}`)) : [])
      .concat(t.extras.map((x) => `• ${x.nome || "Item a mais"}: ${R$(x.valor)}`))
      .concat(["", t.desc ? `Desconto: − ${R$(t.desc)}` : "", t.frete ? `Frete: ${R$(t.frete)}` : "", t.impostos.modo === "somar" ? linhaImpostoTxt(t) : "", `*Total: ${R$(t.total)}*`, t.impostos.modo !== "somar" ? linhaImpostoTxt(t) : "", "", `Pagamento: ${tc && tercPagamentoTxt(o, t.total) ? tercPagamentoTxt(o, t.total) : cd.pagamento}`, `Prazo: ${cd.prazo}`, `Garantia: ${cd.garantia}`, `Válido por ${cd.validade} dias.`].concat(comPdf ? ["", "O PDF com o desenho de cada peça vai em seguida."] : [])).filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
  }

  // -------- PDF (impressão)
  // 12/12/2026: imprimir direto na impressora (computador e celular), além do PDF e do WhatsApp
  function imprimir(html) {
    $("#impressao").innerHTML = html;
    const limpar = () => { window.removeEventListener("afterprint", limpar); setTimeout(() => { $("#impressao").innerHTML = ""; }, 300); };
    window.addEventListener("afterprint", limpar);
    // espera as imagens (logo, desenhos) carregarem antes de abrir a janela de impressão
    const imgs = [...$("#impressao").querySelectorAll("img")].filter((im) => !im.complete);
    Promise.all(imgs.map((im) => new Promise((ok) => { im.onload = im.onerror = ok; setTimeout(ok, 2500); }))).then(() => setTimeout(() => window.print(), 80));
  }
  function imprimirDoc(para, extra) {
    const o = orc(location.hash.split("/")[1]);
    if (!o) return;
    imprimir(docInfo(para, o, extra).html());
  }
  function cabPdf(titulo, o, numero, dataIso) {
    const e = aj().empresa;
    if (titulo === "ORÇAMENTO" && tercOn(o)) {
      const tc = o.terc;
      return `<div class="cab"><div class="emp"><div><h1>${esc(tc.nome || "Orçamento")}</h1>${tc.fone ? `<div style="font-size:10pt;color:#4A5878">WhatsApp ${esc(tc.fone)}</div>` : ""}</div></div><div class="num">${esc(titulo)}<b>Nº ${numero || o.num}</b>${dataBr(dataIso || o.criado)}</div></div>`;
    }
    return `<div class="cab"><div class="emp">${e.logo ? `<img src="${esc(e.logo)}" alt="" class="${logoLarga(e) ? "larga" : ""}" style="${e.logoFundo ? "background:" + e.logoFundo + ";border-radius:6px" : ""}">` : ""}<div><h1>${esc(e.nome)}</h1><div style="font-size:10pt;color:#4A5878">${[e.endereco, e.cidade].filter(Boolean).map(esc).join(" · ")}</div><div style="font-size:9.5pt;color:#4A5878">${[e.doc ? "CNPJ/CPF " + e.doc : "", e.fone ? "WhatsApp " + e.fone : "", e.email, e.instagram ? "@" + e.instagram.replace(/^@/, "") : ""].filter(Boolean).map(esc).join(" · ")}</div></div></div><div class="num">${esc(titulo)}<b>Nº ${numero || o.num}</b>${dataBr(dataIso || o.criado)}${o.autor && o.autor.nome ? `<div style="font-size:9pt;color:#4A5878;margin-top:2px">Atendimento: ${esc(o.autor.nome)}</div>` : ""}</div></div>`;
  }
  function pdfOrcamento(o) {
    const t = totalDoc(o), cd = aj().condicoes, tc = tercOn(o), pgT = tc ? tercPagamentoTxt(o, t.total) : "";
    let h = `<div class="pdf">${cabPdf("ORÇAMENTO", o)}<div class="cli"><div><b>Cliente:</b> ${esc(o.cliente.nome || "")}</div><div><b>WhatsApp:</b> ${esc(o.cliente.fone || "")}</div><div><b>Endereço:</b> ${esc(o.cliente.endereco || "")}</div><div><b>Bairro:</b> ${esc(o.cliente.bairro || "")}</div></div>`;
    t.pecas.forEach(({ p, c }, i) => {
      const pux = D.PUXADORES.find((x) => x.id === p.puxador.tipo), fer = D.FERRAGEM.find((x) => x.id === p.ferragem);
      h += `<div class="peca"><div>${DES.desenhar(p, c, { w: 300, h: 260, tema: "papel" })}</div><div><h3>${i + 1}. ${esc(c.m.nome)}${p.ambiente ? " · " + esc(p.ambiente) : ""}</h3>
      <ul><li>${c.m.grupo === "mesa" || c.m.tipo === "espelho" ? "Medida" : "Vão"}: ${medidaTxt(p, c)}${c.m.tipo === "canto" ? " + lateral " + p.L2 + " mm" : ""} · ${p.qtd} un</li><li>Vidro ${descVidro(p)} · ${num(c.areaVidro, 2)} m²</li>
      ${c.m.tipo === "tampo" || c.m.tipo === "cantoneira" || c.m.tipo === "espelho" ? `<li>Borda ${esc(((D.BORDAS.find((b) => b.id === (p.borda || "lapidado")) || {}).nome || "").toLowerCase())}</li>` : ""}
      ${pux && pux.id !== "nenhum" ? `<li>Puxador ${esc(pux.nome)}${p.puxador.cm ? " " + p.puxador.cm + " cm" : ""}</li>` : ""}${c.m.grupo === "mesa" || c.m.tipo === "espelho" ? "" : `<li>Ferragem ${esc(fer ? fer.nome.toLowerCase() : "")}${c.roldanas.length ? ` · ${c.roldanas.reduce((s, r) => s + r.qtd, 0) * p.qtd} roldanas` : ""}</li>`}</ul>
      <table style="margin-top:6px">${c.precos.itens.filter((x) => x.valor > 0).map((x) => `<tr><td>${esc(x.nome)}</td><td>${R$(x.valor)}</td></tr>`).join("")}<tr><td><b>Total da peça</b></td><td><b>${R$(c.precos.total)}</b></td></tr></table></div></div>`;
    });
    t.servicos.forEach(({ s, c }) => {
      h += `<div class="peca serv"><div class="serv-ico">${I.chave}<b>MANUTENÇÃO</b></div><div><h3>${esc(nomeOnde(s.onde))}${s.ambiente ? " · " + esc(s.ambiente) : ""}</h3><table>${c.itens.map((x) => `<tr><td>${esc(x.nome)}</td><td>${R$(x.valor)}</td></tr>`).join("")}<tr><td><b>Total da manutenção</b></td><td><b>${R$(c.total)}</b></td></tr></table>${s.obs ? `<p style="font-size:9pt;margin:6px 0 0">${esc(s.obs)}</p>` : ""}</div></div>`;
    });
    if (t.extras.length) h += `<div class="peca serv"><div class="serv-ico">${I.mais}<b>OUTROS</b></div><div><table>${t.extras.map((x) => `<tr><td>${esc(x.nome || "Item a mais")}</td><td>${R$(x.valor)}</td></tr>`).join("")}</table></div></div>`;
    h += `<div class="totais"><div><span>Subtotal</span><span>${R$(t.sub)}</span></div>${t.desc ? `<div><span>Desconto (${o.descontoPct}%)</span><span>− ${R$(t.desc)}</span></div>` : ""}${t.frete ? `<div><span>Frete</span><span>${R$(t.frete)}</span></div>` : ""}${t.impostos.modo === "somar" ? linhaImpostoHtml(t, "div") : ""}<div class="grande"><span>Total</span><span>${R$(t.total)}</span></div>${t.impostos.modo !== "somar" ? linhaImpostoHtml(t, "div") : ""}${pgT && tercPartes(o, t.total).pct < 100 ? `<div><span>Entrada (${num(tercPartes(o, t.total).pct, 0)}%)</span><span>${R$(tercPartes(o, t.total).ent)}</span></div><div><span>Restante na entrega</span><span>${R$(tercPartes(o, t.total).resto)}</span></div>` : ""}</div>`;
    h += `<div class="cond"><b>Pagamento:</b> ${esc(pgT || cd.pagamento)} · <b>Prazo:</b> ${esc(cd.prazo)} · <b>Garantia:</b> ${esc(cd.garantia)} · <b>Validade:</b> ${cd.validade} dias.${o.obs ? "<br><b>Observações:</b> " + esc(o.obs) : ""}<br>Medidas finais conferidas na medição. Desenho ilustrativo, sem escala.</div>`;
    h += `<div class="assina"><div>${esc(tc ? o.terc.nome || "" : aj().empresa.nome)}</div><div>Cliente: ${esc(o.cliente.nome || "")}</div></div>${tc ? "" : '<div class="rodape">Feito com RMD Orça-Vidros · sistema RMD</div>'}</div>`;
    return h;
  }
  function pdfTempera(o) {
    const L = linhasTempera(o);
    return (`<div class="pdf">${cabPdf("PEDIDO DE CORTE", o)}<p style="font-size:10pt">Medidas em milímetros (largura × altura). Ref. cliente: ${esc(o.cliente.nome || "")}</p>
    <table><tr><th>Qtd</th><th>Medida (mm)</th><th>Vidro</th><th>Peça</th><th>Furos / observações</th></tr>${L.map((x) => `<tr><td>${x.qtd}</td><td><b>${x.w} × ${x.h}</b></td><td>${esc(x.vidro)}</td><td>${x.peca}. ${esc(x.rot)}</td><td>${esc(x.obs)}</td></tr>`).join("")}</table>
    <div class="totais"><div class="grande"><span>Total</span><span>${num(L.reduce((s, x) => s + x.area, 0), 2)} m²</span></div><div><span>Peso</span><span>${num(L.reduce((s, x) => s + x.peso, 0), 1)} kg</span></div></div>
    ${o.pecas.map((p, i) => { const c = C.calcular(p, ajAqui()); return `<div class="peca"><div>${DES.desenhar(p, c, { w: 300, h: 240, tema: "papel" })}</div><div><h3>${i + 1}. ${esc(c.m.nome)}</h3><div style="font-size:9pt">${c.formulas.map(esc).join("<br>")}</div></div></div>`; }).join("")}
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
      <h2>${{ tempera: "Pedido para a têmpera", os: "Ordem de serviço", recibo: "Recibo" }[para] || "Orçamento"}: enviar ou imprimir?</h2>
      <button class="btn forte cheio" data-envio="pdf">${I.pdf}${para === "recibo" ? "PDF do recibo" : "PDF com os desenhos"}</button>
      <button class="btn verde cheio" data-envio="texto">${I.zap}Só o texto</button>
      <button class="btn cheio" data-envio="imprimir">${I.imprimir}Imprimir</button>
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
  // documentos: orçamento (cliente), pedido de corte (têmpera), ordem de serviço (os) e recibo
  function docInfo(para, o, extra) {
    if (para === "tempera") return { html: () => pdfTempera(o), nome: nomeArq("pedido-tempera", o), fone: aj().empresa.foneTempera, texto: () => textoTempera(o), curto: `Pedido de corte · orçamento nº ${o.num}` };
    if (para === "os") return { html: () => pdfOS(o), nome: nomeArq("ordem-servico-" + garantirOS(o).num, o), fone: o.cliente.fone, texto: () => textoOS(o), curto: `Ordem de serviço nº ${garantirOS(o).num} · ${aj().empresa.nome}` };
    if (para === "recibo") { const pg = (o.pagamentos || [])[extra]; return { html: () => pdfRecibo(o, pg), nome: nomeArq("recibo-" + pg.num, o), fone: o.cliente.fone, texto: () => textoRecibo(o, pg), curto: `Recibo nº ${pg.num} · ${R$(pg.valor)} · ${aj().empresa.nome}` }; }
    return { html: () => pdfOrcamento(o), nome: nomeArq("orcamento", o), fone: o.cliente.fone, texto: () => textoCliente(o, false), curto: textoCurto(o) };
  }
  async function enviar(para, extra) {
    const o = orc(location.hash.split("/")[1]);
    const modo = await escolherEnvio(para);
    if (!modo) return;
    const d = docInfo(para, o, extra);
    if (modo === "imprimir") imprimir(d.html());
    else if (modo === "texto") abrirZap(d.fone, d.texto());
    else {
      aviso("Gerando o PDF…");
      try {
        const arq = await arquivoPdf(d.html(), d.nome);
        const r = await enviarPdf(arq, d.fone, d.curto);
        if (r !== "ok") return;
      } catch (e) { aviso("Não deu para gerar o PDF agora. Tente de novo com internet."); return; }
    }
    if (para === "cliente" && o.status === "rascunho") { o.status = "enviado"; salvar(); render(); }
  }
  async function baixarPdf(para, extra) {
    const o = orc(location.hash.split("/")[1]);
    aviso("Gerando o PDF…");
    try { const d = docInfo(para, o, extra); baixar(await arquivoPdf(d.html(), d.nome)); aviso("PDF salvo."); }
    catch (e) { aviso("Não deu para gerar o PDF agora. Tente de novo com internet."); }
  }
  function textoCurto(o) {
    const t = totalDoc(o), e = aj().empresa, tc = tercOn(o);
    return `Olá${o.cliente.nome ? ", " + o.cliente.nome.split(" ")[0] : ""}! Segue o orçamento nº ${o.num}${tc ? (o.terc.nome ? " de " + o.terc.nome : "") : " da " + e.nome}, com o desenho de cada peça. Total: ${R$(t.total)}.`;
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
    <details class="fold"><summary>Mão de obra e serviços</summary><div>${linha("maoObraM2", "Mão de obra por m² de vidro", P.maoObraM2, "/m²")}${linha("maoObraPeca", "Mão de obra fixa por peça", P.maoObraPeca)}${linha("lapidacaoMetro", "Lapidação de borda: custo (espelho, tampo)", P.lapidacaoMetro, "/m")}${linha("bisoteMetro", "Bisotê: custo", P.bisoteMetro, "/m")}</div></details>
    <details class="fold"><summary>Acessórios e peças de reposição (custo)</summary><div>${D.ACESSORIOS.map((a) => linha(`acessorio.${a.id}`, a.nome, (P.acessorio || {})[a.id], "/" + a.un)).join("")}</div></details>
    <details class="fold"><summary>Serviços de manutenção (valor cobrado)</summary><div>${D.ONDE.map((o) => { const l = D.SERVICOS.filter((x) => x.para[0] === o.id); return l.length ? `<div class="rot" style="margin:10px 0 4px">${esc(o.nome)}</div>` + l.map((x) => linha(`servico.${x.id}`, x.nome, (P.servico || {})[x.id])).join("") : ""; }).join("")}<p class="mini suave">Mão de obra: entra como está, sem margem.</p></div></details>
    <details class="fold"><summary>Roldana extra (custo de cada)</summary><div>${aj().roldanas.map((r, i) => `<div class="precos-linha"><span>${esc(r.nome)}</span><input data-alvo="rold" data-i="${i}" data-campo="preco" data-num="1" inputmode="decimal" value="${r.preco || 0}" aria-label="Preço ${esc(r.nome)}"></div>`).join("")}<p class="mini suave">Cobrada só quando a folha precisa de mais de 2 roldanas pelo peso (com a margem somada).</p></div></details>${rodapeRMD}`;
  }

  // -------- ajustes
  function blocoImpostos(a) {
    const I = a.impostos || {}, rg = D.REGIMES.find((r) => r.id === I.regime) || D.REGIMES[1];
    const exMat = 1000 * (+I.material || 0) / 100, exServ = 500 * (+I.servico || 0) / 100;
    return `<section class="card bloco" id="impostos"><h2>Impostos</h2><p class="mini suave">Calcula os impostos de cada orçamento: o material (vidro, kit, acessórios) paga ICMS e o serviço (mão de obra, manutenção) paga ISS. Aparece no orçamento, na ordem de serviço e no recibo.</p>
      <div class="rot" style="margin-top:10px">Como a sua empresa paga imposto</div><div class="pilulas" style="margin-top:6px">${D.REGIMES.map((r) => `<button type="button" class="pilula" data-acao="regime" data-valor="${r.id}" aria-pressed="${I.regime === r.id}">${esc(r.nome)}</button>`).join("")}</div>
      <p class="mini suave" style="margin-top:8px">${esc(rg.nota)}</p>
      <div class="grade2" style="margin-top:10px"><label class="campo">Imposto sobre o material (%)<input data-alvo="aj" data-campo="impostos.material" data-num="1" inputmode="decimal" value="${I.material}"></label><label class="campo">Imposto sobre o serviço (%)<input data-alvo="aj" data-campo="impostos.servico" data-num="1" inputmode="decimal" value="${I.servico}"></label></div>
      <div class="rot" style="margin-top:12px">No preço do cliente</div><div class="pilulas" style="margin-top:6px">
        <button type="button" class="pilula" data-acao="impModo" data-valor="incluso" aria-pressed="${I.modo !== "somar"}">Já está no meu preço</button>
        <button type="button" class="pilula" data-acao="impModo" data-valor="somar" aria-pressed="${I.modo === "somar"}">Somar ao preço</button></div>
      <p class="mini suave" style="margin-top:6px">${I.modo === "somar" ? "O imposto entra como uma linha a mais e aumenta o total do cliente." : "O total do cliente não muda: o imposto já está dentro do preço e sai do seu lucro."}</p>
      <label class="linha-chk" style="margin-top:8px"><input type="checkbox" id="impMostrar" ${I.mostrar !== false ? "checked" : ""}> Mostrar também para o cliente o valor aproximado dos tributos (Lei 12.741/2012)</label>
      <p class="mini suave" style="margin-top:4px">Desmarcado: o cliente não vê os impostos. Você sempre vê, em cada orçamento, na parte "Só para você".</p>
      <p class="mini" style="margin-top:8px">Exemplo: R$ 1.000,00 de material e R$ 500,00 de serviço = ${R$(exMat + exServ)} de impostos.</p>
      <p class="mini suave">Valores iniciais de Sergipe e Aracaju (dezembro de 2026). Confirme com o seu contador: o percentual muda com o faturamento e com o tipo de serviço.</p></section>`;
  }
  function telaAjustes() {
    const a = aj(), e = a.empresa, R = a.regras, cd = a.condicoes;
    const reg = (campo, rot, ajuda) => `<label class="campo" style="margin-top:10px">${esc(rot)}<input data-alvo="aj" data-campo="regras.${campo}" data-num="1" inputmode="decimal" value="${campo.split(".").reduce((o, k) => o[k], R)}"><span class="mini">${esc(ajuda)}</span></label>`;
    const aparencia = `<section class="card bloco"><h2>Aparência</h2><div class="rot" style="margin-top:10px">Tema</div><div class="pilulas" style="margin-top:6px">${[["escuro", "Escuro"], ["medio", "Médio"], ["claro", "Claro"]].map(([v, r]) => `<button type="button" class="pilula" data-acao="tema" data-valor="${v}" aria-pressed="${a.tema === v}">${r}</button>`).join("")}</div><p class="mini suave" style="margin:8px 0 0">O tema vale só para este aparelho.</p></section>`;
    if (!ehDono()) return `${topo("Ajustes", "#inicio")}<h1>Ajustes</h1>${blocoConta()}${aparencia}
      <p class="mini suave bloco">Os dados da empresa, os preços e a equipe são cuidados pelo dono da empresa.</p>${rodapeRMD}`;
    return `${topo("Ajustes", "#inicio")}<h1>Ajustes</h1>
    ${blocoConta()}${blocoEquipe()}${aparencia}
    <section class="card bloco"><h2>Sua empresa</h2><p class="mini suave">Aparece em destaque na entrada do app, no PDF e nas mensagens. A cidade também serve para a previsão do tempo.</p>
      <label class="campo">Nome da empresa<input data-alvo="aj" data-campo="empresa.nome" value="${esc(e.nome)}"></label>
      <label class="campo" style="margin-top:10px">Frase / slogan<input data-alvo="aj" data-campo="empresa.slogan" value="${esc(e.slogan || "")}" placeholder="Ex.: Box, espelhos e vidros temperados"></label>
      <div class="grade2" style="margin-top:10px"><label class="campo">CNPJ ou CPF<input data-alvo="aj" data-campo="empresa.doc" value="${esc(e.doc)}" inputmode="numeric"></label><label class="campo">WhatsApp<input data-alvo="aj" data-campo="empresa.fone" value="${esc(e.fone)}" inputmode="tel"></label></div>
      <div class="grade2" style="margin-top:10px"><label class="campo">E-mail<input data-alvo="aj" data-campo="empresa.email" value="${esc(e.email || "")}" inputmode="email" autocomplete="email"></label><label class="campo">Instagram<input data-alvo="aj" data-campo="empresa.instagram" value="${esc(e.instagram || "")}" placeholder="@suavidracaria"></label></div>
      <label class="campo" style="margin-top:10px">Endereço<input data-alvo="aj" data-campo="empresa.endereco" value="${esc(e.endereco || "")}" placeholder="Rua, número, bairro"></label>
      <label class="campo" style="margin-top:10px">Cidade<input data-alvo="aj" data-campo="empresa.cidade" value="${esc(e.cidade)}" placeholder="Aracaju · SE"></label>
      <div class="campo" style="margin-top:10px">Logo da empresa<label class="btn" style="margin-top:2px">Escolher a logo<input type="file" accept="image/*" data-acao-arquivo="logo" class="sr"></label></div>
      ${e.logo ? `<div style="display:flex;align-items:center;gap:10px;margin-top:8px"><img src="${esc(e.logo)}" alt="Logo atual" class="logo-previa" style="${e.logoFundo ? "background:" + e.logoFundo : "background:#fff"}"><button class="btn" data-acao="ajustarLogoAtual">Ajustar</button><button class="btn" data-acao="tirarLogo">Tirar logo</button></div>` : ""}
    </section>
    ${blocoImpostos(a)}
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
      <p class="mini suave">${eqSessao() ? "Os orçamentos ficam na nuvem da empresa e também neste aparelho. Se quiser, baixe uma cópia de vez em quando." : "Os orçamentos ficam guardados neste aparelho. Faça uma cópia de vez em quando."}</p>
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
    <section class="card bloco"><h2>Funções liberadas</h2>${chk("modulos", "tempera", "Pedido para a têmpera")}${chk("modulos", "clientes", "Clientes")}${chk("modulos", "precos", "Tabela de preços")}${chk("modulos", "voz", "Orçamento por voz")}${chk("modulos", "rede", "Avisos das fábricas (RMD Rede Vidro)")}<label style="display:flex;align-items:center;gap:10px;min-height:44px"><input type="checkbox" data-acao-chk="modulos.terceiro" ${terceiroLiberado() ? "checked" : ""} style="width:22px;height:22px;accent-color:var(--acento)"> Orçamento em nome de outro vidraceiro</label></section>
    <form class="card bloco" data-form="devSenha"><h2>Trocar a senha</h2><label class="campo" style="margin-top:8px">Nova senha<input type="password" name="nova" autocomplete="new-password" minlength="4" required></label><button class="btn cheio" style="margin-top:10px" type="submit">Salvar nova senha</button></form>
    <section class="card bloco"><h2>Manutenção</h2><div class="linha-btns" style="margin-top:8px"><button class="btn perigo" data-acao="zerarOrc">Apagar todos os orçamentos</button><button class="btn perigo" data-acao="fabrica">Voltar ao padrão de fábrica</button></div></section>
    <div class="bloco"><button class="btn cheio" data-acao="devSair">Sair da área</button></div>${rodapeRMD}`;
  }


  // ------------------------------------------------------------------ licença: modo teste, liberado ou bloqueado (controlado no RMD Empresas)
  const LIC = { url: "https://cxzzutbijljjteapowuv.supabase.co", chave: "sb_publishable_aMDO3LAivnM7dSonKxzOKg_3eLGaNwy", sistema: "orcavidros", zap: "5579988653766", guarda: "rmd_orcavidros_lic" };
  function licLer() { try { return JSON.parse(localStorage.getItem(LIC.guarda)) || null; } catch (e) { return null; } }
  function licGravar(v) { try { localStorage.setItem(LIC.guarda, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } }
  (function codigoDoLink() {
    const m = location.search.match(/[?&]lic=([A-Za-z0-9]{4,16})/);
    if (!m) return;
    const atual = licLer();
    if (!atual || atual.codigo !== m[1].toUpperCase()) licGravar({ codigo: m[1].toUpperCase(), res: null, conferido: 0 });
    history.replaceState(null, "", location.pathname + location.hash);
  })();
  // situação de agora: "sem" (sem código), "conferindo", "ok", "vencido", "bloqueado", "inexistente"
  function licEstado() {
    const l = licLer();
    if (!l || !l.codigo) return { s: "sem" };
    if (!l.res) return { s: "conferindo", l };
    const r = l.res;
    if (r.situacao === "bloqueado" || r.situacao === "inexistente") return { s: r.situacao, l };
    if (r.ate && new Date(r.ate).getTime() <= Date.now()) return { s: "vencido", l };   // vence mesmo sem internet
    if (r.situacao === "vencido") return { s: "vencido", l };
    return { s: "ok", l };
  }
  let licEmCurso = null;
  async function licConferir(forcar) {
    const l = licLer(); if (!l || !l.codigo) return;
    if (!forcar && l.res && Date.now() - (l.conferido || 0) < 10 * 60000) return;
    if (licEmCurso) return licEmCurso;
    licEmCurso = (async () => {
      const antes = licEstado().s;
      try {
        const r = await fetch(`${LIC.url}/rest/v1/rpc/rmd_licenca_ver`, { method: "POST", cache: "no-store", headers: { apikey: LIC.chave, Authorization: "Bearer " + LIC.chave, "Content-Type": "application/json" }, body: JSON.stringify({ p_codigo: l.codigo, p_sistema: LIC.sistema }) });
        if (!r.ok) throw new Error("HTTP " + r.status);
        const res = await r.json();
        licGravar({ codigo: l.codigo, res, conferido: Date.now() });
      } catch (e) {
        if (!l.res) { const el = $("#licMsg"); if (el) el.textContent = "Sem internet para conferir o código. Conecte e toque em Conferir de novo."; }
      } finally { licEmCurso = null; }
      if (licEstado().s !== antes) render();
    })();
    return licEmCurso;
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) licConferir(false); });
  setInterval(() => licConferir(false), 30 * 60000);
  const zapRMD = (txt) => `https://wa.me/${LIC.zap}?text=${encodeURIComponent(txt)}`;
  function diasFaltam(ate) { return Math.max(0, Math.ceil((new Date(ate).getTime() - Date.now()) / 86400000)); }
  function faixaTeste() {
    const e = licEstado(); if (e.s !== "ok" || !e.l.res || e.l.res.tipo !== "teste") return "";
    const d = diasFaltam(e.l.res.ate);
    return `<div class="faixa-teste"><span>🧪 <b>Modo teste</b> · ${d <= 1 ? "termina hoje" : "faltam " + d + " dias"}</span><a class="btn forte peq-btn" href="${zapRMD(`Olá! Estou testando o RMD Orça-Vidros (código ${e.l.codigo}) e quero liberar o aplicativo.`)}" target="_blank" rel="noopener">Quero liberar</a></div>`;
  }
  function telaLicenca(e) {
    const cod = e.l ? e.l.codigo : "";
    const t = {
      sem: ["Ative o RMD Orça-Vidros", "Teste grátis por 7 dias agora mesmo, ou digite o código que a RMD mandou."],
      conferindo: ["Conferindo o seu acesso…", "Um instante: estamos conferindo o código " + esc(cod) + "."],
      vencido: ["O período de teste terminou", "Seus orçamentos continuam guardados neste aparelho. Para continuar usando, fale com a RMD e libere o aplicativo."],
      bloqueado: ["Acesso suspenso", (e.l && e.l.res && e.l.res.motivo ? esc(e.l.res.motivo) + ". " : "") + "Seus orçamentos continuam guardados neste aparelho. Fale com a RMD para liberar."],
      inexistente: ["Código não encontrado", "O código " + esc(cod) + " não existe. Confira o código ou fale com a RMD."]
    }[e.s];
    const msgZap = e.s === "sem" ? "Olá! Quero testar o RMD Orça-Vidros, o aplicativo de orçamento de vidros." : `Olá! Quero liberar o RMD Orça-Vidros (código ${cod}).`;
    return `<section class="licenca"><div class="lic-ico">${I.vidro}</div>
      <span class="rot">RMD Orça-Vidros</span><h1>${t[0]}</h1><p class="suave">${t[1]}</p>
      ${e.s === "conferindo" ? '<div class="lic-girando" aria-hidden="true"></div>' : ""}
      <p class="mini" id="licMsg" role="status"></p>
      ${e.s === "sem" ? `<form class="lic-form" data-form="licTeste"><span class="rot" style="text-align:left">🎁 Teste grátis · 7 dias</span>
        <label class="campo">Nome da vidraçaria (ou o seu)<input name="cliente" maxlength="80" required autocomplete="organization"></label>
        <label class="campo">WhatsApp<input name="fone" inputmode="tel" maxlength="20" required autocomplete="tel" placeholder="(79) 99999-9999"></label>
        <button class="btn verde cheio grande" type="submit">Começar o teste grátis</button></form>`
      : e.s !== "conferindo" ? `<a class="btn verde cheio grande" href="${zapRMD(msgZap)}" target="_blank" rel="noopener">${I.zap}Liberar pelo WhatsApp</a>` : ""}
      ${e.s === "vencido" || e.s === "bloqueado" || e.s === "conferindo" ? `<button class="btn vidro-btn cheio" data-acao="licConferir">Já paguei: conferir de novo</button>` : ""}
      ${e.s === "sem" ? `<p class="mini suave" style="margin:4px 0 -4px">ou</p>` : ""}<form class="lic-form" data-form="licCodigo"><label class="campo">${e.s === "sem" ? "Tenho um código da RMD" : "Usar outro código"}<input name="codigo" autocomplete="off" autocapitalize="characters" maxlength="16" placeholder="Ex.: 7F3A9C21" value=""></label><button class="btn forte cheio" type="submit">Ativar</button></form>
      <p class="mini suave">RMD Tecnologia · Aracaju, Sergipe · WhatsApp (79) 98865-3766</p></section>`;
  }

  // ------------------------------------------------------------------ 12/12/2026: EMPRESA com vários usuários na nuvem
  // O código de liberação é a empresa. Cada pessoa entra com o próprio nome e senha (celular ou computador);
  // os orçamentos e os preços ficam no banco da empresa e cada orçamento guarda quem fez.
  // A RMD decide no RMD Empresas quantos acessos cada empresa tem; o dono cadastra a equipe dentro desse limite.
  const EQ = { guarda: "rmd_orcavidros_sessao", mapa: "rmd_orcavidros_sync", estado: "parado", pend: 0, msg: "" };
  function eqLer() { try { return JSON.parse(localStorage.getItem(EQ.guarda)) || null; } catch (e) { return null; } }
  function eqGravar(v) { try { if (v) localStorage.setItem(EQ.guarda, JSON.stringify(v)); else localStorage.removeItem(EQ.guarda); } catch (e) {} }
  function eqSessao() { const s = eqLer(), l = licLer(); return s && s.token && l && s.codigo === l.codigo ? s : null; }
  function eqUsuario() { const s = eqSessao(); return s ? s.usuario : null; }
  function ehDono() { const u = eqUsuario(); return !u || u.papel === "dono"; }
  function eqMapa() { try { return JSON.parse(localStorage.getItem(EQ.mapa)) || { orcs: {}, aj: "" }; } catch (e) { return { orcs: {}, aj: "" }; } }
  function eqMapaGravar(m) { try { localStorage.setItem(EQ.mapa, JSON.stringify(m)); } catch (e) {} }
  const estavel = (v) => Array.isArray(v) ? "[" + v.map(estavel).join(",") + "]" : v && typeof v === "object" ? "{" + Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => JSON.stringify(k) + ":" + estavel(v[k])).join(",") + "}" : JSON.stringify(v === undefined ? null : v);
  function eqHash(o) { const s = estavel(o); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + ":" + s.length; }
  function orcParaNuvem(o) { const c = clone(o); c.pecas = (c.pecas || []).filter((p) => !p.naoSalvo); delete c.naoSalvo; return c; }
  function ajParaNuvem() { const a = clone(aj()); delete a.tema; return a; }   // o tema é de cada aparelho
  const ERROS_EQ = {
    LOGIN_INVALIDO: "Nome ou senha não conferem.", MUITAS_TENTATIVAS: "Muitas tentativas. Espere 15 minutos e tente de novo.",
    USUARIO_DESATIVADO: "Este usuário foi desativado pelo dono da empresa.", LIMITE_ACESSOS: "A empresa chegou ao limite de acessos liberados pela RMD. Fale com a RMD para liberar mais.",
    SESSAO_INVALIDA: "Entre de novo com o seu nome e senha.", LICENCA_PARADA: "O acesso da empresa está parado. Fale com a RMD.", LICENCA_INEXISTENTE: "Código da empresa não encontrado.",
    NOME_INVALIDO: "Digite um nome com pelo menos 2 letras.", NOME_REPETIDO: "Já existe alguém com esse nome na equipe.", JA_TEM_DONO: "Esta empresa já tem dono cadastrado. Entre com nome e senha.",
    SENHA_ATUAL_ERRADA: "A senha atual não confere.", SENHA_CURTA: "A senha nova precisa ter pelo menos 4 caracteres.", SO_DONO: "Só o dono da empresa pode fazer isso.",
    NAO_PODE_SE_DESATIVAR: "Você não pode desativar a si mesmo.",
    LIMITE_APARELHOS: "A empresa já está usando todos os aparelhos liberados. Cada celular ou computador conta como 1 acesso. Peça à RMD para liberar mais, ou saia da conta em outro aparelho.",
    APARELHO_REMOVIDO: "Este aparelho foi tirado da conta da empresa. Entre de novo se ainda houver acesso livre.", ATUALIZE_APP: "Atualize o aplicativo (feche e abra de novo)."
  };
  async function eqRpc(nome, corpo) {
    let r;
    try { r = await fetch(`${LIC.url}/rest/v1/rpc/${nome}`, { method: "POST", cache: "no-store", headers: { apikey: LIC.chave, Authorization: "Bearer " + LIC.chave, "Content-Type": "application/json" }, body: JSON.stringify(corpo || {}) }); }
    catch (e) { const x = new Error("Sem internet agora."); x.cod = "SEM_INTERNET"; throw x; }
    const txt = await r.text(); let j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) {}
    if (!r.ok || (j && typeof j === "object" && !Array.isArray(j) && j.erro && Object.keys(j).length === 1)) { const cod = (!r.ok ? ((j && j.message) || "") : String(j.erro)).trim(); const x = new Error(ERROS_EQ[cod] || "Não deu certo agora. Tente de novo."); x.cod = cod; throw x; }
    return j;
  }
  function eqAparelhoId() {
    let id = null; try { id = localStorage.getItem("rmd_orcavidros_aparelho"); } catch (e) {}
    if (!id || !/^[A-Za-z0-9-]{8,64}$/.test(id)) { id = (crypto.randomUUID ? crypto.randomUUID() : "ap-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12)); try { localStorage.setItem("rmd_orcavidros_aparelho", id); } catch (e) {} }
    return id;
  }
  function eqAparelho() { return (/Android/i.test(navigator.userAgent) ? "Android" : /iPhone|iPad/i.test(navigator.userAgent) ? "iPhone" : /Windows/i.test(navigator.userAgent) ? "Computador Windows" : "Computador") + (window.matchMedia("(display-mode: standalone)").matches ? " (app)" : ""); }
  function eqPerdeuSessao(e) {
    if (["SESSAO_INVALIDA", "USUARIO_DESATIVADO", "LIMITE_ACESSOS", "APARELHO_REMOVIDO"].includes(e.cod)) { EQ.msg = e.message; eqGravar(null); render(); return true; }
    if (e.cod === "LICENCA_PARADA" || e.cod === "LICENCA_INEXISTENTE") { licConferir(true); return true; }
    return false;
  }
  // entrou: guarda a sessão e faz a primeira sincronização (o que já está no aparelho sobe para a empresa)
  async function eqEntrou(r) {
    eqGravar({ codigo: licLer().codigo, token: r.token, usuario: r.usuario, cursor: null, primeira: true });
    EQ.msg = ""; render(); await eqSincronizar(true);
  }
  let eqTimer = null, eqEmCurso = null, eqDeNovo = false;
  function eqAgendar(ms) { if (!eqSessao()) return; clearTimeout(eqTimer); eqTimer = setTimeout(() => eqSincronizar(false), ms == null ? 1500 : ms); }
  function eqPendentes() {
    const m = eqMapa(); let n = 0;
    banco.orcamentos.forEach((o) => { if (!o.naoSalvo && m.orcs[o.id] !== eqHash(orcParaNuvem(o))) n++; });
    Object.keys(m.orcs).forEach((id) => { if (!orc(id)) n++; });
    if (ehDono() && m.aj !== eqHash(ajParaNuvem())) n++;
    return n;
  }
  function eqSituacao() {
    if (!eqSessao()) return "";
    const p = eqPendentes();
    const [cls, txt] = EQ.estado === "offline" ? ["off", `📴 Sem internet${p ? " · " + p + " para enviar" : ""}`] : EQ.estado === "enviando" ? ["vai", "☁️ Sincronizando…"] : p ? ["vai", `⏳ ${p} para enviar`] : ["ok", "☁️ Tudo salvo na nuvem da empresa"];
    return `<div class="eq-sit ${cls}" id="eqSit">${txt}</div>`;
  }
  function eqAtualizarSit() { const el = $("#eqSit"); if (el) el.outerHTML = eqSituacao(); }
  async function eqSincronizar(primeira) {
    if (!eqSessao()) return;
    if (eqEmCurso) { eqDeNovo = true; return eqEmCurso; }
    eqEmCurso = (async () => {
      let mudou = false;
      EQ.estado = "enviando"; eqAtualizarSit();
      try {
        const s = eqSessao(), m = eqMapa();
        // 1) primeira vez neste aparelho: baixa a empresa antes de enviar
        if (s.primeira || primeira) {
          const p = await eqRpc("ov_puxar", { p_token: s.token, p_desde: null });
          if (eqAplicar(p, m, true)) mudou = true;
          if (!p.ajustes && s.usuario.papel === "dono") m.aj = "";   // empresa nova: os preços deste aparelho sobem
          s.primeira = false; s.usuario = p.usuario; s.cursor = p.ate || s.cursor; eqGravar(s);
        }
        // 2) envia o que mudou aqui
        const env = [], copias = {};
        banco.orcamentos.forEach((o) => { if (o.naoSalvo) return; const c = orcParaNuvem(o); if (m.orcs[o.id] !== eqHash(c)) { env.push({ id: o.id, dados: c }); copias[o.id] = c; } });
        Object.keys(m.orcs).forEach((id) => { if (!orc(id)) env.push({ id, apagado: true }); });
        const aj1 = ehDono() ? ajParaNuvem() : null, ajMudou = aj1 && m.aj !== eqHash(aj1);
        for (let i = 0; i < env.length || (i === 0 && ajMudou); i += 150) {
          const lote = env.slice(i, i + 150);
          const r = await eqRpc("ov_enviar", { p_token: eqSessao().token, p_orcs: lote, p_ajustes: i === 0 && ajMudou ? aj1 : null });
          (r.orcs || []).forEach((x) => {
            if (x.apagado) { delete m.orcs[x.id]; return; }
            const c = copias[x.id]; if (!c) return;
            const aplicar = (o) => { o.num = x.num; o.autor = x.autor; if (o.os && x.os != null) o.os.num = x.os; (o.pagamentos || []).forEach((pg, k) => { if (x.recs && x.recs[k] != null) pg.num = x.recs[k]; }); };
            aplicar(c); c.alteradoPor = eqUsuario().nome; m.orcs[x.id] = eqHash(c);
            const o = orc(x.id); if (o) { const antes = o.num; aplicar(o); o.alteradoPor = c.alteradoPor; if (antes !== o.num) mudou = true; if (eqHash(orcParaNuvem(o)) === m.orcs[x.id]) {} }
          });
          if (r.ajustes_ok) m.aj = eqHash(aj1);
          if (lote.length < 150) break;
        }
        // 3) baixa o que os outros fizeram
        for (let volta = 0; volta < 20; volta++) {
          const s2 = eqSessao(); if (!s2) break;
          const desde = s2.cursor ? new Date(new Date(s2.cursor).getTime() - 60000).toISOString() : null;
          const p = await eqRpc("ov_puxar", { p_token: s2.token, p_desde: desde });
          if (eqAplicar(p, m, false)) mudou = true;
          s2.usuario = p.usuario; if (p.ate && (!s2.cursor || p.ate > s2.cursor)) s2.cursor = p.ate; eqGravar(s2);
          if (!p.mais) break;
        }
        eqMapaGravar(m);
        banco.seq = Math.max(banco.seq || 0, ...banco.orcamentos.map((o) => o.num || 0));
        banco.seqOS = Math.max(banco.seqOS || 0, ...banco.orcamentos.map((o) => (o.os && o.os.num) || 0));
        banco.seqRec = Math.max(banco.seqRec || 0, ...banco.orcamentos.flatMap((o) => (o.pagamentos || []).map((pg) => pg.num || 0)));
        try { localStorage.setItem(CHAVE, JSON.stringify(banco)); } catch (e) {}
        EQ.estado = "ok";
      } catch (e) {
        if (!eqPerdeuSessao(e)) EQ.estado = e.cod === "SEM_INTERNET" ? "offline" : "erro";
      } finally { eqEmCurso = null; }
      // redesenha sem atrapalhar quem está digitando
      const foco = document.activeElement;
      if (mudou && !(foco && /INPUT|TEXTAREA|SELECT/.test(foco.tagName)) && !document.querySelector(".folha-fundo") && !/^#(peca|serv)\//.test(location.hash)) { render.mesma = location.hash; render(); }
      else eqAtualizarSit();
      if (eqDeNovo) { eqDeNovo = false; eqAgendar(300); }
    })();
    return eqEmCurso;
  }
  // põe no aparelho o que veio da nuvem (o que foi mexido aqui e ainda não subiu não é trocado)
  function eqAplicar(p, m, primeira) {
    let mudou = false;
    (p.orcs || []).forEach((x) => {
      const local = orc(x.id), sujo = local && m.orcs[x.id] !== eqHash(orcParaNuvem(local));
      if (sujo && !primeira) return;
      if (x.apagado) { if (local && !sujo) { banco.orcamentos = banco.orcamentos.filter((o) => o.id !== x.id); mudou = true; } delete m.orcs[x.id]; return; }
      if (primeira && local && sujo && !m.orcs[x.id]) return;   // este aparelho tem a sua versão: ela sobe a seguir
      const novo = x.dados; if (!novo || !Array.isArray(novo.pecas) || !novo.cliente) return;
      m.orcs[x.id] = eqHash(novo);
      if (local) { if (eqHash(orcParaNuvem(local)) !== m.orcs[x.id]) { Object.keys(local).forEach((k) => delete local[k]); Object.assign(local, clone(novo)); mudou = true; } }
      else { banco.orcamentos.push(clone(novo)); mudou = true; }
    });
    if (mudou) banco.orcamentos.sort((a, b) => String(a.criado || "").localeCompare(String(b.criado || "")));
    if (p.ajustes && !(ehDono() && m.aj && m.aj !== eqHash(ajParaNuvem()) && !primeira)) {
      const tema1 = aj().tema; banco.ajustes = mesclar(clone(D.AJUSTES_INICIAIS), clone(p.ajustes)); banco.ajustes.tema = tema1;
      m.aj = eqHash(ajParaNuvem()); mudou = true;
    }
    return mudou;
  }
  setInterval(() => { if (!document.hidden && eqSessao()) eqSincronizar(false); }, 20000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && eqSessao()) eqSincronizar(false); });
  window.addEventListener("online", () => { if (eqSessao()) eqSincronizar(false); });

  // telas: entrar, primeiro acesso, criar senha
  let eqStatus = null;
  async function eqCarregarStatus() {
    try { eqStatus = await eqRpc("ov_status", { p_codigo: licLer().codigo, p_aparelho_id: eqAparelhoId() }); eqStatus.codigo = licLer().codigo; }
    catch (e) { if (!eqPerdeuSessao(e)) { eqStatus = { erro: e.message, codigo: licLer().codigo }; } }
    render();
  }
  function telaEntrar() {
    const cod = licLer().codigo;
    if (!eqStatus || eqStatus.codigo !== cod) { eqCarregarStatus(); return `<section class="licenca"><div class="lic-ico">${I.vidro}</div><span class="rot">RMD Orça-Vidros</span><h1>Conferindo a empresa…</h1><div class="lic-girando" aria-hidden="true"></div></section>`; }
    if (eqStatus.erro) return `<section class="licenca"><div class="lic-ico">${I.vidro}</div><span class="rot">RMD Orça-Vidros</span><h1>Precisa de internet</h1><p class="suave">Na primeira vez em cada aparelho é preciso internet para entrar na conta da empresa. ${esc(eqStatus.erro)}</p><button class="btn forte cheio" data-acao="eqDeNovo">Tentar de novo</button></section>`;
    const primeiro = !eqStatus.tem_usuarios;
    if (!eqStatus.este_aparelho && eqStatus.aparelhos >= eqStatus.acessos) return `<section class="licenca"><div class="lic-ico">${I.escudo}</div><span class="rot">RMD Orça-Vidros${eqStatus.cliente ? " · " + esc(eqStatus.cliente) : ""}</span>
      <h1>Todos os acessos estão em uso</h1>
      <p class="suave">Esta empresa está liberada para <b>${eqStatus.acessos} aparelho${eqStatus.acessos > 1 ? "s" : ""}</b> e ${eqStatus.acessos > 1 ? "todos já estão" : "ele já está"} em uso. Cada celular ou computador conta como 1 acesso.</p>
      <p class="suave">Para usar aqui: peça à RMD para liberar mais acessos, ou saia da conta no outro aparelho (Ajustes › Sair deste aparelho).</p>
      <a class="btn verde cheio grande" href="${zapRMD(`Olá! Quero liberar mais acessos no RMD Orça-Vidros (código ${cod}). Hoje tenho ${eqStatus.acessos}.`)}" target="_blank" rel="noopener">${I.zap}Pedir mais acessos à RMD</a>
      <button class="btn cheio" data-acao="eqDeNovo">Já liberou: conferir de novo</button></section>`;
    return `<section class="licenca"><div class="lic-ico">${I.vidro}</div><span class="rot">RMD Orça-Vidros${eqStatus.cliente ? " · " + esc(eqStatus.cliente) : ""}</span>
      <h1>${primeiro ? "Primeiro acesso da empresa" : "Entrar na empresa"}</h1>
      <p class="suave">${primeiro ? "Você é o <b>dono</b> desta conta. Digite o seu nome; depois você cadastra a sua equipe em Ajustes." : "Cada pessoa da equipe entra com o próprio nome e senha. Os orçamentos ficam guardados na nuvem da empresa."}</p>
      <form class="lic-form" data-form="${primeiro ? "eqPrimeiro" : "eqEntrar"}">
        <label class="campo">Seu nome<input name="nome" autocomplete="username" maxlength="40" required></label>
        ${primeiro ? "" : `<label class="campo">Senha<input name="senha" type="password" autocomplete="current-password" required></label>`}
        <p class="mini" id="eqErro" role="alert" style="color:var(--perigo)">${esc(EQ.msg || "")}</p>
        <button class="btn forte cheio grande" type="submit">${primeiro ? "Criar a conta da empresa" : "Entrar"}</button></form>
      <p class="mini suave">Esqueceu a senha? Peça ao dono da empresa para zerar a sua senha.</p>
      <p class="mini suave">RMD Tecnologia · Aracaju, Sergipe · WhatsApp (79) 98865-3766</p></section>`;
  }
  function telaCriarSenha() {
    const u = eqUsuario();
    return `<section class="licenca"><div class="lic-ico">${I.escudo}</div><span class="rot">Olá, ${esc(u.nome)}</span><h1>Crie a sua senha</h1>
      <p class="suave">Você está usando a senha inicial. Troque agora por uma senha só sua.</p>
      <form class="lic-form" data-form="eqSenha"><label class="campo">Senha atual<input name="atual" type="password" autocomplete="current-password" required></label>
      <label class="campo">Senha nova<input name="nova" type="password" autocomplete="new-password" minlength="4" required></label>
      <label class="campo">Repita a senha nova<input name="nova2" type="password" autocomplete="new-password" minlength="4" required></label>
      <p class="mini" id="eqErro" role="alert" style="color:var(--perigo)"></p><button class="btn forte cheio grande" type="submit">Salvar senha</button></form></section>`;
  }
  // Ajustes: minha conta (todos) e equipe (dono)
  let eqEquipe = null;
  async function eqCarregarEquipe() {
    try { eqEquipe = await eqRpc("ov_equipe", { p_token: eqSessao().token }); } catch (e) { if (eqPerdeuSessao(e)) return; eqEquipe = { erro: e.message }; }
    if (location.hash === "#ajustes") { render.mesma = location.hash; render(); }
  }
  function blocoConta() {
    const u = eqUsuario(); if (!u) return "";
    return `<section class="card bloco eq-conta"><h2>Minha conta</h2>
      <div class="eq-eu"><span class="eq-ava">${esc(iniciaisNome(u.nome))}</span><div><b>${esc(u.nome)}</b><span class="mini suave">${u.papel === "dono" ? "Dono da empresa" : "Equipe"} · código ${esc(eqSessao().codigo)}</span></div></div>
      ${eqSituacao()}
      <details class="fold" style="margin-top:10px"><summary>Trocar a minha senha</summary><form data-form="eqSenha"><label class="campo">Senha atual<input name="atual" type="password" autocomplete="current-password" required></label>
        <label class="campo" style="margin-top:8px">Senha nova<input name="nova" type="password" autocomplete="new-password" minlength="4" required></label>
        <label class="campo" style="margin-top:8px">Repita a senha nova<input name="nova2" type="password" autocomplete="new-password" minlength="4" required></label>
        <p class="mini" id="eqErro" role="alert" style="color:var(--perigo)"></p><button class="btn cheio" type="submit">Salvar nova senha</button></form></details>
      <div class="linha-btns" style="margin-top:10px"><button class="btn" data-acao="eqSincAgora">☁️ Sincronizar agora</button><button class="btn perigo" data-acao="eqSair">Sair deste aparelho</button></div></section>`;
  }
  function blocoEquipe() {
    if (!eqSessao() || !ehDono()) return "";
    if (!eqEquipe) { eqCarregarEquipe(); return `<section class="card bloco"><h2>Equipe e acessos</h2><p class="suave">Carregando…</p></section>`; }
    if (eqEquipe.erro) return `<section class="card bloco"><h2>Equipe e acessos</h2><p class="suave">${esc(eqEquipe.erro)}</p><button class="btn" data-acao="eqEquipeDeNovo">Tentar de novo</button></section>`;
    const nAp = (eqEquipe.aparelhos || []).length, cheio = eqEquipe.usados >= eqEquipe.acessos;
    const quando = (iso) => iso ? "último acesso " + dataBr(iso) : "ainda não entrou";
    return `<section class="card bloco"><h2>Equipe e acessos</h2>
      <div class="eq-cota">📱 <b>${nAp}</b> de <b>${eqEquipe.acessos}</b> aparelhos em uso<div class="eq-barra"><i style="width:${Math.min(100, nAp / eqEquipe.acessos * 100)}%"></i></div></div>
      <p class="mini suave">Cada celular ou computador conta como 1 acesso (liberado pela RMD). Cada pessoa entra com o próprio nome; a senha inicial é a padrão da RMD e no primeiro acesso a pessoa cria a dela.</p>
      <div class="rot" style="margin-top:12px">Aparelhos em uso</div>
      ${(eqEquipe.aparelhos || []).map((a) => `<div class="eq-pessoa"><span class="eq-ava">${/Computador/i.test(a.descricao || "") ? "💻" : "📱"}</span><div class="meio"><b>${esc(a.descricao || "Aparelho")}${a.este ? " · este aqui" : ""}</b><span class="mini suave">${esc(a.pessoa || "")} · usado em ${dataBr(a.ultimo_uso)}</span></div>
        ${a.este ? "" : `<div class="eq-acoes"><button class="btn eq-mini perigo" data-acao="eqTirarAparelho" data-id="${esc(a.id)}" data-nome="${esc((a.descricao || "aparelho") + " de " + (a.pessoa || ""))}">Tirar este aparelho</button></div>`}</div>`).join("") || '<p class="mini suave">Nenhum aparelho ainda.</p>'}
      <div class="rot" style="margin-top:14px">Pessoas da equipe</div>
      ${eqEquipe.lista.map((p) => `<div class="eq-pessoa ${p.ativo ? "" : "off"}"><span class="eq-ava">${esc(iniciaisNome(p.nome))}</span><div class="meio"><b>${esc(p.nome)}</b><span class="mini suave">${p.papel === "dono" ? "Dono" : p.ativo ? "Equipe" : "Desativado"} · ${quando(p.ultimo_acesso)}</span></div>
        ${p.papel === "dono" ? "" : `<div class="eq-acoes"><button class="btn eq-mini" data-acao="eqZerar" data-id="${p.id}" data-nome="${esc(p.nome)}">Zerar senha</button><button class="btn eq-mini ${p.ativo ? "perigo" : "verde"}" data-acao="eqAtivar" data-id="${p.id}" data-v="${p.ativo ? "0" : "1"}" data-nome="${esc(p.nome)}">${p.ativo ? "Desativar" : "Reativar"}</button></div>`}</div>`).join("")}
      ${cheio ? `<p class="mini" style="color:var(--alerta);margin-top:10px">Todos os acessos estão em uso. Para cadastrar mais gente, fale com a RMD.</p><a class="btn cheio" href="${zapRMD(`Olá! Quero mais acessos no RMD Orça-Vidros (código ${eqSessao().codigo}). Hoje tenho ${eqEquipe.acessos}.`)}" target="_blank" rel="noopener">${I.zap}Pedir mais acessos à RMD</a>`
        : `<form data-form="eqAdd" class="eq-add"><label class="campo">Nome da pessoa<input name="nome" maxlength="40" required placeholder="Ex.: João instalador"></label><button class="btn forte" type="submit">${I.mais}Cadastrar</button></form>`}
    </section>`;
  }

  // ------------------------------------------------------------------ rotas
  function render() {
    tema();
    const h = (location.hash || "#inicio").slice(1).split("/");
    const app = $("#app");
    ctxPeca = null; ctxServ = null;
    const M = aj().dev.modulos;
    let html;
    const est = licEstado();
    if (est.s !== "ok") { app.innerHTML = telaLicenca(est); if (est.s === "conferindo") licConferir(true); return; }
    if (!eqSessao()) { app.innerHTML = telaEntrar(); document.querySelectorAll("body > .rodape-fixo").forEach((x) => x.remove()); return; }
    if (eqUsuario().trocar_senha) { app.innerHTML = telaCriarSenha(); document.querySelectorAll("body > .rodape-fixo").forEach((x) => x.remove()); return; }
    if (!ehDono() && (h[0] === "precos" || h[0] === "dev")) { location.replace("#inicio"); return; }
    switch (h[0]) {
      case "orc": html = telaOrc(h[1]); break;
      case "peca": html = telaPeca(h[1], +h[2]); break;
      case "serv": html = telaServ(h[1], +h[2]); break;
      case "os": html = telaOS(h[1]); break;
      case "recibo": html = telaRecibo(h[1]); break;
      case "ver": html = telaVer(h[1]); break;
      case "tempera": html = M.tempera ? telaTempera(h[1]) : telaVer(h[1]); break;
      case "lista": html = telaLista(h[1]); break;
      case "clientes": html = M.clientes ? telaClientes() : telaInicio(); break;
      case "precos": html = M.precos ? telaPrecos() : telaInicio(); break;
      case "ajustes": html = telaAjustes(); break;
      case "avisos": html = redeLigada() ? telaAvisos(h[1]) : telaInicio(); break;
      case "chat": html = redeLigada() ? telaChat(h[1]) : telaInicio(); break;
      case "conversa": html = redeLigada() ? telaConversa(h[1]) : telaInicio(); break;
      case "dev": html = telaDev(); break;
      default: html = telaInicio();
    }
    const y = render.mesma === location.hash ? window.scrollY : 0;
    app.innerHTML = html;
    render.mesma = location.hash;
    window.scrollTo(0, y);
    // a tela fica numa camada própria (ver #app no estilo) — o rodapé fixo sai dela para continuar preso embaixo
    document.querySelectorAll("body > .rodape-fixo").forEach((x) => x.remove());
    const rod = app.querySelector(".rodape-fixo"); if (rod) document.body.appendChild(rod);
    caber();
    if ($("#tempo")) buscarTempo();
    if (/^(ver|orc)$/.test(h[0])) fabCarregar(false);
    if ($("#palco")) { carrossel(); redeBuscar(false); } else clearTimeout(carr.t);
    if (h[0] === "avisos" && redeLigada()) redeBuscar(false);
    if (h[0] === "conversa" && redeLigada()) { document.body.classList.add("em-conversa"); chatPoll(h[1]); } else { document.body.classList.remove("em-conversa"); chatParar(); }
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
  // guarda: saiu de uma peça nova sem apertar "Salvar peça" → pergunta antes
  const guarda = { ultimo: location.hash, pular: false };
  function descartarOrc(o) { banco.orcamentos = banco.orcamentos.filter((x) => x !== o); if (o.num === banco.seq) banco.seq--; salvar(); }
  function perguntarSalvar(o, idx, de) {
    const p = o.pecas[idx], novoOrcamento = !!o.naoSalvo;
    const f = document.createElement("div"); f.className = "folha-fundo";
    f.innerHTML = `<div class="folha" role="dialog" aria-modal="true" aria-label="Salvar?">
      <h2>${novoOrcamento ? "Salvar este orçamento?" : "Salvar esta peça?"}</h2>
      <p class="suave" style="margin:0">Você saiu sem apertar <b>Salvar peça</b>. O que quer fazer?</p>
      <button class="btn forte cheio" data-r="salvar">Salvar</button>
      <button class="btn perigo cheio" data-r="descartar">Não salvar</button>
      <button class="btn cheio" data-r="voltar">Continuar editando</button></div>`;
    document.body.appendChild(f);
    f.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-r]"); if (!b && ev.target !== f) return;
      const r = b ? b.dataset.r : "voltar"; f.remove();
      if (r === "voltar") { history.replaceState(null, "", de); guarda.ultimo = de; return; }
      if (r === "salvar") { delete p.naoSalvo; delete o.naoSalvo; salvar(); aviso(novoOrcamento ? "Orçamento salvo." : "Peça salva."); }
      else { o.pecas.splice(idx, 1); if (o.naoSalvo && !o.pecas.length) descartarOrc(o); else salvar(); aviso("Não foi salvo."); }
      if (!orc(location.hash.split("/")[1]) && /^#(orc|peca|ver|serv|os|tempera)\//.test(location.hash)) { guarda.pular = true; location.hash = "#inicio"; return; }
      render.mesma = null; render();
    });
  }
  window.addEventListener("hashchange", () => {
    const de = guarda.ultimo; guarda.ultimo = location.hash;
    if (guarda.pular) { guarda.pular = false; }
    else {
      const m = /^#peca\/([^/]+)\/(\d+)/.exec(de);
      if (m && location.hash !== de) { const o = orc(m[1]), p = o && o.pecas[+m[2]]; if (p && p.naoSalvo) { perguntarSalvar(o, +m[2], de); return; } }
    }
    render.mesma = null; render();
  });

  // ------------------------------------------------------------------ ações
  function setCaminho(obj, caminho, valor) { const ks = caminho.split("."); let o = obj; ks.slice(0, -1).forEach((k) => { o = o[k] = o[k] || {}; }); o[ks[ks.length - 1]] = valor; }
  function novoOrc() {
    banco.seq = (banco.seq || 0) + 1;
    const u0 = eqUsuario();
    const o = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), num: banco.seq, ...(u0 ? { autor: { id: u0.id, nome: u0.nome } } : {}), criado: hoje(), status: "rascunho", cliente: { nome: "", fone: "", endereco: "", bairro: "" }, pecas: [], descontoPct: 0, frete: 0, obs: "" };
    banco.orcamentos.push(o); salvar(); return o;
  }

  const ACOES = {
    usarFab(el) {
      const o = orc(location.hash.split("/")[1]); if (!o) return;
      const cod = el.dataset.cod || "";
      if (cod) { o.precoFab = cod; if (aj().dev.modulos.tempera) o.redeFab = cod; aviso("Orçamento com o preço da " + ((fabDe(cod) || {}).nome || "fábrica") + "."); }
      else { delete o.precoFab; aviso("Orçamento com os seus preços."); }
      salvar(); render();
    },
    eqDeNovo() { eqStatus = null; EQ.msg = ""; render(); },
    eqSincAgora() { aviso("Sincronizando…"); eqSincronizar(false).then(() => aviso(EQ.estado === "ok" ? "Tudo certo na nuvem da empresa." : EQ.estado === "offline" ? "Sem internet: fica guardado aqui e sobe quando voltar." : "Não deu para sincronizar agora.")); },
    async eqSair() {
      const p = eqPendentes();
      if (p) { await eqSincronizar(false); if (eqPendentes() && !confirm("Ainda há " + eqPendentes() + " alteração(ões) que não subiram para a nuvem (sem internet). Se sair agora, elas ficam só neste aparelho até alguém entrar de novo. Sair mesmo assim?")) return; }
      else if (!confirm("Sair da conta neste aparelho? Isso libera 1 acesso para outro aparelho.")) return;
      const s = eqSessao(); if (s) eqRpc("ov_sair", { p_token: s.token }).catch(() => {});
      eqGravar(null); eqStatus = null; eqEquipe = null; location.hash = "#inicio"; render();
    },
    eqEquipeDeNovo() { eqEquipe = null; render(); },
    async eqTirarAparelho(el) {
      if (!confirm("Tirar " + el.dataset.nome + " da conta? Ele sai na hora e libera 1 acesso para outro aparelho.")) return;
      try { await eqRpc("ov_aparelho_tirar", { p_token: eqSessao().token, p_id: el.dataset.id }); aviso("Aparelho tirado. 1 acesso livre."); eqEquipe = null; render(); } catch (e) { if (!eqPerdeuSessao(e)) aviso(e.message); }
    },
    async eqZerar(el) {
      if (!confirm("Zerar a senha de " + el.dataset.nome + "? Ela volta para a senha inicial padrão e a pessoa cria uma nova no próximo acesso.")) return;
      try { await eqRpc("ov_equipe_mudar", { p_token: eqSessao().token, p_id: el.dataset.id, d: { zerar_senha: true } }); aviso("Senha de " + el.dataset.nome + " zerada."); eqEquipe = null; render(); } catch (e) { if (!eqPerdeuSessao(e)) aviso(e.message); }
    },
    async eqAtivar(el) {
      const v = el.dataset.v === "1";
      if (!v && !confirm("Desativar " + el.dataset.nome + "? A pessoa sai de todos os aparelhos e o acesso fica livre para outra pessoa. Os orçamentos que ela fez continuam na empresa.")) return;
      try { await eqRpc("ov_equipe_mudar", { p_token: eqSessao().token, p_id: el.dataset.id, d: { ativo: v } }); aviso(v ? el.dataset.nome + " reativado." : el.dataset.nome + " desativado."); eqEquipe = null; render(); } catch (e) { if (!eqPerdeuSessao(e)) aviso(e.message); }
    },
    abrirAviso(el) { abrirAviso(el.dataset.id); },
    chatFabrica(el) { document.querySelectorAll(".folha-fundo").forEach((x) => x.remove()); abrirConversa({ p_empresa_cod: el.dataset.cod, p_vid: null }, { pedido: el.dataset.pedido || null, texto: el.dataset.texto || "" }); },
    chatVidraceiro(el) { abrirConversa({ p_empresa_cod: null, p_vid: el.dataset.id }, null); },
    abaChat(el) { CH.aba = el.dataset.aba; document.querySelectorAll("[data-acao=abaChat]").forEach((b) => b.setAttribute("aria-pressed", b === el)); const l = $("#listaContatos"); if (l) l.innerHTML = htmlContatos(); },
    async escolherFila(el) { const id = location.hash.split("/")[1]; document.querySelectorAll(".op-robo").forEach((b) => (b.disabled = true)); try { await chatRpc("rede_vid_fila", { p_conv: +id, p_fila: +el.dataset.f }); await puxarMsgs(id, false); } catch (e) { aviso(e.message); document.querySelectorAll(".op-robo").forEach((b) => (b.disabled = false)); } },
    async avaliar(el) { const id = location.hash.split("/")[1]; try { await chatRpc("rede_vid_avaliar", { p_conv: +id, p_nota: +el.dataset.n }); if (CH.info[id] && CH.info[id].atend) CH.info[id].atend.avaliar = false; const a = $(".avaliar"); if (a) a.outerHTML = `<div class="msg-sis">Obrigado pela nota! ${"★".repeat(+el.dataset.n)}</div>`; } catch (e) { aviso(e.message); } },
    tirarAnexo() { if (CH.pendente) CH.pendente.pedido = null; const a = $(".anexo-ped"); if (a) a.remove(); },
    escolherFab(el) { const o = orc(location.hash.split("/")[1]); if (!o) return; o.redeFab = el.dataset.cod; salvar(); render(); },
    enviarRede(el) { enviarRede(el); },
    async buscarFabricas(el) { el.disabled = true; el.textContent = "Buscando…"; await redeBuscarEmpresas(true); render(); if (!redeEmpresas().length) aviso("Nenhuma fábrica encontrada agora."); },
    async atualizarPedidosRede(el) { const o = orc(location.hash.split("/")[1]); if (!o) return; el.disabled = true; el.textContent = "Conferindo…"; const m = await redeAtualizarPedidos(o, true); if (!m) { render(); aviso("Sem novidade no pedido."); } },
    async atualizarAvisos(el) { el.disabled = true; el.textContent = "Buscando…"; await redeBuscar(true); render(); aviso(redeAvisos().length ? "Avisos atualizados." : "Nenhum aviso novo."); },
    novo() { const o = novoOrc(); o.naoSalvo = true; o.pecas.push(Object.assign(pecaPadrao(), { naoSalvo: true })); salvar(); location.hash = `#peca/${o.id}/0`; },
    novoVoz() { const o = novoOrc(); o.naoSalvo = true; o.pecas.push(Object.assign(pecaPadrao(), { naoSalvo: true })); salvar(); location.hash = `#peca/${o.id}/0`; setTimeout(() => ouvir(), 300); },
    addServ() { const o = orc(location.hash.split("/")[1]); o.servicos = o.servicos || []; o.servicos.push(novoServico()); salvar(); location.hash = `#serv/${o.id}/${o.servicos.length - 1}`; },
    svOnde(el) { if (!ctxServ) return; ctxServ.s.onde = el.dataset.valor; salvar(); render(); },
    svQtd(el) { if (!ctxServ) return; const s = ctxServ.s, t = el.dataset.tipo; s[t] = s[t] || {}; const a = t === "pecas" ? D.ACESSORIOS.find((x) => x.id === el.dataset.id) : null; const passo = a && a.un === "m" ? 0.5 : 1; s[t][el.dataset.id] = Math.max(0, (+s[t][el.dataset.id] || 0) + passo * +el.dataset.d); if (!s[t][el.dataset.id]) delete s[t][el.dataset.id]; salvar(); render(); },
    acQtd(el) { if (!ctxPeca) return; const p = ctxPeca.p; p.acessorios = p.acessorios || []; let x = p.acessorios.find((y) => y.id === el.dataset.id); if (!x) { x = { id: el.dataset.id, qtd: 0 }; p.acessorios.push(x); } const a = D.ACESSORIOS.find((y) => y.id === x.id); x.qtd = Math.max(0, x.qtd + (a && a.un === "m" ? 0.5 : 1) * +el.dataset.d); p.acessorios = p.acessorios.filter((y) => y.qtd > 0); salvar(); render(); },
    delServ() { const { o, idx } = ctxServ; if (!confirm("Tirar esta manutenção do orçamento?")) return; o.servicos.splice(idx, 1); salvar(); location.hash = `#orc/${o.id}`; },
    resetValor(el) { const ob = donoObj(el.dataset.dono); if (ob && ob.valores) { delete ob.valores[el.dataset.chave]; salvar(); render(); } },
    addExtra(el) { const ob = donoObj(el.dataset.dono); if (!ob) return; ob.extras = ob.extras || []; ob.extras.push({ nome: "", valor: 0 }); salvar(); render(); setTimeout(() => { const ins = document.querySelectorAll(`input[data-alvo="extra"][data-dono="${el.dataset.dono}"][data-campo="nome"]`); if (ins.length) ins[ins.length - 1].focus(); }, 30); },
    delExtra(el) { const ob = donoObj(el.dataset.dono); if (!ob || !ob.extras) return; ob.extras.splice(+el.dataset.i, 1); salvar(); render(); },
    addPeca() { const o = orc(location.hash.split("/")[1]); const ult = o.pecas[o.pecas.length - 1]; const p = pecaPadrao(ult ? ult.modeloId : "box-fm"); if (ult) { p.vidro = clone(ult.vidro); p.ferragem = ult.ferragem; } p.naoSalvo = true; o.pecas.push(p); salvar(); location.hash = `#peca/${o.id}/${o.pecas.length - 1}`; },
    grupo(el) { const g = el.dataset.valor; const m = D.MODELOS.find((x) => x.grupo === g); ACOES.modelo({ dataset: { valor: m.id } }); },
    modelo(el) {
      const { o, idx, p } = ctxPeca; const novo = pecaPadrao(el.dataset.valor);
      // mantém o que já foi escolhido quando faz sentido
      novo.ambiente = p.ambiente; novo.qtd = p.qtd; novo.ferragem = p.ferragem; novo.obs = p.obs;
      const ma = C.modelo(p.modeloId), mb = C.modelo(novo.modeloId);
      if (ma.tipo === mb.tipo && ma.grupo === mb.grupo) { novo.L = p.L; novo.A = p.A; }
      if (ma.grupo === mb.grupo && mb.tipo !== "espelho" && ma.tipo !== "espelho" && mb.tipo !== "guarda") novo.vidro = clone(p.vidro);
      if (p.naoSalvo) novo.naoSalvo = true;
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
    dupPeca() { const { o, p } = ctxPeca; delete p.naoSalvo; delete o.naoSalvo; o.pecas.push(Object.assign(clone(p), { naoSalvo: true })); salvar(); aviso("Peça duplicada."); location.hash = `#peca/${o.id}/${o.pecas.length - 1}`; },
    salvarPeca() { const { o, p } = ctxPeca; delete p.naoSalvo; delete o.naoSalvo; salvar(); guarda.pular = true; location.hash = `#orc/${o.id}`; aviso("Peça salva."); },
    delPeca() { const { o, idx } = ctxPeca; if (!confirm("Excluir esta peça do orçamento?")) return; o.pecas.splice(idx, 1); if (o.naoSalvo && !o.pecas.length) { descartarOrc(o); guarda.pular = true; location.hash = "#inicio"; return; } salvar(); guarda.pular = true; location.hash = `#orc/${o.id}`; },
    status(el) {
      const o = orc(location.hash.split("/")[1]), antes = o.status; o.status = el.dataset.valor; salvar(); render();
      if (o.status === "aprovado" && antes !== "aprovado") avisoAprovado(o);
    },
    licConferir() { const m = $("#licMsg"); if (m) m.textContent = "Conferindo…"; licConferir(true).then(() => { const n = $("#licMsg"); if (n && licEstado().s !== "ok") n.textContent = "Ainda não está liberado. Se já pagou, a RMD libera em instantes."; }); },
    regime(el) { const r = D.REGIMES.find((x) => x.id === el.dataset.valor); const I = aj().impostos; I.regime = r.id; I.material = r.material; I.servico = r.servico; salvar(); render(); },
    impModo(el) { aj().impostos.modo = el.dataset.valor; salvar(); render(); },
    pdfOS() { baixarPdf("os"); },
    imprimirOS() { imprimirDoc("os"); },
    imprimirCliente() { imprimirDoc("cliente"); },
    imprimirTempera() { imprimirDoc("tempera"); },
    recImprimir(el) { imprimirDoc("recibo", +el.dataset.i); },
    zapOS() { enviar("os"); },
    osConcluir() { const o = orc(location.hash.split("/")[1]); garantirOS(o).concluida = hoje(); salvar(); render(); aviso("Serviço concluído."); },
    osAberta() { const o = orc(location.hash.split("/")[1]); garantirOS(o).concluida = ""; salvar(); render(); },
    recForma(el) { document.querySelectorAll("#recFormas .pilula").forEach((b) => b.setAttribute("aria-pressed", String(b === el))); },
    recNovo() {
      const o = orc(location.hash.split("/")[1]);
      const valor = parseFloat(($("#recValor").value || "0").replace(/\./g, "").replace(",", "."));
      if (!(valor > 0)) { aviso("Informe o valor recebido."); return; }
      const forma = ($("#recFormas .pilula[aria-pressed='true']") || {}).dataset?.valor || "Pix";
      banco.seqRec = (banco.seqRec || 0) + 1;
      o.pagamentos = o.pagamentos || [];
      o.pagamentos.push({ num: banco.seqRec, valor, forma, data: $("#recData").value || new Date().toISOString().slice(0, 10), ref: $("#recRef").value });
      salvar(); render(); enviar("recibo", o.pagamentos.length - 1);
    },
    recEnviar(el) { enviar("recibo", +el.dataset.i); },
    recPdf(el) { baixarPdf("recibo", +el.dataset.i); },
    recDel(el) { const o = orc(location.hash.split("/")[1]); if (!confirm("Apagar este recibo?")) return; o.pagamentos.splice(+el.dataset.i, 1); salvar(); render(); },
    pdf() { baixarPdf("cliente"); },
    pdfTempera() { baixarPdf("tempera"); },
    zapCliente() { enviar("cliente"); },
    zapTempera() { enviar("tempera"); },
    copiarTempera() { const o = orc(location.hash.split("/")[1]); navigator.clipboard.writeText(textoTempera(o)).then(() => aviso("Pedido copiado."), () => aviso("Não deu para copiar.")); },
    dupOrc() { const o = orc(location.hash.split("/")[1]); const n = novoOrc(); Object.assign(n, clone(o), { id: n.id, num: n.num, criado: n.criado, status: "rascunho" }); delete n.rede; delete n.redeConferido; banco.orcamentos[banco.orcamentos.length - 1] = n; salvar(); aviso("Orçamento duplicado."); location.hash = `#orc/${n.id}`; },
    delOrc() { const id = location.hash.split("/")[1]; if (!confirm("Excluir este orçamento? Não tem como desfazer.")) return; banco.orcamentos = banco.orcamentos.filter((o) => o.id !== id); salvar(); location.hash = "#lista"; },
    tema(el) { aj().tema = el.dataset.valor; salvar(); render(); },
    ajustarLogoAtual() { const e = aj().empresa; if (!e.logoOriginal && !e.logo) return; const img = new Image(); img.onload = () => ajustarLogo(img); img.src = e.logoOriginal || e.logo; },
    tirarLogo() { const e = aj().empresa; e.logo = ""; e.logoProp = null; e.logoFundo = ""; e.logoOriginal = ""; salvar(); render(); },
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
    let v = el.value; if (el.dataset.moeda) { const t = String(el.value).trim(); v = t === "" ? null : parseFloat(t.replace(/[^\d,.-]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")); if (v !== null && isNaN(v)) return; }
    else if (el.dataset.num) { v = el.value === "" ? null : parseFloat(String(el.value).replace(",", ".")); if (v !== null && isNaN(v)) return; }
    const alvo = el.dataset.alvo;
    if (alvo === "orc") { const o = orc(location.hash.split("/")[1]); setCaminho(o, el.dataset.campo, v); salvar(); const t = $("#totOrc"); if (t) t.textContent = R$(C.totalOrcamento(o, ajDe(o)).total); }
    else if (alvo === "peca" && ctxPeca) { setCaminho(ctxPeca.p, el.dataset.campo, v == null ? 0 : v); salvar(); atualizarPainel(); }
    else if (alvo === "aj") { setCaminho(aj(), el.dataset.campo, v); salvar(); if (/^empresa\.nome|^dev\.nomeApp/.test(el.dataset.campo)) { const b = $(".topo .nomes b"); if (b) b.textContent = aj().empresa.nome; } }
    else if (alvo === "os") { const o = orc(location.hash.split("/")[1]); setCaminho(garantirOS(o), el.dataset.campo, v); salvar(); }
    else if (alvo === "serv" && ctxServ) { setCaminho(ctxServ.s, el.dataset.campo, v); salvar(); atualizarTotais(); }
    else if (alvo === "valor") { const ob = donoObj(el.dataset.dono); if (!ob) return; ob.valores = ob.valores || {}; const n = parseFloat(String(el.value).replace(/\./g, "").replace(",", ".")); if (el.value.trim() === "") delete ob.valores[el.dataset.chave]; else if (!isNaN(n)) ob.valores[el.dataset.chave] = n; salvar(); atualizarTotais(); }
    else if (alvo === "extra") { const ob = donoObj(el.dataset.dono); if (!ob || !ob.extras) return; const x = ob.extras[+el.dataset.i]; if (el.dataset.campo === "valor") { const n = parseFloat(String(el.value).replace(/\./g, "").replace(",", ".")); x.valor = isNaN(n) ? 0 : n; } else x.nome = el.value; salvar(); atualizarTotais(); }
    else if (alvo === "preco") { setCaminho(aj().precos, el.dataset.campo, v || 0); aj().precos.exemplo = false; salvar(); }
    else if (alvo === "rold") { aj().roldanas[+el.dataset.i][el.dataset.campo] = v; salvar(); }
  });
  document.addEventListener("change", (ev) => {
    if (ev.target.id === "impMostrar") { aj().impostos.mostrar = ev.target.checked; salvar(); return; }
    const el = ev.target;
    if (el.tagName === "SELECT" && el.dataset.alvo === "peca") { render(); return; }
    if (el.id === "tercLigado") { const o = orc(location.hash.split("/")[1]); if (!o) return; o.terc = Object.assign({ entradaPct: 50 }, o.terc || {}, { ligado: el.checked }); salvar(); render(); return; }
    if (el.dataset && el.dataset.terc) { render(); return; }
    if (el.dataset && el.dataset.acaoChk) { const [g, k] = el.dataset.acaoChk.split("."); aj().dev[g][k] = el.checked; salvar(); return; }
    if (el.dataset && el.dataset.acaoArquivo === "logo" && el.files[0]) {
      const img = new Image(), rd = new FileReader();
      rd.onload = () => { img.onload = () => ajustarLogo(img); img.src = rd.result; };
      rd.readAsDataURL(el.files[0]);
      el.value = "";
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
    if (f.dataset.form === "licTeste") {
      const m = $("#licMsg"), bt = f.querySelector("button"); bt.disabled = true; if (m) m.textContent = "Criando o seu teste…";
      const erros = { NOME_INVALIDO: "Digite o nome da vidraçaria.", FONE_INVALIDO: "Digite o WhatsApp com DDD.", JA_TEM_TESTE: "Esse WhatsApp já tem um teste. Use o código que você recebeu ou fale com a RMD.", MUITOS_PEDIDOS: "Muitos pedidos agora. Tente daqui a pouco ou fale com a RMD." };
      try {
        const r = await eqRpc("rmd_teste_auto", { p_sistema: LIC.sistema, p_cliente: f.cliente.value, p_fone: f.fone.value });
        licGravar({ codigo: r.codigo, res: null, conferido: 0 }); aviso("Teste grátis liberado por 7 dias!"); render();
      } catch (e) { if (m) m.textContent = erros[e.cod] || e.message; bt.disabled = false; }
      return;
    }
    if (f.dataset.form === "licCodigo") {
      const c = String(f.codigo.value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (c.length < 4) { const m = $("#licMsg"); if (m) m.textContent = "Digite o código que a RMD mandou."; return; }
      licGravar({ codigo: c, res: null, conferido: 0 }); render(); return;
    }
    if (/^eq/.test(f.dataset.form)) {
      const er = f.querySelector("#eqErro"), bt = f.querySelector("button[type=submit]"); if (er) er.textContent = ""; if (bt) bt.disabled = true;
      try {
        if (f.dataset.form === "eqPrimeiro") await eqEntrou(await eqRpc("ov_primeiro", { p_codigo: licLer().codigo, p_nome: f.nome.value, p_aparelho: eqAparelho(), p_aparelho_id: eqAparelhoId() }));
        else if (f.dataset.form === "eqEntrar") await eqEntrou(await eqRpc("ov_entrar2", { p_codigo: licLer().codigo, p_nome: f.nome.value, p_senha: f.senha.value, p_aparelho: eqAparelho(), p_aparelho_id: eqAparelhoId() }));
        else if (f.dataset.form === "eqSenha") {
          if (f.nova.value !== f.nova2.value) throw new Error("As duas senhas novas não são iguais.");
          await eqRpc("ov_senha", { p_token: eqSessao().token, p_atual: f.atual.value, p_nova: f.nova.value });
          const s = eqSessao(); s.usuario.trocar_senha = false; eqGravar(s); aviso("Senha salva."); render();
        } else if (f.dataset.form === "eqAdd") {
          const r = await eqRpc("ov_equipe_add", { p_token: eqSessao().token, p_nome: f.nome.value });
          aviso(r.nome + " cadastrado. Ele entra com o código da empresa, o nome e a senha inicial padrão."); eqEquipe = null; render();
        }
      } catch (e) { if (eqPerdeuSessao(e)) return; if (er) er.textContent = e.message; else aviso(e.message); if (bt) bt.disabled = false; }
      return;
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
    r.onresult = (e) => { const txt = e.results[0][0].transcript; const { o, idx, p } = ctxPeca; o.pecas[idx] = interpretar(txt, p); if (p.naoSalvo) o.pecas[idx].naoSalvo = true; salvar(); render(); aviso("Entendi: " + txt); };
    r.onerror = () => aviso("Não ouvi. Toque no microfone e fale de novo.");
    r.onend = () => { const b = $("#btVoz"); if (b) b.classList.remove("voz-on"); };
    r.start();
  }
  window.OV_VOZ = { interpretar };

  render();
  licConferir(false);
  // logo salva antes deste ajuste (pequena e com sobra de fundo): corta a sobra uma vez, sozinho
  (function logoAntiga() {
    const e = aj().empresa; if (!e.logo || e.logoProp != null) return;
    const img = new Image(); img.onload = () => { try { Object.assign(e, montarLogo(prepararLogo(img))); e.logoOriginal = ""; salvar(); render(); } catch (x) { /* fica como estava */ } }; img.src = e.logo;
  })();
})();
