create or replace function public.desenha_criar(p_nome text, p_config jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_cod text; v_host text := encode(extensions.gen_random_bytes(24),'hex'); c jsonb := coalesce(p_config,'{}'::jsonb); begin
  delete from public.jogos_salas where atualizado_em < now() - interval '3 days';
  if (select count(*) from public.jogos_salas where criado_em > now() - interval '1 hour') > 200 then raise exception 'MUITAS_SALAS'; end if;
  loop v_cod := upper(substr(translate(encode(extensions.gen_random_bytes(8),'base64'),'+/=0O1ILoil',''),1,5)); exit when length(v_cod)=5 and not exists (select 1 from public.jogos_salas where codigo=v_cod); end loop;
  c := jsonb_build_object('publico',case when c->>'publico' in ('criancas','jovens','adultos') then c->>'publico' else 'misto' end,'parte',case when c->>'parte' in ('at','nt','igreja','tudo') then c->>'parte' else 'biblia' end,
    'palpite',case when c->>'palpite'='escolher' then 'escolher' else 'escrever' end,'tempo',case when c->>'tempo' in ('60','120') then (c->>'tempo')::int else 90 end,'qtd',case when c->>'qtd' in ('v2','6','10') then c->>'qtd' else 'v1' end);
  insert into public.jogos_salas(codigo,jogo,host_hash,nome,config) values (v_cod,'desenha',public._bingo_hash(v_host),left(nullif(btrim(coalesce(p_nome,'')),''),60),c);
  return jsonb_build_object('codigo',v_cod,'host',v_host); end $f$;
create or replace function public.desenha_entrar(p_codigo text, p_nome text) returns jsonb language sql security definer set search_path to 'public' as $f$ select public.jogo_entrar('desenha',p_codigo,p_nome) $f$;
-- palavras que contam no palpite: sem acento, sem artigos
create or replace function public._desenha_tk(p text) returns text[] language sql immutable set search_path to 'public' as $f$
  select coalesce(array_agg(w),'{}') from regexp_split_to_table(regexp_replace(translate(lower(coalesce(p,'')),'áàâãäéèêëíìîïóòôõöúùûüç','aaaaaeeeeiiiiooooouuuuc'),'[^a-z0-9]+',' ','g'),' ') w where w<>'' and w not in ('o','a','os','as','de','do','da','dos','das','e','em','no','na','nos','nas','um','uma','com','que','se','pelo','pela','pelos','para') $f$;
-- mesma palavra, perdoando um erro de digitação nas palavras de 5 letras ou mais
create or replace function public._desenha_ig(a text, b text) returns boolean language plpgsql immutable set search_path to 'public' as $f$
declare i int := 1; begin
  if a=b then return true; end if; if least(length(a),length(b))<4 or greatest(length(a),length(b))<5 or abs(length(a)-length(b))>1 then return false; end if;
  while substr(a,i,1)=substr(b,i,1) loop i:=i+1; end loop;
  return substr(a,i+1)=substr(b,i+1) or substr(a,i)=substr(b,i+1) or substr(a,i+1)=substr(b,i) or (substr(a,i,1)=substr(b,i+1,1) and substr(a,i+1,1)=substr(b,i,1) and substr(a,i+2)=substr(b,i+2)); end $f$;
create or replace function public._desenha_julga(p_palpite text, p_aceita text[]) returns text language plpgsql immutable set search_path to 'public' as $f$
declare g text[] := public._desenha_tk(p_palpite); a text; k text[]; q boolean := false; n int; begin
  if cardinality(g)=0 or cardinality(g)>7 then return 'errado'; end if;
  foreach a in array p_aceita loop k := string_to_array(a,' '); select count(*) into n from unnest(k) x where exists (select 1 from unnest(g) y where public._desenha_ig(x,y)); if n=cardinality(k) then return 'certo'; end if; q := q or n>0; end loop;
  return case when q then 'quente' else 'errado' end; end $f$;
-- próxima pessoa a desenhar (quem desenhou menos vezes, pela ordem de chegada) e duas opções para ela escolher
create or replace function public._desenha_vez(p_sala text) returns void language plpgsql set search_path to 'public' as $f$
declare s public.jogos_salas; j public.jogos_jogadores; us jsonb; op jsonb; ni int[]; k int; begin
  select * into s from public.jogos_salas where codigo=p_sala; us := coalesce(s.dados->'usadas','[]'::jsonb); k := case s.config->>'qtd' when 'v1' then 1 when 'v2' then 2 end;
  select * into j from public.jogos_jogadores where sala=p_sala order by coalesce((extra->>'d')::int,0), criado_em limit 1;
  if j.id is null or (k is not null and coalesce((j.extra->>'d')::int,0)>=k) or (k is null and s.rodada>=(s.config->>'qtd')::int) or s.rodada>=80 then perform public._jogo_fase(p_sala,'fim',null); return; end if;
  ni := case s.config->>'publico' when 'criancas' then '{1}'::int[] when 'jovens' then '{1,2}' when 'adultos' then '{2,3}' else '{1,2,3}' end;
  for i in 1..2 loop
    select jsonb_agg(id) into op from (select id from public.desenha_lista where nivel=any(ni) and (s.config->>'parte'='tudo' or parte=s.config->>'parte' or (s.config->>'parte'='biblia' and parte<>'igreja')) and not us @> to_jsonb(id) order by random() limit 2) x;
    exit when jsonb_array_length(coalesce(op,'[]'))=2; us := '[]'::jsonb; end loop;
  update public.jogos_jogadores set joga=true, feito=false, papel=case when id=j.id then 'desenha' else 'adivinha' end, extra=(extra-'ate')||case when id=j.id then jsonb_build_object('d',coalesce((extra->>'d')::int,0)+1) else '{}'::jsonb end where sala=p_sala;
  update public.jogos_salas set rodada=rodada+1, dados=(dados-'id'-'alt')||jsonb_build_object('ops',op,'usadas',us,'vez',j.nome,'palpites','[]'::jsonb,'acertos','[]'::jsonb) where codigo=p_sala;
  perform public._jogo_fase(p_sala,'escolha',25); end $f$;
create or replace function public._desenha_abrir(p_sala text, p_op int) returns void language plpgsql set search_path to 'public' as $f$
declare s public.jogos_salas; v int; alt jsonb; q public.desenha_lista; begin
  select * into s from public.jogos_salas where codigo=p_sala; v := (s.dados->'ops'->>p_op)::int; select * into q from public.desenha_lista where id=v;
  if s.config->>'palpite'='escolher' then select jsonb_agg(p order by random()) into alt from (select q.palavra p union all (select x.palavra from public.desenha_lista x where x.id<>v and (x.parte='igreja')=(q.parte='igreja') and not x.aceita && q.aceita and not (s.dados->'ops') @> to_jsonb(x.id) order by abs(x.nivel-q.nivel), random() limit 7)) z; end if;
  update public.jogos_salas set dados=dados||jsonb_build_object('id',v,'alt',alt,'usadas',(dados->'usadas')||to_jsonb(v)) where codigo=p_sala; perform public._jogo_fase(p_sala,'desenho',(s.config->>'tempo')::int+3); end $f$;
create or replace function public.desenha_estado(p_codigo text, p_token text default null) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare s public.jogos_salas; j public.jogos_jogadores; d jsonb; eu jsonb; q public.desenha_lista; ab boolean; k int; begin
  select * into s from public.jogos_salas where codigo=upper(coalesce(p_codigo,'')) and jogo='desenha'; if not found then return null; end if; d := s.dados; ab := s.estado='resposta'; k := case s.config->>'qtd' when 'v1' then 1 when 'v2' then 2 end;
  if s.estado in ('desenho','resposta') then select * into q from public.desenha_lista where id=(d->>'id')::int; end if;
  if p_token is not null then
    select * into j from public.jogos_jogadores where token_hash=public._bingo_hash(p_token) and sala=s.codigo; if not found then raise exception 'JOGADOR_NAO_EXISTE'; end if;
    eu := jsonb_build_object('id',j.id,'nome',j.nome,'joga',j.joga,'feito',j.feito,'pontos',j.pontos,'papel',j.papel,'espera_ms',greatest(0,round(((j.extra->>'ate')::numeric-extract(epoch from clock_timestamp()))*1000)))
      ||case when j.papel='desenha' and s.estado='escolha' then jsonb_build_object('ops',(select jsonb_agg(jsonb_build_object('palavra',l.palavra,'ref',l.ref) order by o) from jsonb_array_elements_text(d->'ops') with ordinality z(x,o) join public.desenha_lista l on l.id=x::int))
             when j.papel='desenha' and s.estado='desenho' then jsonb_build_object('palavra',q.palavra,'ref',q.ref) when s.estado='desenho' and not j.feito then jsonb_build_object('alt',d->'alt') else '{}'::jsonb end;
  end if;
  return jsonb_build_object('codigo',s.codigo,'nome',s.nome,'config',s.config,'estado',s.estado,'rodada',s.rodada,'versao',s.versao,'vez',d->'vez',
    'total',case when k is null then (s.config->>'qtd')::int else greatest(s.rodada,least(80,k*(select count(*) from public.jogos_jogadores where sala=s.codigo))) end,
    'falta_ms',case when s.fase_fim is not null then greatest(0,round(extract(epoch from s.fase_fim-clock_timestamp())*1000)) end,
    'palpites',case when s.estado in ('desenho','resposta') then d->'palpites' end,'acertos',case when s.estado in ('desenho','resposta') then d->'acertos' end,
    'resposta',case when ab then jsonb_build_object('id',q.id,'palavra',q.palavra,'ref',q.ref) end,'galeria',case when s.estado='fim' then coalesce(d->'feitos','[]'::jsonb) end,
    'eu',eu,'jogadores',coalesce((select jsonb_agg(jsonb_build_object('id',id,'nome',nome,'joga',joga,'feito',feito,'pontos',pontos,'desenha',papel='desenha') order by criado_em) from public.jogos_jogadores where sala=s.codigo),'[]'::jsonb)); end $f$;
create or replace function public.desenha_agir(p_token text, p_tipo text, p_valor text default null) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare j public.jogos_jogadores; s public.jogos_salas; q public.desenha_lista; t text; r text; n int; begin
  select * into j from public.jogos_jogadores where token_hash=public._bingo_hash(p_token); if not found then raise exception 'JOGADOR_NAO_EXISTE'; end if;
  select * into s from public.jogos_salas where codigo=j.sala and jogo='desenha' for update; if not found then raise exception 'SALA_NAO_EXISTE'; end if;
  select * into j from public.jogos_jogadores where id=j.id; if not j.joga then raise exception 'PROXIMA_RODADA'; end if;
  if p_tipo in ('escolher','passar') then
    if s.estado<>'escolha' or j.papel is distinct from 'desenha' then raise exception 'JA_PASSOU'; end if;
    if p_tipo='passar' then update public.jogos_salas set rodada=rodada-1 where codigo=s.codigo; perform public._desenha_vez(s.codigo);
    else if p_valor is null or p_valor !~ '^[01]$' then raise exception 'VOTO'; end if; perform public._desenha_abrir(s.codigo,p_valor::int); end if;
  elsif p_tipo='palpite' then
    if s.estado<>'desenho' or j.papel='desenha' or j.feito or s.fase_fim + interval '2 seconds' < clock_timestamp() then raise exception 'JA_PASSOU'; end if;
    if (j.extra->>'ate')::numeric > extract(epoch from clock_timestamp()) then raise exception 'ESPERE'; end if;
    t := left(btrim(regexp_replace(regexp_replace(coalesce(p_valor,''),'[^[:alnum:] ,.!?''-]','','g'),'\s+',' ','g')),40); if cardinality(public._desenha_tk(t))=0 then raise exception 'PALPITE'; end if;
    select * into q from public.desenha_lista where id=(s.dados->>'id')::int;
    if s.config->>'palpite'='escolher' then if not (s.dados->'alt') @> to_jsonb(p_valor) then raise exception 'VOTO'; end if; r := case when p_valor=q.palavra then 'certo' else 'errado' end; t := p_valor; else r := public._desenha_julga(t,q.aceita); end if;
    if public._desenha_tk(t) && array['merda','bosta','porra','caralho','puta','puto','viado','buceta','cu','foda','fodase','foder','desgraca','desgracado','cacete','piroca','arrombado','vagabunda','vagabundo','corno','otario','idiota','burra','imbecil','capeta'] then raise exception 'PALAVRA'; end if;
    if r='certo' then
      n := jsonb_array_length(s.dados->'acertos'); update public.jogos_jogadores set feito=true, pontos=pontos+greatest(5-n,2) where id=j.id;
      if n<5 then update public.jogos_jogadores set pontos=pontos+1 where sala=s.codigo and papel='desenha'; end if;
      update public.jogos_salas set dados=jsonb_set(dados,'{acertos}',(dados->'acertos')||jsonb_build_object('nome',j.nome,'pontos',greatest(5-n,2))) where codigo=s.codigo; t := null;
    else update public.jogos_jogadores set extra=extra||jsonb_build_object('ate',extract(epoch from clock_timestamp())+case when s.config->>'palpite'='escolher' then 6 else 1 end) where id=j.id; end if;
    update public.jogos_salas set dados=jsonb_set(dados,'{palpites}',(select coalesce(jsonb_agg(x order by o),'[]'::jsonb) from (select x,o from jsonb_array_elements((dados->'palpites')||jsonb_build_object('i',coalesce((dados->'palpites'->-1->>'i')::int,0)+1,'nome',j.nome,'t',t,'r',r)) with ordinality z(x,o) order by o desc limit 12) y)) where codigo=s.codigo;
  else raise exception 'JA_PASSOU'; end if;
  update public.jogos_salas set versao=versao+1, atualizado_em=now() where codigo=s.codigo; return jsonb_build_object('ok',true,'r',r); end $f$;
create or replace function public.desenha_comandar(p_codigo text, p_host text, p_acao text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare s public.jogos_salas; begin
  s := public._jogo_host(p_codigo,p_host,'desenha');
  if p_acao='comecar' then
    if s.estado<>'aberta' then raise exception 'JA_COMECOU'; end if; if (select count(*) from public.jogos_jogadores where sala=s.codigo) < 3 then raise exception 'POUCA_GENTE'; end if; perform public._desenha_vez(s.codigo);
  elsif p_acao='pular' then if s.estado<>'escolha' then raise exception 'AINDA_NAO'; end if; update public.jogos_salas set rodada=rodada-1 where codigo=s.codigo; perform public._desenha_vez(s.codigo);
  elsif p_acao='avancar' then
    if s.estado='escolha' then perform public._desenha_abrir(s.codigo,0);
    elsif s.estado='desenho' then update public.jogos_salas set dados=dados||jsonb_build_object('feitos',coalesce(dados->'feitos','[]'::jsonb)||jsonb_build_object('r',rodada,'nome',dados->'vez','palavra',(select palavra from public.desenha_lista where id=(s.dados->>'id')::int))) where codigo=s.codigo; perform public._jogo_fase(s.codigo,'resposta',null);
    elsif s.estado='resposta' then perform public._desenha_vez(s.codigo); else raise exception 'AINDA_NAO'; end if;
  elsif p_acao='encerrar' then if s.estado not in ('escolha','resposta') then raise exception 'AINDA_NAO'; end if; perform public._jogo_fase(s.codigo,'fim',null);
  elsif p_acao='zerar' then
    delete from public.desenha_tracos where sala=s.codigo; update public.jogos_jogadores set pontos=0, joga=false, feito=false, papel=null, extra='{}'::jsonb where sala=s.codigo;
    update public.jogos_salas set rodada=0, dados=jsonb_build_object('usadas',coalesce(dados->'usadas','[]'::jsonb)) where codigo=s.codigo; perform public._jogo_fase(s.codigo,'aberta',null);
  else raise exception 'ACAO'; end if;
  update public.jogos_salas set versao=versao+1, atualizado_em=now() where codigo=s.codigo; return '{"ok":true}'::jsonb; end $f$;
-- os traços: o celular manda em pedacinhos numerados e a TV busca a partir do último que tem
create or replace function public.desenha_tracar(p_token text, p_rodada int, p_n int, p_ops jsonb) returns boolean language plpgsql security definer set search_path to 'public' as $f$
declare s public.jogos_salas; begin
  select s2.* into s from public.jogos_jogadores j join public.jogos_salas s2 on s2.codigo=j.sala where j.token_hash=public._bingo_hash(p_token) and j.papel='desenha' and s2.jogo='desenha';
  if not found or s.estado<>'desenho' or s.rodada<>p_rodada then raise exception 'JA_PASSOU'; end if;
  if p_n is null or p_n<0 or p_n>600 or jsonb_typeof(p_ops) is distinct from 'array' or length(p_ops::text)>12000 then raise exception 'GRANDE'; end if;
  insert into public.desenha_tracos(sala,rodada,n,ops) values (s.codigo,p_rodada,p_n,p_ops) on conflict do nothing; return true; end $f$;
create or replace function public.desenha_ver(p_codigo text, p_rodada int, p_desde int default 0) returns jsonb language sql stable security definer set search_path to 'public' as $f$
  select coalesce(jsonb_agg(jsonb_build_array(n,ops) order by n),'[]'::jsonb) from public.desenha_tracos where sala=upper(coalesce(p_codigo,'')) and rodada=p_rodada and n>=p_desde $f$;
revoke all on function public._desenha_tk(text), public._desenha_ig(text,text), public._desenha_julga(text,text[]), public._desenha_vez(text), public._desenha_abrir(text,int) from public, anon, authenticated;
grant execute on function public.desenha_criar(text,jsonb), public.desenha_entrar(text,text), public.desenha_estado(text,text), public.desenha_agir(text,text,text), public.desenha_comandar(text,text,text), public.desenha_tracar(text,int,int,jsonb), public.desenha_ver(text,int,int) to anon, authenticated;
notify pgrst, 'reload schema';
