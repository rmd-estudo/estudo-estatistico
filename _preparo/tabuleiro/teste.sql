do $$ declare g text; r jsonb; tk text[]; e jsonb; o jsonb; a text; b text; x jsonb; begin
 foreach g in array array['canaa','dama','ovelhas','domino'] loop
  r := tabu_criar(g,'{"tv":"sim"}'); tk := '{}'; for i in 1..4 loop tk := tk||(tabu_entrar(g,r->>'codigo','P'||i)->>'token'); end loop;
  if g in ('ovelhas','domino') then begin perform tabu_entrar(g,r->>'codigo','Z'); raise 'x'; exception when others then assert sqlerrm='SALA_CHEIA',sqlerrm; end; end if;
  begin perform tabu_criar('naval','{}'); raise 'x'; exception when others then assert sqlerrm='JOGO'; end; begin perform tabu_comandar(r->>'codigo','errado','comecar'); raise 'x'; exception when others then assert sqlerrm='SO_QUEM_CRIOU',sqlerrm; end;
  perform tabu_comandar(r->>'codigo',r->>'host','comecar'); e := tabu_estado(r->>'codigo',tk[1],0,null); assert e->>'estado'='jogando' and jsonb_array_length(e->'ordem')=4; a := e->'eu'->>'id'; b := tabu_estado(r->>'codigo',tk[2])->'eu'->>'id';
  x := tabu_agir(tk[1],'joga',jsonb_build_object('r',1,'n',0,'q',a,'e','{"t":1}'::jsonb)); assert (x->>'ok')::boolean;
  x := tabu_agir(tk[1],'joga',jsonb_build_object('r',1,'n',0,'q',a,'e','{"t":1}'::jsonb)); assert not (x->>'ok')::boolean;
  x := tabu_agir(tk[1],'joga',jsonb_build_object('r',1,'n',1,'q',b,'e','{"t":1}'::jsonb)); assert not (x->>'ok')::boolean;
  update jogos_salas set dados=dados||jsonb_build_object('em',now()-interval '41 s') where codigo=r->>'codigo'; x := tabu_agir(tk[1],'joga',jsonb_build_object('r',1,'n',1,'q',b,'e','{"t":2}'::jsonb)); assert (x->>'ok')::boolean;
  perform tabu_agir(tk[2],'sair'); x := tabu_agir(tk[1],'joga',jsonb_build_object('r',1,'n',2,'q',b,'e','{"t":3}'::jsonb)); assert (x->>'ok')::boolean;
  e := tabu_estado(r->>'codigo',null,2,1); assert (e->>'total')::int=3 and jsonb_array_length(e->'log')=1 and e->'log'->0->'e'->>'t'='3', e::text; e := tabu_estado(r->>'codigo',null,2,9); assert jsonb_array_length(e->'log')=3;
  begin perform tabu_entrar(g,r->>'codigo','Z'); raise 'x'; exception when others then assert sqlerrm='JA_COMECOU',sqlerrm; end;
  perform tabu_agir(tk[1],'fim',jsonb_build_object('r',1,'n',3,'v',jsonb_build_array(a))); assert tabu_estado(r->>'codigo')->>'estado'='fim'; perform tabu_comandar(r->>'codigo',r->>'host','comecar'); assert tabu_estado(r->>'codigo')->>'rodada'='2'; for i in 1..4 loop perform tabu_agir(tk[i],'sair'); end loop; assert tabu_estado(r->>'codigo')->>'estado'='fim';
 end loop; raise notice 'ok'; end $$;
