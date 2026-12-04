/* RMD Orça-Vidros — cálculos técnicos (medidas de corte, área, peso, roldanas, preço).
   Unidades: mm nas medidas, m² na área, kg no peso, R$ nos valores. */
(function () {
  "use strict";
  const D = () => window.OV_DADOS;
  const r1 = (n) => Math.round(n * 10) / 10;
  const k1 = (n) => (Math.round(n * 10) / 10).toLocaleString("pt-BR");
  const mm = (n) => Math.round(n); // corte em mm inteiro (para baixo seria perder vidro; arredonda ao mais próximo)

  function modelo(id) { return D().MODELOS.find((m) => m.id === id) || D().MODELOS[0]; }

  function padraoDaPeca(p, m) {
    if (m.tipo !== "correr" && m.tipo !== "canto") return null;
    let pad = (p.padrao || m.padrao || "FM").toUpperCase();
    if (m.mm) pad = "M".repeat(Math.max(2, Math.min(8, p.nFolhas || pad.length)));
    else if (p.nFolhas && p.nFolhas !== pad.length) {
      pad = p.nFolhas === 2 ? "FM" : p.nFolhas === 3 ? "FMF" : p.nFolhas === 4 ? "FMMF" : p.nFolhas === 6 ? "FMMMMF" : pad;
    }
    if (p.lado === "esq" && pad === "FM") pad = "MF";
    return pad;
  }

  /* Folhas de correr: cada par vizinho que passa um pela frente do outro sobrepõe o transpasse.
     F-M e M-F sempre sobrepõem. M-M só sobrepõe em sacada/janela de folhas todas móveis
     (no 4 folhas com abertura no meio as duas móveis se encontram, não sobrepõem). */
  function folhasCorrer(L, A, pad, m, R, rotuloLado) {
    const n = pad.length;
    let sobreposicoes = 0;
    const ov = [0];
    for (let i = 1; i < n; i++) {
      const par = pad[i - 1] + pad[i];
      const sobrepoe = par !== "MM" || !!m.mm;
      ov.push(sobrepoe ? R.transpasse : 0);
      if (sobrepoe) sobreposicoes++;
    }
    const w = (L + sobreposicoes * R.transpasse) / n;
    const h = A - (R.desconto[m.desconto] || 0);
    const folhas = [];
    let x = 0;
    for (let i = 0; i < n; i++) {
      if (i > 0) x += w - ov[i];
      folhas.push({ rotulo: (rotuloLado || "") + (pad[i] === "F" ? "Fixa" : "De correr"), tipo: pad[i], w: mm(w), h: mm(h), x, y: 0 });
    }
    const formula = `Largura de cada folha = (${L} + ${sobreposicoes} × ${R.transpasse}) ÷ ${n} = ${mm(w)} mm · Altura = ${A} − ${R.desconto[m.desconto] || 0} = ${mm(h)} mm`;
    return { folhas, formula };
  }

  function calcular(p, aj) {
    const m = modelo(p.modeloId);
    const R = aj.regras;
    const L = +p.L || 0, qtd = Math.max(1, +p.qtd || 1);
    const forma = m.tipo === "tampo" ? (p.forma || "retangular") : m.tipo === "cantoneira" ? "triangulo" : "retangular";
    const A = forma === "redondo" ? L : (+p.A || 0);
    const esp = +p.vidro.esp || 8;
    const alertas = [], formulas = [];
    let folhas = [];

    if (L <= 0 || A <= 0) return { m, folhas: [], vazio: true, alertas: ["Informe largura e altura do vão."], formulas: [], cortes: [], precos: { itens: [], total: 0 } };

    if (m.tipo === "correr") {
      const r = folhasCorrer(L, A, padraoDaPeca(p, m), m, R);
      folhas = r.folhas; formulas.push(r.formula);
    } else if (m.tipo === "canto") {
      const pad = padraoDaPeca(p, m);
      const a = folhasCorrer(L, A, pad, m, R, "Frente · ");
      const L2 = +p.L2 || m.L2 || 900;
      const b = folhasCorrer(L2, A, pad, m, R, "Lateral · ");
      b.folhas.forEach((f) => { f.lado2 = true; });
      folhas = a.folhas.concat(b.folhas);
      formulas.push("Frente: " + a.formula, "Lateral: " + b.formula);
    } else if (m.tipo === "pivotante") {
      const w = L - 2 * R.folgaLateral, h = A - R.folgaPiso - R.folgaTopo;
      folhas = [{ rotulo: "Folha de abrir", tipo: "P", w: mm(w), h: mm(h), x: R.folgaLateral, y: R.folgaTopo }];
      formulas.push(`Largura = ${L} − 2 × ${R.folgaLateral} = ${mm(w)} mm · Altura = ${A} − ${R.folgaPiso} (piso) − ${R.folgaTopo} (topo) = ${mm(h)} mm`);
    } else if (m.tipo === "camarao") {
      const n = Math.max(2, Math.min(8, p.nFolhas || m.folhas || 2));
      const w = (L - 2 * R.folgaLateral - (n - 1) * R.folgaCamarao) / n, h = A - R.folgaPiso - R.folgaTopo;
      for (let i = 0; i < n; i++) folhas.push({ rotulo: "Folha " + (i + 1), tipo: "A", w: mm(w), h: mm(h), x: R.folgaLateral + i * (w + R.folgaCamarao), y: R.folgaTopo });
      formulas.push(`Largura de cada folha = (${L} − 2 × ${R.folgaLateral} − ${n - 1} × ${R.folgaCamarao}) ÷ ${n} = ${mm(w)} mm · Altura = ${A} − ${R.folgaPiso} − ${R.folgaTopo} = ${mm(h)} mm`);
    } else if (m.tipo === "maxim" || m.tipo === "basculante") {
      const w = L - 2 * R.folgaCaixilho, h = A - 2 * R.folgaCaixilho;
      folhas = [{ rotulo: m.tipo === "maxim" ? "Folha maxim-ar" : "Folha basculante", tipo: m.tipo === "maxim" ? "X" : "B", w: mm(w), h: mm(h), x: R.folgaCaixilho, y: R.folgaCaixilho }];
      formulas.push(`Vidro no caixilho: ${L} − 2 × ${R.folgaCaixilho} = ${mm(w)} mm · ${A} − 2 × ${R.folgaCaixilho} = ${mm(h)} mm`);
    } else if (m.tipo === "fixo") {
      const n = Math.max(1, Math.min(8, p.nFolhas || m.divisoes || 1));
      const w = (L - 2 * R.folgaFixas - (n - 1) * R.folgaFixas) / n, h = A - 2 * R.folgaFixas;
      for (let i = 0; i < n; i++) folhas.push({ rotulo: n > 1 ? "Painel " + (i + 1) : "Painel fixo", tipo: "F", w: mm(w), h: mm(h), x: R.folgaFixas + i * (w + R.folgaFixas), y: R.folgaFixas });
      formulas.push(`Largura = (${L} − ${n + 1} × ${R.folgaFixas}) ÷ ${n} = ${mm(w)} mm · Altura = ${A} − 2 × ${R.folgaFixas} = ${mm(h)} mm`);
    } else if (m.tipo === "guarda") {
      const n = Math.max(1, Math.ceil((L - 2 * R.guardaVao) / R.guardaPainelMax));
      const w = (L - (n + 1) * R.guardaVao) / n;
      for (let i = 0; i < n; i++) folhas.push({ rotulo: "Painel " + (i + 1), tipo: "G", w: mm(w), h: mm(A), x: R.guardaVao + i * (w + R.guardaVao), y: 0 });
      formulas.push(`${n} painéis: (${L} − ${n + 1} × ${R.guardaVao}) ÷ ${n} = ${mm(w)} mm · altura ${A} mm`);
      if (A < 1100) alertas.push("Guarda-corpo abaixo de 1.100 mm do piso: a ABNT NBR 14718 pede no mínimo 1.100 mm.");
      if (p.vidro.tipo !== "lam" && p.vidro.tipo !== "lamtemp") alertas.push("Guarda-corpo: use vidro de segurança laminado ou laminado temperado.");
    } else if (m.tipo === "cantoneira") {
      folhas = [{ rotulo: "Cantoneira", tipo: "C", w: mm(L), h: mm(A), x: 0, y: 0 }];
      formulas.push(`Cantoneira em triângulo: lados ${L} × ${A} mm junto às paredes (canto a 90°)`);
    } else { // espelho, tampo, prateleira
      folhas = [{ rotulo: m.tipo === "espelho" ? "Espelho" : m.nome, tipo: m.tipo === "espelho" ? "E" : "T", w: mm(L), h: mm(A), x: 0, y: 0 }];
      formulas.push(forma === "redondo" ? `Redondo: diâmetro ${L} mm (corte a partir de uma chapa ${L} × ${L})` : forma === "oval" ? `Oval: ${L} × ${A} mm (corte a partir de uma chapa ${L} × ${A})` : `Medida exata: ${L} × ${A} mm${forma === "cantos" ? ", cantos arredondados" : ""}`);
    }

    // área e peso por folha
    folhas.forEach((f) => {
      const ret = (f.w / 1000) * (f.h / 1000);
      f.area = forma === "redondo" || forma === "oval" ? Math.PI * ret / 4 : forma === "triangulo" ? ret / 2 : ret;
      f.cobra = forma === "triangulo" ? ret / 2 : ret;   // redondo e oval saem de uma chapa retangular
      const a = f.w / 2000, b = f.h / 2000;   // semi-eixos em metros
      f.perimetro = forma === "redondo" ? Math.PI * f.w / 1000 : forma === "oval" ? Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b))) : forma === "triangulo" ? (f.w + f.h + Math.hypot(f.w, f.h)) / 1000 : 2 * (f.w + f.h) / 1000;
      f.peso = f.area * esp * 2.5;
    });
    formulas.push(`Peso = m² × ${esp} mm × 2,5 kg`);

    // roldanas por peso: só nas folhas de correr
    const rold = [];
    const moveis = folhas.filter((f) => f.tipo === "M");
    if (moveis.length) {
      const lista = aj.roldanas.filter((r) => r.parKg > 0).sort((a, b) => a.parKg - b.parKg);
      moveis.forEach((f, i) => {
        const precisa = f.peso * R.fatorSeguranca;
        let escolha = p.roldanaId && p.roldanaId !== "auto" ? aj.roldanas.find((r) => r.id === p.roldanaId) : null;
        if (!escolha) escolha = lista.find((r) => r.parKg >= precisa) || lista[lista.length - 1];
        let qtdR = 2, txt;
        if (!escolha || !escolha.parKg) {
          txt = `Folha ${i + 1}: ${k1(f.peso)} kg. A roldana escolhida não tem carga informada: preencha em Ajustes › Roldanas.`;
          alertas.push("Roldana sem carga informada: não dá para conferir o peso.");
        } else {
          qtdR = Math.max(2, Math.ceil(precisa / (escolha.parKg / 2)));
          txt = `Folha ${i + 1}: ${k1(f.peso)} kg × ${k1(R.fatorSeguranca)} (margem) = ${k1(precisa)} kg → ${qtdR} × ${escolha.nome} (o par aguenta ${escolha.parKg} kg; usa ${Math.round((precisa / (escolha.parKg * qtdR / 2)) * 100)}%).`;
          if (qtdR > 2) alertas.push(`Folha ${i + 1} pesada (${k1(f.peso)} kg): ${qtdR} roldanas. Confira se o kit aceita roldana extra ou use sistema de porta pesada.`);
          if (precisa > escolha.parKg * qtdR / 2) alertas.push("Peso acima da carga das roldanas cadastradas.");
        }
        f.roldanas = qtdR;
        rold.push({ folha: i + 1, peso: f.peso, roldana: escolha, qtd: qtdR, txt });
      });
    }
    folhas.filter((f) => f.tipo === "P").forEach((f) => alertas.push(`Folha de abrir com ${k1(f.peso)} kg: confira se o pivô, a dobradiça ou a mola de piso aguentam esse peso.`));
    folhas.forEach((f) => { if (f.peso > 50 && f.tipo !== "M") alertas.push(`${f.rotulo}: ${k1(f.peso)} kg. Peça pesada: são precisas 2 pessoas ou ventosa para instalar.`); });

    // lista de corte (para a têmpera), agrupando medidas iguais
    const mapa = {};
    folhas.forEach((f) => {
      const k = f.w + "x" + f.h + "x" + f.tipo;
      mapa[k] = mapa[k] || { w: f.w, h: f.h, tipo: f.tipo, rotulo: f.rotulo, qtd: 0 };
      mapa[k].qtd += qtd;
    });
    const cortes = Object.values(mapa);

    const areaVidro = folhas.reduce((s, f) => s + f.area, 0) * qtd;
    const pesoTotal = folhas.reduce((s, f) => s + f.peso, 0) * qtd;

    return { m, folhas, cortes, areaVidro, pesoTotal, roldanas: rold, alertas, formulas, forma, dim: { L, A }, precos: precificar(p, m, folhas, qtd, aj, rold) };
  }

  function areaCobrada(f, R) {
    let w = f.w, h = f.h;
    if (f.cobra != null && f.cobra !== (w / 1000) * (h / 1000)) return Math.max(f.cobra, R.minimoPeca || 0);
    if (R.arredondaCobranca > 0) { w = Math.ceil(w / R.arredondaCobranca) * R.arredondaCobranca; h = Math.ceil(h / R.arredondaCobranca) * R.arredondaCobranca; }
    return Math.max((w / 1000) * (h / 1000), R.minimoPeca || 0);
  }

  function precificar(p, m, folhas, qtd, aj, rold) {
    const P = aj.precos, R = aj.regras, itens = [];
    const chave = p.vidro.tipo + "-" + p.vidro.esp;
    const mk = 1 + (+P.margem || 0) / 100;   // margem (markup) sobre o custo do material
    let custo = 0;
    const custoM2 = (P.vidro[chave] || 0) * (1 + (P.corAdicional[p.vidro.cor] || 0) / 100);
    const precoM2 = custoM2 * mk;
    const m2 = folhas.reduce((s, f) => s + areaCobrada(f, R), 0) * qtd;
    const vNome = (D().VIDROS.find((v) => v.id === p.vidro.tipo) || {}).nome || "Vidro";
    const cNome = (D().CORES.find((c) => c.id === p.vidro.cor) || {}).nome || "";
    itens.push({ nome: `${vNome} ${p.vidro.esp} mm ${cNome.toLowerCase()}`, det: `${fmtNum(m2, 2)} m² × ${fmtR(precoM2)}`, valor: m2 * precoM2, tipo: "material", cat: "vidro", custo: m2 * custoM2, semPreco: !precoM2 });
    custo += m2 * custoM2;
    const kitCusto = P.kit[m.kit] || 0, kit = kitCusto * mk;
    if (m.kit !== "kitNenhum") custo += kitCusto * qtd;
    if (m.kit !== "kitNenhum") itens.push({ nome: "Kit de ferragens e perfis", det: `${qtd} × ${fmtR(kit)}`, valor: kit * qtd, tipo: "material", cat: "ferragem", custo: kitCusto * qtd, semPreco: !kit });
    if (p.puxador && p.puxador.tipo && p.puxador.tipo !== "nenhum") {
      const ppCusto = P.puxador[p.puxador.tipo] || 0, pp = ppCusto * mk;
      const nPux = folhas.filter((f) => f.tipo === "M" || f.tipo === "P").length || 1;
      custo += ppCusto * nPux * qtd;
      itens.push({ nome: ((n) => /^puxador/i.test(n) ? n : "Puxador " + n)((D().PUXADORES.find((x) => x.id === p.puxador.tipo) || {}).nome || "") + (p.puxador.cm ? " " + p.puxador.cm + " cm" : ""), det: `${nPux * qtd} × ${fmtR(pp)}`, valor: pp * nPux * qtd, tipo: "material", cat: "ferragem", custo: ppCusto * nPux * qtd, semPreco: !pp });
    }
    rold.forEach((r) => { const n = Math.max(0, r.qtd - 2) * qtd; if (r.roldana && r.roldana.preco && n) { custo += n * r.roldana.preco; itens.push({ nome: `Roldanas extra (folha ${r.folha})`, det: `${n} un`, valor: n * r.roldana.preco * mk, tipo: "material", cat: "ferragem", custo: n * r.roldana.preco }); } });
    const borda = p.borda || "lapidado";
    if ((m.tipo === "espelho" || m.tipo === "tampo" || m.tipo === "cantoneira") && borda !== "sem") {
      const pm = borda === "bisote" ? (P.bisoteMetro || 0) : (P.lapidacaoMetro || 0);
      const per = folhas.reduce((s, f) => s + f.perimetro, 0) * qtd;
      if (pm) { custo += per * pm; itens.push({ nome: borda === "bisote" ? "Bisotê nas bordas" : "Lapidação das bordas", det: `${fmtNum(per, 2)} m × ${fmtR(pm * mk)}`, valor: per * pm * mk, tipo: "material", cat: "acabamento", custo: per * pm }); }
    }
    (p.acessorios || []).forEach((x) => {
      const a = D().ACESSORIOS.find((y) => y.id === x.id); if (!a || !(x.qtd > 0)) return;
      const cu = (P.acessorio || {})[a.id] || 0, n = x.qtd * qtd;
      custo += cu * n;
      itens.push({ nome: a.nome, det: `${fmtNum(n, n % 1 ? 1 : 0)} ${a.un} × ${fmtR(cu * mk)}`, valor: cu * n * mk, tipo: "material", cat: "acessorio", custo: cu * n, semPreco: !cu });
    });
    const mo = m2 * (P.maoObraM2 || 0) + qtd * (P.maoObraPeca || 0);
    itens.push({ nome: "Mão de obra (medição e instalação)", det: P.maoObraPeca ? `${fmtNum(m2, 2)} m² + ${qtd} peça(s)` : `${fmtNum(m2, 2)} m²`, valor: mo, tipo: "mao", cat: "mao", custo: 0, semPreco: !mo });
    editaveis(itens, p);
    const total = itens.reduce((s, i) => s + i.valor, 0);
    const material = itens.filter((i) => i.tipo === "material").reduce((s, i) => s + i.valor, 0);
    return { itens, total, m2, material, mao: itens.filter((i) => i.tipo === "mao").reduce((s, i) => s + i.valor, 0), custo, lucro: total - custo };
  }

  // manutenção: serviços (preço cobrado) + peças de reposição (custo + margem) + serviço avulso
  function precoServico(s, aj) {
    const P = aj.precos, mk = 1 + (+P.margem || 0) / 100, itens = [];
    let custo = 0, mao = 0;
    Object.keys(s.itens || {}).forEach((id) => {
      const q = +s.itens[id] || 0, sv = D().SERVICOS.find((x) => x.id === id); if (!q || !sv) return;
      const v = (P.servico || {})[id] || 0; mao += v * q;
      itens.push({ nome: sv.nome, det: `${q} × ${fmtR(v)}`, valor: v * q, tipo: "mao", cat: "manutencao", custo: 0, semPreco: !v });
    });
    Object.keys(s.pecas || {}).forEach((id) => {
      const q = +s.pecas[id] || 0, a = D().ACESSORIOS.find((x) => x.id === id); if (!q || !a) return;
      const cu = (P.acessorio || {})[id] || 0; custo += cu * q;
      itens.push({ nome: a.nome, det: `${q} ${a.un} × ${fmtR(cu * mk)}`, valor: cu * q * mk, tipo: "material", cat: "reposicao", custo: cu * q, semPreco: !cu });
    });
    if (s.extraNome || +s.extraValor) { mao += +s.extraValor || 0; itens.push({ nome: s.extraNome || "Outro serviço", det: "", valor: +s.extraValor || 0, tipo: "mao", cat: "manutencao", custo: 0 }); }
    editaveis(itens, s);
    return { itens, total: itens.reduce((t, i) => t + i.valor, 0), custo, mao: itens.filter((i) => i.tipo === "mao").reduce((t, i) => t + i.valor, 0) };
  }
  // valores que o vidraceiro mudou à mão (por item) e itens a mais que ele colocou
  function editaveis(itens, obj) {
    const V = obj.valores || {};
    itens.forEach((i) => { i.chave = i.nome; i.calculado = i.valor; if (V[i.chave] != null && V[i.chave] !== "") { i.valor = +V[i.chave] || 0; i.editado = true; } });
    (obj.extras || []).forEach((x, k) => { if (x && (x.nome || +x.valor)) itens.push({ nome: x.nome || "Item a mais", det: "", valor: +x.valor || 0, tipo: "extra", cat: "extra", custo: 0, extra: k }); });
  }

  function totalOrcamento(o, aj) {
    const pecas = (o.pecas || []).map((p) => ({ p, c: calcular(p, aj) }));
    const servicos = (o.servicos || []).map((s) => ({ s, c: precoServico(s, aj) }));
    const extras = (o.extras || []).filter((x) => x && (x.nome || +x.valor));
    const sub = pecas.reduce((s, x) => s + x.c.precos.total, 0) + servicos.reduce((t, x) => t + x.c.total, 0) + extras.reduce((t, x) => t + (+x.valor || 0), 0);
    const desc = sub * ((+o.descontoPct || 0) / 100);
    const total = Math.max(0, sub - desc + (+o.frete || 0));
    const custo = pecas.reduce((s, x) => s + (x.c.precos.custo || 0), 0) + servicos.reduce((t, x) => t + x.c.custo, 0), mao = pecas.reduce((s, x) => s + (x.c.precos.mao || 0), 0) + servicos.reduce((t, x) => t + x.c.mao, 0);
    const imp = impostos(pecas, servicos, extras, sub, desc, aj);
    const totalFinal = imp.modo === "somar" ? total + imp.total : total;
    return { pecas, servicos, extras, sub, desc, frete: +o.frete || 0, total: totalFinal, semImposto: total, impostos: imp, custo, mao,
      lucro: sub - desc - custo - (imp.modo === "somar" ? 0 : imp.total), m2: pecas.reduce((s, x) => s + (x.c.areaVidro || 0), 0) };
  }
  // impostos: separa o que é material (mercadoria: ICMS) do que é serviço (mão de obra: ISS) e aplica o percentual do regime
  function impostos(pecas, servicos, extras, sub, desc, aj) {
    const I = aj.impostos || {}, pm = +I.material || 0, ps = +I.servico || 0;
    const ehMat = (i) => i.tipo === "material";
    let mat = 0, serv = 0;
    pecas.forEach((x) => x.c.precos.itens.forEach((i) => { if (ehMat(i)) mat += i.valor; else serv += i.valor; }));
    servicos.forEach((x) => x.c.itens.forEach((i) => { if (ehMat(i)) mat += i.valor; else serv += i.valor; }));
    extras.forEach((x) => { serv += +x.valor || 0; });
    const f = sub > 0 ? (sub - desc) / sub : 1;    // o desconto entra proporcional
    mat *= f; serv *= f;
    const vm = mat * pm / 100, vs = serv * ps / 100;
    return { regime: I.regime || "simples", modo: I.modo || "incluso", mostrar: I.mostrar === true, pm, ps, baseMat: mat, baseServ: serv, material: vm, servico: vs, total: vm + vs };
  }
  // para o dono: de cada coisa, quanto foi cobrado, o custo, o imposto e o lucro de verdade
  const CATS = [
    ["vidro", "Vidro"], ["ferragem", "Ferragens e kit (perfis, puxador, roldanas)"], ["acessorio", "Acessórios"], ["acabamento", "Lapidação / bisotê"],
    ["mao", "Mão de obra da instalação"], ["manutencao", "Serviços de manutenção"], ["reposicao", "Peças de reposição"], ["extra", "Itens a mais"]
  ];
  function resumoDono(t, aj) {
    const imp = t.impostos, f = t.sub > 0 ? (t.sub - t.desc) / t.sub : 1, soma = {};
    const add = (cat, valor, custo, mat) => { const s = soma[cat] = soma[cat] || { cobrado: 0, custo: 0, mat }; s.cobrado += valor * f; s.custo += custo || 0; };
    t.pecas.forEach((x) => x.c.precos.itens.forEach((i) => add(i.cat || (i.tipo === "material" ? "acessorio" : "mao"), i.valor, i.custo, i.tipo === "material")));
    t.servicos.forEach((x) => x.c.itens.forEach((i) => add(i.cat || (i.tipo === "material" ? "reposicao" : "manutencao"), i.valor, i.custo, i.tipo === "material")));
    t.extras.forEach((x) => add("extra", +x.valor || 0, 0, false));
    const linhas = CATS.filter(([k]) => soma[k] && (soma[k].cobrado || soma[k].custo)).map(([k, nome]) => {
      const s = soma[k], pct = s.mat ? imp.pm : imp.ps, imposto = s.cobrado * pct / 100;
      const lucro = s.cobrado - s.custo - (imp.modo === "somar" ? 0 : imposto);
      return { cat: k, nome, material: s.mat, cobrado: s.cobrado, custo: s.custo, pct, imposto, lucro, lucroPct: s.cobrado ? lucro / s.cobrado * 100 : 0 };
    });
    if (t.frete) linhas.push({ cat: "frete", nome: "Frete / deslocamento", material: false, cobrado: t.frete, custo: 0, pct: 0, imposto: 0, lucro: t.frete, lucroPct: 100 });
    const tot = linhas.reduce((a, l) => ({ cobrado: a.cobrado + l.cobrado, custo: a.custo + l.custo, imposto: a.imposto + l.imposto, lucro: a.lucro + l.lucro }), { cobrado: 0, custo: 0, imposto: 0, lucro: 0 });
    tot.lucroPct = tot.cobrado ? tot.lucro / tot.cobrado * 100 : 0;
    return { linhas, tot, impMaterial: linhas.filter((l) => l.material).reduce((a, l) => a + l.imposto, 0), impServico: linhas.filter((l) => !l.material).reduce((a, l) => a + l.imposto, 0) };
  }

  function fmtR(v) { return (v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
  function fmtNum(v, d) { return (v || 0).toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d }); }

  window.OV_CALC = { calcular, totalOrcamento, precoServico, resumoDono, modelo, padraoDaPeca, fmtR, fmtNum, r1 };
})();
