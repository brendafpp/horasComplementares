-- Horas Complementares — schema inicial
-- Tabelas de referência (regulamento, cursos, categorias) são somente leitura para os usuários.
-- Tabelas do estudante (perfis, atividades, certificados) têm RLS: cada pessoa só acessa o que é seu.

-- ───────────────────────── Referência ─────────────────────────

create table public.regulamentos (
  codigo      text primary key,
  nome        text not null,
  fonte       text not null,
  vigente     boolean not null default false,
  criado_em   timestamptz not null default now()
);

create unique index regulamentos_um_vigente on public.regulamentos (vigente) where vigente;

create table public.cursos (
  codigo              text primary key,
  nome                text not null,
  tipo_graduacao      text not null check (tipo_graduacao in ('bacharelado', 'tecnologo')),
  carga_exigida_horas numeric(6,1) not null check (carga_exigida_horas > 0),
  regulamento_codigo  text not null references public.regulamentos (codigo)
);

create table public.categorias (
  id                 uuid primary key default gen_random_uuid(),
  regulamento_codigo text not null references public.regulamentos (codigo) on delete cascade,
  codigo             text not null,
  nome               text not null,
  nome_curto         text not null,
  limite_horas       numeric(6,1) not null check (limite_horas > 0),
  tipo_regra         text not null check (tipo_regra in ('proporcional', 'por_unidade', 'por_periodo', 'fixa')),
  regra              jsonb not null,
  comprovacao        text not null,
  observacoes        text not null,
  selos              text[] not null default '{}',
  ordem              int not null,
  unique (regulamento_codigo, codigo)
);

-- ───────────────────────── Estudante ─────────────────────────

create table public.perfis (
  id            uuid primary key references auth.users (id) on delete cascade,
  nome_completo text not null default '',
  curso_codigo  text references public.cursos (codigo),
  preferencias  jsonb not null default '{}'::jsonb,
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create table public.atividades (
  id                        uuid primary key default gen_random_uuid(),
  user_id                   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  categoria_id              uuid not null references public.categorias (id),
  nome                      text not null check (char_length(trim(nome)) between 1 and 200),
  data_inicio               date not null,
  data_fim                  date check (data_fim is null or data_fim >= data_inicio),
  horas_realizadas          numeric(7,2) check (horas_realizadas is null or horas_realizadas > 0),
  quantidade                int check (quantidade is null or quantidade > 0),
  horas_estimadas_unidade   numeric(6,2) check (horas_estimadas_unidade is null or horas_estimadas_unidade > 0),
  modalidade                text,
  observacoes               text check (observacoes is null or char_length(observacoes) <= 2000),
  status                    text not null default 'ativa' check (status in ('ativa', 'inativa')),
  inativada_em              timestamptz,
  criado_em                 timestamptz not null default now(),
  atualizado_em             timestamptz not null default now()
);

create index atividades_user_idx on public.atividades (user_id, criado_em);

create table public.certificados (
  id             uuid primary key default gen_random_uuid(),
  atividade_id   uuid not null unique references public.atividades (id) on delete cascade,
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  caminho        text not null,
  nome_original  text not null,
  mime           text not null,
  tamanho_bytes  bigint not null check (tamanho_bytes > 0 and tamanho_bytes <= 10485760),
  enviado_em     timestamptz not null default now()
);

-- ───────────────────────── Gatilhos ─────────────────────────

create or replace function public.tocar_atualizado_em()
returns trigger language plpgsql as $$
begin
  new.atualizado_em := now();
  return new;
end $$;

create trigger perfis_atualizado before update on public.perfis
  for each row execute function public.tocar_atualizado_em();
create trigger atividades_atualizado before update on public.atividades
  for each row execute function public.tocar_atualizado_em();

-- Ao inativar, guarda quando; ao reativar, limpa.
create or replace function public.registrar_inativacao()
returns trigger language plpgsql as $$
begin
  if new.status = 'inativa' and (old.status is distinct from 'inativa') then
    new.inativada_em := now();
  elsif new.status = 'ativa' then
    new.inativada_em := null;
  end if;
  return new;
end $$;

create trigger atividades_inativacao before update on public.atividades
  for each row execute function public.registrar_inativacao();

-- Cria o perfil a partir dos dados do cadastro (nome e curso vão em raw_user_meta_data).
create or replace function public.criar_perfil_novo_usuario()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  curso text := new.raw_user_meta_data ->> 'curso_codigo';
begin
  insert into public.perfis (id, nome_completo, curso_codigo)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nome_completo', ''),
    case when exists (select 1 from public.cursos c where c.codigo = curso) then curso else null end
  );
  return new;
end $$;

create trigger ao_criar_usuario after insert on auth.users
  for each row execute function public.criar_perfil_novo_usuario();

-- ───────────────────────── RLS ─────────────────────────

alter table public.regulamentos enable row level security;
alter table public.cursos       enable row level security;
alter table public.categorias   enable row level security;
alter table public.perfis       enable row level security;
alter table public.atividades   enable row level security;
alter table public.certificados enable row level security;

-- Referência: leitura pública (a tela de cadastro precisa listar cursos antes do login).
create policy "leitura publica" on public.regulamentos for select to anon, authenticated using (true);
create policy "leitura publica" on public.cursos       for select to anon, authenticated using (true);
create policy "leitura publica" on public.categorias   for select to anon, authenticated using (true);

create policy "proprio perfil: ler" on public.perfis
  for select to authenticated using ((select auth.uid()) = id);
create policy "proprio perfil: alterar" on public.perfis
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "proprias atividades: ler" on public.atividades
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "proprias atividades: criar" on public.atividades
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "proprias atividades: alterar" on public.atividades
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "proprias atividades: excluir" on public.atividades
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "proprios certificados: ler" on public.certificados
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "proprios certificados: criar" on public.certificados
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.atividades a where a.id = atividade_id and a.user_id = (select auth.uid()))
  );
create policy "proprios certificados: alterar" on public.certificados
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "proprios certificados: excluir" on public.certificados
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ───────────────────────── Storage ─────────────────────────
-- Bucket privado. Caminho dos arquivos: {user_id}/{atividade_id}/{nome}

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('certificados', 'certificados', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "certificados: ler os proprios" on storage.objects
  for select to authenticated
  using (bucket_id = 'certificados' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "certificados: enviar para a propria pasta" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'certificados' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "certificados: substituir os proprios" on storage.objects
  for update to authenticated
  using (bucket_id = 'certificados' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "certificados: excluir os proprios" on storage.objects
  for delete to authenticated
  using (bucket_id = 'certificados' and (storage.foldername(name))[1] = (select auth.uid())::text);
