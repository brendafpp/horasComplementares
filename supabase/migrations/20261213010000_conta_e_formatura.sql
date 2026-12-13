-- 1) Previsão de formatura no perfil (semestre AAAA.1 / AAAA.2)
alter table public.perfis add column if not exists formatura text
  check (formatura is null or formatura ~ '^\d{4}\.[12]$');

-- O cadastro passa a enviar a previsão de formatura junto com nome e curso.
create or replace function public.criar_perfil_novo_usuario()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  curso text := new.raw_user_meta_data ->> 'curso_codigo';
  formatura text := new.raw_user_meta_data ->> 'formatura';
begin
  insert into public.perfis (id, nome_completo, curso_codigo, formatura)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nome_completo', ''),
    case when exists (select 1 from public.cursos c where c.codigo = curso) then curso else null end,
    case when formatura ~ '^\d{4}\.[12]$' then formatura else null end
  );
  return new;
end $$;

-- 2) Excluir a própria conta. Apaga o usuário; perfil, atividades e certificados vão junto (on delete cascade).
-- Os arquivos do Storage são apagados pelo app antes de chamar esta função.
create or replace function public.excluir_minha_conta()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'não autenticado';
  end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.excluir_minha_conta() from public, anon;
grant execute on function public.excluir_minha_conta() to authenticated;
