/* RMD Arca de Noé — cenário: tempestade, mar que sobe, arcas das equipes e os bichos. 30/12/2026. */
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
  // ---------------- os bichos (centro em 0,0, uns 40 de largura)
  const o = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`, olhos = (y, d, c) => o(-d, y, 2.3, c || "#2A1812") + o(d, y, 2.3, c || "#2A1812"), riso = (y) => `<path d="M-5 ${y}Q0 ${y + 4} 5 ${y}" stroke="#2A1812" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  const B = {
    leao: o(0, 0, 19, "#C4601C") + o(0, 0, 13, "#F6B64A") + olhos(-2, 5) + riso(5),
    girafa: `<path d="M-6 26V-18H7V26Z" fill="#F2BE4B"/><ellipse cx="4" cy="-24" rx="13" ry="10" fill="#F2BE4B"/><circle cx="6" cy="-26" r="2.2" fill="#2A1812"/><path d="M-3 -34V-41M5 -34V-41" stroke="#8A5A1C" stroke-width="3" stroke-linecap="round"/><g fill="#B4701F"><circle cx="0" cy="-6" r="3.5"/><circle cx="3" cy="7" r="3.5"/></g>`,
    elefante: o(0, 0, 18, "#8FA0B8") + '<ellipse cx="-19" cy="-2" rx="10" ry="14" fill="#B4C2D4"/><ellipse cx="19" cy="-2" rx="10" ry="14" fill="#B4C2D4"/><path d="M0 4Q0 20 11 20" stroke="#7C8DA6" stroke-width="8" fill="none" stroke-linecap="round"/>' + olhos(-4, 6),
    ovelha: o(0, 0, 17, "#FFFDF5") + o(-13, -7, 9, "#FFFDF5") + o(13, -7, 9, "#FFFDF5") + '<ellipse cx="0" cy="3" rx="10" ry="11" fill="#3B3340"/>' + olhos(1, 4, "#fff"),
    macaco: o(-17, -1, 8, "#8A4F26") + o(17, -1, 8, "#8A4F26") + o(0, 0, 17, "#8A4F26") + '<path d="M-12 -2Q-12 -11 -5 -11Q0 -11 0 -7Q0 -11 5 -11Q12 -11 12 -2Q14 12 0 13Q-14 12 -12 -2Z" fill="#F0C391"/>' + olhos(-3, 5) + riso(5),
    zebra: '<path d="M-14 -16L-9 -26L-4 -16ZM14 -16L9 -26L4 -16Z" fill="#222"/><path d="M-15 -6Q-15 -20 0 -20Q15 -20 15 -6Q14 8 9 17Q0 22 -9 17Q-14 8 -15 -6Z" fill="#fff"/><path d="M-3 -20L0 -8L3 -20ZM-15 -8L-7 -5L-15 -2ZM15 -8L7 -5L15 -2ZM-13 4L-7 5L-11 10ZM13 4L7 5L11 10Z" fill="#222"/><ellipse cx="0" cy="14" rx="9" ry="6" fill="#4A4450"/>' + olhos(-4, 6),
    coelho: '<ellipse cx="-7" cy="-20" rx="5.5" ry="15" fill="#E9DDF2"/><ellipse cx="7" cy="-20" rx="5.5" ry="15" fill="#E9DDF2"/><ellipse cx="-7" cy="-19" rx="2.4" ry="10" fill="#F29AB8"/><ellipse cx="7" cy="-19" rx="2.4" ry="10" fill="#F29AB8"/>' + o(0, 2, 16, "#E9DDF2") + olhos(-1, 6) + o(0, 5, 2.6, "#E0608A") + riso(9),
    urso: o(-12, -13, 7, "#6B3F22") + o(12, -13, 7, "#6B3F22") + o(0, 0, 18, "#6B3F22") + '<ellipse cx="0" cy="6" rx="9" ry="7" fill="#D9A878"/>' + olhos(-4, 6, "#fff") + o(0, 3, 3, "#2A1812"),
    pinguim: '<ellipse cx="0" cy="0" rx="16" ry="20" fill="#24344F"/><ellipse cx="0" cy="4" rx="11" ry="15" fill="#fff"/>' + olhos(-6, 5) + '<path d="M-5 -1H5L0 6Z" fill="#F08A1D"/>',
    porco: '<path d="M-16 -8L-13 -21L-3 -14ZM16 -8L13 -21L3 -14Z" fill="#E87FA0"/>' + o(0, 0, 17, "#F7A8C0") + '<ellipse cx="0" cy="5" rx="8" ry="6" fill="#E87FA0"/>' + o(-3, 5, 1.8, "#7A2A45") + o(3, 5, 1.8, "#7A2A45") + olhos(-5, 7),
    pomba: '<path d="M-20 -2Q-8 -2 -4 6Q0 -16 16 -20Q12 -6 16 0Q22 -6 26 0L20 4Q16 18 0 18Q-14 16 -20 -2Z" fill="#fff"/><circle cx="19" cy="0" r="1.8" fill="#2A1812"/><path d="M25 0L31 3L25 5Z" fill="#F08A1D"/>',
    iris: ["#E8443A", "#F9A03F", "#FFE14A", "#3CB371", "#3A7BD5"].map((c, i) => `<path d="M${-20 + i * 3.6} 10A${20 - i * 3.6} ${20 - i * 3.6} 0 0 1 ${20 - i * 3.6} 10" fill="none" stroke="${c}" stroke-width="3.8"/>`).join("") + o(-15, 12, 6, "#fff") + o(15, 12, 6, "#fff")
  };
  const FILA = [["leao", "Leões"], ["girafa", "Girafas"], ["elefante", "Elefantes"], ["macaco", "Macacos"], ["ovelha", "Ovelhas"], ["zebra", "Zebras"], ["urso", "Ursos"], ["coelho", "Coelhos"], ["pinguim", "Pinguins"], ["porco", "Porquinhos"]];
  const EQUIPES = [{ nome: "Leões de Judá", os: "Os Leões de Judá venceram!", ic: "leao", cor: "#F2B632" }, { nome: "Pombinhas", os: "As Pombinhas venceram!", ic: "pomba", cor: "#3A7BD5" }, { nome: "Arco-íris", os: "A equipe Arco-íris venceu!", ic: "iris", cor: "#17324A" }, { nome: "Cordeirinhos", os: "Os Cordeirinhos venceram!", ic: "ovelha", cor: "#E8618C" }];
  const bicho = (k, x, y, s, cls) => `<g transform="translate(${x} ${y}) scale(${s || 1})"><g class="${cls || ""}">${B[k]}</g></g>`;
  const brasao = (i) => `<svg class="brasao" viewBox="-34 -34 68 68" aria-hidden="true"><circle r="32" fill="${EQUIPES[i].cor}" stroke="#fff" stroke-width="4"/>${B[EQUIPES[i].ic]}</svg>`;
  // a arca mostra os 5 últimos casais: dois no convés e três nas janelas do casco
  function arca(i, casais, novos) {
    const l = []; for (let k = Math.max(0, casais - 5); k < casais; k++) l.push([k % 5, FILA[(k + i * 3) % FILA.length][0], k >= casais - (novos || 0)]);
    const par = (n, k, x, y, s, d) => bicho(k, x - d, y, s, n ? "novo" : "") + bicho(k, x + d, y, s, n ? "novo n2" : "");
    const conves = l.filter((q) => q[0] < 2).map(([p, k, n]) => par(n, k, p ? 88 : -88, -16, 1, 20)).join(""), jan = l.filter((q) => q[0] > 1).map(([p, k, n]) => `<g clip-path="url(#jan)" transform="translate(${(p - 3) * 66} 38)">${par(n, k, 0, 3, .66, 13)}</g>`).join("");
    return `<svg class="arca" viewBox="-150 -152 300 240" role="img" aria-label="Arca da equipe ${EQUIPES[i].nome}, com ${casais} ${casais === 1 ? "casal" : "casais"} de bichos"><defs><clipPath id="jan"><rect x="-27" y="-17" width="54" height="34" rx="17"/></clipPath></defs>
      <path d="M0 -92V-148" stroke="#5B2A10" stroke-width="6" stroke-linecap="round"/><path d="M3 -148H62L50 -127L62 -106H3Z" fill="${EQUIPES[i].cor}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>${bicho(EQUIPES[i].ic, 26, -127, .78)}
      ${conves}<rect x="-46" y="-58" width="92" height="62" fill="#E0954E"/><path d="M-46 -38H46M-46 -18H46" stroke="#C57A36" stroke-width="4"/><path d="M-62 -54L0 -98L62 -54Z" fill="#7A3A16"/><rect x="-18" y="-40" width="36" height="44" rx="6" fill="#5B2A10"/>
      <path d="M-134 0H134Q124 74 74 86H-74Q-124 74 -134 0Z" fill="#B8672E"/><path d="M-134 0H134L132 13H-132Z" fill="#D98645"/><path d="M-112 60H112" stroke="#8A4519" stroke-width="5"/>${[-66, 0, 66].map((x) => `<rect x="${x - 30}" y="18" width="60" height="40" rx="20" fill="#8A4519"/><rect x="${x - 27}" y="21" width="54" height="34" rx="17" fill="#FFE9B8"/>`).join("")}${jan}</svg>`;
  }
  const onda = (c, y) => `<svg viewBox="0 0 1600 260" preserveAspectRatio="none" aria-hidden="true"><path d="M0 ${y}${Array.from({ length: 10 }, (_, k) => `Q${k * 160 + 40} ${y - 24} ${k * 160 + 80} ${y}T${k * 160 + 160} ${y}`).join("")}V260H0Z" fill="${c}"/></svg>`;
  const nuvem = '<svg viewBox="-50 -84 230 134" aria-hidden="true"><g fill="currentColor"><circle r="46"/><circle cx="58" cy="-20" r="60"/><circle cx="130" r="46"/><rect width="130" height="46"/></g></svg>';
  const arcoiris = `<svg class="arco" viewBox="0 0 1200 620" aria-hidden="true">${["#E8443A", "#F9A03F", "#FFE14A", "#3CB371", "#3A7BD5", "#7A4FC2"].map((c, i) => `<circle cx="600" cy="620" r="${590 - i * 26}" fill="none" stroke="${c}" stroke-width="27"/>`).join("")}</svg>`;
  const cena = document.createElement("div"); cena.id = "cena"; cena.setAttribute("aria-hidden", "true");
  cena.innerHTML = `<div class="sol"></div>${arcoiris}<div class="nuvens">${nuvem.repeat(5)}</div><div class="chuva"></div><div class="mar">${onda("var(--mar1)", 40)}${onda("var(--mar2)", 40)}${onda("var(--mar3)", 40)}</div>`; document.body.prepend(cena);
  const desenho = arca(0, 5, 0).replace('class="arca"', 'class="arca caixa-svg"');
  window.CENA = { pessoa, arca, brasao, bicho, EQUIPES, FILA, desenho, segredo: "", cores: ["#E8443A", "#FFC94A", "#3CB371", "#3A7BD5", "#fff"] };
})();
