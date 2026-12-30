alter table public.jogos_salas drop constraint if exists jogos_salas_jogo_check;
alter table public.jogos_salas add constraint jogos_salas_jogo_check check (jogo = any (array['impostor','cidade','arca','desenha','quemsou','jerico','verdade','naval']));
-- Batalha Naval 3D: a posição dos navios só sai do servidor para o dono da frota
create function public._naval_ok(p jsonb) returns boolean language plpgsql immutable as $f$
declare tam int[] := '{4,3,3,2}'; c int[]; todas int[] := '{}'; dono int[] := '{}'; passo int; begin
  if jsonb_typeof(p)<>'array' or jsonb_array_length(p)<>4 then return false; end if;
  for k in 0..3 loop
    if jsonb_typeof(p->k)<>'array' then return false; end if; select array_agg(x::int order by x::int) into c from jsonb_array_elements_text(p->k) x;
    if cardinality(c) is distinct from tam[k+1] or c[1]<0 or c[cardinality(c)]>63 then return false; end if; passo := c[2]-c[1];
    if passo not in (1,8) or (passo=1 and c[1]/8<>c[cardinality(c)]/8) then return false; end if;
    for i in 2..cardinality(c) loop if c[i]-c[i-1]<>passo then return false; end if; end loop;
    todas := todas||c; dono := dono||array_fill(k,array[cardinality(c)]); end loop;
  return not exists (select 1 from unnest(todas,dono) a(x,d) join unnest(todas,dono) b(x,d) on a.d<b.d and abs(a.x%8-b.x%8)+abs(a.x/8-b.x/8)<=1);
exception when others then return false; end $f$;
create function public._naval_sorteia() returns jsonb language plpgsql set search_path to 'public' as $f$
declare tam int[] := '{4,3,3,2}'; r jsonb; v boolean; x int; y int; begin
  loop r := '[]'; for k in 1..4 loop v := random()<.5; x := floor(random()*case when v then 8 else 9-tam[k] end); y := floor(random()*case when v then 9-tam[k] else 8 end);
    r := r||jsonb_build_array((select jsonb_agg(y*8+x+i*case when v then 8 else 1 end order by i) from generate_series(0,tam[k]-1) i)); end loop; exit when public._naval_ok(r); end loop; return r; end $f$;
create function public._naval_viva(f jsonb) returns boolean language sql immutable as $f$ select not coalesce((f->>'fora')::boolean,false) and exists (select 1 from jsonb_array_elements(f->'nav') n where not (f->'tiros') @> n) $f$;
create function public.naval_criar(p_nome text, p_config jsonb) returns jsonb language sql security definer set search_path to 'public' as $f$
  select public._jogo_nova('naval',p_nome,jsonb_build_object('modo',public._jogo_op(p_config,'modo','{equipes,todos}','duelo'),'tv',public._jogo_op(p_config,'tv','{sim}','nao'),'ceu',public._jogo_op(p_config,'ceu','{tarde,noite}','dia'),'tempo',public._jogo_op(p_config,'tempo','{20,45}','30')::int)) $f$;
create function public.naval_entrar(p_codigo text, p_nome text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare s public.jogos_salas; n int; r jsonb; t text; begin
  select * into s from public.jogos_salas where codigo=upper(coalesce(p_codigo,'')) and jogo='naval' for update; if not found then raise exception 'SALA_NAO_EXISTE'; end if;
  if s.estado<>'aberta' then raise exception 'JA_COMECOU'; end if; select count(*) into n from public.jogos_jogadores where sala=s.codigo;
  if n >= (case s.config->>'modo' when 'duelo' then 2 when 'todos' then 6 else 30 end) then raise exception 'SALA_CHEIA'; end if;
  r := public.jogo_entrar('naval',s.codigo,p_nome);
  if s.config->>'modo'='equipes' then select case when count(*) filter (where extra->>'f'='A')<=count(*) filter (where extra->>'f'='B') then 'A' else 'B' end into t from public.jogos_jogadores where sala=s.codigo;
    update public.jogos_jogadores set extra=jsonb_build_object('f',t) where token_hash=public._bingo_hash(r->>'token'); else update public.jogos_jogadores set extra=jsonb_build_object('f',id) where token_hash=public._bingo_hash(r->>'token'); end if; return r; end $f$;
-- próxima pessoa da frota a mirar
create function public._naval_mira(p_sala text, f text, atual text) returns text language sql stable set search_path to 'public' as $f$
  with l as (select id::text i, row_number() over (order by criado_em,id) n, count(*) over () t from public.jogos_jogadores where sala=p_sala and extra->>'f'=f) select i from l where n = coalesce((select n%t+1 from l where i=atual),1) $f$;
create function public._naval_ev(d jsonb, e jsonb) returns jsonb language sql immutable as $f$
  select d||jsonb_build_object('n',(d->>'n')::int+1,'ev',(select coalesce(jsonb_agg(x order by (x->>'n')::int),'[]') from (select x from jsonb_array_elements((d->'ev')||jsonb_build_array(e||jsonb_build_object('n',(d->>'n')::int+1))) x order by (x->>'n')::int desc limit 40) q)) $f$;
-- passa a vez (troca=true) ou deixa na mesma frota, com outra pessoa mirando
create function public._naval_vez(p_sala text, d jsonb, troca boolean) returns void language plpgsql set search_path to 'public' as $f$
declare o jsonb := d->'ordem'; t int := jsonb_array_length(d->'ordem'); p int; v text := d->>'vez'; vivas int; mira jsonb := coalesce(d->'mira','{}'); begin
  select count(*) into vivas from jsonb_array_elements_text(o) x where public._naval_viva(d->'frotas'->x);
  if vivas<=1 then update public.jogos_salas set dados=d||jsonb_build_object('vence',(select x from jsonb_array_elements_text(o) x where public._naval_viva(d->'frotas'->x))) where codigo=p_sala; perform public._jogo_fase(p_sala,'fim',null); return; end if;
  if troca then select ord-1 into p from jsonb_array_elements_text(o) with ordinality z(x,ord) where x=v; p := coalesce(p,-1);
    for i in 1..t loop p := (p+1)%t; v := o->>p; exit when public._naval_viva(d->'frotas'->v); end loop; end if;
  mira := mira||jsonb_build_object(v,public._naval_mira(p_sala,v,mira->>v));
  update public.jogos_salas set dados=d||jsonb_build_object('vez',v,'mira',mira) where codigo=p_sala; perform public._jogo_fase(p_sala,'batalha',(select (config->>'tempo')::int+7 from public.jogos_salas where codigo=p_sala)); end $f$;
create function public._naval_batalha(p_sala text) returns void language plpgsql set search_path to 'public' as $f$
declare d jsonb; begin select dados into d from public.jogos_salas where codigo=p_sala; d := d||jsonb_build_object('vez',d->'ordem'->>-1); perform public._naval_vez(p_sala,d,true); end $f$;
create function public.naval_estado(p_codigo text, p_token text default null, p_desde int default 0) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare s public.jogos_salas; j public.jogos_jogadores; d jsonb; eu jsonb; mf text; begin
  select * into s from public.jogos_salas where codigo=upper(coalesce(p_codigo,'')) and jogo='naval'; if not found then return null; end if; d := s.dados;
  if p_token is not null then select * into j from public.jogos_jogadores where token_hash=public._bingo_hash(p_token) and sala=s.codigo; if not found then raise exception 'JOGADOR_NAO_EXISTE'; end if; mf := j.extra->>'f'; eu := jsonb_build_object('id',j.id,'nome',j.nome,'f',mf); end if;
  return jsonb_build_object('codigo',s.codigo,'config',s.config,'estado',s.estado,'versao',s.versao,'rodada',s.rodada,'falta_ms',case when s.fase_fim is not null then greatest(0,round(extract(epoch from s.fase_fim-clock_timestamp())*1000)) end,'eu',eu,'n',coalesce((d->>'n')::int,0),'vez',d->'vez','mira',d->'mira'->(d->>'vez'),'vence',d->'vence',
    'jogadores',coalesce((select jsonb_agg(jsonb_build_object('id',id,'nome',nome,'f',extra->>'f') order by criado_em,id) from public.jogos_jogadores where sala=s.codigo),'[]'),
    'frotas',case when s.estado<>'aberta' then (select jsonb_agg(jsonb_build_object('id',o.x,'nome',f.v->>'nome','pronto',f.v->'pronto','viva',public._naval_viva(f.v),'golf',f.v->'golf','raj',f.v->'raj',
        'tiros',(select coalesce(jsonb_agg(jsonb_build_array(t,case when exists (select 1 from jsonb_array_elements(f.v->'nav') n where n @> t) then 'f' else 'a' end)),'[]') from jsonb_array_elements(f.v->'tiros') t),
        'afund',(select coalesce(jsonb_agg(jsonb_build_object('k',k-1,'c',n)),'[]') from jsonb_array_elements(f.v->'nav') with ordinality z(n,k) where f.v->'tiros' @> n))
        ||case when o.x=mf or s.estado='fim' then jsonb_build_object('nav',f.v->'nav') else '{}' end order by o.p) from jsonb_array_elements_text(d->'ordem') with ordinality o(x,p), lateral (select d->'frotas'->o.x v) f) end,
    'eventos',(select coalesce(jsonb_agg(case when e->>'t'='golf' and e->>'de' is distinct from mf then e-'ach' else e end order by (e->>'n')::int),'[]') from jsonb_array_elements(coalesce(d->'ev','[]')) e where (e->>'n')::int>coalesce(p_desde,0))); end $f$;
create function public.naval_agir(p_token text, p_tipo text, p_valor jsonb default '{}') returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare j public.jogos_jogadores; s public.jogos_salas; d jsonb; mf text; f jsonb; a jsonb; alvo text; i int; x int; cel int[]; nov int[]; antes jsonb; r jsonb; af jsonb; g text; begin
  select * into j from public.jogos_jogadores where token_hash=public._bingo_hash(p_token); if not found then raise exception 'JOGADOR_NAO_EXISTE'; end if;
  select * into s from public.jogos_salas where codigo=j.sala and jogo='naval' for update; if not found then raise exception 'SALA_NAO_EXISTE'; end if; d := s.dados; select extra->>'f' into mf from public.jogos_jogadores where id=j.id;
  if p_tipo='time' then if s.estado<>'aberta' or s.config->>'modo'<>'equipes' then raise exception 'JA_COMECOU'; end if; update public.jogos_jogadores set extra=jsonb_build_object('f',case when mf='A' then 'B' else 'A' end) where id=j.id; return public._jogo_mexeu(s.codigo);
  elsif p_tipo='sair' then if s.estado='aberta' then delete from public.jogos_jogadores where id=j.id; return public._jogo_mexeu(s.codigo); end if;
    if s.config->>'modo'<>'equipes' and s.estado in ('arrumar','batalha') and public._naval_viva(d->'frotas'->mf) then d := jsonb_set(d,array['frotas',mf,'fora'],'true'); d := public._naval_ev(d,jsonb_build_object('t','saiu','de',mf,'quem',j.nome)); perform public._naval_vez(s.codigo,d,d->>'vez' is null or d->>'vez'=mf); if s.estado='arrumar' and (select estado from public.jogos_salas where codigo=s.codigo)<>'fim' then update public.jogos_salas set estado='arrumar',fase_fim=s.fase_fim,dados=d where codigo=s.codigo; end if; end if; return public._jogo_mexeu(s.codigo);
  elsif p_tipo='frota' then if s.estado<>'arrumar' then raise exception 'JA_PASSOU'; end if; if (d->'frotas'->mf->>'pronto')::boolean then return '{"ok":true}'; end if; if not public._naval_ok(p_valor) then raise exception 'FROTA'; end if;
    d := jsonb_set(d,array['frotas',mf],(d->'frotas'->mf)||jsonb_build_object('nav',p_valor,'pronto',true)); update public.jogos_salas set dados=d where codigo=s.codigo;
    if not exists (select 1 from jsonb_each(d->'frotas') q(k,v) where not (v->>'pronto')::boolean and not coalesce((v->>'fora')::boolean,false)) then perform public._naval_batalha(s.codigo); end if; return public._jogo_mexeu(s.codigo);
  elsif p_tipo='passar' then if s.fase_fim is null or s.fase_fim+interval '1 second'>clock_timestamp() then raise exception 'AINDA_NAO'; end if;
    if s.estado='arrumar' then perform public._naval_batalha(s.codigo); return public._jogo_mexeu(s.codigo); end if; if s.estado<>'batalha' then raise exception 'AINDA_NAO'; end if;
    alvo := d->>'vez'; x := coalesce((d->'frotas'->alvo->>'falta')::int,0)+1; d := jsonb_set(d,array['frotas',alvo,'falta'],to_jsonb(x));
    if x>=3 and s.config->>'modo'<>'equipes' then d := jsonb_set(d,array['frotas',alvo,'fora'],'true'); d := public._naval_ev(d,jsonb_build_object('t','saiu','de',alvo,'quem',d->'frotas'->alvo->>'nome')); else d := public._naval_ev(d,jsonb_build_object('t','passou','de',alvo)); end if;
    perform public._naval_vez(s.codigo,d,true); return public._jogo_mexeu(s.codigo);
  elsif p_tipo in ('tiro','raj','golf') then
    if s.estado<>'batalha' or d->>'vez' is distinct from mf or d->'mira'->>mf is distinct from j.id::text then raise exception 'NAO_E_SUA_VEZ'; end if;
    alvo := p_valor->>'alvo'; if alvo is null or alvo=mf or d->'frotas'->alvo is null or not public._naval_viva(d->'frotas'->alvo) then raise exception 'ALVO'; end if;
    if coalesce(p_valor->>'i','') !~ '^[0-9]{1,2}$' or (p_valor->>'i')::int>63 then raise exception 'ALVO'; end if; i := (p_valor->>'i')::int; f := (d->'frotas'->mf)||'{"falta":0}'; a := d->'frotas'->alvo;
    if p_tipo<>'tiro' then g := p_tipo; if (f->>g)::int<1 then raise exception 'SEM_PODER'; end if; f := f||jsonb_build_object(g,(f->>g)::int-1); end if;
    if p_tipo='golf' then select coalesce(jsonb_agg(c),'[]') into r from generate_series(0,63) c where abs(c%8-i%8)<=1 and abs(c/8-i/8)<=1 and not a->'tiros' @> to_jsonb(c) and exists (select 1 from jsonb_array_elements(a->'nav') n where n @> to_jsonb(c));
      d := jsonb_set(d,array['frotas',mf],f); d := public._naval_ev(d,jsonb_build_object('t','golf','de',mf,'para',alvo,'i',i,'quem',j.nome,'ach',r)); update public.jogos_salas set dados=d where codigo=s.codigo; perform public._jogo_fase(s.codigo,'batalha',(s.config->>'tempo')::int+7); return public._jogo_mexeu(s.codigo); end if;
    if p_tipo='raj' then x := least(6,greatest(1,i%8)); cel := array[i/8*8+x-1,i/8*8+x,i/8*8+x+1]; else cel := array[i]; end if;
    antes := a->'tiros'; select array_agg(c order by c) into nov from unnest(cel) c where not antes @> to_jsonb(c); if nov is null then raise exception 'JA_ATIROU'; end if;
    a := a||jsonb_build_object('tiros',antes||to_jsonb(nov));
    select jsonb_agg(jsonb_build_array(c,case when exists (select 1 from jsonb_array_elements(a->'nav') n where n @> to_jsonb(c)) then 'f' else 'a' end) order by c) into r from unnest(nov) c;
    select coalesce(jsonb_agg(jsonb_build_object('k',k-1,'c',n)),'[]') into af from jsonb_array_elements(a->'nav') with ordinality z(n,k) where a->'tiros' @> n and not antes @> n;
    for k in 1..jsonb_array_length(af) loop g := case when random()<.5 then 'golf' else 'raj' end; f := f||jsonb_build_object(g,(f->>g)::int+1); end loop;
    d := jsonb_set(jsonb_set(d,array['frotas',alvo],a),array['frotas',mf],f); update public.jogos_jogadores set pontos=pontos+(select count(*) from jsonb_array_elements(r) q where q->>1='f') where id=j.id;
    d := public._naval_ev(d,jsonb_build_object('t','tiro','de',mf,'para',alvo,'quem',j.nome,'r',r,'af',af,'fora',not public._naval_viva(a)));
    perform public._naval_vez(s.codigo,d,not exists (select 1 from jsonb_array_elements(r) q where q->>1='f')); return public._jogo_mexeu(s.codigo);
  end if; raise exception 'AINDA_NAO'; end $f$;
create function public.naval_comandar(p_codigo text, p_host text, p_acao text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare s public.jogos_salas; n int; fr jsonb; o jsonb; begin
  s := public._jogo_host(p_codigo,p_host,'naval');
  if p_acao='comecar' then if s.estado<>'aberta' then raise exception 'JA_COMECOU'; end if;
    if s.config->>'modo'='equipes' then select count(distinct extra->>'f') into n from public.jogos_jogadores where sala=s.codigo; if n<2 then raise exception 'EQUIPE_VAZIA'; end if; o := case when random()<.5 then '["A","B"]' else '["B","A"]' end::jsonb;
    else select count(*), jsonb_agg(id order by random()) into n,o from public.jogos_jogadores where sala=s.codigo; if n<(case s.config->>'modo' when 'todos' then 3 else 2 end) then raise exception 'POUCA_GENTE'; end if; end if;
    select jsonb_object_agg(x,jsonb_build_object('nome',case x when 'A' then 'Equipe Vermelha' when 'B' then 'Equipe Azul' else (select nome from public.jogos_jogadores where id::text=x) end,'nav',public._naval_sorteia(),'tiros','[]'::jsonb,'golf',1,'raj',1,'pronto',false)) into fr from jsonb_array_elements_text(o) x;
    update public.jogos_jogadores set pontos=0 where sala=s.codigo; update public.jogos_salas set rodada=rodada+1, dados=jsonb_build_object('frotas',fr,'ordem',o,'n',coalesce((dados->>'n')::int,0),'ev','[]'::jsonb) where codigo=s.codigo; perform public._jogo_fase(s.codigo,'arrumar',60);
  elsif p_acao='avancar' and s.estado='arrumar' then perform public._naval_batalha(s.codigo);
  elsif p_acao='encerrar' and s.estado in ('arrumar','batalha') then update public.jogos_salas set dados=dados-'vence' where codigo=s.codigo; perform public._jogo_fase(s.codigo,'fim',null);
  elsif p_acao='zerar' then update public.jogos_salas set dados=jsonb_build_object('n',coalesce((dados->>'n')::int,0)) where codigo=s.codigo; perform public._jogo_fase(s.codigo,'aberta',null);
  else raise exception 'AINDA_NAO'; end if; return public._jogo_mexeu(s.codigo); end $f$;
revoke all on function public._naval_ok(jsonb), public._naval_sorteia(), public._naval_viva(jsonb), public._naval_mira(text,text,text), public._naval_ev(jsonb,jsonb), public._naval_vez(text,jsonb,boolean), public._naval_batalha(text) from public, anon, authenticated;
grant execute on function public.naval_criar(text,jsonb), public.naval_entrar(text,text), public.naval_estado(text,text,int), public.naval_agir(text,text,jsonb), public.naval_comandar(text,text,text) to anon, authenticated;
notify pgrst, 'reload schema';
