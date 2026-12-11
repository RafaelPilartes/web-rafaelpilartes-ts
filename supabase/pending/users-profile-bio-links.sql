-- PENDING: not applied yet (needs the owner to approve/apply). The admin
-- profile page keeps bio/links disabled until these columns exist.
-- Admin profile page: short bio and public links for the signed-in user.
-- Additive and nullable: existing rows and the public site are unaffected.
-- Rollback: alter table public.users drop column bio, drop column links;
alter table public.users
  add column if not exists bio text,
  add column if not exists links jsonb not null default '{}'::jsonb;

comment on column public.users.bio is 'Short bio shown in the admin profile.';
comment on column public.users.links is 'Profile links: { github, linkedin, instagram, website }.';
