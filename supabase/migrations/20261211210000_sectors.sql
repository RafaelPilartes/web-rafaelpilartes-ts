-- Sector of each project and design work, for the home orbit
-- "Sectores onde já trabalhei". Null = no sector (e.g. Rafael's own brand).
do $$
declare t text;
begin
  foreach t in array array['projects', 'design_works'] loop
    execute format('alter table public.%I add column if not exists sector text', t);
    execute format('alter table public.%I drop constraint if exists %I', t, t || '_sector_check');
    execute format($f$alter table public.%I add constraint %I check (sector is null or sector in (
      'recruitment', 'mobility', 'security', 'education', 'health', 'commerce',
      'media', 'tourism', 'events', 'food', 'community', 'accessibility'))$f$, t, t || '_sector_check');
  end loop;
end $$;

update public.projects set sector = v.sector from (values
  ('dossier-de-carreira', 'recruitment'), ('kandengue-atrevido', 'mobility'), ('nalupa', 'security'),
  ('grace-mind-academy', 'education'), ('graceup', 'education'), ('portal-dos-interpretes', 'accessibility'),
  ('soers-corporation', 'health'), ('verisafe', 'security'), ('plan-bee', 'food'), ('veltora', 'commerce')
) as v(slug, sector) where projects.slug = v.slug;

update public.design_works set sector = v.sector from (values
  ('dossier-de-carreira', 'recruitment'), ('bumbar', 'recruitment'), ('kandengue-pro', 'mobility'),
  ('nalupa', 'security'), ('eduka', 'education'), ('academia-grace-mind', 'education'),
  ('aclm', 'health'), ('saude-em-casa', 'health'), ('deals-days', 'commerce'), ('radiante', 'commerce'),
  ('bold-bling', 'commerce'), ('milena-de-sousa', 'commerce'), ('mvelezza', 'commerce'),
  ('leonarda-sousa', 'commerce'), ('sousa-solucoes', 'commerce'), ('ja-sei', 'media'),
  ('toquecast', 'media'), ('choosengo', 'tourism'), ('plan-bee', 'food'), ('na-mesa', 'food'),
  ('dunamis', 'community'), ('portal-dos-interpretes', 'accessibility')
) as v(slug, sector) where design_works.slug = v.slug;
