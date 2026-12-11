// site-redeploy: triggers a Vercel production build after content changes.
//
// Called every minute by pg_cron (public.dispatch_site_redeploy) once a
// publish/unpublish/edit has been quiet for 2 minutes. It only acts when
// public.claim_site_redeploy() hands it a pending request, so a stray call
// does nothing. The Deploy Hook URL lives only in the VERCEL_DEPLOY_HOOK_URL
// secret. See supabase/migrations/20261211170000_site_redeploy_on_publish.sql.
import { createClient } from 'jsr:@supabase/supabase-js@2'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

Deno.serve(async req => {
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405)

  const hookUrl = Deno.env.get('VERCEL_DEPLOY_HOOK_URL')
  if (!hookUrl) return json({ error: 'deploy hook not configured' }, 500)

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

  const { data: claimed, error } = await supabase.rpc('claim_site_redeploy')
  if (error) return json({ error: error.message }, 500)
  if (!claimed) return json({ triggered: false })

  try {
    const res = await fetch(hookUrl, { method: 'POST' })
    const status = res.ok ? `triggered ${new Date().toISOString()}` : `hook failed: HTTP ${res.status}`
    await supabase.rpc('report_site_redeploy', { status })
    return json({ triggered: res.ok }, res.ok ? 200 : 502)
  } catch (cause) {
    await supabase.rpc('report_site_redeploy', { status: `hook failed: ${String(cause)}` })
    return json({ error: 'hook request failed' }, 502)
  }
})
