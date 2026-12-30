create function public.verdade_criar(p_nome text, p_config jsonb) returns jsonb language sql security definer set search_path to 'public' as $f$
  select public._jogo_nova('verdade',p_nome,jsonb_build_object('publico',public._jogo_op(p_config,'publico','{criancas,jovens,adultos}','misto'),'parte',public._jogo_op(p_config,'parte','{at,nt}','toda'),'qtd',public._jogo_op(p_config,'qtd','{6,15,20}','10')::int,'tempo',public._jogo_op(p_config,'tempo','{10,20}','15')::int)) $f$;
create function public.verdade_entrar(p_codigo text, p_nome text) returns jsonb language sql security definer set search_path to 'public' as $f$ select public.jogo_entrar('verdade',p_codigo,p_nome) $f$;
create function public._verdade_perguntar(p_sala text) returns void language plpgsql set search_path to 'public' as $f$
declare s public.jogos_salas; q public.verdade_frases; us jsonb; ni int[]; alvo int; ult jsonb; quer boolean; begin
  select * into s from public.jogos_salas where codigo=p_sala; us := coalesce(s.dados->'usadas','[]'::jsonb); ni := public._jogo_niveis(s.config->>'publico'); alvo := ni[1+s.rodada%cardinality(ni)]; ult := coalesce(s.dados->'ult','[]'::jsonb);
  -- nunca mais de três respostas iguais seguidas
  if jsonb_array_length(ult)>=3 and ult->-1=ult->-2 and ult->-2=ult->-3 then quer := not (ult->>-1)::boolean; else quer := random()<.5; end if;
  for i in 1..2 loop
    select * into q from public.verdade_frases where nivel=any(ni) and (s.config->>'parte'='toda' or parte=s.config->>'parte') and not us @> to_jsonb(id) order by (verdade=quer) desc, (nivel=alvo) desc, random() limit 1; exit when found; us := '[]'::jsonb; end loop;
  update public.jogos_jogadores set joga=true, feito=false, extra=extra-'r'-'g' where sala=p_sala;
  update public.jogos_salas set rodada=rodada+1, dados=dados||jsonb_build_object('id',q.id,'usadas',us||to_jsonb(q.id),'ult',ult||to_jsonb(q.verdade)) where codigo=p_sala; perform public._jogo_fase(p_sala,'pergunta',(s.config->>'tempo')::int+6); end $f$;
create function public.verdade_estado(p_codigo text, p_token text default null) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare s public.jogos_salas; j public.jogos_jogadores; q public.verdade_frases; eu jsonb; ab boolean; begin
  select * into s from public.jogos_salas where codigo=upper(coalesce(p_codigo,'')) and jogo='verdade'; if not found then return null; end if; ab := s.estado='resposta'; if s.estado in ('pergunta','resposta') then select * into q from public.verdade_frases where id=(s.dados->>'id')::int; end if;
  if p_token is not null then select * into j from public.jogos_jogadores where token_hash=public._bingo_hash(p_token) and sala=s.codigo; if not found then raise exception 'JOGADOR_NAO_EXISTE'; end if;
    eu := jsonb_build_object('id',j.id,'nome',j.nome,'joga',j.joga,'feito',j.feito,'pontos',j.pontos,'r',j.extra->'r','ganhou',coalesce(j.extra->'g','0'),'seq',coalesce(j.extra->'s','0'),'certas',coalesce(j.extra->'c','0')); end if;
  return jsonb_build_object('codigo',s.codigo,'nome',s.nome,'config',s.config,'estado',s.estado,'rodada',s.rodada,'versao',s.versao,'falta_ms',case when s.fase_fim is not null then greatest(0,round(extract(epoch from s.fase_fim-clock_timestamp())*1000)) end,
    'pergunta',case when q.id is not null then jsonb_build_object('id',q.id,'frase',q.frase)||case when ab then jsonb_build_object('verdade',q.verdade,'explica',q.explica,'ref',q.ref) else '{}'::jsonb end end,'eu',eu,
    'jogadores',coalesce((select jsonb_agg(jsonb_build_object('id',id,'nome',nome,'joga',joga,'feito',feito,'pontos',pontos)||case when ab then jsonb_build_object('r',extra->'r','ganhou',coalesce(extra->'g','0')) else '{}'::jsonb end order by criado_em) from public.jogos_jogadores where sala=s.codigo),'[]'::jsonb)); end $f$;
create function public.verdade_agir(p_token text, p_tipo text, p_valor text default null) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare j public.jogos_jogadores; s public.jogos_salas; begin
  select * into j from public.jogos_jogadores where token_hash=public._bingo_hash(p_token); if not found then raise exception 'JOGADOR_NAO_EXISTE'; end if;
  select * into s from public.jogos_salas where codigo=j.sala and jogo='verdade' for update; if not found then raise exception 'SALA_NAO_EXISTE'; end if;
  if p_tipo<>'responder' or s.estado<>'pergunta' or s.fase_fim+interval '2 seconds'<clock_timestamp() then raise exception 'JA_PASSOU'; end if; if p_valor is null or p_valor not in ('v','i') then raise exception 'VOTO'; end if;
  update public.jogos_jogadores set feito=true, extra=extra||jsonb_build_object('r',p_valor='v') where id=j.id and joga; if not found then raise exception 'PROXIMA_RODADA'; end if;
  return public._jogo_mexeu(s.codigo); end $f$;
create function public.verdade_comandar(p_codigo text, p_host text, p_acao text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare s public.jogos_salas; v boolean; begin
  s := public._jogo_host(p_codigo,p_host,'verdade');
  if p_acao='comecar' then if s.estado<>'aberta' then raise exception 'JA_COMECOU'; end if; if (select count(*) from public.jogos_jogadores where sala=s.codigo)<2 then raise exception 'POUCA_GENTE'; end if; perform public._verdade_perguntar(s.codigo);
  elsif p_acao='avancar' and s.estado='pergunta' then select verdade into v from public.verdade_frases where id=(s.dados->>'id')::int;
    -- certo vale 10; a cada 3 acertos seguidos, mais 5
    update public.jogos_jogadores set pontos=pontos+case when ok then 10+case when (sq+1)%3=0 then 5 else 0 end else 0 end, extra=extra||jsonb_build_object('s',case when ok then sq+1 else 0 end,'c',coalesce((extra->>'c')::int,0)+ok::int,'g',case when ok then 10+case when (sq+1)%3=0 then 5 else 0 end else 0 end)
      from (select id i, coalesce(feito and (extra->>'r')::boolean=v,false) ok, coalesce((extra->>'s')::int,0) sq from public.jogos_jogadores where sala=s.codigo and joga) x where id=x.i;
    perform public._jogo_fase(s.codigo,'resposta',null);
  elsif p_acao='avancar' and s.estado='resposta' then if s.rodada>=(s.config->>'qtd')::int then perform public._jogo_fase(s.codigo,'fim',null); else perform public._verdade_perguntar(s.codigo); end if;
  elsif p_acao='encerrar' and s.estado in ('pergunta','resposta') then perform public._jogo_fase(s.codigo,'fim',null);
  elsif p_acao='zerar' then update public.jogos_jogadores set pontos=0, joga=false, feito=false, extra='{}'::jsonb where sala=s.codigo; update public.jogos_salas set rodada=0, dados=jsonb_build_object('usadas',coalesce(dados->'usadas','[]'::jsonb)) where codigo=s.codigo; perform public._jogo_fase(s.codigo,'aberta',null);
  else raise exception 'AINDA_NAO'; end if; return public._jogo_mexeu(s.codigo); end $f$;
revoke all on function public._verdade_perguntar(text) from public, anon, authenticated;
grant execute on function public.verdade_criar(text,jsonb), public.verdade_entrar(text,text), public.verdade_estado(text,text), public.verdade_agir(text,text,text), public.verdade_comandar(text,text,text) to anon, authenticated;
