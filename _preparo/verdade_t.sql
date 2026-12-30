create table public.verdade_frases(id int primary key, nivel int not null check (nivel in (1,2,3)), parte text not null check (parte in ('at','nt','ditado')), verdade boolean not null, frase text not null unique, explica text not null, ref text);
insert into public.verdade_frases select k, c[1]::int, c[2], c[3]='V', c[4], c[5], nullif(c[6],'') from (select k, string_to_array(l,'|') c from regexp_split_to_table($t$1|at|V|Noé levou animais para dentro da arca.|Os bichos entraram aos pares.|Gênesis 7:8-9
1|at|V|Davi cuidava de ovelhas antes de ser rei.|Ele era o pastor da família.|1 Samuel 16:11
1|at|V|Uma jumenta falou com um homem.|Foi a jumenta de Balaão.|Números 22:28
1|at|V|Jonas orou dentro da barriga do peixe.|Ele pediu socorro a Deus lá de dentro.|Jonas 2:1
1|at|V|Deus descansou no sétimo dia.|Ele fez tudo em seis dias.|Gênesis 2:2
1|at|V|Sansão matou um leão com as próprias mãos.|Ele não tinha nada na mão.|Juízes 14:5-6
1|at|V|Os leões não machucaram Daniel na cova.|Deus mandou um anjo fechar a boca deles.|Daniel 6:22
1|at|F|Noé construiu a arca de ferro.|A arca era de madeira.|Gênesis 6:14
1|at|F|Golias era baixinho.|Ele era um gigante, com quase três metros.|1 Samuel 17:4
1|at|F|Moisés abriu o mar com uma espada.|Ele estendeu a mão com a vara, e Deus abriu o mar.|Êxodo 14:16
1|at|F|Adão e Eva moravam numa ilha.|Eles moravam no jardim do Éden.|Gênesis 2:8
1|at|F|José ganhou do pai um cavalo branco.|Ele ganhou uma túnica especial.|Gênesis 37:3
1|at|F|Davi venceu Golias com arco e flecha.|Foi com uma funda e uma pedra.|1 Samuel 17:50
1|at|F|Os dez mandamentos foram escritos em folhas de ouro.|Foram escritos em tábuas de pedra.|Êxodo 31:18
1|at|F|A pomba voltou para a arca com uma flor no bico.|Era uma folha de oliveira.|Gênesis 8:11
1|nt|V|Jesus nasceu em Belém.|Belém ficava na Judeia.|Mateus 2:1
1|nt|V|Jesus andou sobre as águas.|Os discípulos pensaram que era um fantasma.|Mateus 14:25-26
1|nt|V|Um menino tinha cinco pães e dois peixes.|Jesus alimentou uma multidão com eles.|João 6:9
1|nt|V|Jesus escolheu doze apóstolos.|Ele orou a noite toda antes de escolher.|Lucas 6:12-13
1|nt|V|Quando nasceu, Jesus foi colocado numa manjedoura.|Não havia lugar na hospedaria.|Lucas 2:7
1|nt|V|Jesus dormiu no barco durante uma tempestade.|Os discípulos o acordaram com medo.|Marcos 4:37-38
1|nt|V|Os magos levaram ouro, incenso e mirra para Jesus.|Eles seguiram uma estrela.|Mateus 2:11
1|nt|V|O pai do filho pródigo fez uma festa quando ele voltou.|Teve roupa nova, anel e música.|Lucas 15:22-25
1|nt|F|Zaqueu era um homem alto.|Ele era baixo, e por isso subiu na árvore.|Lucas 19:3-4
1|nt|F|Pedro era carpinteiro.|Ele era pescador.|Mateus 4:18
1|nt|F|Jesus mandou as crianças ficarem longe dele.|Ele mandou deixar as crianças chegarem perto.|Marcos 10:14
1|nt|F|João Batista batizou Jesus no rio Nilo.|Foi no rio Jordão.|Mateus 3:13
1|nt|F|Jesus transformou água em leite numa festa.|Ele transformou água em vinho.|João 2:9
1|nt|F|Jesus ressuscitou depois de um mês.|Ele ressuscitou no terceiro dia.|1 Coríntios 15:4
1|nt|F|Jesus entrou em Jerusalém montado num camelo.|Foi num jumentinho.|João 12:14
2|at|V|Um machado de ferro boiou na água.|Foi um milagre no tempo de Eliseu.|2 Reis 6:5-7
2|at|V|O rei Nabucodonosor comeu capim como os bois.|Isso durou até ele reconhecer a Deus.|Daniel 4:33-34
2|at|V|Corvos levaram comida para o profeta Elias.|Levavam pão e carne, de manhã e à tarde.|1 Reis 17:6
2|at|V|O sol parou no céu durante uma batalha de Josué.|Josué pediu isso a Deus.|Josué 10:12-13
2|at|V|A mulher de Ló virou uma estátua de sal.|Ela olhou para trás.|Gênesis 19:26
2|at|V|Elias subiu ao céu num redemoinho.|Eliseu viu tudo acontecer.|2 Reis 2:11
2|at|V|Sansão amarrou tochas no rabo de trezentas raposas.|Ele soltou as raposas nas plantações dos filisteus.|Juízes 15:4-5
2|at|V|Esaú trocou o direito de filho mais velho por comida.|Foi um cozido de lentilhas.|Gênesis 25:33-34
2|at|F|A Bíblia diz que Eva comeu uma maçã.|Ela fala só em fruto, sem dizer qual era.|Gênesis 3:6
2|at|F|Moisés entrou na Terra Prometida com o povo.|Ele só viu a terra de longe, do alto do monte.|Deuteronômio 34:4-5
2|at|F|Abraão não quis sair da sua terra.|Ele obedeceu a Deus e partiu.|Gênesis 12:4
2|at|F|O rei Saul era o mais baixo do povo.|Ele era mais alto do que todos.|1 Samuel 9:2
2|at|F|Quem achou o bebê Moisés no rio foi a esposa do faraó.|Foi a filha do faraó.|Êxodo 2:5
2|at|F|Rute abandonou a sogra e voltou para a sua terra.|Ela ficou com Noemi.|Rute 1:16
2|at|F|No dilúvio, choveu cem dias e cem noites.|Foram quarenta dias e quarenta noites.|Gênesis 7:12
2|nt|V|Jesus mandou Pedro buscar uma moeda na boca de um peixe.|Era para pagar um imposto.|Mateus 17:27
2|nt|V|Um rapaz dormiu e caiu da janela durante a pregação de Paulo.|Ele se chamava Êutico, e voltou a viver.|Atos 20:9-10
2|nt|V|Paulo foi picado por uma cobra e não morreu.|Ele sacudiu a cobra no fogo.|Atos 28:3-5
2|nt|V|Jesus lavou os pés dos discípulos.|Foi um exemplo de humildade.|João 13:5
2|nt|V|A Bíblia diz que Jesus chorou.|Foi antes de ele ressuscitar Lázaro.|João 11:35
2|nt|V|João Batista comia gafanhotos e mel.|Ele morava no deserto.|Mateus 3:4
2|nt|V|Um galo cantou depois que Pedro negou Jesus.|Jesus tinha avisado que seria assim.|Mateus 26:74-75
2|nt|F|A Bíblia diz que os magos eram três reis.|Ela não diz quantos eram, nem que eram reis.|Mateus 2:1
2|nt|F|Judas traiu Jesus por cem moedas de ouro.|Foram trinta moedas de prata.|Mateus 26:15
2|nt|F|Paulo era um dos doze discípulos que andavam com Jesus.|Ele só conheceu Jesus depois, no caminho de Damasco.|Atos 9:3-5
2|nt|F|Lázaro estava morto havia só um dia.|Já eram quatro dias.|João 11:39
2|nt|F|Só Jesus andou sobre as águas.|Pedro também deu alguns passos.|Mateus 14:29
2|ditado|F|“Deus ajuda quem cedo madruga” está na Bíblia.|É só um ditado popular.|
2|ditado|F|“Faça a sua parte, que eu te ajudarei” está na Bíblia.|É um ditado popular.|
2|ditado|F|“A voz do povo é a voz de Deus” está na Bíblia.|É um ditado popular.|
3|at|V|A cama do rei Ogue tinha uns quatro metros de comprimento.|Eram nove côvados, e a cama era de ferro.|Deuteronômio 3:11
3|at|V|Josias começou a reinar com oito anos.|Ele reinou trinta e um anos.|2 Reis 22:1
3|at|V|Metusalém viveu 969 anos.|É a maior idade contada na Bíblia.|Gênesis 5:27
3|at|V|Um homem venceu seiscentos filisteus com um ferrão de tocar bois.|Foi Sangar.|Juízes 3:31
3|at|V|Salomão teve setecentas esposas.|Elas fizeram o coração dele se desviar.|1 Reis 11:3
3|at|V|O nome de Deus não aparece no livro de Ester.|Mesmo assim, dá para ver o cuidado dele na história.|Livro de Ester
3|at|V|O rei Ezequias ganhou mais quinze anos de vida.|Deus ouviu a oração dele.|2 Reis 20:5-6
3|at|V|Um grupo de rapazes chamou o profeta Eliseu de careca.|Eles zombaram dele no caminho de Betel.|2 Reis 2:23
3|at|F|Jó perdeu tudo e ficou pobre até o fim da vida.|Deus deu a ele o dobro do que tinha antes.|Jó 42:10
3|at|F|Davi construiu o templo de Jerusalém.|Quem construiu foi Salomão, filho dele.|1 Reis 6:1
3|at|F|Arão era o irmão mais novo de Moisés.|Arão era três anos mais velho.|Êxodo 7:7
3|at|F|Gideão venceu os midianitas com dez mil homens.|Foram só trezentos.|Juízes 7:7
3|at|F|Elias e Eliseu são a mesma pessoa.|Eliseu foi o ajudante que continuou o trabalho de Elias.|1 Reis 19:19-21
3|at|F|Jonas ficou feliz quando Deus perdoou Nínive.|Ele ficou irritado.|Jonas 4:1
3|at|F|Lia era a irmã mais nova de Raquel.|Lia era a mais velha.|Gênesis 29:16
3|nt|V|Jesus escreveu no chão com o dedo.|A Bíblia não conta o que ele escreveu.|João 8:6
3|nt|V|Jesus curou a sogra de Pedro.|Ela estava com febre.|Mateus 8:14-15
3|nt|V|Paulo trabalhava fazendo tendas.|Áquila e Priscila tinham a mesma profissão.|Atos 18:2-3
3|nt|V|Um anjo tirou Pedro da prisão.|As correntes caíram das mãos dele.|Atos 12:7
3|nt|V|O carcereiro de Paulo e Silas foi batizado na mesma noite.|Toda a família dele também foi.|Atos 16:33
3|nt|V|João estava na ilha de Patmos quando recebeu o Apocalipse.|Ele estava lá por causa da palavra de Deus.|Apocalipse 1:9
3|nt|V|Pedro cortou a orelha de um homem chamado Malco.|Malco era servo do sumo sacerdote.|João 18:10
3|nt|F|Barnabé foi escolhido para o lugar de Judas.|O escolhido foi Matias.|Atos 1:26
3|nt|F|O Apocalipse foi enviado a doze igrejas da Ásia.|Foram sete igrejas.|Apocalipse 1:4
3|nt|F|A Bíblia diz que o dinheiro é a raiz de todos os males.|Ela fala do amor ao dinheiro.|1 Timóteo 6:10
3|nt|F|Lucas era um dos doze apóstolos.|Ele era médico e companheiro de Paulo.|Colossenses 4:14
3|nt|F|Tomé acreditou na mesma hora que Jesus tinha ressuscitado.|Ele só acreditou depois de ver.|João 20:25-28
3|ditado|F|“Os fins justificam os meios” está na Bíblia.|Não está, e a Bíblia não ensina isso.|
3|ditado|F|“Deus escreve certo por linhas tortas” está na Bíblia.|É um ditado popular.|
3|ditado|F|“Dize-me com quem andas, e te direi quem és” está na Bíblia.|É um ditado, mas Provérbios ensina algo parecido.|Provérbios 13:20$t$, E'\n') with ordinality x(l,k)) y;
alter table public.verdade_frases enable row level security; revoke all on public.verdade_frases from anon, authenticated;
