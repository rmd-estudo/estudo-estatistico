create function public.quemsou_criar(p_nome text, p_config jsonb) returns jsonb language sql security definer set search_path to 'public' as $f$
  select public._jogo_nova('quemsou',p_nome,jsonb_build_object('publico',public._jogo_op(p_config,'publico','{criancas,jovens,adultos}','misto'),'qtd',public._jogo_op(p_config,'qtd','{4,8,10}','6')::int,'tempo',public._jogo_op(p_config,'tempo','{12,25}','18')::int)) $f$;
create function public.quemsou_entrar(p_codigo text, p_nome text) returns jsonb language sql security definer set search_path to 'public' as $f$ select public.jogo_entrar('quemsou',p_codigo,p_nome) $f$;
create function public._quemsou_perguntar(p_sala text) returns void language plpgsql set search_path to 'public' as $f$
declare s public.jogos_salas; q public.quemsou_pessoas; us jsonb; ni int[]; alvo int; op jsonb; begin
  select * into s from public.jogos_salas where codigo=p_sala; us := coalesce(s.dados->'usadas','[]'::jsonb); ni := public._jogo_niveis(s.config->>'publico'); alvo := ni[1+s.rodada%cardinality(ni)];
  for i in 1..2 loop select * into q from public.quemsou_pessoas where nivel=any(ni) and not us @> to_jsonb(id) order by (nivel=alvo) desc, random() limit 1; exit when found; us := '[]'::jsonb; end loop;
  -- as outras cinco: do mesmo nível, e pelo menos duas do mesmo sexo
  select jsonb_agg(nome order by random()) into op from (select q.nome union all (select nome from public.quemsou_pessoas where id<>q.id and genero=q.genero order by abs(nivel-q.nivel), random() limit 3) union all (select nome from public.quemsou_pessoas where id<>q.id and genero<>q.genero order by abs(nivel-q.nivel), random() limit 2)) z;
  update public.jogos_jogadores set joga=true, feito=false, extra=extra-'t'-'g' where sala=p_sala;
  update public.jogos_salas set rodada=rodada+1, dados=dados||jsonb_build_object('id',q.id,'n',1,'op',op,'usadas',us||to_jsonb(q.id)) where codigo=p_sala; perform public._jogo_fase(p_sala,'pista',(s.config->>'tempo')::int+3); end $f$;
create function public.quemsou_estado(p_codigo text, p_token text default null) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare s public.jogos_salas; j public.jogos_jogadores; q public.quemsou_pessoas; eu jsonb; ab boolean; n int; begin
  select * into s from public.jogos_salas where codigo=upper(coalesce(p_codigo,'')) and jogo='quemsou'; if not found then return null; end if; ab := s.estado='revelacao'; n := (s.dados->>'n')::int; if s.estado in ('pista','revelacao') then select * into q from public.quemsou_pessoas where id=(s.dados->>'id')::int; end if;
  if p_token is not null then select * into j from public.jogos_jogadores where token_hash=public._bingo_hash(p_token) and sala=s.codigo; if not found then raise exception 'JOGADOR_NAO_EXISTE'; end if;
    eu := jsonb_build_object('id',j.id,'nome',j.nome,'joga',j.joga,'feito',j.feito,'pontos',j.pontos,'ganhou',coalesce(j.extra->'g','0'),'tentou',s.estado='pista' and coalesce((j.extra->>'t')::int,0)=n,'erradas',coalesce(j.extra->'e'->(s.dados->>'id'),'[]')); end if;
  return jsonb_build_object('codigo',s.codigo,'nome',s.nome,'config',s.config,'estado',s.estado,'rodada',s.rodada,'versao',s.versao,'falta_ms',case when s.fase_fim is not null then greatest(0,round(extract(epoch from s.fase_fim-clock_timestamp())*1000)) end,
    'n',case when q.id is not null then n end,'pistas',case when q.id is not null then to_jsonb(q.pistas[1:case when ab then 5 else n end]) end,'opcoes',case when q.id is not null then s.dados->'op' end,'vale',case when q.id is not null then 60-10*n end,'pid',q.id,
    'resposta',case when ab then jsonb_build_object('nome',q.nome,'tipo',q.tipo,'ref',q.ref) end,'eu',eu,
    'jogadores',coalesce((select jsonb_agg(jsonb_build_object('id',id,'nome',nome,'joga',joga,'feito',feito,'pontos',pontos,'tentou',s.estado='pista' and coalesce((extra->>'t')::int,0)=n)||case when ab then jsonb_build_object('ganhou',coalesce(extra->'g','0')) else '{}'::jsonb end order by criado_em) from public.jogos_jogadores where sala=s.codigo),'[]'::jsonb)); end $f$;
create function public.quemsou_agir(p_token text, p_tipo text, p_valor text default null) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare j public.jogos_jogadores; s public.jogos_salas; q public.quemsou_pessoas; n int; ok boolean; begin
  select * into j from public.jogos_jogadores where token_hash=public._bingo_hash(p_token); if not found then raise exception 'JOGADOR_NAO_EXISTE'; end if;
  select * into s from public.jogos_salas where codigo=j.sala and jogo='quemsou' for update; if not found then raise exception 'SALA_NAO_EXISTE'; end if; select * into j from public.jogos_jogadores where id=j.id;
  if p_tipo<>'palpite' or s.estado<>'pista' or j.feito or s.fase_fim+interval '2 seconds'<clock_timestamp() then raise exception 'JA_PASSOU'; end if; if not j.joga then raise exception 'PROXIMA_RODADA'; end if;
  n := (s.dados->>'n')::int; if coalesce((j.extra->>'t')::int,0)=n then raise exception 'PROXIMA_PISTA'; end if; if p_valor is null or not (s.dados->'op') @> to_jsonb(p_valor) then raise exception 'VOTO'; end if;
  select * into q from public.quemsou_pessoas where id=(s.dados->>'id')::int; ok := q.nome=p_valor;
  if ok then update public.jogos_jogadores set feito=true, pontos=pontos+60-10*n, extra=extra||jsonb_build_object('t',n,'g',60-10*n,'c',coalesce((extra->>'c')::int,0)+1) where id=j.id;
  else update public.jogos_jogadores set extra=extra||jsonb_build_object('t',n,'e',jsonb_build_object(q.id::text,coalesce(extra->'e'->(q.id::text),'[]'::jsonb)||to_jsonb(p_valor))) where id=j.id; end if;
  return public._jogo_mexeu(s.codigo)||jsonb_build_object('certo',ok); end $f$;
create function public.quemsou_comandar(p_codigo text, p_host text, p_acao text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare s public.jogos_salas; n int; begin
  s := public._jogo_host(p_codigo,p_host,'quemsou'); n := (s.dados->>'n')::int;
  if p_acao='comecar' then if s.estado<>'aberta' then raise exception 'JA_COMECOU'; end if; if (select count(*) from public.jogos_jogadores where sala=s.codigo)<2 then raise exception 'POUCA_GENTE'; end if; perform public._quemsou_perguntar(s.codigo);
  elsif p_acao='avancar' and s.estado='pista' then
    if n>=5 or not exists (select 1 from public.jogos_jogadores where sala=s.codigo and joga and not feito) then perform public._jogo_fase(s.codigo,'revelacao',null);
    else update public.jogos_salas set dados=dados||jsonb_build_object('n',n+1) where codigo=s.codigo; perform public._jogo_fase(s.codigo,'pista',(s.config->>'tempo')::int+3); end if;
  elsif p_acao='revelar' and s.estado='pista' then perform public._jogo_fase(s.codigo,'revelacao',null);
  elsif p_acao='avancar' and s.estado='revelacao' then if s.rodada>=(s.config->>'qtd')::int then perform public._jogo_fase(s.codigo,'fim',null); else perform public._quemsou_perguntar(s.codigo); end if;
  elsif p_acao='encerrar' and s.estado in ('pista','revelacao') then perform public._jogo_fase(s.codigo,'fim',null);
  elsif p_acao='zerar' then update public.jogos_jogadores set pontos=0, joga=false, feito=false, extra='{}'::jsonb where sala=s.codigo; update public.jogos_salas set rodada=0, dados=jsonb_build_object('usadas',coalesce(dados->'usadas','[]'::jsonb)) where codigo=s.codigo; perform public._jogo_fase(s.codigo,'aberta',null);
  else raise exception 'AINDA_NAO'; end if; return public._jogo_mexeu(s.codigo); end $f$;
revoke all on function public._quemsou_perguntar(text) from public, anon, authenticated;
grant execute on function public.quemsou_criar(text,jsonb), public.quemsou_entrar(text,text), public.quemsou_estado(text,text), public.quemsou_agir(text,text,text), public.quemsou_comandar(text,text,text) to anon, authenticated;
