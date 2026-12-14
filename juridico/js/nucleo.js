/* RMD Jurídico — núcleo das regras jurídicas (sem tela).
   Reaproveitado e adaptado do projeto Rito (licença MIT, © 2026 Matheus Bueno Mongarde e contribuidores do Rito):
   número único do CNJ (cnj.js), datas e prazos do CPC (datas.js), classificação de andamentos e prazo sugerido
   (movimentos.js), régua de urgência do Radar (urgencia.js) e textos para o cliente leigo (resumo.js).
   Acréscimos RMD: feriados de Sergipe/Aracaju sugeridos, CPF/CNPJ, dinheiro e datas em português. */
(function () {
  "use strict";
  const N = {};

  // ---------------------------------------------------------------- número CNJ
  const UFS = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SE", "SP", "TO"];
  N.SEGMENTOS = { 1: "Supremo Tribunal Federal", 2: "Conselho Nacional de Justiça", 3: "Superior Tribunal de Justiça", 4: "Justiça Federal", 5: "Justiça do Trabalho", 6: "Justiça Eleitoral", 7: "Justiça Militar da União", 8: "Justiça Estadual", 9: "Justiça Militar Estadual" };
  const so = (v) => String(v == null ? "" : v).replace(/\D/g, "");
  N.soDigitos = so;
  function dvCnj(n, ano, j, tr, o) {
    // módulo 97 feito em partes (sem BigInt, para aparelhos antigos)
    let r = 0;
    for (const ch of `${n}${ano}${j}${tr}${o}00`) r = (r * 10 + Number(ch)) % 97;
    return String(98 - r).padStart(2, "0");
  }
  N.indiceDataJud = function (seg, tr) {
    const t = Number(tr), uf = UFS[t - 1];
    switch (Number(seg)) {
      case 3: return "stj";
      case 4: return t >= 1 && t <= 6 ? "trf" + t : null;
      case 5: return t === 0 ? "tst" : t >= 1 && t <= 24 ? "trt" + t : null;
      case 6: return t === 0 ? "tse" : uf ? (uf === "DF" ? "tre-dft" : "tre-" + uf.toLowerCase()) : null;
      case 7: return "stm";
      case 8: return uf ? (uf === "DF" ? "tjdft" : "tj" + uf.toLowerCase()) : null;
      case 9: return ({ 13: "tjmmg", 21: "tjmrs", 26: "tjmsp" })[t] || null;
      default: return null;
    }
  };
  N.nomeTribunal = function (indice) {
    const i = String(indice || "").toLowerCase();
    if (!i) return "";
    if (i === "stj") return "STJ"; if (i === "tst") return "TST"; if (i === "tse") return "TSE"; if (i === "stm") return "STM";
    if (/^trf\d$/.test(i)) return "TRF da " + i.slice(3) + "ª Região";
    if (/^trt\d+$/.test(i)) return "TRT da " + i.slice(3) + "ª Região";
    if (/^tre-/.test(i)) return "TRE-" + i.slice(4).toUpperCase().replace("DFT", "DF");
    if (i === "tjdft") return "TJDFT";
    if (/^tjm/.test(i)) return i.toUpperCase();
    if (/^tj[a-z]{2}$/.test(i)) return "TJ" + i.slice(2).toUpperCase();
    return i.toUpperCase();
  };
  N.lerCnj = function (entrada) {
    const d = so(entrada);
    if (d.length !== 20) return { erro: "O número do processo precisa ter 20 dígitos (NNNNNNN-DD.AAAA.J.TR.OOOO)." };
    const p = { n: d.slice(0, 7), dv: d.slice(7, 9), ano: d.slice(9, 13), j: d.slice(13, 14), tr: d.slice(14, 16), o: d.slice(16, 20) };
    if (dvCnj(p.n, p.ano, p.j, p.tr, p.o) !== p.dv) return { erro: "Número inválido: o dígito verificador não confere. Confira se foi digitado certo." };
    const seg = Number(p.j);
    if (!N.SEGMENTOS[seg]) return { erro: "Número inválido: segmento da Justiça desconhecido." };
    const indice = N.indiceDataJud(seg, p.tr);
    return { limpo: d, formatado: `${p.n}-${p.dv}.${p.ano}.${p.j}.${p.tr}.${p.o}`, segmento: seg, tr: p.tr, ano: Number(p.ano), tribunal: indice, tribunalNome: N.nomeTribunal(indice) || N.SEGMENTOS[seg] };
  };
  N.mascaraCnj = function (v) {
    const d = so(v).slice(0, 20);
    const partes = [d.slice(0, 7), d.slice(7, 9), d.slice(9, 13), d.slice(13, 14), d.slice(14, 16), d.slice(16, 20)];
    let s = partes[0];
    if (d.length > 7) s += "-" + partes[1];
    if (d.length > 9) s += "." + partes[2];
    if (d.length > 13) s += "." + partes[3];
    if (d.length > 14) s += "." + partes[4];
    if (d.length > 16) s += "." + partes[5];
    return s;
  };

  // ---------------------------------------------------------------- datas e prazos (CPC arts. 219, 220 e 224)
  const DIA = 86400000;
  const paraData = (s) => { const [a, m, d] = s.split("-").map(Number); return new Date(Date.UTC(a, m - 1, d)); };
  const paraTexto = (dt) => dt.toISOString().slice(0, 10);
  N.somarDias = (s, n) => paraTexto(new Date(paraData(s).getTime() + n * DIA));
  N.diasEntre = (de, ate) => Math.round((paraData(ate) - paraData(de)) / DIA);
  N.dataValida = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && paraTexto(paraData(s)) === s;
  N.hoje = (agora) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(agora || new Date());
  function pascoa(ano) {
    const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
    return `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
  }
  const cacheFer = new Map();
  N.feriadosNacionais = function (ano) {
    if (cacheFer.has(ano)) return cacheFer.get(ano);
    const p = pascoa(ano);
    const f = new Map([
      [`${ano}-01-01`, "Confraternização Universal"], [N.somarDias(p, -48), "Carnaval"], [N.somarDias(p, -47), "Carnaval"],
      [N.somarDias(p, -2), "Sexta-feira Santa"], [`${ano}-04-21`, "Tiradentes"], [`${ano}-05-01`, "Dia do Trabalho"],
      [N.somarDias(p, 60), "Corpus Christi"], [`${ano}-09-07`, "Independência"], [`${ano}-10-12`, "Nossa Senhora Aparecida"],
      [`${ano}-11-02`, "Finados"], [`${ano}-11-15`, "Proclamação da República"], [`${ano}-12-25`, "Natal"],
    ]);
    if (ano >= 2024) f.set(`${ano}-11-20`, "Dia Nacional de Zumbi e da Consciência Negra");
    cacheFer.set(ano, f);
    return f;
  };
  // sugestão para Sergipe/Aracaju (o escritório confere e ajusta em Ajustes)
  N.FERIADOS_SUGERIDOS_SE = [
    { md: "03-17", nome: "Aniversário de Aracaju (municipal)" },
    { md: "06-24", nome: "São João (Sergipe)" },
    { md: "07-08", nome: "Emancipação Política de Sergipe" },
    { md: "08-11", nome: "Dia do Advogado / instalação dos cursos jurídicos (expediente forense)" },
    { md: "12-08", nome: "Nossa Senhora da Conceição / Dia da Justiça" },
  ];
  const emRecesso = (s) => { const md = s.slice(5); return md >= "12-20" || md <= "01-20"; };
  const emRecessoForense = (s) => { const md = s.slice(5); return md >= "12-20" || md <= "01-06"; };
  // extras: Set de datas 'AAAA-MM-DD' e de dias fixos 'MM-DD' (feriados locais que se repetem todo ano)
  const ehExtra = (s, extras) => extras.has(s) || extras.has(s.slice(5));
  N.motivoNaoUtil = function (s, extras) {
    extras = extras || new Set();
    const dow = paraData(s).getUTCDay();
    if (dow === 0) return "domingo";
    if (dow === 6) return "sábado";
    const nac = N.feriadosNacionais(Number(s.slice(0, 4))).get(s);
    if (nac) return nac;
    if (ehExtra(s, extras)) return "feriado local cadastrado";
    if (emRecesso(s)) return "suspensão de prazos (CPC, art. 220)";
    return null;
  };
  N.diaUtil = (s, extras) => N.motivoNaoUtil(s, extras) === null;
  N.temExpediente = function (s, extras) {
    extras = extras || new Set();
    const dow = paraData(s).getUTCDay();
    if (dow === 0 || dow === 6) return false;
    if (N.feriadosNacionais(Number(s.slice(0, 4))).has(s)) return false;
    if (ehExtra(s, extras)) return false;
    return !emRecessoForense(s);
  };
  // vencimento de prazo contado a partir de `inicio` (o dia do começo não conta)
  N.calcularVencimento = function (inicio, dias, op) {
    op = op || {};
    if (!N.dataValida(inicio)) throw new Error("Data de início inválida.");
    dias = Number(dias);
    if (!Number.isInteger(dias) || dias < 1 || dias > 3650) throw new Error("Quantidade de dias inválida.");
    const extras = new Set(op.feriados || []);
    let d = inicio;
    const pulados = [];
    if (op.diasUteis !== false) {
      for (let c = 0; c < dias;) { d = N.somarDias(d, 1); const m = N.motivoNaoUtil(d, extras); if (m === null) c++; else pulados.push([d, m]); }
    } else {
      if (op.suspenderRecesso) { for (let c = 0; c < dias;) { d = N.somarDias(d, 1); if (!emRecesso(d)) c++; } }
      else d = N.somarDias(inicio, dias);
      while (!N.temExpediente(d, extras)) { pulados.push([d, N.motivoNaoUtil(d, extras) || "sem expediente"]); d = N.somarDias(d, 1); }
    }
    return { vencimento: d, pulados };
  };
  // DJEN: a publicação é o 1º dia com expediente depois da disponibilização (Lei 11.419/2006, art. 4º, §§ 3º e 4º)
  N.dataPublicacao = function (disp, feriados) {
    const extras = new Set(feriados || []);
    let d = N.somarDias(disp, 1);
    while (!N.temExpediente(d, extras)) d = N.somarDias(d, 1);
    return d;
  };

  // ---------------------------------------------------------------- andamentos do DataJud
  const semAcento = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  N.semAcento = semAcento;
  const GRUPOS = [
    { tipo: "transito", re: /transito em julgado/ },
    { tipo: "sentenca", re: /^(sentenca|julgamento|procedencia|improcedencia|extincao|homologacao)/ },
    { tipo: "acordao", re: /acordao/ },
    { tipo: "decisao", re: /^(decisao|concessao|nao concessao|deferimento|indeferimento|antecipacao de tutela|liminar)/ },
    { tipo: "citacao", re: /citacao/ },
    { tipo: "intimacao", re: /intimacao|notificacao|publicacao|disponibilizacao no diario/ },
    { tipo: "despacho", re: /^despacho/ },
    { tipo: "audiencia", re: /^audiencia/ },
    { tipo: "decurso", re: /decurso de prazo/ },
    { tipo: "baixa", re: /^(baixa definitiva|arquivamento definitivo)/ },
  ];
  N.classificarMov = function (m) {
    const nome = semAcento(m.nome);
    for (const g of GRUPOS) {
      if (!g.re.test(nome)) continue;
      if (g.tipo === "audiencia") {
        const comp = (m.complementos || []).map((c) => semAcento(c.nome) + " " + semAcento(c.descricao)).join(" ");
        if (!/designada|redesignada/.test(comp)) return { relevante: false, tipo: null };
      }
      return { relevante: true, tipo: g.tipo };
    }
    return { relevante: false, tipo: null };
  };
  N.sugerirPrazo = function (m, ctx) {
    ctx = ctx || {};
    const tipo = N.classificarMov(m).tipo;
    if (["intimacao", "citacao", "sentenca", "acordao", "decisao", "despacho"].indexOf(tipo) < 0) return null;
    const juizado = ctx.grau === "JE";
    const cinco = (descricao, extra) => ({ dias: 5, diasUteis: true, descricao, base: "CPC, art. 218, § 3º: 5 dias quando não há prazo fixado" + (extra || "") + ". Confira o ato." });
    if (Number(ctx.segmento) === 5) {
      if (["sentenca", "acordao", "decisao"].indexOf(tipo) >= 0) return { dias: 8, diasUteis: true, descricao: "Recurso (" + m.nome + ")", base: "CLT, arts. 775 e 895/897: 8 dias para recorrer" };
      return cinco("Manifestação (" + m.nome + ")", " (CLT, art. 769)");
    }
    if (tipo === "despacho") return cinco("Manifestação sobre o despacho");
    if (juizado && tipo === "sentenca") return { dias: 10, diasUteis: true, descricao: "Recurso inominado", base: "Lei 9.099/1995, art. 42: 10 dias" };
    if (juizado && tipo === "decisao") return cinco("Manifestação sobre a decisão", " (no juizado, decisão interlocutória em regra não tem agravo)");
    if (tipo === "citacao") return { dias: 15, diasUteis: true, descricao: "Contestação", base: "CPC, art. 335: 15 dias (conferir audiência de conciliação)" };
    if (tipo === "sentenca") return { dias: 15, diasUteis: true, descricao: "Apelação", base: "CPC, art. 1.003, § 5º: 15 dias" };
    if (tipo === "decisao") return { dias: 15, diasUteis: true, descricao: "Agravo de instrumento (se cabível)", base: "CPC, art. 1.003, § 5º: 15 dias" };
    return { dias: 15, diasUteis: true, descricao: "Manifestação (" + m.nome + ")", base: "CPC, art. 219: confira o prazo do ato" };
  };
  // o que dizer ao cliente leigo (Rito, resumo.js) e o que vem depois
  N.LEIGO = {
    transito: "o processo terminou: não cabe mais recurso (trânsito em julgado)",
    sentenca: "o juiz deu a sentença (a decisão desta fase)",
    acordao: "o tribunal julgou o recurso",
    decisao: "o juiz tomou uma decisão no processo",
    citacao: "a outra parte foi chamada oficialmente ao processo",
    intimacao: "as partes foram comunicadas oficialmente de um ato do processo",
    despacho: "o juiz deu um andamento simples ao processo",
    audiencia: "foi marcada uma audiência",
    decurso: "terminou um prazo do processo",
    baixa: "o processo foi arquivado",
  };
  N.PROXIMO = {
    citacao: "Agora a outra parte tem prazo para responder.",
    sentenca: "Agora existe prazo para recurso, se for o caso. O escritório está analisando.",
    acordao: "O escritório está analisando se cabe algum recurso.",
    audiencia: "O escritório vai orientar você sobre a audiência.",
    transito: "Agora começa a fase de cumprimento do que foi decidido, quando for o caso.",
  };
  N.ETAPAS = ["Início", "Citação", "Defesa e provas", "Sentença", "Recurso / cumprimento"];
  N.etapaPorTipo = { citacao: 1, decisao: 2, audiencia: 2, sentenca: 3, acordao: 4, transito: 4, baixa: 4 };

  // ---------------------------------------------------------------- urgência (Rito, urgencia.js)
  N.NIVEIS = ["critica", "alta", "media", "baixa"];
  N.NOME_NIVEL = { critica: "Urgente", alta: "Alta", media: "Média", baixa: "Baixa" };
  const plural = (n, um, varios) => n + " " + (n === 1 ? um : varios);
  const dm = (s) => s.slice(8, 10) + "/" + s.slice(5, 7);
  N.classificarItem = function (item, hoje, limites) {
    const L = Object.assign({ prazo_dias_media: 3, intim_horas_critica: 24, tarefa_dias_critica: 3 }, limites || {});
    const horas = (ts) => (Date.now() - new Date(ts).getTime()) / 3600000;
    switch (item.tipo) {
      case "prazo": {
        const d = N.diasEntre(hoje, item.vencimento);
        if (d < 0) return { nivel: "critica", motivo: "vencido há " + plural(-d, "dia", "dias"), quando: item.vencimento };
        if (d === 0) return { nivel: "critica", motivo: "vence hoje", quando: item.vencimento };
        if (d === 1) return { nivel: "alta", motivo: "vence amanhã", quando: item.vencimento };
        return { nivel: d <= L.prazo_dias_media ? "media" : "baixa", motivo: "vence em " + d + " dias (" + dm(item.vencimento) + ")", quando: item.vencimento };
      }
      case "intimacao": {
        const h = horas(item.detectada || new Date().toISOString());
        if (h > L.intim_horas_critica) return { nivel: "critica", motivo: "intimação sem leitura há " + (h >= 48 ? plural(Math.floor(h / 24), "dia", "dias") : Math.floor(h) + " h"), quando: item.detectada };
        return { nivel: "alta", motivo: "intimação nova" + (item.publicacao ? " (publicada em " + dm(item.publicacao) + ")" : ""), quando: item.detectada };
      }
      case "movimentacao": return { nivel: item.relevante ? "alta" : "media", motivo: (item.nomeTipo || "andamento") + " novo no DataJud", quando: item.quando };
      case "tarefa": {
        if (!item.vencimento) return null;
        const d = N.diasEntre(hoje, item.vencimento);
        if (d < 0) return { nivel: -d > L.tarefa_dias_critica ? "critica" : "alta", motivo: "tarefa atrasada há " + plural(-d, "dia", "dias"), quando: item.vencimento };
        if (d === 0) return { nivel: "media", motivo: "tarefa para hoje", quando: item.vencimento };
        return null;
      }
      case "compromisso": {
        const h = (new Date(item.inicio).getTime() - Date.now()) / 3600000;
        if (h < -2 || h > 24) return null;
        return { nivel: h <= 3 ? "alta" : "media", motivo: h < 1 ? "começa em menos de 1 h" : "em " + Math.round(h) + " h", quando: item.inicio };
      }
      case "cobranca": {
        const d = N.diasEntre(hoje, item.vencimento);
        if (d > 0) return null;
        return { nivel: d < -10 ? "alta" : "media", motivo: d === 0 ? "parcela vence hoje" : "parcela atrasada há " + plural(-d, "dia", "dias"), quando: item.vencimento };
      }
      case "mensagem": return { nivel: "alta", motivo: "mensagem do cliente pelo portal", quando: item.em };
      case "conferencia": return { nivel: "alta", motivo: item.motivo, quando: item.quando };
      default: return null;
    }
  };
  N.ordenarRadar = function (itens, hoje, limites) {
    const out = [];
    for (const it of itens) { const c = N.classificarItem(it, hoje, limites); if (c) out.push(Object.assign({}, it, { urgencia: c.nivel, motivo: c.motivo, quando: c.quando })); }
    const t = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? Date.parse(v + "T00:00:00-03:00") : new Date(v || 0).getTime());
    out.sort((a, b) => N.NIVEIS.indexOf(a.urgencia) - N.NIVEIS.indexOf(b.urgencia) || t(a.quando) - t(b.quando));
    return out;
  };

  // ---------------------------------------------------------------- documentos de pessoas
  N.cpfValido = function (v) {
    const c = so(v);
    if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
    for (let t = 9; t < 11; t++) { let s = 0; for (let i = 0; i < t; i++) s += Number(c[i]) * (t + 1 - i); if (((s * 10) % 11) % 10 !== Number(c[t])) return false; }
    return true;
  };
  // CNPJ, inclusive o alfanumérico (letras valem código ASCII − 48), regra da Receita a partir de 2026
  N.cnpjValido = function (v) {
    const c = String(v || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
    if (c.length !== 14 || !/^[0-9A-Z]{12}\d{2}$/.test(c) || /^(\d)\1{13}$/.test(c)) return false;
    const val = (ch) => ch.charCodeAt(0) - 48;
    const calc = (n) => { const pesos = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]; let s = 0; for (let i = 0; i < n; i++) s += val(c[i]) * pesos[i]; const r = s % 11; return r < 2 ? 0 : 11 - r; };
    return calc(12) === Number(c[12]) && calc(13) === Number(c[13]);
  };
  N.mascaraDoc = function (v) {
    const c = String(v || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
    if (c.length <= 11 && /^\d*$/.test(c)) return c.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    return c.slice(0, 14).replace(/^(\w{2})(\w)/, "$1.$2").replace(/^(\w{2})\.(\w{3})(\w)/, "$1.$2.$3").replace(/\.(\w{3})(\w)/, ".$1/$2").replace(/(\w{4})(\d{1,2})$/, "$1-$2");
  };

  // ---------------------------------------------------------------- formatos
  N.dinheiro = (n) => (Number(n) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  N.lerDinheiro = function (t) {
    const s = String(t == null ? "" : t).trim();
    if (!s) return 0;
    const v = parseFloat(s.replace(/[^\d,.-]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."));
    return isNaN(v) ? 0 : Math.round(v * 100) / 100;
  };
  N.dataBr = (s) => (s ? String(s).slice(8, 10) + "/" + String(s).slice(5, 7) + "/" + String(s).slice(0, 4) : "");
  N.dataCurta = (s) => (s ? String(s).slice(8, 10) + "/" + String(s).slice(5, 7) : "");
  N.horaDe = (s) => (s && String(s).length >= 16 ? String(s).slice(11, 16) : "");
  N.SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  N.MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  N.dataExtenso = function (s) { const d = paraData(String(s).slice(0, 10)); return N.SEMANA[d.getUTCDay()] + ", " + d.getUTCDate() + " de " + N.MESES[d.getUTCMonth()]; };
  N.porExtensoData = function (s) { const d = paraData(String(s).slice(0, 10)); return d.getUTCDate() + " de " + N.MESES[d.getUTCMonth()] + " de " + d.getUTCFullYear(); };

  // ---------------------------------------------------------------- cálculos
  // rescisão trabalhista (ESTIMATIVA; não substitui o cálculo oficial)
  N.rescisao = function (e) {
    const sal = Number(e.salario) || 0, adm = e.admissao, dem = e.demissao, tipo = e.tipo || "sem_justa";
    if (!N.dataValida(adm) || !N.dataValida(dem) || dem < adm || !sal) return { erro: "Preencha salário, admissão e demissão." };
    const diasTotais = N.diasEntre(adm, dem);
    const anos = Math.floor(diasTotais / 365);
    const it = [];
    const diaDem = Number(dem.slice(8, 10));
    it.push(["Saldo de salário (" + diaDem + " dias)", sal / 30 * diaDem]);
    let diasAviso = 0;
    if (tipo === "sem_justa" || tipo === "acordo") {
      diasAviso = Math.min(90, 30 + 3 * anos);
      if (e.aviso !== "trabalhado") it.push(["Aviso prévio indenizado (" + diasAviso + " dias)" + (tipo === "acordo" ? " — metade no acordo" : ""), sal / 30 * diasAviso * (tipo === "acordo" ? 0.5 : 1)]);
    }
    const fimProj = N.somarDias(dem, e.aviso === "trabalhado" ? 0 : diasAviso);
    // 13º: meses do ano trabalhados (15 dias ou mais contam)
    const meses = (de, ate) => { if (ate < de) return 0; let m = (Number(ate.slice(0, 4)) - Number(de.slice(0, 4))) * 12 + Number(ate.slice(5, 7)) - Number(de.slice(5, 7)); if (Number(ate.slice(8, 10)) - Number(de.slice(8, 10)) + 1 >= 15) m += 1; return Math.max(0, Math.min(12, m)); };
    // 13º do ano da saída (desde janeiro ou da admissão) + o do ano seguinte, se o aviso indenizado passar da virada
    const anoD = dem.slice(0, 4), ini13 = adm > anoD + "-01-01" ? adm : anoD + "-01-01";
    let m13 = meses(ini13, fimProj < anoD + "-12-31" ? fimProj : anoD + "-12-31");
    if (fimProj.slice(0, 4) > anoD) m13 += meses(fimProj.slice(0, 4) + "-01-01", fimProj);
    if (tipo !== "justa") it.push(["13º proporcional (" + m13 + " avos, com a projeção do aviso)", sal / 12 * m13]);
    // férias proporcionais desde o último aniversário de admissão
    let aniv = fimProj.slice(0, 4) + adm.slice(4);
    if (aniv > fimProj) aniv = (Number(fimProj.slice(0, 4)) - 1) + adm.slice(4);
    if (aniv < adm) aniv = adm;
    const mf = meses(aniv, fimProj);
    if (tipo !== "justa") it.push(["Férias proporcionais (" + mf + "/12) + 1/3", sal / 12 * mf * 4 / 3]);
    if (e.feriasVencidas) it.push(["Férias vencidas + 1/3", sal * 4 / 3]);
    const fgts = Number(e.saldoFgts) || 0;
    if (fgts && (tipo === "sem_justa" || tipo === "acordo")) it.push(["Multa do FGTS (" + (tipo === "acordo" ? "20" : "40") + "% de " + N.dinheiro(fgts) + ")", fgts * (tipo === "acordo" ? 0.2 : 0.4)]);
    const total = it.reduce((s, x) => s + x[1], 0);
    return { itens: it.map((x) => [x[0], Math.round(x[1] * 100) / 100]), total: Math.round(total * 100) / 100, tempo: anos + " ano(s) e " + Math.floor((diasTotais % 365) / 30) + " mês(es)" };
  };

  window.RJ = N;
})();
