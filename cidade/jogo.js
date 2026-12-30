/* RMD Cidade Dorme — versão bíblica (Neemias e os muros de Jerusalém) por padrão, e versão geral. 30/12/2026. */
window.JOGO = (function () {
  const T = {
    biblia: { p: "n-", ladrao: ["🥷", "Infiltrado", "Infiltrados"], detetive: ["📜", "Profeta"], anjo: ["🛡️", "Vigia"], morador: ["🧱", "Construtor"], lugar: "Jerusalém", sair: "sair da obra", povo: "o povo", venceuC: "O muro está de pé! O povo venceu!", venceuL: "A obra parou! Os infiltrados venceram.",
      dl: "Atrapalhe a obra sem ninguém perceber. Cada noite, vocês tiram uma pessoa do muro.", dd: "Cada noite, você descobre se alguém é infiltrado.", da: "Cada noite, você protege uma pessoa.", dm: "Trabalhe no muro, preste atenção e descubra os infiltrados.", alvoL: "Quem vocês vão tirar da obra?", levado: "foi tirado da obra", levadoT: "Alguém não apareceu para trabalhar!" },
    geral: { p: "c-", ladrao: ["🥷", "Ladrão", "Ladrões"], detetive: ["🔎", "Detetive"], anjo: ["😇", "Anjo"], morador: ["🏠", "Morador"], lugar: "a cidade", sair: "sair da cidade", povo: "a cidade", venceuC: "A cidade venceu!", venceuL: "Os ladrões venceram!",
      dl: "Engane todo mundo. Cada noite, vocês levam uma pessoa.", dd: "Cada noite, você descobre se alguém é ladrão.", da: "Cada noite, você protege uma pessoa.", dm: "Preste atenção e descubra quem são os ladrões.", alvoL: "Quem vocês vão levar?", levado: "foi levado", levadoT: "Uma casa está vazia!" }
  };
  const t = (e) => T[e.config.versao] || T.biblia, joga = (e) => e.jogadores.filter((j) => j.joga), vivos = (e) => joga(e).filter((j) => j.vivo), prontos = (e) => vivos(e).filter((j) => j.feito).length;
  const maius = (s) => s[0].toUpperCase() + s.slice(1);
  const papel = (e, k) => { const x = t(e)[k]; return x ? `${x[0]} ${x[1]}` : ""; };
  const chips = (e, R, feito) => `<div class="pilulas centro">${joga(e).map((j) => `<span class="pilula ${j.vivo ? "" : "foi"}" ${feito && j.vivo && j.feito ? 'aria-pressed="true"' : ""}>${R.esc(j.nome)}${!j.vivo ? " · " + papel(e, j.papel) : feito && j.feito ? " ✔" : ""}</span>`).join("")}</div>`;
  const quadro = (e, R) => `<div class="saldos">${joga(e).map((j) => `<div class="saldo ${j.papel === "ladrao" ? "lider" : ""}"><span>${R.esc(j.nome)}</span><b>${papel(e, j.papel)}</b></div>`).join("")}</div>`;
  return {
    id: "cidade", versao: 1, nome: "RMD Cidade Dorme", nomeCurto: "Cidade Dorme", titulo: 'Cidade <em>Dorme</em>', frase: "Neemias, os muros e os infiltrados", minimo: 5,
    resumo: "Neemias está reconstruindo os muros de Jerusalém, mas há infiltrados querendo parar a obra. Descubram quem são antes que seja tarde!",
    regras: ["Cada um vê o seu papel escondido no celular: infiltrado, profeta, vigia ou construtor.", "À noite, todos escolhem alguém no celular, em silêncio. Os infiltrados tiram uma pessoa da obra, o vigia protege e o profeta investiga.", "De dia, conversem para descobrir quem está fingindo.", "Votem em quem deve sair. O papel da pessoa aparece na tela.", "O povo vence quando todos os infiltrados saem. Eles vencem se ficarem em número igual ao do povo."],
    erros: { PARCEIRO: "Essa pessoa está do seu lado!", REPETIU: "Você não pode proteger a mesma pessoa duas noites seguidas.", VOCE_SAIU: "Você já saiu desta partida." },
    opcoes: [
      { id: "versao", nome: "História do jogo", padrao: "biblia", ops: [["biblia", "Bíblia: Neemias e os muros"], ["geral", "Geral: ladrões na cidade"]] },
      { id: "debate", nome: "Tempo de conversa de dia", padrao: "120", ops: [["60", "1 minuto"], ["90", "1 min e meio"], ["120", "2 minutos"], ["180", "3 minutos"]] }],
    resumoSala: (e) => `${e.config.versao === "geral" ? "Ladrões na cidade" : "Neemias e os muros de Jerusalém"} · mínimo de 5 pessoas, melhor com 8 ou mais`,
    desenho: () => '<svg class="caixa-svg" viewBox="0 0 250 240" role="img" aria-label="Muros de Jerusalém à noite"><circle cx="176" cy="62" r="40" fill="#FFD84F"/><circle cx="160" cy="52" r="36" fill="#1F1650"/><circle cx="60" cy="50" r="4" fill="#4FE3FF"/><circle cx="104" cy="28" r="3" fill="#fff"/><circle cx="88" cy="84" r="3" fill="#fff"/><path d="M20 224V122H42V136H60V122H82V136H100V104H150V136H168V122H190V136H208V122H230V224Z" fill="#8B3DFF"/><path d="M100 104V90H112V98H119V90H131V98H138V90H150V104Z" fill="#FF4FD8"/><path d="M20 160H100M150 160H230M20 192H100M150 192H230M60 136V160M190 136V160M44 160V192M206 160V192M72 192V224M178 192V224" stroke="#6A22D9" stroke-width="5"/><path d="M106 224V178C106 154 144 154 144 178V224Z" fill="#FFD84F"/><path d="M125 160V224" stroke="#FF8A3D" stroke-width="4"/></svg>',
    vibra: (e) => ["papeis", "noite", "votacao"].includes(e.estado),
    avisaDez: (e) => e.estado === "dia" || e.estado === "votacao",
    auto(e, falta, desde) {
      const todos = vivos(e).length > 0 && prontos(e) === vivos(e).length;
      if (e.estado === "papeis") return falta <= 0 || (todos && desde > 12500);
      if (e.estado === "noite") return falta <= 0 || (todos && desde > 13000);
      if (e.estado === "votacao") return falta <= 0 || (todos && desde > 4000);
      return e.estado === "dia" && falta <= 0;
    },
    suspense: (e, ant) => ant.estado === "votacao" && e.estado === "julgamento" && e.resultado.nome ? { simbolo: "⚖️", titulo: "O povo decidiu…", voz: t(e).p + "contagem", texto: "Foi decidido. Quem sai é..." } : null,
    async aoMudar(e, ant, R) {
      const p = t(e).p, f = R.falar, r = e.resultado;
      if (e.estado === "papeis") f(p + "papeis", "Olhem o seu papel no celular, bem escondido.");
      else if (e.estado === "noite") { R.efeitos.noite(); f(e.rodada === 1 ? p + "noite-1" : e.rodada % 2 ? p + "noite-3" : p + "noite-2", "A noite chegou. Façam a sua escolha no celular."); }
      else if (e.estado === "amanhecer") { if (r.tipo === "levado") R.efeitos.triste(); else R.efeitos.dia(); f(r.tipo === "levado" ? R.variar(p + "levado", 2) : p + r.tipo, "Amanheceu!"); }
      else if (e.estado === "dia") f(R.variar(p + "dia", 2), "Hora da conversa!");
      else if (e.estado === "votacao") f(p + "votacao", "Votem no celular!");
      else if (e.estado === "julgamento") { if (r.tipo === "ladrao") R.efeitos.festa(); else R.efeitos.triste(); f(p + r.tipo, "Vejam na tela."); }
      else if (e.estado === "fim" && r.vencedor) { R.efeitos.festa(); f(p + (r.vencedor === "cidade" ? "cidade-venceu" : "ladroes-venceram"), r.vencedor === "cidade" ? t(e).venceuC : t(e).venceuL); }
    },
    tv(e, R) {
      const x = t(e), esc = R.esc, r = e.resultado, n = vivos(e).length, enc = { c: "encerrar", t: "Encerrar", cls: "perigo", p: 1, conf: "Encerrar esta partida e mostrar os papéis?" };
      if (e.estado === "papeis") return { html: `<div class="grande-cartao"><div class="simb">🤫</div><h1>Vejam o seu papel, escondido!</h1><p>Entre ${joga(e).length} pessoas há <b>${R.vezes(e.ladroes, x.ladrao[1].toLowerCase(), x.ladrao[2].toLowerCase())}</b>, 1 ${x.detetive[1].toLowerCase()} e 1 ${x.anjo[1].toLowerCase()}.</p><p><b>${prontos(e)} de ${n} já viram</b></p>${chips(e, R, true)}</div>`, acoes: [{ c: "avancar", t: "Começar a primeira noite" }] };
      if (e.estado === "noite") return { html: `<div class="grande-cartao noite"><div class="simb">🌙</div><h1>Noite ${e.rodada}</h1><p>Silêncio! Todo mundo faz a sua escolha no celular.</p><p><b>${prontos(e)} de ${n} já escolheram</b></p>${chips(e, R, true)}</div>`, acoes: [{ c: "avancar", t: "Amanhecer agora", cls: "" }] };
      if (e.estado === "amanhecer") {
        const lev = r.tipo === "levado", fim = r.vencedor;
        return { html: `<div class="grande-cartao ${lev ? "pego" : "ganhou"}"><div class="simb">${lev ? "🎺" : "🌅"}</div><h1>${lev ? esc(r.nome) : "Ninguém foi levado!"}</h1><p>${lev ? `${x.levadoT} O papel era <b>${papel(e, r.papel)}</b>.` : r.tipo === "salvo" ? `O ${x.anjo[1].toLowerCase()} protegeu a pessoa certa!` : r.tipo === "reconhecimento" ? `Na primeira noite, os ${x.ladrao[2].toLowerCase()} só se conheceram.` : "A noite passou em paz."}</p>${chips(e, R)}</div>`, acoes: [{ c: "avancar", t: fim ? "Ver o resultado" : "Abrir a conversa" }, enc] };
      }
      if (e.estado === "dia") return { html: `<div class="grande-cartao"><div class="simb">🗣️</div><h1>Quem está fingindo?</h1><div class="relogio" id="relogio"></div>${chips(e, R)}</div>`, acoes: [{ c: "avancar", t: "Votar agora" }] };
      if (e.estado === "votacao") return { html: `<div class="grande-cartao"><div class="simb">🗳️</div><h1>Quem deve ${x.sair}?</h1><div class="relogio" id="relogio"></div><p><b>${prontos(e)} de ${n} já votaram</b></p>${chips(e, R, true)}</div>`, acoes: [{ c: "avancar", t: "Encerrar a votação", cls: "" }] };
      if (e.estado === "julgamento") return { html: `<div class="dupla"><div class="grande-cartao ${r.tipo === "ladrao" ? "ganhou" : r.tipo === "inocente" ? "pego" : ""}"><div class="simb">${r.nome ? t(e)[r.papel][0] : "🤷"}</div><h1>${r.nome ? esc(r.nome) : "Ninguém sai hoje"}</h1><p>${r.nome ? `O papel era <b>${t(e)[r.papel][1]}</b>.` : "Não houve acordo."}</p></div><div><div class="card" style="margin-top:0"><h3>Votos</h3>${R.votos(r.votos) || ""}</div><div class="card"><h3>Quem continua: ${n}</h3>${chips(e, R)}</div></div></div>`, acoes: [{ c: "avancar", t: r.vencedor ? "Ver o resultado" : "Chegou a noite" }, enc] };
      const v = r && r.vencedor;
      return { html: `<div class="dupla"><div class="grande-cartao ${v === "cidade" ? "ganhou" : "pego"}"><div class="simb">${v === "cidade" ? "🏆" : v ? "🥷" : "🏁"}</div><h1>${v === "cidade" ? x.venceuC : v ? x.venceuL : "Partida encerrada"}</h1></div><div class="card" style="margin-top:0"><h3>Quem era quem</h3>${quadro(e, R)}</div></div>`, acoes: [{ c: "comecar", t: "Jogar de novo com papéis novos" }] };
    },
    celular(e, R) {
      const eu = e.eu, x = t(e), esc = R.esc, r = e.resultado, k = eu.papel, lad = k === "ladrao", outros = vivos(e).filter((j) => j.id !== eu.id);
      if (e.estado === "fim") { const ven = r && r.vencedor, eraJogo = eu.joga && k, venci = eraJogo && ven && (ven === "ladroes") === lad; return `<div class="grande-cartao ${venci ? "ganhou" : ""}"><div class="simb">${venci ? "🎉" : "🏁"}</div><h2>${!ven ? "Partida encerrada" : venci ? "Seu lado venceu!" : ven === "cidade" ? x.venceuC : x.venceuL}</h2></div><div class="card"><h3>Quem era quem</h3>${quadro(e, R)}</div>`; }
      const parc = lad ? (eu.parceiros.length ? `Com você: <b>${esc(eu.parceiros.map((p) => p.nome).join(", "))}</b>.` : "Você está sozinho nessa missão.") : "";
      const pistas = k === "detetive" && eu.pistas ? "<br>" + eu.pistas.map((p) => `${esc(p.nome)}: <b>${p.ladrao ? x.ladrao[1].toUpperCase() : "inocente"}</b>`).join("<br>") : "";
      const carta = () => R.segredo(x[k][0], x[k][1], `${{ ladrao: x.dl, detetive: x.dd, anjo: x.da, morador: x.dm }[k]} ${parc}${pistas}`);
      if (!eu.vivo) return `<div class="grande-cartao"><div class="simb">🤐</div><h2>Você saiu desta partida</h2><p>Seu papel era <b>${papel(e, k)}</b>. Acompanhe em silêncio e não conte nada a ninguém!</p></div>`;
      if (e.estado === "papeis") return `<h2 style="margin-top:10px">Seu papel secreto</h2>${carta()}${eu.feito ? '<div class="faixa ok">✔ Pronto! Olhe para a tela da turma.</div>' : '<button class="btn rosa cheio grande" style="margin-top:14px" data-acao="agir" data-t="viu">Já vi o meu papel</button>'}`;
      if (e.estado === "noite") { // a tela é igual para todos: o que cada papel faz só aparece dentro do cartão secreto
        const p1 = e.rodada === 1, perg = lad ? (p1 ? "Hoje é só disfarce: escolha qualquer pessoa." : x.alvoL) : k === "detetive" ? "Quem você quer investigar?" : k === "anjo" ? "Quem você quer proteger?" : "De quem você mais desconfia? Só para você pensar.";
        const comb = lad && !p1 ? eu.parceiros.filter((p) => p.vivo && p.alvo).map((p) => `<br>${esc(p.nome)} escolheu ${esc(p.alvo)}.`).join("") : "", js = k === "anjo" ? vivos(e) : outros;
        const off = (j) => (k === "anjo" && j.id === eu.ultimo) || (k === "detetive" && eu.feito) || (lad && !p1 && eu.parceiros.some((p) => p.id === j.id));
        return `<h2 style="margin-top:10px">Noite ${e.rodada}</h2>${R.segredo(x[k][0], x[k][1], `<b>${perg}</b>${comb} ${parc}${pistas}`)}<p class="suave" style="margin:14px 0 0">${eu.feito ? "✔ Escolha guardada. Fique em silêncio e olhe o cartão de novo, se precisar." : "Veja o cartão e escolha uma pessoa:"}</p>${R.lista(js, "noite", eu.alvo, off)}`;
      }
      if (e.estado === "votacao") return `<h2 style="margin-top:10px">Quem deve ${x.sair}?</h2><p class="suave">Você pode mudar o voto até acabar o tempo. <b id="relogio"></b></p>${R.lista(outros, "votar", eu.alvo)}<button class="btn cheio ${eu.feito && !eu.alvo ? "rosa" : ""}" style="margin-top:10px" data-acao="agir" data-t="votar" data-v="">Ninguém sai hoje${eu.feito && !eu.alvo ? " ✔" : ""}</button>`;
      const msg = e.estado === "dia" ? '<b>Conversem! Quem está fingindo?</b><div class="relogio pequeno" id="relogio"></div>' : e.estado === "amanhecer" ? `<b>${r.tipo === "levado" ? esc(r.nome) + " saiu nesta noite." : "Ninguém foi levado!"}</b>` : `<b>${r.nome ? `${esc(r.nome)} saiu. Era ${papel(e, r.papel)}.` : "Ninguém saiu hoje."}</b>`;
      return `<div class="faixa" style="text-align:center">${msg}</div>${carta()}`;
    }
  };
})();
