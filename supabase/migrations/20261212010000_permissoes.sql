-- Permissões de acesso às tabelas para os papéis do Supabase.
-- Projetos novos do Supabase não concedem acesso automático a tabelas criadas por SQL:
-- sem estes GRANTs, o app recebe "permission denied for table ...".
-- O RLS (migration anterior) continua valendo por cima: cada pessoa só vê o que é seu.

grant usage on schema public to anon, authenticated;

-- Referência: leitura para todos (a tela de cadastro lista os cursos antes do login).
grant select on public.regulamentos, public.cursos, public.categorias to anon, authenticated;

-- Dados do estudante: só para quem está logado.
grant select, update on public.perfis to authenticated;
grant select, insert, update, delete on public.atividades to authenticated;
grant select, insert, update, delete on public.certificados to authenticated;
