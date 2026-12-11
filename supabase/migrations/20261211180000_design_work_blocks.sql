-- Design case studies made of modular blocks.
--
-- design_works.kind picks the preset of blocks the admin offers
-- (identity = every block; logo; posts). Each block is one row with a type,
-- a position and its content in `data` (jsonb). Text fields are stored in
-- pairs inside `data`: `title` (EN) and `title_pt` (PT), like the rest of the
-- schema; images, hex values and SVG are shared by both languages.

alter table public.design_works
  add column if not exists kind text not null default 'identity'
  check (kind in ('identity', 'logo', 'posts'));

create table if not exists public.design_work_blocks (
  id         uuid primary key default gen_random_uuid(),
  work_id    uuid not null references public.design_works (id) on delete cascade,
  type       text not null check (type in (
               'cover', 'brief', 'before_after', 'construction', 'rejected',
               'variations', 'icon', 'color', 'typography', 'graphic',
               'mockups', 'posts', 'closing')),
  position   integer not null default 0,
  data       jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists design_work_blocks_work_position_idx
  on public.design_work_blocks (work_id, position);

alter table public.design_work_blocks enable row level security;

-- Visitors see the blocks of published works only; the admin sees and edits everything.
drop policy if exists "design_work_blocks: public read published" on public.design_work_blocks;
create policy "design_work_blocks: public read published"
  on public.design_work_blocks for select to anon, authenticated
  using (exists (
    select 1 from public.design_works w
     where w.id = design_work_blocks.work_id and w.is_published
  ));

drop policy if exists "design_work_blocks: authenticated all" on public.design_work_blocks;
create policy "design_work_blocks: authenticated all"
  on public.design_work_blocks for all to authenticated
  using (true) with check (true);

create or replace function public.touch_design_work_block()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists design_work_blocks_touch on public.design_work_blocks;
create trigger design_work_blocks_touch before update on public.design_work_blocks
  for each row execute function public.touch_design_work_block();

-- Editing a block of a case rebuilds the site (see 20261211170000_site_redeploy_on_publish.sql).
drop trigger if exists site_redeploy on public.design_work_blocks;
create trigger site_redeploy after insert or update or delete on public.design_work_blocks
  for each row execute function public.mark_site_redeploy();
