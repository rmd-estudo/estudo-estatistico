create table public.jerico_versos(id int primary key, nivel int not null check (nivel in (1,2,3)), texto text not null unique, certa text not null, erradas text[] not null check (cardinality(erradas)=2), ref text not null);
insert into public.jerico_versos select k, c[1]::int, c[2], c[3], c[4:5], c[6] from (select k, string_to_array(l,'|') c from regexp_split_to_table($t$1|O Senhor é o meu pastor; nada me…|faltará|assustará|separará|Salmo 23:1
1|No princípio criou Deus os céus e a…|terra|lua|arca|Gênesis 1:1
1|Aquele que não ama não conhece a Deus, porque Deus é…|amor|rei|forte|1 João 4:8
1|Eu sou o caminho, a verdade e a…|vida|paz|porta|João 14:6
1|Eu sou a luz do…|mundo|sol|templo|João 8:12
1|Honra a teu pai e a tua…|mãe|casa|avó|Êxodo 20:12
1|Eu sou o pão da…|vida|mesa|terra|João 6:35
1|Eu sou o bom…|pastor|rei|vizinho|João 10:11
1|Lâmpada para os meus pés é a tua…|palavra|estrela|igreja|Salmo 119:105
1|Amarás o teu próximo como a ti…|mesmo|sempre|todo|Mateus 22:39
1|Posso todas as coisas naquele que me…|fortalece|conhece|escuta|Filipenses 4:13
1|O Senhor é a minha luz e a minha…|salvação|canção|janela|Salmo 27:1
1|Tudo quanto tem fôlego louve ao…|Senhor|rei|céu|Salmo 150:6
1|Crê no Senhor Jesus Cristo e serás…|salvo|rico|forte|Atos 16:31
1|Este é o dia que fez o…|Senhor|sol|rei|Salmo 118:24
1|Orai sem…|cessar|falar|dormir|1 Tessalonicenses 5:17
1|Alegrei-me quando me disseram: Vamos à casa do…|Senhor|rei|pastor|Salmo 122:1
1|Santo, Santo, Santo é o Senhor dos…|Exércitos|mares|montes|Isaías 6:3
1|O meu socorro vem do…|Senhor|monte|rei|Salmo 121:2
1|Porque um menino nos nasceu, um filho se nos…|deu|perdeu|chamou|Isaías 9:6
2|Porque Deus amou o mundo de tal maneira que deu o seu Filho…|unigênito|mais velho|escolhido|João 3:16
2|Buscai primeiro o Reino de Deus, e a sua…|justiça|glória|palavra|Mateus 6:33
2|O temor do Senhor é o princípio da…|sabedoria|alegria|vitória|Provérbios 9:10
2|Se Deus é por nós, quem será…|contra nós|por vós|mais forte|Romanos 8:31
2|O choro pode durar uma noite, mas a alegria vem pela…|manhã|tarde|fé|Salmo 30:5
2|A resposta branda desvia o…|furor|caminho|inimigo|Provérbios 15:1
2|Mil cairão ao teu lado, e dez mil, à tua…|direita|esquerda|frente|Salmo 91:7
2|Aquele que habita no esconderijo do…|Altíssimo|deserto|templo|Salmo 91:1
2|Bem-aventurados os limpos de…|coração|mãos|roupa|Mateus 5:8
2|Conhecereis a verdade, e a verdade vos…|libertará|guiará|julgará|João 8:32
2|Os que esperam no Senhor renovarão as suas…|forças|roupas|promessas|Isaías 40:31
2|Deus é o nosso refúgio e…|fortaleza|caminho|escudo|Salmo 46:1
2|Vinde a mim, todos os que estais cansados e…|oprimidos|perdidos|famintos|Mateus 11:28
2|Vós sois o sal da…|terra|mesa|vida|Mateus 5:13
2|Pedi, e dar-se-vos-á; buscai e…|encontrareis|recebereis|esperareis|Mateus 7:7
2|Porque, onde estiver o vosso tesouro, aí estará também o vosso…|coração|dinheiro|caminho|Mateus 6:21
2|Oh! Quão bom e quão suave é que os irmãos vivam em…|união|festa|Sião|Salmo 133:1
2|Instrui o menino no caminho em que deve…|andar|crescer|correr|Provérbios 22:6
2|Todas as coisas contribuem juntamente para o bem daqueles que amam a…|Deus|verdade|paz|Romanos 8:28
2|Combati o bom combate, acabei a carreira, guardei a…|fé|espada|coroa|2 Timóteo 4:7
3|A fé é o firme fundamento das coisas que se…|esperam|veem|pedem|Hebreus 11:1
3|Não por força, nem por violência, mas pelo meu…|Espírito|poder|nome|Zacarias 4:6
3|Eu sei que o meu Redentor…|vive|vem|reina|Jó 19:25
3|Mas o justo viverá da…|fé|lei|graça|Romanos 1:17
3|Enganoso é o coração, mais do que todas as…|coisas|almas|nações|Jeremias 17:9
3|Deleita-te também no Senhor, e ele te concederá o que deseja o teu…|coração|espírito|caminho|Salmo 37:4
3|Entrega o teu caminho ao Senhor; confia nele, e ele tudo…|fará|verá|sabe|Salmo 37:5
3|Filho meu, não te esqueças da minha…|lei|voz|casa|Provérbios 3:1
3|Confia no Senhor de todo o teu coração e não te estribes no teu próprio…|entendimento|caminho|poder|Provérbios 3:5
3|A palavra de Deus é viva, e eficaz, e mais penetrante do que qualquer…|espada|flecha|lança|Hebreus 4:12
3|Revesti-vos de toda a armadura de…|Deus|luz|bronze|Efésios 6:11
3|Pela graça sois salvos, por meio da…|fé|lei|oração|Efésios 2:8
3|Porque o salário do pecado é a…|morte|culpa|tristeza|Romanos 6:23
3|Os céus manifestam a glória de…|Deus|Sião|Israel|Salmo 19:1
3|Eis que estou à porta e…|bato|espero|chamo|Apocalipse 3:20
3|Escondi a tua palavra no meu…|coração|templo|quarto|Salmo 119:11
3|Elevo os meus olhos para os…|montes|céus|mares|Salmo 121:1
3|Melhor é serem dois do que…|um|três|muitos|Eclesiastes 4:9
3|Sujeitai-vos, pois, a Deus; resisti ao diabo, e ele…|fugirá de vós|cairá por terra|terá medo|Tiago 4:7
3|O Senhor é bom, uma fortaleza no dia da…|angústia|batalha|colheita|Naum 1:7$t$, E'\n') with ordinality x(l,k)) y;
alter table public.jerico_versos enable row level security; revoke all on public.jerico_versos from anon, authenticated;
