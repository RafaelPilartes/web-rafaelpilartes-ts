-- Design work categories (filter on /design and in the admin). design_works.kind
-- now holds one of five categories; each also picks the preset of blocks.
--   identity    Identidade do zero          (brand identity from scratch)
--   logo        Só logo                     (logo only)
--   logo_redraw Logo redesenhado em SVG     (client logo redrawn as vector)
--   rebrand     Ajustes / rebrand
--   social      Redes sociais e materiais   (social media and print)
alter table public.design_works drop constraint if exists design_works_kind_check;
update public.design_works set kind = 'social' where kind = 'posts';
alter table public.design_works
  add constraint design_works_kind_check
  check (kind in ('identity', 'logo', 'logo_redraw', 'rebrand', 'social'));
