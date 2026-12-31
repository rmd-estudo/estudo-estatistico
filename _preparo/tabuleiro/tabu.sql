alter table public.jogos_salas drop constraint if exists jogos_salas_jogo_check;
alter table public.jogos_salas add constraint jogos_salas_jogo_check check (jogo = any (array['impostor','cidade','arca','desenha','quemsou','jerico','verdade','naval','balanca','camelos','davi','pesca','travessia','pares','sumiu','feira','sinos','verso','caminho','canaa','dama','ovelhas','domino']));
-- jogos de tabuleiro da turma: a sala guarda a lista de jogadas, e cada aparelho repete todas na mesma ordem com a mesma semente
create function public._tabu_jogo(p text) returns boolean language sql immutable as $f$ select coalesce(p in ('canaa','dama','ovelhas','domino'),false) $f$;
create function public.tabu_criar(p_jogo text, p_config jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $f$ begin
  if not public._tabu_jogo(p_jogo) then raise exception 'JOGO'; end if;
  return public._jogo_nova(p_jogo,'',jsonb_build_object('tv',public._jogo_op(p_config,'tv','{sim}','nao'))); end $f$;
create function public.tabu_entrar(p_jogo text, p_codigo text, p_nome text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare s public.jogos_salas; begin
  if not public._tabu_jogo(p_jogo) then raise exception 'JOGO'; end if;
  select * into s from public.jogos_salas where codigo=upper(coalesce(p_codigo,'')) and jogo=p_jogo for update; if not found then raise exception 'SALA_NAO_EXISTE'; end if;
  if s.estado not in ('aberta','fim') then raise exception 'JA_COMECOU'; end if;
  if (select count(*) from public.jogos_jogadores where sala=s.codigo) >= (case p_jogo when 'dama' then 12 when 'canaa' then 6 else 4 end) then raise exception 'SALA_CHEIA'; end if;
  return public.jogo_entrar(p_jogo,s.codigo,p_nome); end $f$;
create function public.tabu_estado(p_codigo text, p_token text default null, p_de int default 0, p_rodada int default null) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare s public.jogos_salas; j public.jogos_jogadores; eu jsonb; de int; begin
  select * into s from public.jogos_salas where codigo=upper(coalesce(p_codigo,'')) and public._tabu_jogo(jogo); if not found then return null; end if;
  if p_token is not null then select * into j from public.jogos_jogadores where token_hash=public._bingo_hash(p_token) and sala=s.codigo; if not found then raise exception 'JOGADOR_NAO_EXISTE'; end if; eu := jsonb_build_object('id',j.id,'nome',j.nome,'joga',j.joga); end if;
  de := case when p_rodada is distinct from s.rodada then 0 else greatest(0,coalesce(p_de,0)) end;
  return jsonb_build_object('codigo',s.codigo,'jogo',s.jogo,'config',s.config,'estado',s.estado,'rodada',s.rodada,'versao',s.versao,'eu',eu,'semente',s.dados->'semente','ordem',s.dados->'ordem','vence',s.dados->'vence','de',de,
    'total',coalesce(jsonb_array_length(s.dados->'log'),0),'log',coalesce((select jsonb_agg(x order by k) from jsonb_array_elements(s.dados->'log') with ordinality z(x,k) where k>de),'[]'),
    'parado_ms',case when s.dados ? 'em' then round(extract(epoch from clock_timestamp()-(s.dados->>'em')::timestamptz)*1000) end,
    'jogadores',coalesce((select jsonb_agg(jsonb_build_object('id',id,'nome',nome,'joga',joga,'vivo',vivo) order by criado_em,id) from public.jogos_jogadores where sala=s.codigo),'[]')); end $f$;
create function public.tabu_agir(p_token text, p_tipo text, p_valor jsonb default '{}') returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare j public.jogos_jogadores; s public.jogos_salas; d jsonb; n int; dono public.jogos_jogadores; begin
  select * into j from public.jogos_jogadores where token_hash=public._bingo_hash(p_token); if not found then raise exception 'JOGADOR_NAO_EXISTE'; end if;
  select * into s from public.jogos_salas where codigo=j.sala and public._tabu_jogo(jogo) for update; if not found then raise exception 'SALA_NAO_EXISTE'; end if; d := s.dados; n := coalesce(jsonb_array_length(d->'log'),0);
  if p_tipo='sair' then if s.estado<>'jogando' or not j.joga then delete from public.jogos_jogadores where id=j.id; return public._jogo_mexeu(s.codigo); end if;
    update public.jogos_jogadores set vivo=false where id=j.id; if not exists (select 1 from public.jogos_jogadores where sala=s.codigo and joga and vivo) then perform public._jogo_fase(s.codigo,'fim',null); end if; return public._jogo_mexeu(s.codigo); end if;
  if s.estado<>'jogando' or not j.joga or s.rodada is distinct from (p_valor->>'r')::int or n is distinct from (p_valor->>'n')::int then return '{"ok":false}'; end if;
  if p_tipo='joga' then
    select * into dono from public.jogos_jogadores where sala=s.codigo and joga and id::text=p_valor->>'q'; if not found or n>=3000 or p_valor->'e' is null or length((p_valor->'e')::text)>160 then return '{"ok":false}'; end if;
    -- cada um joga na sua vez; quem saiu ou ficou 40 segundos parado, outro aparelho joga por ele
    if dono.id<>j.id and dono.vivo and (d->>'em')::timestamptz > clock_timestamp()-interval '40 seconds' then return '{"ok":false}'; end if;
    update public.jogos_salas set dados=d||jsonb_build_object('em',clock_timestamp(),'log',(d->'log')||jsonb_build_array(jsonb_build_object('q',dono.id,'e',p_valor->'e'))) where codigo=s.codigo; perform public._jogo_mexeu(s.codigo); return jsonb_build_object('ok',true,'n',n+1);
  elsif p_tipo='fim' then if length(coalesce((p_valor->'v')::text,''))>600 then return '{"ok":false}'; end if; update public.jogos_salas set dados=d||jsonb_build_object('vence',p_valor->'v') where codigo=s.codigo; perform public._jogo_fase(s.codigo,'fim',null); return public._jogo_mexeu(s.codigo);
  end if; raise exception 'AINDA_NAO'; end $f$;
create function public.tabu_comandar(p_codigo text, p_host text, p_acao text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare s public.jogos_salas; begin
  select * into s from public.jogos_salas where codigo=upper(coalesce(p_codigo,'')) and public._tabu_jogo(jogo) for update; if not found then raise exception 'SALA_NAO_EXISTE'; end if; if s.host_hash<>public._bingo_hash(p_host) then raise exception 'SO_QUEM_CRIOU'; end if;
  if p_acao='comecar' then if s.estado not in ('aberta','fim') then raise exception 'JA_COMECOU'; end if; if (select count(*) from public.jogos_jogadores where sala=s.codigo)<2 then raise exception 'POUCA_GENTE'; end if;
    update public.jogos_jogadores set joga=true, vivo=true, feito=false, pontos=0, extra='{}' where sala=s.codigo;
    update public.jogos_salas set rodada=rodada+1, dados=jsonb_build_object('semente',floor(random()*1000000)::int,'em',clock_timestamp(),'log','[]'::jsonb,'ordem',(select jsonb_agg(id order by random()) from public.jogos_jogadores where sala=s.codigo)) where codigo=s.codigo; perform public._jogo_fase(s.codigo,'jogando',null);
  elsif p_acao='encerrar' and s.estado='jogando' then perform public._jogo_fase(s.codigo,'fim',null);
  else raise exception 'AINDA_NAO'; end if; return public._jogo_mexeu(s.codigo); end $f$;
revoke all on function public._tabu_jogo(text) from public, anon, authenticated;
grant execute on function public.tabu_criar(text,jsonb), public.tabu_entrar(text,text,text), public.tabu_estado(text,text,int,int), public.tabu_agir(text,text,jsonb), public.tabu_comandar(text,text,text) to anon, authenticated;
notify pgrst, 'reload schema';
