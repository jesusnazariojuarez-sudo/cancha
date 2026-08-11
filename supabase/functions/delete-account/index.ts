import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.112.2'
import { corsHeaders } from '../_shared/cors.ts'

const json = (body: unknown, status: number, headers: Record<string, string>) => new Response(
  JSON.stringify(body),
  { status, headers: { ...headers, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } },
)

Deno.serve(async (request) => {
  const cors = corsHeaders(request)
  if (!cors) return new Response(null, { status: 403 })
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, cors)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const authorization = request.headers.get('authorization')
  if (!supabaseUrl || !anonKey || !serviceKey) return json({ error: 'service_unavailable' }, 503, cors)
  if (!authorization?.startsWith('Bearer ')) return json({ error: 'unauthorized' }, 401, cors)

  const token = authorization.slice('Bearer '.length)
  const authClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data: userData, error: userError } = await authClient.auth.getUser(token)
  if (userError || !userData.user) return json({ error: 'unauthorized' }, 401, cors)

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const { data: deletionRequest, error: requestError } = await admin
    .from('account_deletion_requests')
    .insert({ requested_by: userData.user.id, status: 'processing' })
    .select('id')
    .single()
  if (requestError) return json({ error: 'request_not_recorded' }, 500, cors)

  // Remove every object in the user's avatar folder before the Auth cascade
  // removes the profile that identifies the storage path.
  while (true) {
    const { data: avatarFiles, error: listError } = await admin.storage.from('avatars').list(userData.user.id, { limit: 100 })
    if (listError) {
      await admin.from('account_deletion_requests').update({ status: 'rejected', notes: 'avatar_cleanup_failed' }).eq('id', deletionRequest.id)
      return json({ error: 'deletion_failed' }, 500, cors)
    }
    if (!avatarFiles?.length) break
    const paths = avatarFiles.map((file) => `${userData.user.id}/${file.name}`)
    const { error: removeError } = await admin.storage.from('avatars').remove(paths)
    if (removeError) {
      await admin.from('account_deletion_requests').update({ status: 'rejected', notes: 'avatar_cleanup_failed' }).eq('id', deletionRequest.id)
      return json({ error: 'deletion_failed' }, 500, cors)
    }
  }

  const { error: deletionError } = await admin.auth.admin.deleteUser(userData.user.id)
  if (deletionError) {
    await admin.from('account_deletion_requests').update({ status: 'rejected', notes: 'automatic_deletion_failed' }).eq('id', deletionRequest.id)
    return json({ error: 'deletion_failed' }, 500, cors)
  }

  await admin.from('account_deletion_requests').update({ status: 'completed', completed_at: new Date().toISOString() }).eq('id', deletionRequest.id)
  return json({ deleted: true }, 200, cors)
})
