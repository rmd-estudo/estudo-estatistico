/* RMD Bingo — brincadeiras com o nome de quem está jogando, faladas no aparelho que sorteia. 29/12/2026.
   {n} = nome da pessoa da vez; {m} = outra pessoa da sala.
   Para criar uma nova, é só escrever mais uma linha (sem "o/a", para servir para qualquer nome). */
window.BRINCADEIRAS = {
  // sala aberta: a turma está entrando e escolhendo cartela
  espera: [
    "{n} já chegou! Agora o bingo ficou sério.",
    "{n} está escolhendo a cartela como quem escolhe melancia na feira.",
    "Será que {n} trouxe a sorte ou esqueceu em casa?",
    "{n}, escolha com carinho: a cartela sente!",
    "Dizem que {n} treinou a semana toda para este bingo.",
    "{n} já separou até o lugar do prêmio na estante.",
    "Cuidado, pessoal: {n} entrou na sala com cara de quem vai ganhar!",
    "{n}, não adianta soprar a cartela… mas pode tentar!"
  ],
  esperaDupla: [
    "{n} já está de olho na cartela de {m}.",
    "{n} contra {m}: hoje tem clássico no bingo!",
    "{m}, esconda a sorte que {n} chegou!"
  ],
  // sorteio acontecendo
  jogo: [
    "Será que dessa vez {n} ganha?",
    "Bora ver se {n} vai ganhar!",
    "Vai, {n}, se esforça!",
    "{n} já está ficando com sono porque não ganhou nada ainda.",
    "{n}, acorda! A bola já saiu!",
    "{n} está olhando para a cartela, e a cartela está olhando para {n}.",
    "{n} já ensaiou o grito de BINGO umas dez vezes.",
    "Alguém traga um café para {n}, por favor!",
    "{n}, respira fundo: a próxima pode ser a sua!",
    "Se {n} ganhar hoje, vai contar essa história até o Natal que vem.",
    "{n} está em silêncio… ou é estratégia, ou é cochilo.",
    "Calma, {n}, a cartela não vai fugir!",
    "{n} prometeu dividir o prêmio. Todo mundo ouviu, né?",
    "A sorte está procurando {n}. Será que errou o endereço?",
    "{n}, confere direito essa cartela, hein!",
    "Torcida organizada de {n}, cadê vocês?",
    "{n} já combinou com as bolas. Elas é que não combinaram com {n}.",
    "Olha o suspense no rosto de {n}!",
    "{n} pediu para sortear mais devagar. Pedido negado!",
    "Hoje é o dia de {n}! Ou amanhã. Ou semana que vem.",
    "{n}, a mão já está perto do botão do BINGO?",
    "Será que {n} está marcando ou só fazendo pose?",
    "{n} falou que hoje não sai daqui sem ganhar. Vai dormir aqui, então!",
    "Um minuto de silêncio pela concentração de {n}."
  ],
  jogoDupla: [
    "{n} está de olho na cartela de {m}. Que feio!",
    "{n} ou {m}: quem grita BINGO primeiro?",
    "{m}, avisa {n} que é para marcar a cartela!",
    "{n} emprestou a sorte para {m} e agora quer de volta.",
    "{n} e {m} estão empatando: ninguém ganhou nada!",
    "{m} está rindo, mas {n} está chegando!",
    "Se {n} ganhar, {m} paga o lanche!"
  ],
  // alguém ganhou: {n} = quem ganhou, {m} = quem ainda não ganhou
  ganhou: [
    "{n} ganhou! Já pode pagar o lanche da turma.",
    "Olha a cara de felicidade de {n}!",
    "{n}, conta o segredo para a gente!",
    "Palmas para {n}! A sorte achou o endereço certo."
  ],
  ganhouDupla: [
    "{n} ganhou! E {m} diz que faltava só um…",
    "{m}, não chora! {n} divide o prêmio com você. Será?",
    "{n} comemorando e {m} pedindo revanche!",
    "{m} já quer conferir a cartela de {n} mais uma vez."
  ]
};
