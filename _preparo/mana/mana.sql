do $x$ declare r record; d text; begin
  alter table public.jogos_salas drop constraint jogos_salas_jogo_check;
  alter table public.jogos_salas add constraint jogos_salas_jogo_check check (jogo = any (array['impostor','cidade','arca','desenha','quemsou','jerico','verdade','naval','balanca','camelos','davi','pesca','travessia','pares','sumiu','feira','sinos','verso','caminho','canaa','dama','ovelhas','domino','mana']));
  for r in select p.oid from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and proname in ('tres_criar','tres_entrar','tres_estado','tres_agir','tres_comandar') loop
    d := pg_get_functiondef(r.oid); if position('''mana''' in d)=0 then d := replace(d,'''pesca'',''travessia''','''pesca'',''travessia'',''mana'''); if position('''mana''' in d)=0 then raise exception 'nao achei'; end if; execute d; end if; end loop; end $x$;
