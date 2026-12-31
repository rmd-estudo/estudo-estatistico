alter table public.jogos_salas drop constraint if exists jogos_salas_jogo_check;
alter table public.jogos_salas add constraint jogos_salas_jogo_check check (jogo = any (array['impostor','cidade','arca','desenha','quemsou','jerico','verdade','naval','balanca','camelos','davi','pesca','travessia','pares','sumiu','feira','sinos','verso','caminho']));
-- jogos de memória em família: todos recebem o mesmo desafio, cada um no seu ritmo, e a TV mostra o placar
create function public._memo_jogo(p text) returns boolean language sql immutable as $f$ select coalesce(p in ('pares','sumiu','feira','sinos','verso','caminho'),false) $f$;
create function public.memo_criar(p_jogo text, p_config jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $f$ begin
  if not public._memo_jogo(p_jogo) then raise exception 'JOGO'; end if;
  return public._jogo_nova(p_jogo,'',jsonb_build_object('tv',public._jogo_op(p_config,'tv','{sim}','nao'),'nivel',public._jogo_op(p_config,'nivel','{medio,dificil}','facil'))); end $f$;
create function public.memo_entrar(p_jogo text, p_codigo text, p_nome text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare s public.jogos_salas; begin
  if not public._memo_jogo(p_jogo) then raise exception 'JOGO'; end if;
  select * into s from public.jogos_salas where codigo=upper(coalesce(p_codigo,'')) and jogo=p_jogo for update; if not found then raise exception 'SALA_NAO_EXISTE'; end if;
  if s.estado not in ('aberta','fim') then raise exception 'JA_COMECOU'; end if;
  if (select count(*) from public.jogos_jogadores where sala=s.codigo) >= 20 then raise exception 'SALA_CHEIA'; end if;
  return public.jogo_entrar(p_jogo,s.codigo,p_nome); end $f$;
create function public.memo_estado(p_codigo text, p_token text default null) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare s public.jogos_salas; j public.jogos_jogadores; eu jsonb; begin
  select * into s from public.jogos_salas where codigo=upper(coalesce(p_codigo,'')) and public._memo_jogo(jogo); if not found then return null; end if;
  if p_token is not null then select * into j from public.jogos_jogadores where token_hash=public._bingo_hash(p_token) and sala=s.codigo; if not found then raise exception 'JOGADOR_NAO_EXISTE'; end if; eu := jsonb_build_object('id',j.id,'nome',j.nome,'joga',j.joga); end if;
  return jsonb_build_object('codigo',s.codigo,'jogo',s.jogo,'config',s.config,'estado',s.estado,'rodada',s.rodada,'versao',s.versao,'eu',eu,'falta_ms',case when s.fase_fim is not null then greatest(0,round(extract(epoch from s.fase_fim-clock_timestamp())*1000)) end,'dados',s.dados,
    'jogadores',coalesce((select jsonb_agg(jsonb_build_object('id',id,'nome',nome,'joga',joga,'p',pontos,'q',coalesce(extra->'q','0'),'f',feito) order by criado_em,id) from public.jogos_jogadores where sala=s.codigo),'[]')); end $f$;
create function public.memo_agir(p_token text, p_tipo text, p_valor jsonb default '{}') returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare j public.jogos_jogadores; s public.jogos_salas; begin
  select * into j from public.jogos_jogadores where token_hash=public._bingo_hash(p_token); if not found then raise exception 'JOGADOR_NAO_EXISTE'; end if;
  select * into s from public.jogos_salas where codigo=j.sala and public._memo_jogo(jogo) for update; if not found then raise exception 'SALA_NAO_EXISTE'; end if;
  if p_tipo='placar' then if s.estado<>'jogando' or s.rodada is distinct from (p_valor->>'r')::int then return '{"ok":false}'; end if;
    update public.jogos_jogadores set pontos=greatest(pontos,least(100,coalesce((p_valor->>'p')::numeric,0)))::int, extra=jsonb_build_object('q',greatest(0,least(9,coalesce((p_valor->>'q')::numeric,0)))::int), feito=coalesce((p_valor->>'f')::boolean,false) where id=j.id and joga and not feito;
  elsif p_tipo='sair' then if s.estado<>'jogando' or not j.joga then delete from public.jogos_jogadores where id=j.id; return public._jogo_mexeu(s.codigo); end if; update public.jogos_jogadores set feito=true where id=j.id;
  elsif p_tipo='tempo' then if s.fase_fim is null or s.fase_fim>clock_timestamp() then raise exception 'AINDA_NAO'; end if; if s.estado='jogando' then perform public._jogo_fase(s.codigo,'fim',null); end if; return public._jogo_mexeu(s.codigo);
  else raise exception 'AINDA_NAO'; end if;
  if s.estado='jogando' and not exists (select 1 from public.jogos_jogadores where sala=s.codigo and joga and not feito) then perform public._jogo_fase(s.codigo,'fim',null); end if; return public._jogo_mexeu(s.codigo); end $f$;
create function public.memo_comandar(p_codigo text, p_host text, p_acao text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare s public.jogos_salas; begin
  select * into s from public.jogos_salas where codigo=upper(coalesce(p_codigo,'')) and public._memo_jogo(jogo) for update; if not found then raise exception 'SALA_NAO_EXISTE'; end if; if s.host_hash<>public._bingo_hash(p_host) then raise exception 'SO_QUEM_CRIOU'; end if;
  if p_acao='comecar' then if s.estado not in ('aberta','fim') then raise exception 'JA_COMECOU'; end if; if (select count(*) from public.jogos_jogadores where sala=s.codigo)<2 then raise exception 'POUCA_GENTE'; end if;
    update public.jogos_jogadores set joga=true, vivo=true, feito=false, pontos=0, extra='{}' where sala=s.codigo; update public.jogos_salas set rodada=rodada+1, dados=jsonb_build_object('semente',floor(random()*1000000)::int) where codigo=s.codigo; perform public._jogo_fase(s.codigo,'jogando',1800);
  elsif p_acao='encerrar' and s.estado='jogando' then perform public._jogo_fase(s.codigo,'fim',null);
  else raise exception 'AINDA_NAO'; end if; return public._jogo_mexeu(s.codigo); end $f$;
revoke all on function public._memo_jogo(text) from public, anon, authenticated;
grant execute on function public.memo_criar(text,jsonb), public.memo_entrar(text,text,text), public.memo_estado(text,text), public.memo_agir(text,text,jsonb), public.memo_comandar(text,text,text) to anon, authenticated;
notify pgrst, 'reload schema';
