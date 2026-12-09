-- Aplicar apenas depois de rever o modelo de domínios do SIgo.
-- A tabela empresa_mestra atualmente não contém slug.
alter table public.empresa_mestra
  add column if not exists slug text;

create unique index if not exists empresa_mestra_slug_unique
  on public.empresa_mestra (lower(slug))
  where slug is not null and deleted_at is null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'empresa_mestra_slug_format'
      and conrelid = 'public.empresa_mestra'::regclass
  ) then
    alter table public.empresa_mestra
      add constraint empresa_mestra_slug_format
      check (slug is null or slug ~ '^[a-z0-9]+([a-z0-9-]*[a-z0-9])?$');
  end if;
end $$;
