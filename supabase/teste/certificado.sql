-- Teste local do certificado (PostgreSQL limpo): stub-supabase.sql, code-fauna-tudo.sql do hub, esquema.sql duas vezes e
-- este arquivo. Confere que 36 itens são recusados, 37 emitem, a reemissão devolve o mesmo código e o RLS.
\set ON_ERROR_STOP on
insert into auth.users (id, email) values ('11111111-1111-1111-1111-111111111111', 'pessoa@exemplo.org') on conflict do nothing;
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
-- 36 itens concluídos (35 missões + projeto, ou 36 missões sem projeto): recusa
insert into public.progresso_product (user_id, dados) values ('11111111-1111-1111-1111-111111111111',
  jsonb_build_object('missoes', (select jsonb_object_agg('m' || g, jsonb_build_object('concluida', true)) from generate_series(1, 36) g)
    || jsonb_build_object('m99', jsonb_build_object('concluida', false))))
on conflict (user_id) do update set dados = excluded.dados;
do $$ begin
  perform public.emitir_certificado('product', 'Pessoa Teste');
  raise exception 'ERRO: emitiu com 36';
exception when others then
  if sqlerrm = 'curso_incompleto' then raise notice 'OK product (CHM): recusou com 36 (%)', sqlerrm; else raise; end if;
end $$;
-- 37 (as 36 missões e o projeto final aprovado): emite
update public.progresso_product set dados = jsonb_set(dados, '{missoes,projeto-final}', '{"concluida": true, "nota": 100}'::jsonb);
select (public.emitir_certificado('product', 'Pessoa Teste')) ->> 'codigo' as codigo_emitido \gset
\echo emitido: :codigo_emitido
select case when (public.emitir_certificado('product', 'Pessoa Teste') ->> 'codigo') = :'codigo_emitido' then 'OK: emitir de novo devolve o mesmo código' else 'ERRO: código mudou' end as reemissao;
-- RLS: outra pessoa não lê a linha
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
select case when count(*) = 0 then 'OK: RLS esconde o progresso de outra pessoa' else 'ERRO: RLS' end as rls from public.progresso_product;
reset role;
select jogo, sigla, curso_pt, tabela, chave, campo_ok, minimo, horas from public.certificado_cursos where jogo = 'product';
select codigo, jogo, nome from public.certificados where jogo = 'product';
-- evento do jogo é aceito pela trava
select pg_get_constraintdef(oid) ~ '''product''' as eventos_aceita_product from pg_constraint where conname = 'eventos_jogo';
select relrowsecurity as rls_ligado from pg_class where relname = 'progresso_product';
select has_table_privilege('authenticated', 'public.progresso_product', 'select, insert, update, delete') as grant_authenticated;
