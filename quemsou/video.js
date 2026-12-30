/* RMD Jogos — vídeo "Como se joga": abre por cima do jogo, em pé no celular e deitado na TV. 30/12/2026. */
(function () {
  "use strict";
  let caixa = null, daEspera = false, volta = null;
  function fechar() { if (!caixa) return; const v = caixa.querySelector("video"); v.pause(); v.removeAttribute("src"); v.load(); caixa.remove(); caixa = null; if (volta && volta.isConnected) volta.focus(); }
  function abrir(b) {
    fechar(); volta = b; daEspera = /^#(sala|jogar)\//.test(location.hash); const f = "video/como-jogar-" + (innerWidth > innerHeight ? "deitado" : "pe");
    caixa = document.createElement("div"); caixa.className = "video-caixa"; caixa.setAttribute("role", "dialog"); caixa.setAttribute("aria-label", "Vídeo: como se joga");
    caixa.innerHTML = `<video src="${f}.mp4?v=1" poster="${f}.jpg?v=1" controls playsinline preload="auto"></video><button class="btn rosa" type="button" data-video="fechar">Fechar o vídeo</button>`;
    document.body.appendChild(caixa); const v = caixa.querySelector("video"); v.addEventListener("ended", fechar); v.play().catch(() => {}); caixa.querySelector("button").focus({ preventScroll: true });
  }
  document.addEventListener("click", (ev) => { const b = ev.target.closest("[data-video]"); if (b) { if (b.dataset.video === "abrir") abrir(b); else fechar(); } });
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") fechar(); });
  window.addEventListener("hashchange", fechar);
  window.RMDVideo = {
    botao: (extra) => (window.JOGO || {}).video === false ? "" : `<button class="btn cheio btn-video" type="button" data-video="abrir" ${extra || ""}><i aria-hidden="true">▶</i> Ver como se joga (vídeo)</button>`,
    comecou: () => { if (caixa && daEspera) fechar(); } // o jogo começou: o vídeo sai da frente
  };
})();
