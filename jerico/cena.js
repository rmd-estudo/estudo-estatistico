/* RMD Muralhas de Jericó — cenário em pixels: pôr do sol, muro de blocos e a turma tocando trombeta. 30/12/2026. */
(function () {
  "use strict";
  const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  // ---------------- a turma: boneco de pixel com trombeta; a mesma pessoa tem sempre as mesmas cores
  const M = ["..kkkk.....", ".kkkkkk..yy", ".kssss..yyy", ".ssesesyyyy", ".sssssyyy.y", "..sss....yy", ".wwwww.....", "wwwwwwss...", "wwwwww.....", "wbbbbw.....", "wwwwww.....", "wwwwww.....", ".ww.ww.....", ".nn.nn....."];
  function pessoa(nome) {
    let h = 7; for (const c of String(nome || "?").toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const C = { k: ["#5A2F16", "#2A1A14", "#7A3B1A", "#1E120C"][h % 4], s: ["#E8B184", "#A8704A", "#C98A5C", "#F2C6A0", "#8D5A3A"][(h >>> 3) % 5], e: "#111", y: "#FFE14A", w: ["#FFFFFF", "#8FE3FF", "#FFB3CF", "#B6F0A8", "#FFD27A", "#D9C2FF"][(h >>> 6) % 6], b: ["#D8432F", "#2467B8", "#1F7F4C", "#7A3FA8"][(h >>> 9) % 4], n: "#5B2A10" };
    return `<svg class="pessoa" viewBox="0 0 11 14" shape-rendering="crispEdges" aria-hidden="true">${M.map((l, y) => [...l].map((c, x) => c === "." ? "" : r(x, y, 1.02, 1.02, C[c])).join("")).join("")}</svg>`;
  }
  // ---------------- o muro: 198 blocos; a força do muro diz quantos ainda estão de pé (os de cima caem primeiro)
  const COL = 33, LIN = 6, TOT = COL * LIN, ordem = []; { let z = 11; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647; const v = []; for (let l = 0; l < LIN; l++) for (let c = 0; c < COL; c++) v.push([l * 1.15 + rnd() * 2.6, l * COL + c]); v.sort((a, b) => a[0] - b[0]).forEach((x) => ordem.push(x[1])); }
  function muro(forca, dano) {
    const caidos = Math.round(TOT * (100 - forca) / 100), antes = Math.round(TOT * (100 - Math.min(100, forca + (dano || 0))) / 100), est = {}; ordem.slice(0, antes).forEach((i) => { est[i] = 1; }); ordem.slice(antes, caidos).forEach((i) => { est[i] = 2; });
    // a cidade atrás do muro (vai até o chão, para aparecer quando os blocos caem)
    let s = [[90, 18, 60, "#7A4820"], [250, 6, 44, "#8A5426"], [420, 14, 70, "#7A4820"], [512, 0, 50, "#8A5426"], [700, 12, 56, "#7A4820"], [860, 4, 46, "#8A5426"], [980, 20, 52, "#7A4820"]].map(([x, y, w, c]) => r(x, y, w, 160 - y, c) + r(x + 6, y - 6, 8, 6, c) + r(x + w - 14, y - 6, 8, 6, c) + r(x + 10, y + 14, 9, 12, "#FFC85A") + r(x + w - 20, y + 44, 9, 12, "#FFC85A") + r(x + 10, y + 78, 9, 12, "#4A2A10")).join("");
    for (let l = 0; l < LIN; l++) for (let c = 0; c < COL; c++) { const i = l * COL + c; if (est[i] === 1) continue; const x = c * 32 - (l % 2 ? 16 : 0), y = 40 + l * 20, cor = ["#C98F52", "#B87C42", "#D9A264"][(c * 5 + l * 3) % 3]; s += `<g ${est[i] ? `class="cai" style="animation-delay:${(i * 37 % 13) * 60}ms"` : ""}>${r(x, y, 30, 18, cor)}${r(x, y, 30, 3, "#EBC083")}${r(x + 26, y + 3, 4, 15, "#8A5426")}</g>`; }
    return `<svg class="muro" viewBox="0 -8 1040 168" shape-rendering="crispEdges" role="img" aria-label="Muralha de Jericó com ${forca} por cento de pé">${s}</svg>`;
  }
  const barra = (forca, dano) => `<div class="vida" role="img" aria-label="Força do muro: ${forca} por cento"><span>MURO</span><div><i class="perdeu" style="width:${Math.min(100, forca + (dano || 0))}%"></i><i style="width:${forca}%"></i></div><b>${forca}%</b></div>`;
  const desenho = `<div class="mini-jerico">${muro(62, 0)}<div class="tropa">${["Ana", "João", "Davi", "Raquel"].map(pessoa).join("")}</div></div>`;
  const cs = ["#3B1F6B", "#6B2A7A", "#A8386F", "#E0584F", "#F5934A", "#FFC85A"], cena = document.createElement("div"); cena.id = "cena"; cena.setAttribute("aria-hidden", "true");
  let ceu = ""; cs.forEach((c, i) => { ceu += r(0, i * 20, 160, 21, c); if (i) for (let y = 0; y < 2; y++) for (let x = 0; x < 160; x += 4 * (y + 1)) ceu += r(x + y * 2, i * 20 - 2 * (y + 1), 2, 2, c); });
  cena.innerHTML = `<svg class="ceu" viewBox="0 0 160 120" preserveAspectRatio="none" shape-rendering="crispEdges">${ceu}</svg><div class="chao"></div>`; document.body.prepend(cena);
  window.CENA = { pessoa, muro, barra, desenho, segredo: "", cores: ["#FFE14A", "#D8432F", "#C98F52", "#8FE3FF", "#fff"] };
})();
