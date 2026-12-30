-- cria a sala de um jogo da turma (uso interno: cada jogo valida as próprias opções antes)
create function public._jogo_nova(p_jogo text, p_nome text, p_config jsonb) returns jsonb language plpgsql set search_path to 'public' as $f$
declare v_cod text; v_host text := encode(extensions.gen_random_bytes(24),'hex'); begin
  delete from public.jogos_salas where atualizado_em < now() - interval '3 days';
  if (select count(*) from public.jogos_salas where criado_em > now() - interval '1 hour') > 200 then raise exception 'MUITAS_SALAS'; end if;
  loop v_cod := upper(substr(translate(encode(extensions.gen_random_bytes(8),'base64'),'+/=0O1ILoil',''),1,5)); exit when length(v_cod)=5 and not exists (select 1 from public.jogos_salas where codigo=v_cod); end loop;
  insert into public.jogos_salas(codigo,jogo,host_hash,nome,config) values (v_cod,p_jogo,public._bingo_hash(v_host),left(nullif(btrim(coalesce(p_nome,'')),''),60),p_config);
  return jsonb_build_object('codigo',v_cod,'host',v_host); end $f$;
create function public._jogo_op(c jsonb, k text, validos text[], padrao text) returns text language sql immutable as $f$ select case when c->>k = any(validos) then c->>k else padrao end $f$;
create function public._jogo_niveis(p text) returns int[] language sql immutable as $f$ select case p when 'criancas' then '{1}'::int[] when 'jovens' then '{1,2}' when 'adultos' then '{2,3}' else '{1,2,3}' end $f$;
create function public._jogo_mexeu(p_sala text) returns jsonb language sql set search_path to 'public' as $f$ update public.jogos_salas set versao=versao+1, atualizado_em=now() where codigo=p_sala returning '{"ok":true}'::jsonb $f$;
revoke all on function public._jogo_nova(text,text,jsonb), public._jogo_op(jsonb,text,text[],text), public._jogo_niveis(text), public._jogo_mexeu(text) from public, anon, authenticated;
