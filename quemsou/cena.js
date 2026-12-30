/* RMD Quem Sou Eu? — teatro de sombras: tela iluminada e silhuetas. 30/12/2026. */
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
  // ---------------- silhuetas (corpo comum + o que cada tipo carrega)
  const corpo = '<path d="M150 96Q150 44 200 44Q250 44 250 96Q268 116 262 150Q300 180 306 260L330 470H92L112 260Q112 182 140 152Q134 118 150 96Z"/>', barba = '<path d="M168 118Q176 190 200 206Q226 190 234 118Z"/>', braco = '<path d="M288 214Q340 214 372 176L388 196Q350 252 296 258Z"/><circle cx="380" cy="182" r="16"/>', veu = '<path d="M138 104Q134 32 200 32Q266 32 262 104Q276 190 304 250H96Q124 190 138 104Z"/>', coroa = '<path d="M146 62L140 6L170 32L200 -4L230 32L260 6L254 62Z"/>';
  const S = {
    misterio: '<path d="M200 26Q276 26 280 120Q330 170 336 280L352 470H48L64 280Q70 170 120 120Q124 26 200 26Z"/><path class="int" d="M160 178Q160 128 202 128Q246 128 246 170Q246 200 206 222V252M206 290V292" fill="none" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>',
    homem: corpo + barba + braco,
    cajado: corpo + barba + braco + '<path d="M366 80Q346 38 380 26Q414 22 414 54L396 58Q398 42 384 44Q370 48 384 76L402 472H384Z"/>',
    profeta: corpo + barba + braco + '<rect x="340" y="118" width="84" height="104" rx="6"/><rect x="330" y="106" width="104" height="22" rx="11"/><rect x="330" y="212" width="104" height="22" rx="11"/>',
    rei: corpo + barba + braco + coroa + '<path d="M372 60H390V470H372Z"/><circle cx="381" cy="52" r="22"/>',
    mulher: corpo + veu, rainha: corpo + veu + '<path d="M150 46L144 -4L172 20L200 -14L228 20L256 -4L250 46Z"/>',
    guerreiro: corpo + braco + '<path d="M146 86Q146 28 200 28Q254 28 254 86L262 122H236V92H164V122H138Z"/><path d="M192 30Q196 -12 250 -4Q226 8 212 32Z"/><path d="M372 30H386V470H372ZM379 -30L400 36H358Z"/><circle cx="104" cy="290" r="78"/>',
    pescador: corpo + barba + braco + '<g fill="none" stroke-width="7"><path d="M384 186Q470 250 456 420Q400 460 330 420Q330 260 376 190M384 186Q420 300 396 440M344 300Q400 330 464 300M334 370Q400 400 464 366"/></g>'
  };
  const sombra = (t) => `<svg class="sombra" viewBox="${t === "misterio" ? "-35 -40 470 510" : t === "mulher" || t === "rainha" ? "-36 -40 470 510" : "20 -40 470 510"}" aria-hidden="true">${S[t] || S.homem}</svg>`;
  const desenho = `<div class="telinha caixa-svg">${sombra("misterio")}</div>`;
  const cena = document.createElement("div"); cena.id = "cena"; cena.setAttribute("aria-hidden", "true"); cena.innerHTML = '<i></i>'; document.body.prepend(cena);
  window.CENA = { pessoa, sombra, desenho, segredo: "", cores: ["#FBB13C", "#FFE9A0", "#C75A12", "#fff", "#8A3A14"] };
})();
