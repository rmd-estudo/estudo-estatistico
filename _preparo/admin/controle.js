/* RMD Jogos: conta entradas, partidas e tempo deste aparelho, e respeita o que o administrador liberou. Se der erro ou faltar internet, o jogo segue normal. */
(function () {
  try {
    if (navigator.webdriver && !window.__ctlTeste) return;
    var API = 'https://cxzzutbijljjteapowuv.supabase.co/rest/v1/rpc/ctl_pulso', CHAVE = 'sb_publishable_aMDO3LAivnM7dSonKxzOKg_3eLGaNwy';
    var jogo = (location.pathname.split('/')[1] || '').replace('index.html', ''), q = new URLSearchParams(location.search), pega = window.fetch.bind(window), L = localStorage;
    var id = L.getItem('rmd_ctl_id'); if (!id) { id = crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, function (c) { return (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16); }); L.setItem('rmd_ctl_id', id); if (L.getItem('rmd_ctl_id') !== id) return; }
    var convite = (q.get('acesso') || '').toUpperCase(); if (convite) { L.setItem('rmd_ctl_convite', convite); q.delete('acesso'); var s = q.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash); } convite = L.getItem('rmd_ctl_convite') || '';
    var veio = !!(q.get('sala') || q.get('tv')), guarda = 'rmd_ctl', convidado = function () { return veio || /^#jogar\/\w{4,}/.test(location.hash); }, estado = '', abriu = 1, jogou = 0, seg = 0, dentro = 0, contou = false, antes = Date.now(), mandando = false;
    // bingo e leilão avisam a fase da sala pela internet; os outros mostram na própria tela
    if (jogo === 'bingo' || jogo === 'leilao') window.fetch = function (u) { var r = pega.apply(null, arguments); if (/_(estado|sala)$/.test(String(u && u.url || u).split('?')[0])) r.then(function (x) { return x.clone().json(); }).then(function (j) { estado = j && j.estado || ''; }).catch(function () {}); return r; };
    var ve = function (e) { e = document.querySelector(e); return !!e && !e.hidden; };
    var emJogo = function () { if (!jogo) return false; var b = document.body, f = b.dataset.fase; if (jogo === 'bingo' || jogo === 'leilao') return !!estado && estado !== 'aberta' && estado !== 'fim'; if (f) return f !== 'aberta' && f !== 'fim'; return (ve('#jogo') || ve('#placar')) && !ve('#fim'); };
    var tipo = function () { return matchMedia('(pointer: coarse)').matches ? (Math.min(screen.width, screen.height) < 600 ? 'Celular' : 'Tablet') : 'Computador ou TV'; };
    var TX = { BLOQUEADO: ['Acesso suspenso', 'Fale com quem enviou os jogos para você.'], PAUSADA: ['Plataforma em pausa', 'Os jogos voltam em breve. Tente mais tarde.'], LIBERAR: ['Falta a sua liberação', 'Peça o seu link de acesso a quem cuida da plataforma.'], CHEIO: ['Este link já está em uso', 'Ele chegou ao limite de aparelhos. Peça outro link.'], LINK: ['Este link não vale mais', 'Peça outro link a quem enviou.'], DESLIGADO: ['Este jogo está desligado', 'Escolha outro jogo na plataforma.'], JOGO: ['Este jogo não está no seu acesso', 'Veja os jogos que estão liberados para você.'] };
    var capa = null; function mostra(r) {
      var t = r && !r.ok && TX[r.motivo]; if (!t) { if (capa) { capa.remove(); capa = null; if (document.body) document.body.inert = false; } return; }
      if (capa && capa.dataset.m === r.motivo) return; if (capa) capa.remove(); capa = document.createElement('div'); capa.dataset.m = r.motivo; capa.setAttribute('role', 'alertdialog'); capa.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#0b2a55;color:#fff;display:grid;place-content:center;justify-items:center;gap:14px;padding:28px;text-align:center;font:700 19px/1.35 Texto,system-ui,sans-serif';
      var h = document.createElement('div'); h.style.cssText = 'font-size:31px;line-height:1.15;max-width:440px'; h.textContent = t[0]; var p = document.createElement('div'); p.style.maxWidth = '400px'; p.textContent = t[1]; capa.append(h, p); var b = 'min-height:54px;padding:0 26px;border-radius:18px;border:0;background:#ffd21f;color:#0b2a55;font:inherit;display:grid;place-items:center;text-decoration:none;margin-top:8px;cursor:pointer';
      var a = document.createElement(jogo && (r.motivo === 'JOGO' || r.motivo === 'DESLIGADO') ? 'a' : 'button'); a.style.cssText = b; if (a.tagName === 'A') { a.href = '/'; a.textContent = 'Ver os meus jogos'; } else { a.textContent = 'Tentar de novo'; a.onclick = function () { a.textContent = 'Verificando…'; manda(); }; } capa.append(a); document.documentElement.append(capa); if (document.body) document.body.inert = true; try { document.querySelectorAll('audio,video').forEach(function (m) { m.pause(); }); } catch (e) {}
    }
    function aplica(r) { window.RMDCTL = r; mostra(r); window.dispatchEvent(new CustomEvent('rmdctl', { detail: r })); }
    function manda(saiu) {
      if (mandando && !saiu) return; mandando = true; var ev = { abriu: abriu, jogou: jogou, seg: Math.round(seg), jogando: !saiu && emJogo(), saiu: !!saiu, sala: convidado(), convite: convite, tipo: tipo() }; abriu = jogou = seg = 0;
      pega(API, { method: 'POST', cache: 'no-store', keepalive: !!saiu, headers: { apikey: CHAVE, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_id: id, p_jogo: jogo, p_ev: ev }) }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (r) { if (r && 'motivo' in r) { if (!convidado() || !r.ok) L.setItem(guarda, JSON.stringify(r)); if (r.aviso) { L.removeItem('rmd_ctl_convite'); convite = ''; } aplica(r); } }).catch(function () { abriu += ev.abriu; jogou += ev.jogou; seg = Math.min(170, seg + ev.seg); if (capa) mostra(window.RMDCTL); }).then(function () { mandando = false; });
    }
    try { var g = JSON.parse(L.getItem(guarda)); if (g && g.ok) window.RMDCTL = g; } catch (e) {}
    var comeca = function () { manda(); setInterval(function () { var n = Date.now(), d = Math.min(5, (n - antes) / 1000); antes = n; if (document.hidden) return; if (emJogo()) { dentro += d; seg += d; if (dentro >= 8 && !contou) { contou = true; jogou++; manda(); } } else { dentro = 0; contou = false; } }, 2000); setInterval(function () { if (!document.hidden) manda(); }, 45000); };
    document.addEventListener('visibilitychange', function () { antes = Date.now(); manda(document.hidden); });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', comeca); else comeca();
  } catch (e) {}
})();
