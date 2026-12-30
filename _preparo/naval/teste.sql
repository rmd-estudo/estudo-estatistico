do $$ declare m text; r jsonb; tk text[]; e jsonb; f jsonb; j int; al jsonb; c int; n int; passos int; ult int; x record; begin
 for i in 1..300 loop if not _naval_ok(_naval_sorteia()) then raise 'sorteio'; end if; end loop;
 assert not _naval_ok('[[0,1,2,3],[4,5,6],[20,21,22],[40,41]]'); assert not _naval_ok('[[6,7,8,9],[20,21,22],[40,41,42],[60,61]]'); assert _naval_ok('[[0,1,2,3],[16,17,18],[32,33,34],[48,49]]'); assert not _naval_ok('[[0,1,2,3],[16,17,18],[32,33,34],["x",49]]');
 foreach m in array array['equipes','duelo'] loop for rep in 1..6 loop
  r := naval_criar('x',jsonb_build_object('modo',m)); tk := '{}'; n := case m when 'duelo' then 2 when 'todos' then 4 else 5 end;
  for i in 1..n loop tk := tk||(naval_entrar(r->>'codigo','J'||i)->>'token'); end loop;
  if m='duelo' then begin perform naval_entrar(r->>'codigo','extra'); raise 'devia encher'; exception when others then assert sqlerrm='SALA_CHEIA',sqlerrm; end; end if;
  perform naval_comandar(r->>'codigo',r->>'host','comecar'); begin perform naval_entrar(r->>'codigo','y'); raise 'x'; exception when others then assert sqlerrm in('JA_COMECOU'),sqlerrm; end;
  for i in 1..n loop begin perform naval_agir(tk[i],'frota','[[0,1,2,3],[16,17,18],[32,33,34],[48,49]]'); exception when others then assert m='equipes' and sqlerrm='JA_PASSOU',sqlerrm; end; end loop;
  passos := 0; ult := 0;
  loop e := naval_estado(r->>'codigo',null,ult); exit when e->>'estado'='fim'; assert e->>'estado'='batalha'; passos := passos+1; assert passos<900; ult := (e->>'n')::int;
   for x in select value from jsonb_array_elements(e->'frotas') loop assert x.value->'nav' is null,'vazou'; end loop;
   select i into j from generate_subscripts(tk,1) i where naval_estado(r->>'codigo',tk[i],0)->'eu'->>'id'=e->>'mira'; assert j is not null;
   begin perform naval_agir(tk[j%n+1],'tiro','{"alvo":"A","i":1}'); raise 'x'; exception when others then assert sqlerrm='NAO_E_SUA_VEZ',sqlerrm; end;
   select value into al from jsonb_array_elements(e->'frotas') where value->>'id'<>e->>'vez' and (value->>'viva')::boolean order by random() limit 1; select value into f from jsonb_array_elements(e->'frotas') where value->>'id'=e->>'vez';
   select g into c from generate_series(0,63) g where not exists (select 1 from jsonb_array_elements(al->'tiros') t where (t->>0)::int=g) order by random() limit 1;
   if (f->>'golf')::int>0 and random()<.3 then perform naval_agir(tk[j],'golf',jsonb_build_object('alvo',al->'id','i',c)); assert naval_estado(r->>'codigo',null,ult)->'eventos'->0->'ach' is null; assert naval_estado(r->>'codigo',tk[j],ult)->'eventos'->0->'ach' is not null;
   else perform naval_agir(tk[j],case when (f->>'raj')::int>0 and random()<.5 then 'raj' else 'tiro' end,jsonb_build_object('alvo',al->'id','i',c)); end if; end loop;
  assert e->>'vence' is not null; assert (select count(*) from jsonb_array_elements(e->'frotas') zz(vv) where (vv->>'viva')::boolean)=1;
  perform naval_comandar(r->>'codigo',r->>'host','zerar'); perform naval_comandar(r->>'codigo',r->>'host','comecar');
  begin perform naval_agir(tk[1],'passar'); raise 'x'; exception when others then assert sqlerrm='AINDA_NAO',sqlerrm; end;
  update jogos_salas set fase_fim=now()-interval '5s' where codigo=r->>'codigo'; perform naval_agir(tk[1],'passar'); assert naval_estado(r->>'codigo')->>'estado'='batalha';
  if m<>'equipes' then for i in 1..20 loop exit when naval_estado(r->>'codigo')->>'estado'='fim'; update jogos_salas set fase_fim=now()-interval '5s' where codigo=r->>'codigo'; perform naval_agir(tk[1],'passar'); end loop; assert naval_estado(r->>'codigo')->>'estado'='fim','abandono'; 
   perform naval_comandar(r->>'codigo',r->>'host','zerar'); perform naval_comandar(r->>'codigo',r->>'host','comecar'); perform naval_agir(tk[1],'sair'); raise notice '% saiu arrumando: %',m,naval_estado(r->>'codigo')->>'estado'; end if;
  raise notice '% ok em % jogadas',m,passos; end loop; end loop; end $$;
