create table public.quemsou_pessoas(id int primary key, nivel int not null check (nivel in (1,2,3)), genero text not null check (genero in ('m','f')), tipo text not null, nome text not null unique, pistas text[] not null check (cardinality(pistas)=5), ref text not null);
insert into public.quemsou_pessoas select k, c[1]::int, c[2], c[3], c[4], string_to_array(c[5],';'), c[6] from (select k, string_to_array(l,'|') c from regexp_split_to_table($t$1|m|homem|Noé|Obedeci a Deus quando quase ninguém obedecia.;Passei muito tempo construindo com madeira.;Tive três filhos.;Cuidei de muitos animais ao mesmo tempo.;Entrei na arca antes do dilúvio.|Gênesis 6 a 9
1|m|rei|Davi|Eu era o filho mais novo da minha casa.;Eu tocava harpa.;Cuidava das ovelhas do meu pai.;Fui rei de Israel.;Venci o gigante Golias.|1 Samuel 16 e 17
1|m|cajado|Moisés|Fui criado num palácio.;Cuidei das ovelhas do meu sogro.;Eu dizia que não sabia falar bem.;Vi um arbusto em chamas que não se queimava.;Deus me usou para tirar o povo do Egito.|Êxodo 2 a 14
1|m|profeta|Jonas|Viajei num navio.;Tentei fugir de uma ordem de Deus.;Por minha causa veio uma tempestade.;Fui mandado para a cidade de Nínive.;Passei três dias dentro de um grande peixe.|Jonas 1 a 3
1|m|profeta|Daniel|Fui levado para longe da minha terra quando era jovem.;Não quis a comida do rei.;Eu orava três vezes por dia.;Eu explicava os sonhos do rei.;Passei uma noite na cova dos leões.|Daniel 1 a 6
1|f|mulher|Maria|Eu morava em Nazaré.;Fiz uma viagem até Belém.;Meu noivo se chamava José.;Um anjo chamado Gabriel falou comigo.;Sou a mãe de Jesus.|Lucas 1 e 2
1|m|homem|José do Egito|Eu tinha muitos irmãos.;Meus sonhos causaram inveja.;Ganhei do meu pai uma túnica especial.;Fui vendido como escravo.;Governei o Egito e salvei muita gente da fome.|Gênesis 37 a 41
1|m|guerreiro|Sansão|Um anjo avisou que eu ia nascer.;Fui juiz de Israel.;Matei um leão com as mãos.;Contei o meu segredo para Dalila.;Meu cabelo comprido tinha a ver com a minha força.|Juízes 13 a 16
1|m|pescador|Pedro|Meu irmão se chamava André.;Eu trabalhava com redes.;Andei sobre as águas por um momento.;Neguei Jesus três vezes.;Antes eu me chamava Simão.|Mateus 4, 14, 16 e 26
1|m|homem|Zaqueu|Eu era rico.;Eu morava em Jericó.;Eu cobrava impostos.;Eu era baixinho.;Subi numa árvore para ver Jesus.|Lucas 19:1-10
1|m|homem|Adão|Nunca fui criança.;Dei nome aos animais.;Minha casa era um jardim.;Meus filhos se chamavam Caim, Abel e Sete.;Fui o primeiro homem.|Gênesis 2 a 4
1|f|mulher|Eva|Nunca fui criança.;Morei no jardim do Éden.;Fui mãe de Caim e Abel.;Conversei com uma serpente.;Fui a primeira mulher.|Gênesis 2 a 4
2|m|cajado|Abraão|Deixei a minha terra sem saber para onde ia.;Eu morava em tendas.;Deus me mandou olhar para as estrelas.;Minha esposa se chamava Sara.;Fui pai de Isaque aos cem anos.|Gênesis 12 a 21
2|m|cajado|Jacó|Eu tinha um irmão gêmeo.;Trabalhei muitos anos para o meu sogro.;Lutei até o amanhecer e ganhei um novo nome.;Sonhei com uma escada que ia até o céu.;Tive doze filhos homens.|Gênesis 25 a 35
2|f|rainha|Ester|Fui criada pelo meu primo.;Eu morava longe da terra do meu povo.;Escondi de que povo eu era.;Tornei-me rainha.;Arrisquei a vida para salvar o meu povo.|Ester 2 a 5
2|f|mulher|Rute|Eu não nasci em Israel.;Fiquei viúva.;Colhi espigas no campo para viver.;Não abandonei a minha sogra.;Casei com Boaz.|Rute 1 a 4
2|m|rei|Salomão|Meu pai também foi rei.;Escrevi muitos provérbios.;Recebi a visita da rainha de Sabá.;Construí o templo de Jerusalém.;Pedi sabedoria a Deus.|1 Reis 3 a 10
2|m|profeta|Elias|Fui alimentado por corvos.;Fugi da rainha Jezabel.;Orei, e ficou anos sem chover.;Desafiei os profetas de Baal no monte Carmelo.;Subi ao céu num redemoinho.|1 Reis 17 a 19 e 2 Reis 2
2|m|guerreiro|Josué|Fui espiar uma terra desconhecida.;Fui ajudante de Moisés.;Vi o sol parar.;Levei o povo para dentro da Terra Prometida.;Comandei as voltas em torno de Jericó.|Números 13 e Josué 1 a 10
2|m|guerreiro|Gideão|Eu malhava trigo escondido.;Pedi um sinal com um pedaço de lã.;Deus diminuiu o meu exército.;Lutamos com trombetas, jarros e tochas.;Venci com trezentos homens.|Juízes 6 e 7
2|m|profeta|João Batista|Meus pais já eram velhos quando eu nasci.;Morei no deserto.;Eu comia gafanhotos e mel.;Eu pregava para o povo se arrepender.;Batizei Jesus no rio Jordão.|Lucas 1 e Mateus 3
2|m|homem|Paulo|Eu fazia tendas.;Eu perseguia os cristãos.;Fiquei três dias sem enxergar.;Sobrevivi a um naufrágio.;Escrevi muitas cartas que estão na Bíblia.|Atos 9, 18 e 27
2|m|homem|Tomé|Eu era um dos doze.;Também me chamavam de Dídimo.;Eu não estava lá quando Jesus apareceu aos outros.;Quis ver as marcas dos pregos.;Só acreditei depois de ver.|João 20:24-29
2|f|mulher|Marta|Eu morava em Betânia.;Recebi Jesus na minha casa.;Eu me preocupava com o serviço da casa.;Minha irmã se chamava Maria.;Meu irmão Lázaro voltou a viver.|Lucas 10 e João 11
3|m|guerreiro|Calebe|Fui espiar a Terra Prometida.;Não tive medo dos gigantes.;Fiquei do lado de Josué.;Com oitenta e cinco anos, eu ainda tinha força para lutar.;Recebi Hebrom como herança.|Números 13 e Josué 14
3|f|mulher|Débora|Eu me sentava debaixo de uma palmeira.;Eu era profetisa.;O povo me procurava para resolver problemas.;Fui com Baraque para a batalha.;Fui juíza em Israel.|Juízes 4 e 5
3|m|homem|Neemias|Eu servia vinho ao rei.;Chorei quando recebi notícias da minha cidade.;Pedi cartas ao rei para viajar.;Muita gente zombou da minha obra.;Reconstruí os muros de Jerusalém.|Neemias 1 a 6
3|m|profeta|Jeremias|Deus me chamou quando eu era jovem.;Vi um oleiro trabalhando com barro.;Fui jogado numa cisterna cheia de lama.;Avisei o povo sobre a Babilônia.;Muitos me chamam de profeta chorão.|Jeremias 1, 18 e 38
3|f|mulher|Ana|Eu não conseguia ter filhos.;Chorei e orei na casa de Deus.;O sacerdote pensou que eu estivesse bêbada.;Fiz uma promessa a Deus.;Sou a mãe do profeta Samuel.|1 Samuel 1
3|f|mulher|Raabe|Minha casa ficava no muro da cidade.;Escondi dois homens no terraço.;Pendurei um cordão vermelho na janela.;Minha família foi salva.;Eu morava em Jericó.|Josué 2 e 6
3|m|guerreiro|Naamã|Eu era comandante de um exército.;Eu tinha uma doença de pele.;Uma menina me falou de um profeta.;Quase fui embora com raiva.;Mergulhei sete vezes no Jordão e fiquei curado.|2 Reis 5
3|m|homem|Mefibosete|Meu avô foi rei.;Caí quando era criança e machuquei os pés.;Meu pai se chamava Jônatas.;Davi me tratou com bondade.;Passei a comer sempre à mesa do rei.|2 Samuel 4 e 9
3|m|homem|Nicodemos|Eu era fariseu.;Eu era um líder dos judeus.;Ajudei no sepultamento de Jesus.;Ouvi que era preciso nascer de novo.;Visitei Jesus de noite.|João 3 e 19
3|m|homem|Estêvão|Fui escolhido para cuidar da ajuda às viúvas.;Meu rosto parecia o de um anjo.;Fiz um longo discurso.;Vi o céu aberto.;Morri apedrejado por crer em Jesus.|Atos 6 e 7
3|f|mulher|Lídia|Eu já adorava a Deus antes de conhecer Paulo.;Ouvi a mensagem na beira de um rio.;Hospedei missionários na minha casa.;Eu estava em Filipos.;Eu vendia púrpura.|Atos 16
3|m|homem|Timóteo|Meu pai era grego.;Minha avó se chamava Loide.;Aprendi as Escrituras desde criança.;Viajei com Paulo.;Recebi duas cartas de Paulo que estão na Bíblia.|Atos 16 e 2 Timóteo 1$t$, E'\n') with ordinality x(l,k)) y;
alter table public.quemsou_pessoas enable row level security; revoke all on public.quemsou_pessoas from anon, authenticated;
