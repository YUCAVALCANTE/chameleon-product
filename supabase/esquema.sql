-- Chameleon.product: tabela do progresso na nuvem, no mesmo projeto Supabase dos outros jogos da Code Fauna
-- (a conta é a mesma; cada jogo guarda o próprio progresso numa tabela).
-- Rode no SQL Editor do Supabase (New query -> cole -> Run). Pode rodar de novo sem problema.

------------------------------------------------------------------------------------------
-- 1. Progresso de quem entra com Google, GitHub ou Microsoft (cada pessoa só lê e grava a própria linha)
------------------------------------------------------------------------------------------
create table if not exists public.progresso_product (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  dados      jsonb not null default '{}'::jsonb,
  atualizado timestamptz not null default now()
);
-- limite de tamanho: o progresso das missões, com previsões, erros recentes e revisão, cabe com folga em 200 KB
alter table public.progresso_product drop constraint if exists progresso_product_tamanho;
alter table public.progresso_product add constraint progresso_product_tamanho check (pg_column_size(dados) < 200000);

-- o projeto não dá permissão automática a tabela nova: o grant é explícito, além das regras de linha
grant select, insert, update, delete on public.progresso_product to authenticated;
alter table public.progresso_product enable row level security;

drop policy if exists "ler o proprio progresso" on public.progresso_product;
create policy "ler o proprio progresso" on public.progresso_product
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "criar o proprio progresso" on public.progresso_product;
create policy "criar o proprio progresso" on public.progresso_product
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "atualizar o proprio progresso" on public.progresso_product;
create policy "atualizar o proprio progresso" on public.progresso_product
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "apagar o proprio progresso" on public.progresso_product;
create policy "apagar o proprio progresso" on public.progresso_product
  for delete to authenticated using (auth.uid() = user_id);

------------------------------------------------------------------------------------------
-- 2. Apagar a própria conta: a mesma função dos outros jogos (idêntica, pode rodar de novo).
--    O progresso de todos os jogos e os certificados somem junto (on delete cascade).
------------------------------------------------------------------------------------------
create or replace function public.apagar_minha_conta()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'é preciso estar logado';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.apagar_minha_conta() from public, anon;
grant execute on function public.apagar_minha_conta() to authenticated;

------------------------------------------------------------------------------------------
-- 3. Certificado com código (base comum do hub, docs/certificados.md). As tabelas e funções já existem
--    (code-fauna-tudo.sql). O Chameleon.product guarda as missões como objeto { id: { concluida: true, ... } }
--    em dados.missoes; o curso fecha com as 36 missões e o projeto final aprovado pelo Seu Joaquim (nota mínima 70,
--    sem decisão crítica), que entra em dados.missoes como "projeto-final": { concluida: true, nota }.
--    Mínimo = 36 + 1 = 37. Carga horária: 16 horas (36 missões de uns 25 minutos e o projeto final de uns 40).
--    Missão pulada no "Já sei um pouco" não conta: precisa ser jogada (concluida = true).
------------------------------------------------------------------------------------------
-- O check de certificado_cursos.tabela só aceita tabelas conhecidas. A lista é refeita somando progresso_product
-- às tabelas da trava atual e às já cadastradas, para nunca derrubar a linha de outro jogo.
do $$
declare lista text;
begin
  select string_agg(quote_literal(t), ', ' order by t) into lista from (
    select 'progresso_product' as t
    union select m[1] from pg_constraint c, regexp_matches(pg_get_constraintdef(c.oid), '''(progresso[a-z_]*)''', 'g') m
      where c.conrelid = 'public.certificado_cursos'::regclass and c.conname = 'certificado_cursos_tabela_check'
    union select tabela from public.certificado_cursos) x;
  alter table public.certificado_cursos drop constraint if exists certificado_cursos_tabela_check;
  execute format('alter table public.certificado_cursos add constraint certificado_cursos_tabela_check check (tabela in (%s))', lista);
end $$;
insert into public.certificado_cursos (jogo, sigla, curso_pt, curso_en, tabela, chave, campo_ok, minimo, horas)
values ('product', 'CHM', 'Chameleon.product · Gestão de produtos digitais', 'Chameleon.product · Digital product management',
        'progresso_product', 'missoes', 'concluida', 37, 16)
on conflict (jogo) do update set sigla = excluded.sigla, curso_pt = excluded.curso_pt, curso_en = excluded.curso_en,
  tabela = excluded.tabela, chave = excluded.chave, campo_ok = excluded.campo_ok, horas = excluded.horas,
  -- rodar de novo nunca rebaixa um mínimo que já tenha subido
  minimo = greatest(public.certificado_cursos.minimo, excluded.minimo);

------------------------------------------------------------------------------------------
-- 4. Métricas anônimas: a tabela eventos (code-fauna-tudo.sql) passa a aceitar jogo = 'product', sem perder os
--    jogos que já gravam nela. Nunca se grava o que a pessoa digita, só eventos (missão aberta, etapa concluída).
------------------------------------------------------------------------------------------
do $$
declare lista text;
begin
  select string_agg(quote_literal(j), ', ' order by j) into lista from (
    select 'product' as j
    union select unnest(array['py', 'web', 'lab', 'rs', 'sql', 'flow', 'sec', 'net', 'sh', 'math', 'ux', 'stat', 'alg', 'sys', 'money', 'fin', 'sheet', 'bi',
                              'cicd', 'cloud', 'ino', 'chain', 'gov', 'geo', 'ml', 'dl', 'bot', 'ts', 'hub', 'arch', 'app', 'test', 'api'])
    -- e todos os jogos que a trava atual já aceita, mesmo sem eventos gravados
    union select m[1] from pg_constraint c, regexp_matches(pg_get_constraintdef(c.oid), '''([a-z]+)''', 'g') m
      where c.conrelid = 'public.eventos'::regclass and c.conname in ('eventos_jogo', 'eventos_jogo_check')
    union select distinct jogo from public.eventos) x;
  alter table public.eventos drop constraint if exists eventos_jogo;
  alter table public.eventos drop constraint if exists eventos_jogo_check;
  execute format('alter table public.eventos add constraint eventos_jogo check (jogo in (%s))', lista);
end $$;
