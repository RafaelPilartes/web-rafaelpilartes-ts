-- Projects: draft/published state and Portuguese content fields.
-- Existing text columns hold the English version; *_pt columns hold Portuguese.

alter table public.projects
  add column if not exists is_published boolean not null default false,
  add column if not exists title_pt text,
  add column if not exists highlight_pt text,
  add column if not exists short_description_pt text,
  add column if not exists description_pt jsonb;

alter table public.project_sections
  add column if not exists title_pt text,
  add column if not exists subtitle_pt text,
  add column if not exists description_pt jsonb,
  add column if not exists items_pt jsonb;

create index if not exists projects_is_published_idx on public.projects (is_published);

-- Existing projects stay published, except the ones without a live link and Tchossy.
update public.projects
   set is_published = (live_project_url is not null and live_project_url <> '' and slug <> 'tchossy');

-- Anonymous visitors only see published projects and their children.
-- Authenticated users (admin) keep full access via the "Authenticated write" policy.
drop policy if exists "Public read" on public.projects;
create policy "Anon read published" on public.projects
  for select to anon using (is_published);

drop policy if exists "Public read" on public.project_sections;
create policy "Anon read published" on public.project_sections
  for select to anon using (
    exists (select 1 from public.projects p where p.id = project_id and p.is_published)
  );

drop policy if exists "Public read" on public.project_technologies;
create policy "Anon read published" on public.project_technologies
  for select to anon using (
    exists (select 1 from public.projects p where p.id = project_id and p.is_published)
  );
