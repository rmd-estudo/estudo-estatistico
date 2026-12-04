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
    const L = +p.L || 0, A = +p.A || 0, qtd = Math.max(1, +p.qtd || 1);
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
    } else { // espelho, tampo, prateleira
      folhas = [{ rotulo: m.tipo === "espelho" ? "Espelho" : m.nome, tipo: m.tipo === "espelho" ? "E" : "T", w: mm(L), h: mm(A), x: 0, y: 0 }];
      formulas.push(`Medida exata: ${L} × ${A} mm`);
    }

    // área e peso por folha
    folhas.forEach((f) => {
      f.area = (f.w / 1000) * (f.h / 1000);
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

    return { m, folhas, cortes, areaVidro, pesoTotal, roldanas: rold, alertas, formulas, precos: precificar(p, m, folhas, qtd, aj, rold) };
  }

  function areaCobrada(f, R) {
    let w = f.w, h = f.h;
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
    itens.push({ nome: `${vNome} ${p.vidro.esp} mm ${cNome.toLowerCase()}`, det: `${fmtNum(m2, 2)} m² × ${fmtR(precoM2)}`, valor: m2 * precoM2, tipo: "material", semPreco: !precoM2 });
    custo += m2 * custoM2;
    const kitCusto = P.kit[m.kit] || 0, kit = kitCusto * mk;
    if (m.kit !== "kitNenhum") custo += kitCusto * qtd;
    if (m.kit !== "kitNenhum") itens.push({ nome: "Kit de ferragens e perfis", det: `${qtd} × ${fmtR(kit)}`, valor: kit * qtd, tipo: "material", semPreco: !kit });
    if (p.puxador && p.puxador.tipo && p.puxador.tipo !== "nenhum") {
      const ppCusto = P.puxador[p.puxador.tipo] || 0, pp = ppCusto * mk;
      const nPux = folhas.filter((f) => f.tipo === "M" || f.tipo === "P").length || 1;
      custo += ppCusto * nPux * qtd;
      itens.push({ nome: "Puxador " + ((D().PUXADORES.find((x) => x.id === p.puxador.tipo) || {}).nome || "") + (p.puxador.cm ? " " + p.puxador.cm + " cm" : ""), det: `${nPux * qtd} × ${fmtR(pp)}`, valor: pp * nPux * qtd, tipo: "material", semPreco: !pp });
    }
    rold.forEach((r) => { const n = Math.max(0, r.qtd - 2) * qtd; if (r.roldana && r.roldana.preco && n) { custo += n * r.roldana.preco; itens.push({ nome: `Roldanas extra (folha ${r.folha})`, det: `${n} un`, valor: n * r.roldana.preco * mk, tipo: "material" }); } });
    if ((m.tipo === "espelho" || m.tipo === "tampo") && P.lapidacaoMetro) {
      const per = folhas.reduce((s, f) => s + 2 * (f.w + f.h) / 1000, 0) * qtd;
      custo += per * P.lapidacaoMetro;
      itens.push({ nome: "Lapidação das bordas", det: `${fmtNum(per, 2)} m × ${fmtR(P.lapidacaoMetro * mk)}`, valor: per * P.lapidacaoMetro * mk, tipo: "material" });
    }
    const mo = m2 * (P.maoObraM2 || 0) + qtd * (P.maoObraPeca || 0);
    itens.push({ nome: "Mão de obra (medição e instalação)", det: P.maoObraPeca ? `${fmtNum(m2, 2)} m² + ${qtd} peça(s)` : `${fmtNum(m2, 2)} m²`, valor: mo, tipo: "mao", semPreco: !mo });
    const total = itens.reduce((s, i) => s + i.valor, 0);
    const material = itens.filter((i) => i.tipo === "material").reduce((s, i) => s + i.valor, 0);
    return { itens, total, m2, material, mao: mo, custo, lucro: material - custo };
  }

  function totalOrcamento(o, aj) {
    const pecas = (o.pecas || []).map((p) => ({ p, c: calcular(p, aj) }));
    const sub = pecas.reduce((s, x) => s + x.c.precos.total, 0);
    const desc = sub * ((+o.descontoPct || 0) / 100);
    const total = Math.max(0, sub - desc + (+o.frete || 0));
    const custo = pecas.reduce((s, x) => s + (x.c.precos.custo || 0), 0), mao = pecas.reduce((s, x) => s + (x.c.precos.mao || 0), 0);
    return { pecas, sub, desc, frete: +o.frete || 0, total, custo, mao, lucro: sub - desc - custo, m2: pecas.reduce((s, x) => s + (x.c.areaVidro || 0), 0) };
  }

  function fmtR(v) { return (v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
  function fmtNum(v, d) { return (v || 0).toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d }); }

  window.OV_CALC = { calcular, totalOrcamento, modelo, padraoDaPeca, fmtR, fmtNum, r1 };
})();
