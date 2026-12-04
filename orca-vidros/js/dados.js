/* RMD Orça-Vidros — catálogo técnico e valores iniciais.
   Tudo aqui é só o PONTO DE PARTIDA: a vidraçaria muda em Ajustes e na Tabela de preços.
   Fontes das regras técnicas (dez/2026):
   - Peso: m² × espessura (mm) × 2,5 kg (densidade do vidro ~2.500 kg/m³).
   - Folgas do temperado (ORSE/SE, ES00119): entre móveis 2–4 mm; móvel/fixa 3–5 mm;
     móvel/piso 7–8 mm; entre fixas 2–3 mm; em caixilho 6 mm de cada lado.
   - Roldanas: carrinho duplo 1126 — o PAR aguenta vidros até 80 kg (Vidroeste, Metaltec, LDM);
     1126 DCP (trilho Stanley invertido) — até 40 kg por porta (Bogoni);
     sistema de porta pesada aparente — até 200 kg (Roll-it Duplex).
   - Transpasse mínimo de 50 mm em porta + painel fixo (ficha técnica de kit de correr).
   - Guarda-corpo: altura mínima 1.100 mm do piso acabado (ABNT NBR 14718).
   - Puxador 40 cm: 30 cm entre furos; puxador 20 cm: 15 cm entre furos (fichas de fabricantes). */
(function () {
  "use strict";

  // tipo: como a peça é calculada e desenhada (ver calc.js e desenho.js)
  // padrao: folhas da esquerda para a direita (F = fixa, M = móvel/de correr)
  const MODELOS = [
    // ---------------- BOX
    { id: "box-fm", grupo: "box", nome: "Box frontal 1 fixo + 1 de correr", tipo: "correr", padrao: "FM", kit: "kitBox", desconto: "box", A: 1900, L: 1200 },
    { id: "box-ffmm", grupo: "box", nome: "Box frontal 2 fixos + 2 de correr", tipo: "correr", padrao: "FMMF", kit: "kitBox", desconto: "box", A: 1900, L: 1800 },
    { id: "box-canto", grupo: "box", nome: "Box de canto (L)", tipo: "canto", padrao: "FM", kit: "kitBoxCanto", desconto: "box", A: 1900, L: 1000, L2: 900 },
    { id: "box-elegance", grupo: "box", nome: "Box Elegance (roldana aparente)", tipo: "correr", padrao: "FM", kit: "kitElegance", desconto: "elegance", aparente: true, A: 1900, L: 1200 },
    { id: "box-abrir", grupo: "box", nome: "Box de abrir (pivotante)", tipo: "pivotante", kit: "kitBoxAbrir", A: 1900, L: 800 },
    { id: "box-camarao", grupo: "box", nome: "Box articulado (camarão)", tipo: "camarao", folhas: 2, kit: "kitCamarao", A: 1900, L: 900 },
    // ---------------- JANELA
    { id: "jan-2", grupo: "janela", nome: "Janela de correr 2 folhas", tipo: "correr", padrao: "FM", kit: "kitJanela", desconto: "janela", A: 1000, L: 1200 },
    { id: "jan-4", grupo: "janela", nome: "Janela de correr 4 folhas", tipo: "correr", padrao: "FMMF", kit: "kitJanela4", desconto: "janela", A: 1000, L: 1500 },
    { id: "jan-maxim", grupo: "janela", nome: "Janela maxim-ar", tipo: "maxim", kit: "kitMaxim", caixilho: true, A: 600, L: 800 },
    { id: "jan-bascula", grupo: "janela", nome: "Janela basculante", tipo: "basculante", kit: "kitBasculante", caixilho: true, A: 600, L: 600 },
    { id: "jan-pivo", grupo: "janela", nome: "Janela pivotante", tipo: "pivotante", kit: "kitPivotante", A: 1200, L: 900 },
    { id: "jan-fixa", grupo: "janela", nome: "Janela fixa", tipo: "fixo", kit: "kitFixo", A: 1000, L: 1000 },
    // ---------------- PORTA
    { id: "porta-2", grupo: "porta", nome: "Porta de correr 2 folhas", tipo: "correr", padrao: "FM", kit: "kitPortaCorrer", desconto: "porta", A: 2100, L: 1600 },
    { id: "porta-4", grupo: "porta", nome: "Porta de correr 4 folhas", tipo: "correr", padrao: "FMMF", kit: "kitPortaCorrer4", desconto: "porta", A: 2100, L: 2800 },
    { id: "porta-pivo", grupo: "porta", nome: "Porta pivotante", tipo: "pivotante", kit: "kitPortaPivotante", A: 2100, L: 900 },
    { id: "porta-mola", grupo: "porta", nome: "Porta de abrir com mola de piso", tipo: "pivotante", kit: "kitPortaMola", A: 2100, L: 900 },
    { id: "porta-camarao", grupo: "porta", nome: "Porta camarão", tipo: "camarao", folhas: 4, kit: "kitCamarao", A: 2100, L: 2400 },
    { id: "porta-vitrine", grupo: "porta", nome: "Vitrine / fixo de fachada", tipo: "fixo", kit: "kitFixo", A: 2400, L: 1800 },
    // ---------------- OUTROS
    { id: "espelho", grupo: "outros", nome: "Espelho", tipo: "espelho", kit: "kitEspelho", A: 900, L: 600 },
    { id: "guarda", grupo: "outros", nome: "Guarda-corpo", tipo: "guarda", kit: "kitGuarda", A: 1100, L: 3000 },
    { id: "sacada", grupo: "outros", nome: "Fechamento de sacada (correr)", tipo: "correr", padrao: "MMMM", mm: true, kit: "kitSacada", desconto: "janela", A: 1200, L: 3000 },
    { id: "divisoria", grupo: "outros", nome: "Divisória de vidro fixa", tipo: "fixo", kit: "kitFixo", A: 2400, L: 2000, divisoes: 2 },
    { id: "tampo", grupo: "outros", nome: "Tampo de mesa", tipo: "tampo", kit: "kitNenhum", A: 800, L: 1400 },
    { id: "prateleira", grupo: "outros", nome: "Prateleira", tipo: "tampo", kit: "kitNenhum", A: 250, L: 800 }
  ];

  const GRUPOS = [
    { id: "box", nome: "Box" }, { id: "janela", nome: "Janela" },
    { id: "porta", nome: "Porta" }, { id: "outros", nome: "Espelho, guarda-corpo e outros" }
  ];

  const VIDROS = [
    { id: "temp", nome: "Temperado", esp: [6, 8, 10, 12] },
    { id: "lam", nome: "Laminado", esp: [6, 8, 10] },
    { id: "lamtemp", nome: "Laminado temperado", esp: [8, 10, 12, 16, 20] },
    { id: "comum", nome: "Comum (float)", esp: [3, 4, 5, 6] },
    { id: "espelho", nome: "Espelho", esp: [3, 4, 6] }
  ];
  const CORES = [
    { id: "incolor", nome: "Incolor", tinta: "#BFEFFF" }, { id: "verde", nome: "Verde", tinta: "#9FE3B8" },
    { id: "fume", nome: "Fumê", tinta: "#9AA3AE" }, { id: "bronze", nome: "Bronze", tinta: "#C9A27A" },
    { id: "jateado", nome: "Jateado", tinta: "#E4ECF2" }, { id: "prata", nome: "Prata (espelho)", tinta: "#D9DEE4" },
    { id: "refletivo", nome: "Refletivo", tinta: "#7F96B2" }
  ];
  const FERRAGEM = [
    { id: "preto", nome: "Preto", cor: "#111418" }, { id: "cromado", nome: "Cromado", cor: "#B9C2CC" },
    { id: "branco", nome: "Branco", cor: "#F3F5F7" }, { id: "fosco", nome: "Fosco", cor: "#8E969F" },
    { id: "dourado", nome: "Dourado", cor: "#C9A43A" }, { id: "bronze", nome: "Bronze", cor: "#7A5A3A" }
  ];

  // entreFuros em mm: só os que têm ficha conferida; o resto a vidraçaria completa.
  const PUXADORES = [
    { id: "nenhum", nome: "Sem puxador" },
    { id: "box1", nome: "Puxador de box tradicional (1 furo)", tamanhos: [{ cm: 0, entreFuros: null }] },
    { id: "tubH", nome: "Tubular H (duplo)", tamanhos: [{ cm: 20, entreFuros: 150 }, { cm: 30, entreFuros: null }, { cm: 40, entreFuros: 300 }, { cm: 60, entreFuros: null }, { cm: 100, entreFuros: null }] },
    { id: "tubS", nome: "Tubular simples", tamanhos: [{ cm: 20, entreFuros: 150 }, { cm: 30, entreFuros: null }, { cm: 40, entreFuros: 300 }] },
    { id: "chata", nome: "Barra chata", tamanhos: [{ cm: 30, entreFuros: null }, { cm: 40, entreFuros: 300 }, { cm: 60, entreFuros: null }] },
    { id: "alcaU", nome: "Alça em U", tamanhos: [{ cm: 40, entreFuros: null }, { cm: 60, entreFuros: null }] },
    { id: "concha", nome: "Concha de transpasse", tamanhos: [{ cm: 0, entreFuros: null }] },
    { id: "botao", nome: "Botão / bola", tamanhos: [{ cm: 0, entreFuros: null }] },
    { id: "janela", nome: "Puxador de janela", tamanhos: [{ cm: 0, entreFuros: null }] }
  ];

  const AJUSTES_INICIAIS = {
    versao: 1,
    tema: "escuro",
    empresa: { nome: "Minha Vidraçaria", slogan: "Vidros temperados, box, espelhos e esquadrias", fone: "", email: "", instagram: "", endereco: "", cidade: "Aracaju · SE", doc: "", logo: "", foneTempera: "" },
    regras: {
      transpasse: 50,           // mm, sobreposição entre folha fixa e de correr
      desconto: { box: 45, elegance: 30, janela: 40, porta: 45 },  // mm tirados da altura do vão (depende do kit: confira o seu)
      folgaLateral: 4,          // mm, porta/box de abrir até a parede (ORSE: 3 a 5)
      folgaPiso: 8,             // mm (ORSE: 7 a 8)
      folgaTopo: 4,             // mm
      folgaFixas: 3,            // mm (ORSE: 2 a 3)
      folgaCaixilho: 6,         // mm de cada lado (ORSE)
      folgaCamarao: 3,          // mm entre folhas articuladas (ORSE móveis: 2 a 4)
      guardaPainelMax: 1200,    // mm, largura máxima de cada painel
      guardaVao: 15,            // mm entre painéis
      fatorSeguranca: 1.2,      // margem sobre o peso para escolher roldanas
      arredondaCobranca: 0,     // mm: 0 = cobra a medida exata
      minimoPeca: 0             // m² mínimo cobrado por peça (0 = desligado)
    },
    roldanas: [
      { id: "r1126dcp", nome: "Roldana dupla 1126 DCP (trilho Stanley invertido)", parKg: 40, preco: 12, fonte: "Bogoni: até 40 kg por porta" },
      { id: "r1126", nome: "Carrinho duplo 1126 (côncava / meia-cana)", parKg: 80, preco: 20, fonte: "Vidroeste, Metaltec, LDM: o par aguenta até 80 kg" },
      { id: "rpesada", nome: "Sistema para porta pesada (aparente)", parKg: 200, preco: 120, fonte: "Roll-it Duplex: até 200 kg" },
      { id: "r1125", nome: "Roldana simples 1125", parKg: null, preco: 10, fonte: "Sem ficha de carga: preencha com a do seu fornecedor" }
    ],
    // Valores de CUSTO (o que a vidraçaria paga à têmpera / distribuidora), levantados em dezembro de 2026
    // a partir de preços de varejo de Aracaju e do Brasil. São um ponto de partida: cada vidraçaria troca pelos seus.
    // O preço de venda = custo + margem (markup) sobre o material + mão de obra.
    precos: {
      exemplo: true,
      base: 2,
      margem: 70,        // % somado ao custo do material (vidro, kit, puxador, roldana, lapidação)
      vidro: {   // R$ por m² de custo, chave "tipo-espessura"
        "temp-6": 110, "temp-8": 130, "temp-10": 190, "temp-12": 290,
        "lam-6": 160, "lam-8": 190, "lam-10": 230, "lamtemp-8": 300, "lamtemp-10": 360, "lamtemp-12": 430, "lamtemp-16": 560, "lamtemp-20": 700,
        "comum-3": 45, "comum-4": 60, "comum-5": 75, "comum-6": 90, "espelho-3": 110, "espelho-4": 140, "espelho-6": 210
      },
      corAdicional: { incolor: 0, verde: 10, fume: 15, bronze: 15, jateado: 25, prata: 0, refletivo: 35 }, // % a mais no m²
      kit: {     // R$ de custo por conjunto (perfis + acessórios)
        kitBox: 230, kitBoxCanto: 280, kitElegance: 380, kitBoxAbrir: 150, kitCamarao: 420, kitJanela: 160, kitJanela4: 240,
        kitMaxim: 140, kitBasculante: 110, kitPivotante: 160, kitFixo: 60, kitPortaCorrer: 280, kitPortaCorrer4: 420,
        kitPortaPivotante: 260, kitPortaMola: 650, kitEspelho: 25, kitGuarda: 200, kitSacada: 600, kitNenhum: 0
      },
      puxador: { box1: 25, tubH: 90, tubS: 55, chata: 70, alcaU: 60, concha: 15, botao: 15, janela: 12, nenhum: 0 },
      maoObraM2: 80,     // R$ por m² de vidro (medição, transporte e instalação)
      maoObraPeca: 30,   // R$ fixo por peça (silicone, parafusos, deslocamento)
      lapidacaoMetro: 12, // R$ de custo por metro de borda (espelho, tampo)
      siliconeTubo: 0
    },
    condicoes: { validade: 7, pagamento: "Pix, dinheiro ou cartão", garantia: "1 ano na ferragem e instalação", prazo: "Até 10 dias úteis após a medição" },
    dev: { senhaHash: "", nomeApp: "Orça-Vidros", grupos: { box: true, janela: true, porta: true, outros: true }, modulos: { tempera: true, clientes: true, precos: true, voz: true } }
  };

  window.OV_DADOS = { MODELOS, GRUPOS, VIDROS, CORES, FERRAGEM, PUXADORES, AJUSTES_INICIAIS };
})();
