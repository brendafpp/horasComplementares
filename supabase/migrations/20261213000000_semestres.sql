-- Representante de turma passa a ser registrado por semestre letivo (2025.1, 2025.2...).
-- Rode ANTES do seed.sql atualizado.

alter table public.categorias drop constraint if exists categorias_tipo_regra_check;
alter table public.categorias add constraint categorias_tipo_regra_check
  check (tipo_regra in ('proporcional', 'por_unidade', 'por_periodo', 'por_semestre', 'fixa'));

alter table public.atividades add column if not exists semestres text[];
alter table public.atividades add constraint atividades_semestres_formato
  check (semestres is null or array_to_string(semestres, ',') ~ '^\d{4}\.[12](,\d{4}\.[12])*$');

-- Atividades de representante já cadastradas por datas: converte para os semestres que o período cobre.
update public.atividades a
set semestres = (
  select array_agg(distinct s order by s)
  from generate_series(date_trunc('month', a.data_inicio), coalesce(a.data_fim, a.data_inicio), interval '1 month') as m,
       lateral (select extract(year from m)::int || '.' || case when extract(month from m) <= 6 then '1' else '2' end as s) x
)
from public.categorias c
where c.id = a.categoria_id and c.codigo = 'representante-de-turma' and a.semestres is null;
