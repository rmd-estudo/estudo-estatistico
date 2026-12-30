/* RMD Verdade ou Invenção? — cenário dos anos 70: dois lados e arcos coloridos. 30/12/2026. */
(function () {
  "use strict";
  // ---------------- a turma: cada nome ganha sempre o mesmo rosto
  const LONGO = /(a|ã)$|^(raquel|ester|esther|rute|ruth|isabel|isabelle|izabel|miriam|mirian|beatriz|alice|elisabete|elizabete|elizabeth|carol|abigail|noemi|liz|lis|jaqueline|aline|rose|ingrid|karen|thais|taís|thaís|laís|lais|gleice|cleide|neide|marlene|irene|solange|simone|viviane|cristiane|adriane|daiane|tatiane|denise|elaine|rosane|eliane|gisele|michele|michelle|suelen|evelyn|yasmin|jasmim|kelly|nicole|sophie|marli|sueli|iris|inês|ines|lourdes|socorro|carmem|carmen|gabi|bel|mel)$/, CURTO = /^(luca|joshua|josua|noa|jonata|garcia)$/;
  function pessoa(nome, cor, liso) {
    const n = String(nome || "?").trim().toLowerCase().split(/\s+/)[0]; let h = 7; for (const c of String(nome || "?").toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const P = ["#E8B184", "#D9A074", "#C98A5C", "#F2C6A0", "#A8704A", "#8D5A3A"][h % 6], K = ["#3A1F12", "#1E120C", "#5A2F16", "#7A3B1A", "#2A1A14"][(h >>> 4) % 5], R = ["#2F7BE8", "#19A974", "#F08A1D", "#E8429A", "#7B3FF2", "#D4262F", "#13A3B5"][(h >>> 8) % 7];
    const longo = LONGO.test(n) && !CURTO.test(n), cab = longo ? ["M18 100Q8 20 56 20Q104 20 94 100L82 94Q92 48 56 46Q20 48 30 94Z", "M16 92Q4 60 22 40Q30 18 56 18Q84 18 92 42Q108 62 96 92Q86 96 84 84Q92 50 56 46Q20 50 28 84Q26 96 16 92Z"][(h >>> 11) % 2] : ["M20 60Q18 22 56 22Q94 22 92 60Q76 42 56 44Q36 42 20 60Z", "M20 56Q14 26 44 24Q40 10 60 16Q94 18 92 56Q70 36 20 56Z", "M20 58Q12 34 30 28Q40 12 56 20Q74 10 84 28Q100 36 92 58Q82 44 56 42Q30 44 20 58Z"][(h >>> 11) % 3];
    const L = cor || "#3A1408", w = liso || 5;
    return `<svg class="pessoa" viewBox="-4 6 120 150" aria-hidden="true"><path d="M4 160Q4 100 56 100Q108 100 108 160Z" fill="${R}" stroke="${L}" stroke-width="${w}"/><circle cx="56" cy="66" r="36" fill="${P}" stroke="${L}" stroke-width="${w}"/><g fill="#1B0F0A"><circle cx="44" cy="67" r="4.5"/><circle cx="68" cy="67" r="4.5"/></g><path d="M44 80Q56 91 68 80" fill="none" stroke="#1B0F0A" stroke-width="4" stroke-linecap="round"/><path d="${cab}" fill="${K}" stroke="${L}" stroke-width="${w}" stroke-linejoin="round"/></svg>`;
  }
  const V = ["#0E5A52", "#1F8578", "#6CBFA8", "#D9E8C0", "#0E5A52"], I = ["#A8321C", "#D9541E", "#F2912B", "#F9CC5C", "#A8321C"];
  const arcos = (cs, cx, cy, R, p) => cs.map((c, k) => `<circle cx="${cx}" cy="${cy}" r="${R - k * p}" fill="${c}"/>`).join("");
  const desenho = `<svg class="caixa-svg" viewBox="0 0 320 250" role="img" aria-label="Um arco verde com certo e um arco laranja com errado"><defs><clipPath id="me"><rect width="158" height="250"/></clipPath><clipPath id="md"><rect x="162" width="158" height="250"/></clipPath></defs><g clip-path="url(#me)">${arcos(V, 158, 150, 146, 23)}</g><g clip-path="url(#md)">${arcos(I, 162, 150, 146, 23)}</g><g fill="none" stroke="#FFF8E6" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"><path d="M104 152L122 170L148 130"/><path d="M178 132L210 168M210 132L178 168"/></g></svg>`;
  const cena = document.createElement("div"); cena.id = "cena"; cena.setAttribute("aria-hidden", "true"); cena.innerHTML = `<svg class="av" viewBox="0 0 500 500" preserveAspectRatio="xMinYMax meet">${arcos(V, 0, 500, 480, 74)}</svg><svg class="ai" viewBox="0 0 500 500" preserveAspectRatio="xMaxYMax meet">${arcos(I, 500, 500, 480, 74)}</svg>`; document.body.prepend(cena);
  const arco = (v) => `<svg viewBox="0 0 390 318" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${v ? arcos(V, 195, 330, 330, 62) : arcos(I, 195, -12, 330, 62)}</svg>`;
  window.CENA = { pessoa, desenho, arco, segredo: "", cores: ["#1F8578", "#D9541E", "#F9CC5C", "#6CBFA8", "#fff"] };
})();
