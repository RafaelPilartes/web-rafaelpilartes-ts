-- Publishing in the admin rebuilds the site.
--
-- The static head of every route and the sitemap are generated at build time
-- (scripts/build-seo.ts), so a change to published content only reaches them
-- after a new Vercel build. This migration wires that up:
--
--   1. Row triggers on projects, project_sections, project_technologies,
--      blog_posts and design_works mark a redeploy as pending whenever a row
--      that is (or was) public changes: publish, unpublish, edit or delete.
--   2. pg_cron checks every minute. Once there has been no new change for
--      2 minutes (debounce), it calls the `site-redeploy` Edge Function.
--   3. The function claims the pending request atomically and calls the
--      Vercel Deploy Hook, whose URL only exists as the Edge Function secret
--      VERCEL_DEPLOY_HOOK_URL (never in the frontend or in this repo).
--
-- The function acts only on this table's state, so calling it without a
-- pending change does nothing.

create extension if not exists pg_net;
create extension if not exists pg_cron;

create table if not exists public.site_redeploy_state (
  id               smallint primary key default 1 check (id = 1),
  pending          boolean not null default false,
  last_change_at   timestamptz,
  last_change_from text,
  last_deploy_at   timestamptz,
  last_status      text
);
insert into public.site_redeploy_state (id) values (1) on conflict do nothing;

alter table public.site_redeploy_state enable row level security;
-- Admins can read the status; nobody writes from the client.
drop policy if exists "site_redeploy_state: authenticated read" on public.site_redeploy_state;
create policy "site_redeploy_state: authenticated read"
  on public.site_redeploy_state for select to authenticated using (true);

create or replace function public.mark_site_redeploy()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  is_public boolean := true;
begin
  -- Tables with their own publish flag: only changes that touch public content count.
  if tg_table_name in ('projects', 'design_works') then
    is_public := coalesce((to_jsonb(new) ->> 'is_published')::boolean, false)
              or coalesce((to_jsonb(old) ->> 'is_published')::boolean, false);
  elsif tg_table_name = 'blog_posts' then
    is_public := (to_jsonb(new) ->> 'published_at') is not null
              or (to_jsonb(old) ->> 'published_at') is not null;
  end if;

  if is_public then
    update public.site_redeploy_state
       set pending = true, last_change_at = now(), last_change_from = tg_table_name
     where id = 1;
  end if;
  return null;
end;
$$;

revoke all on function public.mark_site_redeploy() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['projects', 'project_sections', 'project_technologies', 'blog_posts', 'design_works']
  loop
    execute format('drop trigger if exists site_redeploy on public.%I', t);
    execute format(
      'create trigger site_redeploy after insert or update or delete on public.%I
         for each row execute function public.mark_site_redeploy()', t);
  end loop;
end $$;

-- Debounced dispatcher: runs every minute, calls the function only after 2 quiet minutes.
create or replace function public.dispatch_site_redeploy()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from public.site_redeploy_state
     where id = 1 and pending and last_change_at < now() - interval '2 minutes'
  ) then
    perform net.http_post(
      url     := 'https://lgzrspoxqjhpkovqczln.supabase.co/functions/v1/site-redeploy',
      headers := '{"Content-Type": "application/json"}'::jsonb,
      body    := '{}'::jsonb
    );
  end if;
end;
$$;

revoke all on function public.dispatch_site_redeploy() from public, anon, authenticated;

-- Called by the Edge Function (service role) to take the pending request exactly once.
create or replace function public.claim_site_redeploy()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare claimed boolean;
begin
  update public.site_redeploy_state
     set pending = false, last_deploy_at = now(), last_status = 'requested'
   where id = 1 and pending and last_change_at < now() - interval '2 minutes'
  returning true into claimed;
  return coalesce(claimed, false);
end;
$$;

revoke all on function public.claim_site_redeploy() from public, anon, authenticated;
grant execute on function public.claim_site_redeploy() to service_role;

create or replace function public.report_site_redeploy(status text)
returns void
language sql
security definer
set search_path = public
as $$
  -- A failed hook call puts the request back so the next minute retries it.
  update public.site_redeploy_state
     set last_status = status,
         pending = pending or status like 'hook failed%'
   where id = 1;
$$;

revoke all on function public.report_site_redeploy(text) from public, anon, authenticated;
grant execute on function public.report_site_redeploy(text) to service_role;

select cron.unschedule('site-redeploy') where exists (select 1 from cron.job where jobname = 'site-redeploy');
select cron.schedule('site-redeploy', '* * * * *', $$select public.dispatch_site_redeploy()$$);
