create table public.desenha_lista(id int primary key, nivel int not null check (nivel in (1,2,3)), parte text not null check (parte in ('at','nt','igreja')), palavra text not null unique, aceita text[] not null, ref text);
create table public.desenha_tracos(sala text not null references public.jogos_salas(codigo) on delete cascade, rodada int not null, n int not null, ops jsonb not null, primary key(sala,rodada,n));
alter table public.desenha_lista enable row level security; alter table public.desenha_tracos enable row level security;
revoke all on public.desenha_lista, public.desenha_tracos from anon, authenticated;
insert into public.desenha_lista(id,nivel,parte,palavra,aceita,ref) select k, c[1]::int, c[2], c[3], string_to_array(c[4],';'), nullif(c[5],'') from (select k, string_to_array(l,'|') c from regexp_split_to_table($t$1|at|Arca de Noé|arca|Gênesis 6:14
1|at|Arco-íris|arco iris;arcoiris|Gênesis 9:13
1|at|Davi e Golias|golias;davi gigante|1 Samuel 17:49
1|at|Jonas e o grande peixe|jonas;baleia;grande peixe|Jonas 1:17
1|at|Daniel na cova dos leões|daniel leao;daniel leoes;cova leao;cova leoes;daniel cova|Daniel 6:16
1|at|A serpente no jardim do Éden|serpente;cobra|Gênesis 3:1
1|at|Adão e Eva|adao eva|Gênesis 3:20
1|at|Moisés no cestinho|moises cesto;moises cestinho;bebe cesto;bebe cestinho;moises bebe|Êxodo 2:3
1|at|O mar se abrindo|mar abrindo;mar aberto;mar vermelho;mar abriu|Êxodo 14:21
1|at|As tábuas dos dez mandamentos|tabuas;tabua;mandamentos|Êxodo 34:28
1|at|A pomba com a folha de oliveira|pomba|Gênesis 8:11
1|at|A harpa de Davi|harpa|1 Samuel 16:23
1|at|Sansão e o cabelo comprido|sansao|Juízes 16:17
1|nt|A estrela de Belém|estrela|Mateus 2:9
1|nt|Jesus na manjedoura|manjedoura;jesus bebe;menino jesus;nascimento jesus|Lucas 2:7
1|nt|A ovelha perdida|ovelha|Lucas 15:4
1|nt|Cinco pães e dois peixes|paes peixes;pao peixe;paes peixe;pao peixes|João 6:9
1|nt|Zaqueu na árvore|zaqueu|Lucas 19:4
1|nt|A cruz de Jesus|cruz|João 19:17
1|nt|O barco na tempestade|tempestade;barco|Marcos 4:37
1|nt|Pedro andando sobre as águas|pedro agua;pedro aguas;andando agua;andando aguas;andar agua;andar aguas|Mateus 14:29
1|nt|Jesus no jumentinho|jumentinho;jumento;burrinho;burro|João 12:14
1|nt|Os presentes dos magos|presentes;presente;magos|Mateus 2:11
1|nt|A casa na rocha|casa rocha;casa pedra|Mateus 7:24
1|nt|A rede cheia de peixes|rede|Lucas 5:6
1|nt|O anjo e os pastores|anjo|Lucas 2:9-10
1|igreja|A Bíblia|biblia|
1|igreja|O prédio da igreja|igreja|
1|igreja|O violão do louvor|violao;guitarra|
1|igreja|O coral|coral;coro|
1|igreja|O microfone do pastor|microfone|
1|igreja|Santa Ceia|ceia|
1|igreja|Batismo nas águas|batismo;batizar;batizando;batizado|
1|igreja|Pessoa orando de joelhos|orando;oracao;joelhos;joelho;ajoelhado;ajoelhada|
1|igreja|O envelope da oferta|envelope;oferta;dizimo|
1|igreja|Escola dominical|escola dominical;escola biblica;ebd|
1|igreja|Casamento na igreja|casamento;noiva;noivos|
2|at|A torre de Babel|torre|Gênesis 11:4
2|at|A escada de Jacó|escada|Gênesis 28:12
2|at|A sarça ardente|sarca;arbusto fogo;planta fogo;arvore fogo|Êxodo 3:2
2|at|A túnica de José|tunica;roupa jose;capa jose|Gênesis 37:3
2|at|As muralhas de Jericó|jerico;muralha;muralhas|Josué 6:20
2|at|A mulher de Ló virando estátua de sal|estatua sal;mulher lo;mulher sal|Gênesis 19:26
2|at|A fornalha de fogo|fornalha|Daniel 3:23
2|at|A praga das rãs|ras;ra;sapos;sapo|Êxodo 8:6
2|at|O maná caindo do céu|mana|Êxodo 16:4
2|at|Elias e o carro de fogo|carro fogo;carruagem;elias fogo;elias ceu|2 Reis 2:11
2|at|Elias alimentado pelos corvos|corvos;corvo|1 Reis 17:6
2|at|O bezerro de ouro|bezerro;boi ouro;vaca ouro|Êxodo 32:4
2|at|A arca da aliança|arca alianca|Êxodo 25:10
2|at|Sansão derrubando as colunas|sansao colunas;sansao coluna;sansao templo;derrubando colunas|Juízes 16:29-30
2|at|A mão escrevendo na parede|mao parede;mao escrevendo|Daniel 5:5
2|at|A rainha Ester|ester|Ester 2:17
2|nt|A parábola do semeador|semeador;semeando;semente;sementes|Lucas 8:5
2|nt|O filho pródigo e os porcos|prodigo;porcos;porco|Lucas 15:15-16
2|nt|O bom samaritano|samaritano|Lucas 10:33
2|nt|A água virando vinho|vinho|João 2:9
2|nt|O galo cantando para Pedro|galo|Mateus 26:74
2|nt|As trinta moedas de Judas|moedas;judas|Mateus 26:15
2|nt|A última ceia|ceia|Mateus 26:26
2|nt|O túmulo vazio|tumulo;sepulcro|Lucas 24:2-3
2|nt|Lázaro saindo do túmulo|lazaro|João 11:44
2|nt|A coroa de espinhos|coroa espinhos;coroa espinho;espinhos|Mateus 27:29
2|nt|O naufrágio de Paulo|naufragio;paulo navio;paulo barco|Atos 27:41
2|nt|Paulo e Silas na prisão|prisao;paulo silas;cadeia|Atos 16:25
2|nt|O paralítico descendo pelo telhado|paralitico;telhado|Marcos 2:4
2|nt|O camelo e o fundo da agulha|camelo;agulha|Mateus 19:24
2|nt|As dez virgens com as lâmpadas|virgens;lampadas|Mateus 25:1
2|igreja|Vigília|vigilia|
2|igreja|Retiro de jovens|retiro;acampamento|
2|igreja|Grupo de louvor|louvor;banda|
2|igreja|Visita no hospital|visita;hospital|
2|igreja|Culto no lar|culto lar;culto casa|
2|igreja|Cantina da igreja|cantina;lanche|
2|igreja|O ônibus da igreja|onibus|
2|igreja|Pastor pregando|pastor;pregando;pregacao;pregador|
2|igreja|Apresentação de bebê|apresentacao bebe;apresentacao crianca;apresentando bebe|
2|igreja|Evangelismo na rua|evangelismo;evangelizar;evangelizando|
2|igreja|A equipe de som|som;mesa som|
3|at|Abraão contando as estrelas|abraao estrelas;abraao estrela;contando estrelas|Gênesis 15:5
3|at|Abraão e Isaque no monte|isaque|Gênesis 22:9-10
3|at|José vendido pelos irmãos|jose vendido;jose irmaos|Gênesis 37:28
3|at|As vacas gordas e as vacas magras|vacas;vaca|Gênesis 41:2-4
3|at|Moisés tirando água da rocha|moises rocha;moises pedra;agua rocha;agua pedra|Números 20:11
3|at|A serpente de bronze|serpente;cobra|Números 21:9
3|at|A jumenta de Balaão|balaao;jumenta|Números 22:28
3|at|Gideão e os trezentos|gideao|Juízes 7:16
3|at|Rute colhendo espigas|rute|Rute 2:3
3|at|O julgamento de Salomão|salomao|1 Reis 3:24-25
3|at|O vale de ossos secos|ossos;osso|Ezequiel 37:1
3|at|O machado que flutuou|machado|2 Reis 6:5-6
3|at|Naamã mergulhando no Jordão|naama|2 Reis 5:14
3|at|Jó e os seus três amigos|jo amigos;amigos jo|Jó 2:11
3|at|A estátua do sonho de Nabucodonosor|estatua;nabucodonosor|Daniel 2:31
3|at|O azeite da viúva|azeite;viuva;oleo|2 Reis 4:5-6
3|nt|A armadura de Deus|armadura|Efésios 6:11
3|nt|João Batista comendo gafanhotos|joao batista;gafanhotos;gafanhoto|Mateus 3:4
3|nt|A mulher tocando na roupa de Jesus|mulher roupa;mulher manto;mulher tocando;tocando roupa;fluxo sangue|Marcos 5:27
3|nt|A oferta da viúva pobre|viuva|Marcos 12:42
3|nt|Êutico caindo da janela|eutico;janela|Atos 20:9
3|nt|Paulo caindo no caminho de Damasco|damasco;paulo caindo;paulo caiu;saulo|Atos 9:3-4
3|nt|O joio e o trigo|joio;trigo|Mateus 13:25
3|nt|A moeda na boca do peixe|moeda peixe;moeda boca|Mateus 17:27
3|nt|A videira e os ramos|videira;parreira;ramos;uvas|João 15:5
3|nt|A porta estreita|porta estreita;caminho estreito|Mateus 7:13
3|nt|O rico e o mendigo Lázaro|lazaro;rico mendigo|Lucas 16:20
3|nt|Paulo picado pela víbora|vibora;paulo cobra;paulo serpente|Atos 28:3
3|nt|Os cavaleiros do Apocalipse|cavaleiros;cavaleiro;cavalos|Apocalipse 6:2-8
3|nt|Jesus lavando os pés dos discípulos|lavando pes;lava pes;lavar pes;jesus pes|João 13:5
3|nt|O lobo em pele de ovelha|lobo|Mateus 7:15
3|nt|O véu do templo rasgado|veu;cortina|Mateus 27:51
3|igreja|Reunião de obreiros|obreiros;reuniao|
3|igreja|Culto de ação de graças|acao gracas;gracas|
3|igreja|Assembleia da igreja|assembleia|
3|igreja|Jejum|jejum|
3|igreja|Testemunho|testemunho;testemunhando|
3|igreja|Missionário viajando|missionario;missao;missoes|
3|igreja|Imposição de mãos|imposicao maos;impor maos|
3|igreja|Ensaio do coral|ensaio;coral|
3|igreja|Unção com óleo|uncao;oleo;ungindo|
3|igreja|Culto de oração|culto oracao;oracao;orando|
3|igreja|Consagração de pastor|consagracao;pastor|$t$, E'\n') with ordinality x(l,k)) y;
