-- Round 5: manual ordering for projects and blog posts (design_works already has sort_order).
-- Lower comes first; new rows get 0 so they show at the top until moved.
alter table public.projects add column if not exists sort_order integer not null default 0;
alter table public.blog_posts add column if not exists sort_order integer not null default 0;
create index if not exists projects_sort_order_idx on public.projects (sort_order);
create index if not exists blog_posts_sort_order_idx on public.blog_posts (sort_order);

-- Initial order requested by Rafael.
with wanted(title, pos) as (values
  ('Kandengue Atrevido', 1), ('Portal dos Intérpretes', 2), ('Dossier de Carreira', 3),
  ('Academia Grace Mind', 4), ('Na Lupa', 5), ('GraceUp', 6), ('Verisafe', 7),
  ('Plan Bee', 8), ('DF Center Online Exam System', 9), ('Veltora', 10), ('Tchossy', 11),
  ('Soers Corporation', 99))
update public.projects p set sort_order = w.pos from wanted w where p.title = w.title;

with ranked as (
  select id, row_number() over (order by published_at desc nulls last, created_at desc) as pos
  from public.blog_posts)
update public.blog_posts b set sort_order = r.pos from ranked r where b.id = r.id;

with wanted(slug, pos) as (values
  ('identidade-rafael-pilartes', 1), ('portal-dos-interpretes', 2), ('kandengue-pro', 3),
  ('dunamis', 4), ('academia-grace-mind', 5), ('plan-bee', 6), ('nalupa', 7),
  ('milena-de-sousa', 8), ('eduka', 9), ('ja-sei', 10)),
rest as (
  select id, 10 + row_number() over (order by created_at) as pos
  from public.design_works where slug not in (select slug from wanted))
update public.design_works d set sort_order = coalesce(
  (select pos from wanted w where w.slug = d.slug),
  (select pos from rest r where r.id = d.id));
