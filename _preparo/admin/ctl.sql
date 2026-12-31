-- Controle da plataforma RMD Jogos (31/12/2026): só tabelas e funções novas, com o prefixo ctl_
create table public.ctl_config(id int primary key default 1 check(id=1), modo text not null default 'aberta' check(modo in('aberta','liberados','pausada')), nome text not null default '', senha text not null, ativacao text, mudou_em timestamptz not null default now());
create table public.ctl_jogos(id text primary key, nome text not null, ordem int not null, estado text not null default 'ligado' check(estado in('ligado','desligado','teste')));
create table public.ctl_convites(codigo text primary key, nome text not null, jogos text[], maximo int, bloqueado boolean not null default false, apagado boolean not null default false, criado_em timestamptz not null default now());
create table public.ctl_aparelhos(id uuid primary key, n bigint generated always as identity, convite text references public.ctl_convites(codigo), nome text not null default '', jogos text[], bloqueado boolean not null default false, adm boolean not null default false, tipo text not null default '', primeira timestamptz not null default now(), visto timestamptz not null default now(), agora boolean not null default true, jogo text not null default '', jogando boolean not null default false);
create index ctl_aparelhos_visto on public.ctl_aparelhos(visto desc); create index ctl_aparelhos_convite on public.ctl_aparelhos(convite);
create table public.ctl_uso(dia date not null, aparelho uuid not null references public.ctl_aparelhos(id) on delete cascade, jogo text not null, abriu int not null default 0, jogou int not null default 0, seg int not null default 0, primary key(dia,aparelho,jogo));
create index ctl_uso_aparelho on public.ctl_uso(aparelho);
create table public.ctl_sessoes(token text primary key, criado_em timestamptz not null default now(), expira timestamptz not null);
create table public.ctl_tentativas(em timestamptz not null default now(), origem text not null);
do $x$ declare t text; begin foreach t in array array['ctl_config','ctl_jogos','ctl_convites','ctl_aparelhos','ctl_uso','ctl_sessoes','ctl_tentativas'] loop execute format('alter table public.%I enable row level security',t); execute format('revoke all on public.%I from public, anon, authenticated',t); end loop; end $x$;

create function public._ctl_hash(t text) returns text language sql immutable set search_path to '' as $f$ select encode(extensions.digest(t,'sha256'),'hex') $f$;
create function public._ctl_dia() returns date language sql stable as $f$ select (now() at time zone 'America/Fortaleza')::date $f$;
create function public._ctl_codigo() returns text language sql volatile as $f$ select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789',1+get_byte(b,i)%31,1),'') from (select extensions.gen_random_bytes(8) b) q, generate_series(0,7) i $f$;
create function public._ctl_lista(p text[]) returns text[] language sql stable set search_path to 'public' as $f$ select array_agg(id order by ordem) from public.ctl_jogos where p is not null and id=any(p) $f$;

-- o que cada aparelho manda: entrou, jogou, quanto tempo; e recebe o que está liberado para ele
create function public.ctl_pulso(p_id uuid, p_jogo text, p_ev jsonb default '{}') returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare a public.ctl_aparelhos; c public.ctl_convites; k public.ctl_config; j public.ctl_jogos; cod text := upper(coalesce(p_ev->>'convite','')); mot text := ''; aviso text; lis text[]; ok boolean := true; sala boolean := coalesce((p_ev->>'sala')::boolean,false);
begin
  if p_id is null then return '{"ok":true}'; end if; p_jogo := coalesce(p_jogo,'');
  if p_jogo<>'' then select * into j from public.ctl_jogos where id=p_jogo; if not found then return '{"ok":true}'; end if; end if;
  select * into k from public.ctl_config where id=1; select * into a from public.ctl_aparelhos where id=p_id for update;
  if not found then
    if (select count(*) from public.ctl_aparelhos where primeira>now()-interval '1 hour')>4000 then return '{"ok":true}'; end if;
    insert into public.ctl_aparelhos(id,tipo) values(p_id,left(coalesce(p_ev->>'tipo',''),20)) on conflict do nothing; select * into a from public.ctl_aparelhos where id=p_id for update;
  end if;
  if cod ~ '^[A-Z0-9]{8}$' and cod is distinct from a.convite then
    select * into c from public.ctl_convites where codigo=cod and not apagado for update;
    if not found then aviso := 'LINK'; elsif c.maximo is not null and (select count(*) from public.ctl_aparelhos where convite=cod)>=c.maximo then aviso := 'CHEIO';
    else update public.ctl_aparelhos set convite=cod, jogos=null where id=p_id; a.convite := cod; a.jogos := null; end if; end if;
  c := null; if a.convite is not null then select * into c from public.ctl_convites where codigo=a.convite and not apagado; end if;
  -- a regra: bloqueado não entra; plataforma pausada só o administrador; "liberados" exige link pessoal (ou uma sala de quem já joga)
  lis := coalesce(a.jogos,c.jogos);
  if a.adm then lis := null;
  elsif a.bloqueado or coalesce(c.bloqueado,false) then ok := false; mot := 'BLOQUEADO';
  elsif k.modo='pausada' then ok := false; mot := 'PAUSADA';
  elsif sala and p_jogo<>'' and j.estado<>'desligado' then null;
  elsif k.modo='liberados' and c.codigo is null and a.jogos is null then ok := false; mot := coalesce(aviso,'LIBERAR');
  elsif p_jogo<>'' and j.estado='desligado' then ok := false; mot := 'DESLIGADO';
  elsif p_jogo<>'' and lis is not null and not p_jogo=any(lis) then ok := false; mot := 'JOGO'; end if;
  update public.ctl_aparelhos set visto=now(), agora=ok and not coalesce((p_ev->>'saiu')::boolean,false), jogo=p_jogo, jogando=ok and coalesce((p_ev->>'jogando')::boolean,false) where id=p_id;
  if ok then insert into public.ctl_uso as u(dia,aparelho,jogo,abriu,jogou,seg) values(public._ctl_dia(),p_id,p_jogo,least(1,greatest(0,coalesce((p_ev->>'abriu')::int,0))),least(3,greatest(0,coalesce((p_ev->>'jogou')::int,0))),least(180,greatest(0,coalesce((p_ev->>'seg')::int,0))))
    on conflict(dia,aparelho,jogo) do update set abriu=least(9999,u.abriu+excluded.abriu), jogou=least(9999,u.jogou+excluded.jogou), seg=least(86400,u.seg+excluded.seg); end if;
  return jsonb_build_object('ok',ok,'motivo',mot,'aviso',aviso,'nome',k.nome,'pessoa',coalesce(c.nome,''),'adm',a.adm,'jogos',(select coalesce(jsonb_agg(id order by ordem),'[]') from public.ctl_jogos where estado='ligado' and (lis is null or id=any(lis)) or estado='teste' and lis is not null and id=any(lis)));
exception when invalid_text_representation or numeric_value_out_of_range then return '{"ok":true}'; end $f$;

-- administrador
create function public._ctl_adm(p_s text) returns void language plpgsql security definer set search_path to 'public' as $f$ begin if p_s is null or not exists(select 1 from public.ctl_sessoes where token=public._ctl_hash(p_s) and expira>now()) then raise exception 'ENTRAR'; end if; end $f$;
create function public.ctl_adm_entrar(p_senha text, p_chave text default null, p_aparelho uuid default null) returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare k public.ctl_config; o text; s text; h json; begin
  begin h := current_setting('request.headers',true)::json; exception when others then h := null; end; o := left(coalesce(h->>'cf-connecting-ip',h->>'x-forwarded-for','?'),60); o := public._ctl_hash(o);
  delete from public.ctl_tentativas where em<now()-interval '15 minutes'; delete from public.ctl_sessoes where expira<now();
  if (select count(*) from public.ctl_tentativas where origem=o)>=6 or (select count(*) from public.ctl_tentativas)>=60 then return '{"erro":"ESPERE"}'; end if;
  select * into k from public.ctl_config where id=1;
  if k.ativacao is not null and (p_chave is null or k.ativacao<>public._ctl_hash(p_chave)) then insert into public.ctl_tentativas(origem) values(o); return '{"erro":"ATIVAR"}'; end if;
  if k.senha<>extensions.crypt(coalesce(p_senha,''),k.senha) then insert into public.ctl_tentativas(origem) values(o); return '{"erro":"SENHA"}'; end if;
  s := encode(extensions.gen_random_bytes(32),'hex'); insert into public.ctl_sessoes(token,expira) values(public._ctl_hash(s),now()+case when k.ativacao is null then interval '60 days' else interval '30 minutes' end);
  if p_aparelho is not null then insert into public.ctl_aparelhos(id,adm) values(p_aparelho,true) on conflict(id) do update set adm=true; end if;
  return jsonb_build_object('s',s,'trocar',k.ativacao is not null); end $f$;
create function public.ctl_adm_senha(p_s text, p_atual text, p_nova text) returns jsonb language plpgsql security definer set search_path to 'public' as $f$ begin perform public._ctl_adm(p_s);
  if (select senha<>extensions.crypt(coalesce(p_atual,''),senha) from public.ctl_config where id=1) then return '{"erro":"SENHA"}'; end if;
  if length(coalesce(p_nova,''))<6 or p_nova in('123456','1234567','12345678','123456789','654321') or p_nova=p_atual or p_nova ~ '^(.)\1+$' then return '{"erro":"FRACA"}'; end if;
  update public.ctl_config set senha=extensions.crypt(p_nova,extensions.gen_salt('bf',10)), ativacao=null where id=1; delete from public.ctl_sessoes where token<>public._ctl_hash(p_s); update public.ctl_sessoes set expira=now()+interval '60 days' where token=public._ctl_hash(p_s); return '{"ok":true}'; end $f$;
create function public._ctl_pronto(p_s text) returns void language plpgsql security definer set search_path to 'public' as $f$ begin perform public._ctl_adm(p_s); if (select ativacao is not null from public.ctl_config where id=1) then raise exception 'TROCAR'; end if; end $f$;
create function public.ctl_adm_sair(p_s text) returns void language sql security definer set search_path to 'public' as $f$ delete from public.ctl_sessoes where token=public._ctl_hash(p_s) $f$;
create function public.ctl_adm_painel(p_s text, p_dias int default 1) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$
declare d0 date := case when coalesce(p_dias,0)<=0 then '2000-01-01'::date else public._ctl_dia()-(p_dias-1) end; begin perform public._ctl_pronto(p_s);
  return jsonb_build_object('config',(select jsonb_build_object('modo',modo,'nome',nome) from public.ctl_config where id=1),
   'jogos',(select jsonb_agg(jsonb_build_object('id',id,'nome',nome,'estado',estado) order by ordem) from public.ctl_jogos),
   'agora',(select jsonb_build_object('total',count(*),'jogando',count(*) filter(where jogando),'jogos',(select coalesce(jsonb_agg(x order by x.n desc),'[]') from (select jogo,count(*) n from public.ctl_aparelhos where agora and jogando and visto>now()-interval '110 seconds' group by jogo) x)) from public.ctl_aparelhos where agora and visto>now()-interval '110 seconds'),
   'total',(select jsonb_build_object('entraram',count(distinct aparelho),'jogaram',count(distinct aparelho) filter(where jogou>0),'partidas',coalesce(sum(jogou),0),'seg',coalesce(sum(seg),0)) from public.ctl_uso where dia>=d0),
   'novos',(select count(*) from public.ctl_aparelhos where (primeira at time zone 'America/Fortaleza')::date>=d0),
   'rank',(select coalesce(jsonb_agg(x order by x.partidas desc, x.jogaram desc, x.abriram desc),'[]') from (select jogo,sum(jogou) partidas,count(distinct aparelho) filter(where jogou>0) jogaram,count(distinct aparelho) abriram,sum(seg) seg from public.ctl_uso where jogo<>'' and dia>=d0 group by jogo) x),
   'dias',(select jsonb_agg(jsonb_build_object('d',d::date,'partidas',coalesce(u.p,0),'pessoas',coalesce(u.q,0)) order by d) from generate_series(public._ctl_dia()-13,public._ctl_dia(),interval '1 day') d left join (select dia,sum(jogou) p,count(distinct aparelho) q from public.ctl_uso where dia>public._ctl_dia()-14 group by dia) u on u.dia=d::date),
   'desde',(select min(dia) from public.ctl_uso)); end $f$;
create function public.ctl_adm_pessoas(p_s text) returns jsonb language plpgsql stable security definer set search_path to 'public' as $f$ begin perform public._ctl_pronto(p_s);
  return (with u as (select aparelho,jogo,sum(jogou) p,sum(seg) s from public.ctl_uso where jogo<>'' group by 1,2), g as (select a.id, case when c.codigo is not null then 'c:'||c.codigo else 'a:'||a.id end k from public.ctl_aparelhos a left join public.ctl_convites c on c.codigo=a.convite and not c.apagado),
   uk as (select g.k,u.jogo,sum(u.p) p,sum(u.s) s from g join u on u.aparelho=g.id group by 1,2), t as (select k,sum(p) p,sum(s) s,(array_agg(jogo order by p desc,s desc) filter(where p>0))[1:3] fav from uk group by k),
   l as (select 'c:'||c.codigo k,c.codigo,c.nome,c.jogos,c.bloqueado,c.maximo,false adm,'' tipo,0::bigint n,(select count(*) from g where g.k='c:'||c.codigo) ap,c.criado_em desde,(select max(a.visto) from public.ctl_aparelhos a where a.convite=c.codigo) visto,(select max(a.jogo) from public.ctl_aparelhos a where a.convite=c.codigo and a.agora and a.visto>now()-interval '110 seconds') online from public.ctl_convites c where not c.apagado
     union all (select 'a:'||a.id,null,a.nome,a.jogos,a.bloqueado,null,a.adm,a.tipo,a.n,1,a.primeira,a.visto,case when a.agora and a.visto>now()-interval '110 seconds' then a.jogo end from public.ctl_aparelhos a join g on g.id=a.id and g.k like 'a:%' order by a.visto desc limit 400))
   select jsonb_build_object('visitantes',(select count(*) from g where k like 'a:%'),'lista',coalesce(jsonb_agg(jsonb_build_object('k',l.k,'codigo',l.codigo,'nome',l.nome,'jogos',l.jogos,'bloqueado',l.bloqueado,'maximo',l.maximo,'adm',l.adm,'tipo',l.tipo,'n',l.n,'aparelhos',l.ap,'desde',l.desde,'visto',l.visto,'online',l.online,'partidas',coalesce(t.p,0),'seg',coalesce(t.s,0),'fav',t.fav) order by (l.online is null), coalesce(l.visto,l.desde) desc),'[]')) from l left join t on t.k=l.k); end $f$;
create function public.ctl_adm_enviar(p_s text, p_nome text, p_jogos text[] default null, p_maximo int default null) returns jsonb language plpgsql security definer set search_path to 'public' as $f$ declare c text; l text[] := public._ctl_lista(p_jogos); begin perform public._ctl_pronto(p_s);
  if trim(coalesce(p_nome,''))='' then return '{"erro":"NOME"}'; end if; if p_jogos is not null and l is null then return '{"erro":"JOGOS"}'; end if; if (select count(*) from public.ctl_convites)>=5000 then return '{"erro":"MUITOS"}'; end if;
  loop c := public._ctl_codigo(); exit when not exists(select 1 from public.ctl_convites where codigo=c); end loop;
  insert into public.ctl_convites(codigo,nome,jogos,maximo) values(c,left(trim(p_nome),40),l,case when p_maximo between 1 and 999 then p_maximo end); return jsonb_build_object('codigo',c); end $f$;
create function public.ctl_adm_pessoa(p_s text, p_k text, p_v jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $f$ declare t text := substr(p_k,3); l text[]; begin perform public._ctl_pronto(p_s);
  if p_v ? 'jogos' and jsonb_typeof(p_v->'jogos')='array' then l := public._ctl_lista(array(select jsonb_array_elements_text(p_v->'jogos'))); if l is null then return '{"erro":"JOGOS"}'; end if; end if;
  if p_k like 'c:%' then update public.ctl_convites set nome=case when trim(coalesce(p_v->>'nome',''))<>'' then left(trim(p_v->>'nome'),40) else nome end, jogos=case when p_v ? 'jogos' then l else jogos end, bloqueado=coalesce((p_v->>'bloqueado')::boolean,bloqueado), maximo=case when p_v ? 'maximo' then case when (p_v->>'maximo')::int between 1 and 999 then (p_v->>'maximo')::int end else maximo end, apagado=apagado or coalesce((p_v->>'apagar')::boolean,false) where codigo=t;
    if p_v ? 'jogos' then update public.ctl_aparelhos set jogos=null where convite=t; end if;
  else update public.ctl_aparelhos set nome=case when p_v ? 'nome' then left(trim(coalesce(p_v->>'nome','')),40) else nome end, jogos=case when p_v ? 'jogos' then l else jogos end, bloqueado=coalesce((p_v->>'bloqueado')::boolean,bloqueado) and not adm where id=t::uuid; end if; return '{"ok":true}'; end $f$;
create function public.ctl_adm_config(p_s text, p_v jsonb) returns jsonb language plpgsql security definer set search_path to 'public' as $f$ begin perform public._ctl_pronto(p_s);
  update public.ctl_config set modo=coalesce(p_v->>'modo',modo), nome=case when p_v ? 'nome' then left(trim(coalesce(p_v->>'nome','')),40) else nome end, mudou_em=now() where id=1;
  if p_v ? 'jogo' then update public.ctl_jogos set estado=p_v->>'estado' where id=p_v->>'jogo'; end if; return '{"ok":true}'; end $f$;
insert into public.ctl_jogos(id,nome,ordem,estado) select x->>0,x->>1,o::int,coalesce(x->>2,'ligado') from jsonb_array_elements('[["mae","Mãe de Mão Certeira"],["mana","Chuva de Maná"],["canaa","Rumo a Canaã"],["ovelhas","Ovelhas do Bom Pastor"],["dama","Dama no Vale de Elá"],["domino","Dominó da Arca"],["camelos","Corrida de Camelos"],["balanca","Arca Balança"],["davi","Davi e Golias"],["pesca","Pesca Maravilhosa"],["travessia","Travessia do Mar"],["naval","Batalha Naval"],["pares","Pares da Bíblia"],["feira","Feira da Vovó"],["verso","Versículo na Memória"],["sumiu","O Que Sumiu da Mesa?"],["sinos","Sinos da Igreja"],["caminho","Caminho de Casa"],["bingo","Bingo"],["arca","Arca de Noé"],["desenha","Desenha, Irmão!"],["quemsou","Quem Sou Eu?"],["verdade","Verdade ou Invenção?"],["jerico","Muralhas de Jericó"],["leilao","Leilão Maluco"],["impostor","Impostor"],["cidade","Cidade Dorme"],["stop","Stop Relâmpago","teste"]]'::jsonb) with ordinality q(x,o);
insert into public.ctl_config(senha,ativacao) values(extensions.crypt('1234',extensions.gen_salt('bf',10)),'ATIVACAO_HASH');
do $x$ declare r record; begin for r in select oid::regprocedure f, proname from pg_proc where pronamespace='public'::regnamespace and proname ~ '^_?ctl_' loop execute format('revoke all on function %s from public, anon, authenticated',r.f); if r.proname like 'ctl_%' then execute format('grant execute on function %s to anon, authenticated',r.f); end if; end loop; end $x$;
notify pgrst, 'reload schema';
