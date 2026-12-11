-- Designer side of the portfolio: brand/identity work with a case-study page
-- (client brief, inspiration, logo construction, palette, typography,
-- applications). Drafts stay private; the public site only reads published rows.
-- Rollback: drop table public.design_works;
create table if not exists public.design_works (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  title_pt text,
  client_name text,
  year integer,
  category text,
  summary text,
  summary_pt text,
  cover_url text,
  brief text,
  brief_pt text,
  inspiration text,
  inspiration_pt text,
  inspiration_images jsonb not null default '[]'::jsonb,
  logo_svg text,
  construction_notes text,
  construction_notes_pt text,
  palette jsonb not null default '[]'::jsonb,
  typography jsonb not null default '[]'::jsonb,
  applications jsonb not null default '[]'::jsonb,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.design_works.palette is '[{ "name": "Wine", "hex": "#C22A3A" }]';
comment on column public.design_works.typography is '[{ "role": "Headings", "family": "Poppins" }]';
comment on column public.design_works.applications is '[{ "url": "https://…", "caption": "Business card" }]';
comment on column public.design_works.inspiration_images is '["https://…"]';

create index if not exists design_works_published_order_idx
  on public.design_works (is_published, sort_order, created_at desc);

alter table public.design_works enable row level security;

create policy "Anon read published" on public.design_works
  for select to anon using (is_published);

create policy "Authenticated write" on public.design_works
  for all to authenticated using (true) with check (true);
