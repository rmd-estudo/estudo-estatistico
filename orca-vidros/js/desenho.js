/* RMD Orça-Vidros — desenho técnico da peça em SVG (vista de frente, de dentro do ambiente).
   Convenções: folha fixa mais clara; folha de correr à frente, com seta do sentido;
   porta/janela de abrir com o "V" tracejado cuja ponta aponta para o lado das dobradiças/pivôs. */
(function () {
  "use strict";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let uid = 0;

  function paleta(tema) {
    return tema === "papel"
      ? { fundo: "#FFFFFF", linha: "#16233F", suave: "#5A6A88", cota: "#0B6FA8", parede: "#C9D2E0", texto: "#0B1630", alerta: "#C2410C" }
      : { fundo: "transparent", linha: "#D6E6FF", suave: "#8FA6C8", cota: "#5EE7FF", parede: "#26406E", texto: "#E8F1FF", alerta: "#FFB547" };
  }

  function desenhar(p, c, op) {
    op = Object.assign({ w: 360, h: 300, tema: "tela", cotas: true, mini: false }, op || {});
    const D = window.OV_DADOS, K = paleta(op.tema), id = "ov" + (++uid);
    const m = c.m;
    const cor = (D.CORES.find((x) => x.id === p.vidro.cor) || D.CORES[0]).tinta;
    const ferr = (D.FERRAGEM.find((x) => x.id === p.ferragem) || D.FERRAGEM[0]).cor;
    const ferrTraco = op.tema === "papel" && p.ferragem === "branco" ? "#9AA6B8" : ferr;
    if (!c.folhas || !c.folhas.length) return `<svg viewBox="0 0 ${op.w} ${op.h}" width="100%" role="img" aria-label="Sem medidas"><text x="${op.w / 2}" y="${op.h / 2}" fill="${K.suave}" font-size="13" text-anchor="middle">Informe as medidas</text></svg>`;

    // áreas do desenho: canto = 2 vistas lado a lado
    const vistas = m.tipo === "canto"
      ? [{ L: +p.L, folhas: c.folhas.filter((f) => !f.lado2), titulo: "FRENTE" }, { L: +p.L2 || m.L2, folhas: c.folhas.filter((f) => f.lado2), titulo: "LATERAL" }]
      : [{ L: +p.L, folhas: c.folhas, titulo: "" }];
    const A = c.dim ? c.dim.A : +p.A;
    const pad = op.mini ? 6 : 34, padTop = op.mini ? 6 : 38, padBase = op.mini ? 6 : (op.cotas ? 58 : 22);
    const gapV = op.mini ? 8 : 40;
    const totalL = vistas.reduce((s, v) => s + v.L, 0);
    const extraR = op.mini || !op.cotas ? 0 : 26;   // espaço da cota da altura à direita
    const s = Math.min((op.w - 2 * pad - extraR - gapV * (vistas.length - 1)) / totalL, (op.h - padTop - padBase) / A);
    const fs = op.mini ? 0 : Math.max(9, Math.min(13, op.w / 34));

    let svg = `<svg viewBox="0 0 ${op.w} ${op.h}" width="100%" role="img" aria-label="${esc(m.nome)} ${p.L} por ${p.A} milímetros" xmlns="http://www.w3.org/2000/svg" font-family="Inter, Arial, sans-serif">`;
    svg += `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${cor}" stop-opacity="0.55"/><stop offset="0.55" stop-color="${cor}" stop-opacity="0.28"/><stop offset="1" stop-color="${cor}" stop-opacity="0.5"/></linearGradient>`;
    svg += `<linearGradient id="${id}e" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F7FA"/><stop offset="0.5" stop-color="#BCC6D2"/><stop offset="1" stop-color="#E9EEF3"/></linearGradient>`;
    svg += `<pattern id="${id}h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="${K.parede}" stroke-width="2"/></pattern></defs>`;

    const larguraDesenho = totalL * s + gapV * (vistas.length - 1);
    let ox = (op.w - larguraDesenho - extraR) / 2;
    const oy = padTop + ((op.h - padTop - padBase) - A * s) / 2;

    vistas.forEach((v, vi) => {
      const X = (mmX) => ox + mmX * s, Y = (mmY) => oy + mmY * s, S = (mmv) => mmv * s;
      const L = v.L;
      // paredes e piso
      if (m.tipo === "cantoneira" && !op.mini) {   // vista de cima: as duas paredes do canto
        svg += `<rect x="${X(0) - 10}" y="${Y(0) - 10}" width="10" height="${S(A) + 30}" fill="url(#${id}h)"/>`;
        svg += `<rect x="${X(0) - 10}" y="${Y(0) - 10}" width="${S(L) + 30}" height="10" fill="url(#${id}h)"/>`;
      }
      if (!op.mini && m.tipo !== "tampo" && m.tipo !== "espelho" && m.tipo !== "cantoneira") {
        svg += `<rect x="${X(0) - 10}" y="${Y(0) - 6}" width="10" height="${S(A) + 6}" fill="url(#${id}h)"/>`;
        svg += `<rect x="${X(L)}" y="${Y(0) - 6}" width="10" height="${S(A) + 6}" fill="url(#${id}h)"/>`;
        svg += `<rect x="${X(0) - 10}" y="${Y(A)}" width="${S(L) + 20}" height="7" fill="url(#${id}h)"/>`;
      }
      if (v.titulo && !op.mini) svg += `<text x="${X(L / 2)}" y="${Y(0) - 24}" fill="${K.suave}" font-size="${fs - 1}" text-anchor="middle" letter-spacing="1">${v.titulo}</text>`;

      // ferragem / estrutura
      if (m.tipo === "correr" || m.tipo === "canto") {
        svg += `<rect x="${X(0)}" y="${Y(0) - 5}" width="${S(L)}" height="${m.aparente ? 4 : 6}" rx="2" fill="${ferr}" stroke="${ferrTraco}"/>`;
        if (m.aparente) svg += `<rect x="${X(0)}" y="${Y(0) - 13}" width="${S(L)}" height="5" rx="2.5" fill="${ferr}" stroke="${ferrTraco}"/>`;
        svg += `<rect x="${X(0)}" y="${Y(A) - 3}" width="${S(L)}" height="3" fill="${ferr}" opacity="0.9"/>`;
      }
      if (m.tipo === "maxim" || m.tipo === "basculante") {
        svg += `<rect x="${X(0)}" y="${Y(0)}" width="${S(L)}" height="${S(A)}" fill="none" stroke="${ferrTraco}" stroke-width="${Math.max(2, S(28))}"/>`;
      }
      if (m.tipo === "guarda" && !op.mini) {
        svg += `<rect x="${X(0)}" y="${Y(A) - S(60)}" width="${S(L)}" height="${S(60)}" fill="${ferr}" opacity="0.85" stroke="${ferrTraco}"/>`;
      }

      // folhas: fixas primeiro, móveis por cima (à frente)
      const ordem = v.folhas.slice().sort((a, b) => (a.tipo === "M") - (b.tipo === "M"));
      ordem.forEach((f) => {
        const fx = X(f.x), fy = Y(f.y || 0), fw = S(f.w), fh = S(f.h);
        const espelho = f.tipo === "E";
        const fill = espelho ? `url(#${id}e)` : `url(#${id}g)`;
        const op1 = f.tipo === "F" ? 0.75 : 1;
        const forma = c.forma || "retangular";
        const tr = `stroke="${f.tipo === "M" ? K.cota : K.linha}" stroke-width="${f.tipo === "M" ? 1.6 : 1.2}"`;
        if (f.tipo === "C") svg += `<g opacity="${op1}"><path d="M${fx} ${fy} L${fx + fw} ${fy} L${fx} ${fy + fh} Z" fill="${fill}" ${tr}/>`;
        else if (f.tipo === "T" && (forma === "redondo" || forma === "oval")) svg += `<g opacity="${op1}"><ellipse cx="${fx + fw / 2}" cy="${fy + fh / 2}" rx="${fw / 2}" ry="${fh / 2}" fill="${fill}" ${tr}/>`;
        else svg += `<g opacity="${op1}"><rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="${f.tipo === "T" ? (forma === "cantos" ? Math.min(fw, fh) * 0.12 : 4) : 1.5}" fill="${fill}" ${tr}/>`;
        // reflexos
        if (fw > 30 && f.tipo !== "C") svg += `<path d="M${fx + fw * 0.12} ${fy + fh * 0.22} L${fx + fw * 0.34} ${fy + fh * 0.06} M${fx + fw * 0.12} ${fy + fh * 0.36} L${fx + fw * 0.5} ${fy + fh * 0.08}" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="${op.mini ? 1 : 1.6}" stroke-linecap="round"/>`;
        if (espelho && fw > 20) svg += `<rect x="${fx + 4}" y="${fy + 4}" width="${fw - 8}" height="${fh - 8}" fill="none" stroke="#FFFFFF" stroke-opacity="0.8"/>`;
        if (f.tipo === "T" && fw > 20 && (p.borda || "lapidado") !== "sem") {
          const b = Math.max(2, S(p.borda === "bisote" ? 25 : 12));
          if (forma === "redondo" || forma === "oval") svg += `<ellipse cx="${fx + fw / 2}" cy="${fy + fh / 2}" rx="${fw / 2 - b}" ry="${fh / 2 - b}" fill="none" stroke="#FFFFFF" stroke-opacity="0.7"/>`;
          else svg += `<rect x="${fx + b}" y="${fy + b}" width="${fw - 2 * b}" height="${fh - 2 * b}" rx="${forma === "cantos" ? Math.min(fw, fh) * 0.1 : 3}" fill="none" stroke="#FFFFFF" stroke-opacity="0.7"/>`;
        }
        if (f.tipo === "C" && fw > 20) svg += `<path d="M${fx + fw * 0.12} ${fy + fh * 0.4} L${fx + fw * 0.4} ${fy + fh * 0.12}" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="1.6" stroke-linecap="round"/>`;
        svg += `</g>`;

        // rótulo e medida de corte
        if (!op.mini && fw > 46 && f.tipo === "C") {
          svg += `<text x="${fx + fw * 0.3}" y="${fy + fh * 0.3}" fill="${K.texto}" font-size="${fs - 2}" font-weight="700" text-anchor="middle">CANTO</text>`;
        } else if (!op.mini && fw > 46) {
          const t = { F: "FIXA", M: "CORRER", P: "ABRIR", A: "ARTICULADA", X: "MAXIM-AR", B: "BASCULA", G: "PAINEL", E: "ESPELHO", T: /prateleira/i.test(m.nome) ? "PRATELEIRA" : "TAMPO" }[f.tipo] || "";
          svg += `<text x="${fx + fw / 2}" y="${fy + fh * 0.62}" fill="${K.texto}" font-size="${fs - 2}" font-weight="700" text-anchor="middle" letter-spacing="0.5">${t}</text>`;
          svg += `<text x="${fx + fw / 2}" y="${fy + fh * 0.62 + fs + 2}" fill="${K.texto}" font-size="${fs - 2}" text-anchor="middle">${f.w} × ${f.h}</text>`;
          if (f.peso && fh > 90) svg += `<text x="${fx + fw / 2}" y="${fy + fh * 0.62 + 2 * fs + 3}" fill="${K.suave}" font-size="${fs - 3}" text-anchor="middle">${window.OV_CALC.fmtNum(f.peso, 1)} kg</text>`;
        }

        // folha de correr: seta e roldanas
        if (f.tipo === "M") {
          const i = v.folhas.indexOf(f);
          const pads = v.folhas.map((q) => q.tipo).join("");
          let dir = pads[i - 1] === "F" ? -1 : pads[i + 1] === "F" ? 1 : (i % 2 ? -1 : 1);
          const ay = fy + fh * 0.42, ax = fx + fw / 2;
          if (fw > 30) svg += `<path d="M${ax - dir * fw * 0.18} ${ay} L${ax + dir * fw * 0.18} ${ay} M${ax + dir * fw * 0.18 - dir * 6} ${ay - 5} L${ax + dir * fw * 0.18} ${ay} L${ax + dir * fw * 0.18 - dir * 6} ${ay + 5}" stroke="${K.cota}" stroke-width="${op.mini ? 1.2 : 2}" fill="none" stroke-linecap="round"/>`;
          const n = f.roldanas || 2, r = op.mini ? 2 : (m.aparente ? 6 : 4.5);
          for (let k = 0; k < n; k++) {
            const rx = fx + S(70) + (fw - 2 * S(70)) * (n === 1 ? 0.5 : k / (n - 1));
            const ry = m.aparente ? fy - 10 : fy + r + 2;
            svg += `<circle cx="${rx}" cy="${ry}" r="${r}" fill="${K.alerta}" fill-opacity="0.25" stroke="${K.alerta}" stroke-width="1.5"/>`;
            if (m.aparente && !op.mini) svg += `<line x1="${rx}" y1="${ry + r}" x2="${rx}" y2="${fy + 6}" stroke="${ferrTraco}" stroke-width="2"/>`;
          }
          // puxador no lado de fechar (oposto ao sentido de abrir)
          puxador(f.x + (dir > 0 ? 60 : f.w - 60), f, dir);
        }
        if (f.tipo === "P" || f.tipo === "A") {
          const dob = (p.lado === "dir") ? 1 : -1; // lado das dobradiças/pivôs
          const hx = dob < 0 ? fx : fx + fw, ox2 = dob < 0 ? fx + fw : fx;
          if (fw > 20) svg += `<path d="M${ox2} ${fy} L${hx} ${fy + fh / 2} L${ox2} ${fy + fh}" stroke="${K.suave}" stroke-dasharray="5 4" fill="none" stroke-width="1.2"/>`;
          [fy + S(70), fy + fh - S(70)].forEach((yy) => { svg += `<rect x="${hx - (dob < 0 ? 0 : 6)}" y="${yy - 6}" width="6" height="12" rx="1.5" fill="${ferr}" stroke="${ferrTraco}"/>`; });
          if (f.tipo === "P") puxador(dob < 0 ? f.x + f.w - 70 : f.x + 70, f, 0);
        }
        if (f.tipo === "X") {
          svg += `<path d="M${fx} ${fy + fh} L${fx + fw / 2} ${fy} L${fx + fw} ${fy + fh}" stroke="${K.suave}" stroke-dasharray="5 4" fill="none" stroke-width="1.2"/>`;
          puxador(f.x + f.w / 2, f, 0, true);
        }
        if (f.tipo === "B") {
          svg += `<line x1="${fx - 4}" y1="${fy + fh / 2}" x2="${fx + fw + 4}" y2="${fy + fh / 2}" stroke="${K.suave}" stroke-dasharray="5 4"/>`;
          svg += `<path d="M${fx + fw + 10} ${fy + fh / 2 - 10} q8 10 0 20" stroke="${K.cota}" fill="none" stroke-width="1.5"/>`;
        }
        if (f.tipo === "F" && (m.tipo === "fixo") && !op.mini) {
          [[fx + fw * 0.2, fy - 2], [fx + fw * 0.8, fy - 2], [fx + fw * 0.2, fy + fh - 2], [fx + fw * 0.8, fy + fh - 2]].forEach(([a, b]) => { svg += `<rect x="${a - 6}" y="${b}" width="12" height="4" fill="${ferr}" stroke="${ferrTraco}"/>`; });
        }
        if ((f.tipo === "E" || f.tipo === "G") && !op.mini) {
          const yy = f.tipo === "G" ? [fy + fh * 0.18] : [fy + S(40), fy + fh - S(40)];
          yy.forEach((b) => [fx + S(40), fx + fw - S(40)].forEach((a) => { svg += `<circle cx="${a}" cy="${b}" r="3.5" fill="${ferr}" stroke="${ferrTraco}"/>`; }));
        }
      });

      // camarão: dobradiças entre folhas
      if (m.tipo === "camarao" && !op.mini) {
        v.folhas.slice(1).forEach((f) => { [Y(f.y) + S(120), Y(f.y + f.h) - S(120)].forEach((yy) => { svg += `<rect x="${X(f.x) - 4}" y="${yy - 7}" width="6" height="14" rx="1.5" fill="${ferr}" stroke="${ferrTraco}"/>`; }); });
      }

      // cotas
      if (op.cotas && !op.mini) {
        const cy = Y(0) - (m.aparente ? 22 : m.tipo === "cantoneira" ? 26 : 16);
        const redondo = c.forma === "redondo";
        svg += cotaH(X(0), X(L), cy, redondo ? `Ø ${L}` : `${L}`, K, fs);
        if (vi === vistas.length - 1 && !redondo) svg += cotaV(X(L) + 18, Y(0), Y(A), `${A}`, K, fs);
        const n = v.folhas.length;
        if (n > 1 && n <= 6 && m.tipo !== "fixo" && m.tipo !== "guarda" && m.tipo !== "camarao") {
          const f0 = v.folhas.find((f) => f.tipo === "M") || v.folhas[0];
          svg += cotaH(X(f0.x), X(f0.x + f0.w), Y(A) + 22, `folha ${f0.w}`, K, fs - 1);
          const tr = (window.OV_APP && window.OV_APP.ajustes().regras.transpasse) || 0;
          if (tr && n === 2) {
            const a = Math.max(v.folhas[0].x, v.folhas[1].x), b = Math.min(v.folhas[0].x + v.folhas[0].w, v.folhas[1].x + v.folhas[1].w);
            if (b > a) svg += `<line x1="${X(a)}" y1="${Y(A) + 36}" x2="${X(b)}" y2="${Y(A) + 36}" stroke="${K.alerta}" stroke-width="2"/><text x="${X((a + b) / 2)}" y="${Y(A) + 48}" fill="${K.alerta}" font-size="${fs - 3}" text-anchor="middle">transpasse ${Math.round(b - a)}</text>`;
          }
        } else if (n > 1) {
          svg += cotaH(X(v.folhas[0].x), X(v.folhas[0].x + v.folhas[0].w), Y(A) + 22, `${v.folhas[0].w}`, K, fs - 1);
        }
      }
      ox += S(L) + gapV;

      function puxador(mmX, f, dir, horizontal) {
        if (!p.puxador || p.puxador.tipo === "nenhum") return;
        const t = p.puxador.tipo;
        const px = X(mmX);
        const centroY = m.grupo === "janela" || f.h < 1300 ? Y((f.y || 0) + f.h / 2) : Y(A - 1000);
        const comp = Math.max(op.mini ? 6 : 14, S((p.puxador.cm || 30) * 10));
        const largura = op.mini ? 2 : 5;
        if (horizontal || t === "janela") { svg += `<rect x="${px - comp / 4}" y="${Y((f.y || 0) + f.h) - 10}" width="${comp / 2}" height="${largura}" rx="2" fill="${ferr}" stroke="${ferrTraco}"/>`; return; }
        if (t === "concha") { svg += `<ellipse cx="${px}" cy="${centroY}" rx="${op.mini ? 1.5 : 4}" ry="${op.mini ? 4 : 10}" fill="${ferr}" stroke="${ferrTraco}"/>`; return; }
        if (t === "box1") {   // puxador tradicional de box: pequeno, preso por 1 furo no meio
          const cc = op.mini ? 7 : Math.max(16, S(90)), lg = op.mini ? 2 : 6;
          svg += `<rect x="${px - lg / 2}" y="${centroY - cc / 2}" width="${lg}" height="${cc}" rx="${lg / 2}" fill="${ferr}" stroke="${ferrTraco}"/>`;
          if (!op.mini) svg += `<circle cx="${px}" cy="${centroY}" r="1.6" fill="${ferrTraco}"/>`;
          return;
        }
        if (t === "botao") { svg += `<circle cx="${px}" cy="${centroY}" r="${op.mini ? 2 : 5}" fill="${ferr}" stroke="${ferrTraco}"/>`; return; }
        const y1 = centroY - comp / 2;
        if (t === "chata") svg += `<rect x="${px - largura / 2 - 1}" y="${y1}" width="${largura + 2}" height="${comp}" rx="1" fill="${ferr}" stroke="${ferrTraco}"/>`;
        else svg += `<rect x="${px - largura / 2}" y="${y1}" width="${largura}" height="${comp}" rx="${largura / 2}" fill="${ferr}" stroke="${ferrTraco}"/>`;
        if (!op.mini) {
          const off = t === "alcaU" ? 9 : 5;
          [y1 + comp * 0.12, y1 + comp * 0.88].forEach((yy) => { svg += `<line x1="${px - off}" y1="${yy}" x2="${px - largura / 2}" y2="${yy}" stroke="${ferrTraco}" stroke-width="2"/>`; });
          if (t === "tubH") svg += `<rect x="${px - off - largura}" y="${y1 + comp * 0.06}" width="${largura - 1}" height="${comp * 0.88}" rx="2" fill="${ferr}" stroke="${ferrTraco}" opacity="0.6"/>`;
        }
      }
    });

    svg += `</svg>`;
    return svg;
  }

  function cotaH(x1, x2, y, txt, K, fs) {
    return `<g stroke="${K.cota}" stroke-width="1"><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/><line x1="${x1}" y1="${y - 5}" x2="${x1}" y2="${y + 5}"/><line x1="${x2}" y1="${y - 5}" x2="${x2}" y2="${y + 5}"/></g>` +
      `<rect x="${(x1 + x2) / 2 - txt.length * fs * 0.32 - 4}" y="${y - fs / 2 - 2}" width="${txt.length * fs * 0.64 + 8}" height="${fs + 4}" ${K.fundo === "transparent" ? 'style="fill:var(--desenho-bg,#0B1630)"' : 'fill="' + K.fundo + '"'} rx="3"/>` +
      `<text x="${(x1 + x2) / 2}" y="${y + fs / 2 - 2}" fill="${K.cota}" font-size="${fs}" font-weight="600" text-anchor="middle">${txt}</text>`;
  }
  function cotaV(x, y1, y2, txt, K, fs) {
    const cy = (y1 + y2) / 2;
    return `<g stroke="${K.cota}" stroke-width="1"><line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/><line x1="${x - 5}" y1="${y1}" x2="${x + 5}" y2="${y1}"/><line x1="${x - 5}" y1="${y2}" x2="${x + 5}" y2="${y2}"/></g>` +
      `<text x="${x + 4}" y="${cy}" fill="${K.cota}" font-size="${fs}" font-weight="600" text-anchor="middle" transform="rotate(90 ${x + 4} ${cy})" dy="-6">${txt}</text>`;
  }

  window.OV_DESENHO = { desenhar };
})();
