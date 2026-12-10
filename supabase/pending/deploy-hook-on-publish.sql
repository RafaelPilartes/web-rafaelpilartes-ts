-- =====================================================================
-- Vercel deploy hook on content publish — PREPARED, NOT APPLIED.
--
-- Why: public pages get their <head>, JSON-LD and sitemap at build time
-- (scripts/build-seo.ts), so new/edited projects and posts need a rebuild.
--
-- Before applying:
--   1. Vercel → Project → Settings → Git → Deploy Hooks → create hook (branch: main).
--   2. Store the URL as a Vault secret (never in client code):
--        select vault.create_secret('<DEPLOY_HOOK_URL>', 'vercel_deploy_hook_url');
--   3. Enable pg_net if needed:  create extension if not exists pg_net;
--   4. Apply this file (SQL editor or `supabase db query --linked -f`).
--
-- One POST per statement (not per row). Vercel queues/cancels redundant builds.
-- To disable: drop the triggers below (function can stay).
-- =====================================================================

create or replace function public.trigger_vercel_deploy()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  hook_url text;
begin
  select decrypted_secret into hook_url
  from vault.decrypted_secrets
  where name = 'vercel_deploy_hook_url';

  if hook_url is not null then
    perform net.http_post(url := hook_url, body := '{}'::jsonb);
  end if;
  return null;
end;
$$;

revoke all on function public.trigger_vercel_deploy() from public, anon, authenticated;

create trigger deploy_on_projects_change
  after insert or update or delete on public.projects
  for each statement execute function public.trigger_vercel_deploy();

create trigger deploy_on_blog_posts_change
  after insert or update or delete on public.blog_posts
  for each statement execute function public.trigger_vercel_deploy();
