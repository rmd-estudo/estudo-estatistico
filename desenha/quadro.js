/* RMD Desenha, Irmão! — a folha de desenho. Um traço é uma lista de pontos numa folha de 1000 x 1000.
   Ops: ["t", cor, grossura, [x, y, ...], começa] traço (ou continuação) · ["u"] desfazer · ["l"] limpar. 30/12/2026. */
(function () {
  "use strict";
  const CORES = CENA.CORES.concat("#FFFFFF"), GROSSO = [9, 20, 42];
  function Quadro(cls) {
    const c = document.createElement("canvas"); c.width = c.height = 1000; c.className = "folha " + (cls || ""); const x = c.getContext("2d"); let itens = [];
    const limpa = () => { x.fillStyle = "#fff"; x.fillRect(0, 0, 1000, 1000); }; limpa();
    // desenha o traço a partir do ponto k (curva suave pelos meios)
    function risca(t, k) {
      const p = t.p, n = p.length / 2; x.strokeStyle = x.fillStyle = CORES[t.c] || "#2A2A2A"; x.lineWidth = GROSSO[t.e] * (t.c === 8 ? 2 : 1); x.lineCap = x.lineJoin = "round";
      if (k === 0 && n) { x.beginPath(); x.arc(p[0], p[1], x.lineWidth / 2, 0, 7); x.fill(); }
      for (let i = Math.max(1, k); i < n; i++) { const a = i > 1 ? [(p[2 * i - 4] + p[2 * i - 2]) / 2, (p[2 * i - 3] + p[2 * i - 1]) / 2] : [p[0], p[1]]; x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(p[2 * i - 2], p[2 * i - 1], (p[2 * i - 2] + p[2 * i]) / 2, (p[2 * i - 1] + p[2 * i + 1]) / 2); x.stroke(); }
    }
    const fecha = (t) => { const p = t.p, n = p.length; if (n >= 4) { x.beginPath(); x.moveTo((p[n - 4] + p[n - 2]) / 2, (p[n - 3] + p[n - 1]) / 2); x.lineTo(p[n - 2], p[n - 1]); x.lineWidth = GROSSO[t.e] * (t.c === 8 ? 2 : 1); x.strokeStyle = CORES[t.c]; x.lineCap = "round"; x.stroke(); } };
    function refaz() { limpa(); let i = itens.length; while (i > 0 && !itens[i - 1].l) i--; itens.slice(i).forEach((t) => { risca(t, 0); fecha(t); }); }
    function aplica(o) {
      if (o[0] === "u") { itens.pop(); refaz(); } else if (o[0] === "l") { if (itens.length && !itens[itens.length - 1].l) itens.push({ l: 1 }); limpa(); }
      else { let t = itens[itens.length - 1]; if (o[4] || !t || t.l) { t = { c: o[1], e: o[2], p: [] }; itens.push(t); } const k = t.p.length / 2; for (const v of o[3]) t.p.push(v); risca(t, k); fecha(t); }
    }
    return { c, aplica, vazio: () => !itens.length };
  }

  // ---------------- quem assiste (TV): busca os pedacinhos e vai riscando no ritmo da mão
  const T = { q: null, id: "", desde: 0, fila: [], lendo: false, rapido: true, cod: "", rod: 0, ate: 0 };
  function assistir(cod, rod, R) { const id = cod + "/" + rod; if (T.id !== id) Object.assign(T, { id, cod, rod, R, q: Quadro(), desde: 0, fila: [], rapido: true }); return T.q.c; }
  const soltar = () => { T.id = ""; T.q = null; T.fila = []; };
  async function buscar(fim) {
    if (!T.q || T.lendo) return; T.lendo = true; const id = T.id;
    try { const l = await T.R.rpc("desenha_ver", { p_codigo: T.cod, p_rodada: T.rod, p_desde: T.desde }); if (T.id !== id) return; for (const [n, ops] of l || []) { T.desde = n + 1; for (const o of ops) if (T.rapido) T.q.aplica(o); else if (o[0] !== "t") T.fila.push(o); else for (let i = 0; i < o[3].length; i += 2) T.fila.push(["t", o[1], o[2], [o[3][i], o[3][i + 1]], o[4] && !i ? 1 : 0]); } T.rapido = false; } catch (e) {} finally { T.lendo = false; }
  }
  let ant = 0; (function anda(t) { if (T.q && T.fila.length) { let n = Math.max(1, Math.ceil(T.fila.length * Math.min(.5, (t - ant) / 550))); while (n--) T.q.aplica(T.fila.shift()); } ant = t; requestAnimationFrame(anda); })(0);

  // ---------------- quem desenha (celular)
  const D = { q: null, id: "", n: 0, buf: [], lote: null, cor: 7, esp: 0, mandando: false, pronto: false, at: null };
  function desenhar(cod, tok, rod, R) {
    const id = cod + "/" + rod; if (D.id === id) return D.q.c; Object.assign(D, { id, cod, tok, rod, R, q: Quadro("minha"), n: 0, buf: [], lote: null, mandando: false, pronto: false, at: null, cor: 7, esp: 0 });
    R.rpc("desenha_ver", { p_codigo: cod, p_rodada: rod, p_desde: 0 }).then((l) => { if (D.id !== id) return; const meus = D.buf.slice(); (l || []).forEach(([n, ops]) => { D.n = n + 1; ops.forEach(D.q.aplica); }); if ((l || []).length) meus.forEach(D.q.aplica); }).catch(() => {}).then(() => { if (D.id === id) D.pronto = true; });
    const c = D.q.c, pt = (ev) => { const r = c.getBoundingClientRect(), f = (v) => Math.max(0, Math.min(1000, Math.round(v * 1000))); return [f((ev.clientX - r.left) / r.width), f((ev.clientY - r.top) / r.height)]; };
    c.addEventListener("pointerdown", (ev) => { if (D.at != null) return; ev.preventDefault(); D.at = ev.pointerId; try { c.setPointerCapture(ev.pointerId); } catch (e) {} const p = pt(ev); D.ult = p; poe(["t", D.cor, D.esp, p, 1]); });
    c.addEventListener("pointermove", (ev) => { if (ev.pointerId !== D.at) return; ev.preventDefault(); const l = ev.getCoalescedEvents ? ev.getCoalescedEvents() : []; (l.length ? l : [ev]).forEach((q) => { const p = pt(q); if (Math.hypot(p[0] - D.ult[0], p[1] - D.ult[1]) < 7) return; D.ult = p; poe(["t", D.cor, D.esp, p, 0]); }); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => c.addEventListener(n, (ev) => { if (ev.pointerId === D.at) D.at = null; }));
    c.addEventListener("touchstart", (ev) => ev.preventDefault(), { passive: false }); return c;
  }
  function poe(o) { D.q.aplica(o); const u = D.buf[D.buf.length - 1]; if (o[0] === "t" && !o[4] && u && u[0] === "t" && u[3].length < 1200) u[3].push(o[3][0], o[3][1]); else D.buf.push(o.map((v) => Array.isArray(v) ? v.slice() : v)); }
  async function mandar() {
    if (!D.id || !D.pronto || D.mandando || (!D.lote && !D.buf.length)) return; D.mandando = true; const id = D.id;
    if (!D.lote) { let t = 0; D.lote = []; while (D.buf.length && t < 9000) { const o = D.buf.shift(); t += o[0] === "t" ? o[3].length * 4 + 20 : 6; D.lote.push(o); } }
    try { await D.R.rpc("desenha_tracar", { p_token: D.tok, p_rodada: D.rod, p_n: D.n, p_ops: D.lote }); if (D.id === id) { D.n++; D.lote = null; } } catch (e) { if (D.id === id && e.cod !== "NET") { D.lote = null; if (e.cod === "JA_PASSOU") D.buf = []; } } finally { D.mandando = false; }
  }
  setInterval(mandar, 400);
  async function miniatura(cod, rod, R) { const q = Quadro(); try { (await R.rpc("desenha_ver", { p_codigo: cod, p_rodada: rod, p_desde: 0 }) || []).forEach(([, ops]) => ops.forEach(q.aplica)); } catch (e) {} return q.c; }
  window.QUADRO = { assistir, soltar, buscar, desenhar, miniatura, op: (o) => { if (D.q) poe(o); }, D };
})();
