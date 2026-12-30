alter table public.jogos_salas drop constraint if exists jogos_salas_jogo_check;
alter table public.jogos_salas add constraint jogos_salas_jogo_check check (jogo = any (array['impostor','cidade','arca','desenha','quemsou','jerico','verdade','naval','balanca','camelos','davi','pesca','travessia']));
-- os cinco jogos 3D da turma: sala, largada junta, placar ao vivo e, na arca, a vez de cada um
create function public.tres_criar(p_jogo text, p_config jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $f$ begin
  if p_jogo is null or p_jogo not in ('balanca','camelos','davi','pesca','travessia') then raise exception 'JOGO'; end if;
  return public._jogo_nova(p_jogo,'',jsonb_build_object('tv',public._jogo_op(p_config,'tv','{sim}','nao'),'ceu',public._jogo_op(p_config,'ceu','{tarde,noite}','dia'))); end $f$;
create function public.tres_entrar(p_jogo text, p_codigo text, p_nome text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare s public.jogos_salas; begin
  if p_jogo is null or p_jogo not in ('balanca','camelos','davi','pesca','travessia') then raise exception 'JOGO'; end if;
  select * into s from public.jogos_salas where codigo=upper(coalesce(p_codigo,'')) and jogo=p_jogo for update; if not found then raise exception 'SALA_NAO_EXISTE'; end if;
  if p_jogo='balanca' and s.estado not in ('aberta','fim') then raise exception 'JA_COMECOU'; end if;
  if (select count(*) from public.jogos_jogadores where sala=s.codigo) >= (case p_jogo when 'balanca' then 8 when 'camelos' then 12 else 30 end) then raise exception 'SALA_CHEIA'; end if;
  return public.jogo_entrar(p_jogo,s.codigo,p_nome); end $f$;
create function public._tres_bicho(n int) returns text language sql volatile as $f$ select case when n<2 then (array['Ovelha','Porco','Leão'])[1+floor(random()*3)::int] else (array['Elefante','Leão','Girafa','Ovelha','Porco','Macaco','Pinguim'])[1+floor(random()*7)::int] end $f$;
create function public._tres_vez(p_sala text, d jsonb) returns void language plpgsql set search_path to 'public' as $f$
declare o jsonb := d->'ordem'; t int := jsonb_array_length(d->'ordem'); v text := d->>'vez'; p int; vivos int; begin
  select count(*) into vivos from public.jogos_jogadores where sala=p_sala and joga and vivo;
  if vivos<=1 then update public.jogos_salas set dados=d||jsonb_build_object('vence',(select id from public.jogos_jogadores where sala=p_sala and joga and vivo)) where codigo=p_sala; perform public._jogo_fase(p_sala,'fim',null); return; end if;
  select ord-1 into p from jsonb_array_elements_text(o) with ordinality z(x,ord) where x=v; p := coalesce(p,-1);
  for i in 1..t loop p := (p+1)%t; v := o->>p; exit when exists (select 1 from public.jogos_jogadores where id::text=v and sala=p_sala and vivo); end loop;
  update public.jogos_salas set dados=d||jsonb_build_object('vez',v,'bicho',public._tres_bicho(jsonb_array_length(d->'itens'))) where codigo=p_sala; perform public._jogo_fase(p_sala,'jogando',22); end $f$;
create function public.tres_estado(p_codigo text, p_token text default null) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare s public.jogos_salas; j public.jogos_jogadores; eu jsonb; begin
  select * into s from public.jogos_salas where codigo=upper(coalesce(p_codigo,'')) and jogo in ('balanca','camelos','davi','pesca','travessia'); if not found then return null; end if;
  if p_token is not null then select * into j from public.jogos_jogadores where token_hash=public._bingo_hash(p_token) and sala=s.codigo; if not found then raise exception 'JOGADOR_NAO_EXISTE'; end if; eu := jsonb_build_object('id',j.id,'nome',j.nome,'joga',j.joga); end if;
  return jsonb_build_object('codigo',s.codigo,'jogo',s.jogo,'config',s.config,'estado',s.estado,'rodada',s.rodada,'versao',s.versao,'eu',eu,'falta_ms',case when s.fase_fim is not null then greatest(0,round(extract(epoch from s.fase_fim-clock_timestamp())*1000)) end,
    'passou_ms',case when s.dados ? 'inicio' then round(extract(epoch from clock_timestamp()-(s.dados->>'inicio')::timestamptz)*1000) end,'dados',s.dados-'inicio',
    'jogadores',coalesce((select jsonb_agg(jsonb_build_object('id',id,'nome',nome,'joga',joga,'vivo',vivo,'p',pontos,'q',coalesce(extra->'q','0'),'f',feito) order by criado_em,id) from public.jogos_jogadores where sala=s.codigo),'[]')); end $f$;
create function public.tres_agir(p_token text, p_tipo text, p_valor jsonb default '{}') returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare j public.jogos_jogadores; s public.jogos_salas; d jsonb; x numeric; it jsonb; begin
  select * into j from public.jogos_jogadores where token_hash=public._bingo_hash(p_token); if not found then raise exception 'JOGADOR_NAO_EXISTE'; end if;
  -- placar: só mexe na linha da própria pessoa, para muita gente jogar junto sem fila
  if p_tipo='placar' then
    if not exists (select 1 from public.jogos_salas where codigo=j.sala and jogo in ('camelos','davi','pesca','travessia') and estado='jogando' and rodada=(p_valor->>'r')::int) then return '{"ok":false}'; end if;
    update public.jogos_jogadores set pontos=greatest(0,least(9999,coalesce((p_valor->>'p')::numeric,0)))::int, extra=jsonb_build_object('q',greatest(-9,least(999999,coalesce((p_valor->>'q')::numeric,0)))::int), feito=feito or coalesce((p_valor->>'f')::boolean,false) where id=j.id and joga and not feito;
    if coalesce((p_valor->>'f')::boolean,false) then select * into s from public.jogos_salas where codigo=j.sala for update; if s.estado='jogando' then
      if not exists (select 1 from public.jogos_jogadores where sala=s.codigo and joga and not feito) then perform public._jogo_fase(s.codigo,'fim',null); return public._jogo_mexeu(s.codigo); end if;
      if s.jogo='camelos' and s.fase_fim>clock_timestamp()+interval '20 seconds' then perform public._jogo_fase(s.codigo,'jogando',20); end if; end if; end if; return '{"ok":true}'; end if;
  select * into s from public.jogos_salas where codigo=j.sala for update; d := s.dados;
  if p_tipo='sair' then if s.estado in ('aberta','fim') or not j.joga then delete from public.jogos_jogadores where id=j.id; return public._jogo_mexeu(s.codigo); end if;
    update public.jogos_jogadores set feito=true, vivo=false where id=j.id; if s.jogo='balanca' then if s.estado='jogando' and (d->>'vez'=j.id::text or (select count(*) from public.jogos_jogadores where sala=s.codigo and joga and vivo)<=1) then perform public._tres_vez(s.codigo,d); end if;
    elsif not exists (select 1 from public.jogos_jogadores where sala=s.codigo and joga and not feito) then perform public._jogo_fase(s.codigo,'fim',null); end if; return public._jogo_mexeu(s.codigo);
  elsif p_tipo='tempo' then if s.fase_fim is null or s.fase_fim>clock_timestamp() then raise exception 'AINDA_NAO'; end if;
    if s.jogo<>'balanca' then if s.estado='jogando' then perform public._jogo_fase(s.codigo,'fim',null); end if; return public._jogo_mexeu(s.codigo); end if;
    if s.estado='jogando' then d := d||jsonb_build_object('n',(d->>'n')::int+1,'ev',jsonb_build_object('q',d->'vez','b',d->'bicho','x',round((random()*5-2.5)::numeric,2))); update public.jogos_salas set dados=d where codigo=s.codigo; perform public._jogo_fase(s.codigo,'caindo',12); end if; return public._jogo_mexeu(s.codigo);
  elsif p_tipo='solta' then if s.jogo<>'balanca' or s.estado<>'jogando' or d->>'vez' is distinct from j.id::text then raise exception 'NAO_E_SUA_VEZ'; end if; x := greatest(-4,least(4,(p_valor->>'x')::numeric)); if x is null then raise exception 'AINDA_NAO'; end if;
    d := d||jsonb_build_object('n',(d->>'n')::int+1,'ev',jsonb_build_object('q',d->'vez','b',d->'bicho','x',round(x,2))); update public.jogos_salas set dados=d where codigo=s.codigo; perform public._jogo_fase(s.codigo,'caindo',12); return public._jogo_mexeu(s.codigo);
  -- quem soltou diz como ficou; se o aparelho dele sumir, depois de 6 segundos vale o de outra pessoa
  elsif p_tipo='resultado' then if s.jogo<>'balanca' or s.estado<>'caindo' or (p_valor->>'n')::int is distinct from (d->>'n')::int then return '{"ok":false}'; end if;
    if d->'ev'->>'q'<>j.id::text and s.fase_fim>clock_timestamp()+interval '6 seconds' then return '{"ok":false}'; end if;
    if coalesce((p_valor->>'ok')::boolean,false) then it := (d->'itens')||jsonb_build_array(jsonb_build_object('b',d->'ev'->'b','x',d->'ev'->'x'));
      if jsonb_typeof(p_valor->'pos')='array' and jsonb_array_length(p_valor->'pos')=jsonb_array_length(it) then select jsonb_agg(jsonb_build_object('b',e->'b','x',greatest(-4.6,least(4.6,round((p_valor->'pos'->>(k-1)::int)::numeric,2)))) order by k) into it from jsonb_array_elements(it) with ordinality z(e,k); end if;
      update public.jogos_jogadores set pontos=pontos+1 where id::text=d->'ev'->>'q'; d := d||jsonb_build_object('itens',it); perform public._tres_vez(s.codigo,d);
    else update public.jogos_jogadores set vivo=false, feito=true where id::text=d->'ev'->>'q'; d := d||jsonb_build_object('itens','[]'::jsonb,'virou',d->'ev'->'q','viradas',coalesce((d->>'viradas')::int,0)+1); perform public._tres_vez(s.codigo,d); end if; return public._jogo_mexeu(s.codigo);
  end if; raise exception 'AINDA_NAO'; end $f$;
create function public.tres_comandar(p_codigo text, p_host text, p_acao text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare s public.jogos_salas; d jsonb; n int; begin
  select * into s from public.jogos_salas where codigo=upper(coalesce(p_codigo,'')) and jogo in ('balanca','camelos','davi','pesca','travessia') for update; if not found then raise exception 'SALA_NAO_EXISTE'; end if; if s.host_hash<>public._bingo_hash(p_host) then raise exception 'SO_QUEM_CRIOU'; end if;
  if p_acao='comecar' then if s.estado not in ('aberta','fim') then raise exception 'JA_COMECOU'; end if; select count(*) into n from public.jogos_jogadores where sala=s.codigo; if n<2 then raise exception 'POUCA_GENTE'; end if;
    update public.jogos_jogadores set joga=true, vivo=true, feito=false, pontos=0, extra='{}' where sala=s.codigo; d := jsonb_build_object('semente',floor(random()*1000000)::int,'inicio',clock_timestamp());
    if s.jogo='balanca' then d := d||jsonb_build_object('n',0,'itens','[]'::jsonb,'ordem',(select jsonb_agg(id order by random()) from public.jogos_jogadores where sala=s.codigo)); end if; update public.jogos_salas set rodada=rodada+1, dados=d where codigo=s.codigo;
    if s.jogo='balanca' then perform public._tres_vez(s.codigo,d); else perform public._jogo_fase(s.codigo,'jogando',case s.jogo when 'camelos' then 100 when 'travessia' then 110 else 66 end); end if;
  elsif p_acao='encerrar' and s.estado in ('jogando','caindo') then perform public._jogo_fase(s.codigo,'fim',null);
  elsif p_acao='zerar' then perform public._jogo_fase(s.codigo,'aberta',null); else raise exception 'AINDA_NAO'; end if; return public._jogo_mexeu(s.codigo); end $f$;
revoke all on function public._tres_bicho(int), public._tres_vez(text,jsonb) from public, anon, authenticated;
grant execute on function public.tres_criar(text,jsonb), public.tres_entrar(text,text,text), public.tres_estado(text,text), public.tres_agir(text,text,jsonb), public.tres_comandar(text,text,text) to anon, authenticated;
notify pgrst, 'reload schema';
