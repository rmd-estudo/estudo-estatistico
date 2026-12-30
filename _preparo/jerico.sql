create function public.jerico_criar(p_nome text, p_config jsonb) returns jsonb language sql security definer set search_path to 'public' as $f$
  select public._jogo_nova('jerico',p_nome,jsonb_build_object('publico',public._jogo_op(p_config,'publico','{criancas,jovens,adultos}','misto'),'muro',public._jogo_op(p_config,'muro','{facil,dificil}','normal'),'tempo',public._jogo_op(p_config,'tempo','{12,25}','18')::int)) $f$;
create function public.jerico_entrar(p_codigo text, p_nome text) returns jsonb language sql security definer set search_path to 'public' as $f$ select public.jogo_entrar('jerico',p_codigo,p_nome) $f$;
create function public._jerico_perguntar(p_sala text) returns void language plpgsql set search_path to 'public' as $f$
declare s public.jogos_salas; q public.jerico_versos; us jsonb; ni int[]; alvo int; op jsonb; begin
  select * into s from public.jogos_salas where codigo=p_sala; us := coalesce(s.dados->'usadas','[]'::jsonb); ni := public._jogo_niveis(s.config->>'publico'); alvo := ni[1+s.rodada%cardinality(ni)];
  for i in 1..2 loop select * into q from public.jerico_versos where nivel=any(ni) and not us @> to_jsonb(id) order by (nivel=alvo) desc, random() limit 1; exit when found; us := '[]'::jsonb; end loop;
  select jsonb_agg(o order by random()) into op from unnest(q.erradas||q.certa) o; update public.jogos_jogadores set joga=true, feito=false, extra=extra-'r' where sala=p_sala;
  update public.jogos_salas set rodada=rodada+1, dados=dados||jsonb_build_object('id',q.id,'op',op,'usadas',us||to_jsonb(q.id),'forca',coalesce((dados->>'forca')::int,100),'dano',0) where codigo=p_sala; perform public._jogo_fase(p_sala,'volta',(s.config->>'tempo')::int+6); end $f$;
create function public.jerico_estado(p_codigo text, p_token text default null) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare s public.jogos_salas; j public.jogos_jogadores; q public.jerico_versos; d jsonb; eu jsonb; ab boolean; begin
  select * into s from public.jogos_salas where codigo=upper(coalesce(p_codigo,'')) and jogo='jerico'; if not found then return null; end if; d := s.dados; ab := s.estado='golpe'; if s.estado in ('volta','golpe') then select * into q from public.jerico_versos where id=(d->>'id')::int; end if;
  if p_token is not null then select * into j from public.jogos_jogadores where token_hash=public._bingo_hash(p_token) and sala=s.codigo; if not found then raise exception 'JOGADOR_NAO_EXISTE'; end if;
    eu := jsonb_build_object('id',j.id,'nome',j.nome,'joga',j.joga,'feito',j.feito,'pontos',j.pontos,'r',j.extra->'r'); end if;
  return jsonb_build_object('codigo',s.codigo,'nome',s.nome,'config',s.config,'estado',s.estado,'rodada',s.rodada,'versao',s.versao,'falta_ms',case when s.fase_fim is not null then greatest(0,round(extract(epoch from s.fase_fim-clock_timestamp())*1000)) end,
    'forca',coalesce((d->>'forca')::int,100),'dano',coalesce((d->>'dano')::int,0),'venceu',d->'venceu',
    'verso',case when q.id is not null then jsonb_build_object('id',q.id,'texto',q.texto,'opcoes',d->'op')||case when ab then jsonb_build_object('certa',q.certa,'ref',q.ref) else '{}'::jsonb end end,'eu',eu,
    'jogadores',coalesce((select jsonb_agg(jsonb_build_object('id',id,'nome',nome,'joga',joga,'feito',feito,'pontos',pontos)||case when ab then jsonb_build_object('ok',coalesce(feito and extra->>'r'=q.certa,false)) else '{}'::jsonb end order by criado_em) from public.jogos_jogadores where sala=s.codigo),'[]'::jsonb)); end $f$;
create function public.jerico_agir(p_token text, p_tipo text, p_valor text default null) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare j public.jogos_jogadores; s public.jogos_salas; begin
  select * into j from public.jogos_jogadores where token_hash=public._bingo_hash(p_token); if not found then raise exception 'JOGADOR_NAO_EXISTE'; end if;
  select * into s from public.jogos_salas where codigo=j.sala and jogo='jerico' for update; if not found then raise exception 'SALA_NAO_EXISTE'; end if; if s.fase_fim+interval '2 seconds'<clock_timestamp() then raise exception 'JA_PASSOU'; end if;
  if p_tipo='responder' and s.estado='volta' then if p_valor is null or not (s.dados->'op') @> to_jsonb(p_valor) then raise exception 'VOTO'; end if;
    update public.jogos_jogadores set feito=true, extra=extra||jsonb_build_object('r',p_valor) where id=j.id and joga; if not found then raise exception 'PROXIMA_RODADA'; end if; return public._jogo_mexeu(s.codigo);
  -- o grito manda o total de toques de tempos em tempos; não muda a versão para a tela não redesenhar à toa
  elsif p_tipo='gritar' and s.estado='grito' then if p_valor is null or p_valor !~ '^[0-9]{1,3}$' then raise exception 'VOTO'; end if;
    update public.jogos_jogadores set feito=true, extra=extra||jsonb_build_object('g',greatest(coalesce((extra->>'g')::int,0),least(p_valor::int,200))) where id=j.id and joga; return '{"ok":true}'::jsonb;
  else raise exception 'JA_PASSOU'; end if; end $f$;
create function public.jerico_comandar(p_codigo text, p_host text, p_acao text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare s public.jogos_salas; f numeric; dano int; c text; begin
  s := public._jogo_host(p_codigo,p_host,'jerico');
  if p_acao='comecar' then if s.estado<>'aberta' then raise exception 'JA_COMECOU'; end if; if (select count(*) from public.jogos_jogadores where sala=s.codigo)<2 then raise exception 'POUCA_GENTE'; end if; perform public._jerico_perguntar(s.codigo);
  elsif p_acao='avancar' and s.estado='volta' then select certa into c from public.jerico_versos where id=(s.dados->>'id')::int;
    update public.jogos_jogadores set pontos=pontos+1 where sala=s.codigo and joga and feito and extra->>'r'=c;
    select coalesce(avg((feito and extra->>'r'=c)::int),0) into f from public.jogos_jogadores where sala=s.codigo and joga; dano := round(f*case s.config->>'muro' when 'facil' then 18 when 'dificil' then 13 else 15 end);
    -- como na Bíblia, o muro só cai com o grito: antes dele sempre sobra um pedaço
    dano := least(dano,(s.dados->>'forca')::int-5); update public.jogos_salas set dados=dados||jsonb_build_object('dano',dano,'forca',(dados->>'forca')::int-dano) where codigo=s.codigo; perform public._jogo_fase(s.codigo,'golpe',null);
  elsif p_acao='avancar' and s.estado='golpe' then if s.rodada>=7 then update public.jogos_jogadores set joga=true, feito=false, extra=extra-'g' where sala=s.codigo; perform public._jogo_fase(s.codigo,'grito',14); else perform public._jerico_perguntar(s.codigo); end if;
  elsif p_acao='avancar' and s.estado='grito' then select coalesce(avg(least(coalesce((extra->>'g')::int,0),40)),0)/40 into f from public.jogos_jogadores where sala=s.codigo and joga; dano := round(25*f);
    update public.jogos_salas set dados=dados||jsonb_build_object('dano',dano,'forca',greatest(0,(dados->>'forca')::int-dano),'venceu',(dados->>'forca')::int-dano<=0) where codigo=s.codigo; perform public._jogo_fase(s.codigo,'fim',null);
  elsif p_acao='encerrar' and s.estado in ('volta','golpe') then update public.jogos_salas set dados=dados||'{"venceu":false}' where codigo=s.codigo; perform public._jogo_fase(s.codigo,'fim',null);
  elsif p_acao='zerar' then update public.jogos_jogadores set pontos=0, joga=false, feito=false, extra='{}'::jsonb where sala=s.codigo; update public.jogos_salas set rodada=0, dados=jsonb_build_object('usadas',coalesce(dados->'usadas','[]'::jsonb)) where codigo=s.codigo; perform public._jogo_fase(s.codigo,'aberta',null);
  else raise exception 'AINDA_NAO'; end if; return public._jogo_mexeu(s.codigo); end $f$;
revoke all on function public._jerico_perguntar(text) from public, anon, authenticated;
grant execute on function public.jerico_criar(text,jsonb), public.jerico_entrar(text,text), public.jerico_estado(text,text), public.jerico_agir(text,text,text), public.jerico_comandar(text,text,text) to anon, authenticated;
notify pgrst, 'reload schema';
