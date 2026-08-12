const DEFAULT_ORIGINS = [
  'https://acanchaapp.site',
  'https://www.acanchaapp.site',
  'capacitor://localhost',
  'https://localhost',
]

export function corsHeaders(request: Request) {
  const configured = (Deno.env.get('ALLOWED_ORIGINS') || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
  const allowed = new Set([...DEFAULT_ORIGINS, ...configured])
  const origin = request.headers.get('origin') || ''
  if (!allowed.has(origin)) return null
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  }
}
