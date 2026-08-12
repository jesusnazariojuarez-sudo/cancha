import { createClient } from '@supabase/supabase-js'

const configuredUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const configuredKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export const isSupabaseConfigured = Boolean(
  configuredUrl?.startsWith('https://') && configuredKey && !configuredUrl.includes('your-project'),
)
export const supabaseConfigurationError = isSupabaseConfigured
  ? null
  : 'Falta configurar VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.'

// A valid inert URL keeps public/legal routes renderable during local review. No
// production operation succeeds until the real public Supabase credentials exist.
export const supabase = createClient(
  isSupabaseConfigured ? configuredUrl : 'https://invalid.localhost',
  isSupabaseConfigured ? configuredKey : 'configuration-required',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'cancha-auth',
    },
  },
)

const PROFILE_FIELDS = new Set([
  'nombre', 'telefono', 'avatar_url', 'nivel', 'modo', 'zona', 'discoverable', 'public_profile',
])
const CLUB_FIELDS = new Set([
  'nombre', 'descripcion', 'zona', 'direccion', 'telefono', 'email', 'whatsapp',
  'logo_url', 'cover_url', 'fotos', 'precio_base', 'amenidades', 'horario_abre', 'horario_cierra',
  'admin_id',
])
const IMAGE_TYPES = new Map([
  ['image/jpeg', 'jpg'], ['image/png', 'png'], ['image/webp', 'webp'],
])

// Fecha local del dispositivo en formato ISO. `toISOString()` normaliza a UTC y en
// Acapulco (UTC-6) adelanta el día desde las 18:00 locales, ocultando actividad de hoy.
export function localISODate(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function configurationFailure() {
  return isSupabaseConfigured ? null : { data: null, error: new Error(supabaseConfigurationError) }
}

function pick(source, allowed) {
  return Object.fromEntries(Object.entries(source || {}).filter(([key, value]) => allowed.has(key) && value !== undefined))
}

function validateImage(file, maxBytes) {
  if (!file || typeof file.size !== 'number') return new Error('Selecciona una imagen válida.')
  if (!IMAGE_TYPES.has(file.type)) return new Error('Usa una imagen JPG, PNG o WebP.')
  if (file.size > maxBytes) return new Error(`La imagen debe pesar menos de ${Math.round(maxBytes / 1024 / 1024)} MB.`)
  return null
}

export const signUp = async ({
  email, password, nombre, nivel, modo, zona,
  accountHolderType = 'self', guardianName = '', legalVersions = {},
}) => {
  const unavailable = configurationFailure()
  if (unavailable) return unavailable
  return supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: {
        nombre: nombre.trim(), nivel: Number(nivel), modo, zona,
        account_holder_type: accountHolderType,
        guardian_name: accountHolderType === 'guardian' ? guardianName.trim() : undefined,
        ...legalVersions,
      },
    },
  })
}

export const signIn = async ({ email, password }) => {
  const unavailable = configurationFailure()
  if (unavailable) return unavailable
  return supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
}

export const signOut = async () => supabase.auth.signOut()

export const getSession = async () => {
  const { data, error } = await supabase.auth.getSession()
  return { data: data?.session || null, error }
}

export const getProfile = async (userId) => {
  if (!userId) return { data: null, error: new Error('Usuario no válido.') }
  return supabase.from('profiles').select('*').eq('id', userId).single()
}

export const updateProfile = async (userId, updates) => {
  if (!userId) return { data: null, error: new Error('Usuario no válido.') }
  const safeUpdates = pick(updates, PROFILE_FIELDS)
  if (!Object.keys(safeUpdates).length) return { data: null, error: new Error('No hay cambios permitidos.') }
  return supabase.from('profiles').update(safeUpdates).eq('id', userId).select().single()
}

export const uploadAvatar = async (userId, file) => {
  const validationError = validateImage(file, 5 * 1024 * 1024)
  if (validationError) return { data: null, error: validationError }
  const path = `${userId}/avatar-${Date.now()}.${IMAGE_TYPES.get(file.type)}`
  const { error } = await supabase.storage.from('avatars').upload(path, file, {
    cacheControl: '3600', contentType: file.type, upsert: false,
  })
  if (error) return { data: null, error }
  const { data } = supabase.storage.from('avatars').getPublicUrl(path)
  const result = await updateProfile(userId, { avatar_url: data.publicUrl })
  return result.error ? result : { data: { url: data.publicUrl }, error: null }
}

export const getClubs = async (filters = {}) => {
  let query = supabase.from('clubs').select('*, canchas(count)').eq('activo', true).eq('verificado', true)
  if (filters.zona) query = query.eq('zona', filters.zona)
  return query.order('rating', { ascending: false })
}

export const getClub = async (clubId) => supabase
  .from('clubs')
  .select('*, canchas(*)')
  .eq('id', clubId)
  .single()

export const getClubByAdmin = async (adminId) => supabase
  .from('clubs')
  .select('*, canchas(*)')
  .eq('admin_id', adminId)
  .maybeSingle()

export const createClub = async (clubData) => supabase
  .from('clubs')
  .insert(pick(clubData, CLUB_FIELDS))
  .select()
  .single()

export const updateClub = async (clubId, updates) => {
  const safeUpdates = pick(updates, CLUB_FIELDS)
  if (!Object.keys(safeUpdates).length) return { data: null, error: new Error('No hay cambios permitidos.') }
  return supabase.from('clubs').update(safeUpdates).eq('id', clubId).select().single()
}

export const uploadClubPhoto = async (clubId, file, type = 'foto') => {
  const validationError = validateImage(file, 10 * 1024 * 1024)
  if (validationError) return { data: null, error: validationError }
  const safeType = type === 'logo' || type === 'cover' ? type : 'foto'
  const path = `${clubId}/${safeType}-${Date.now()}.${IMAGE_TYPES.get(file.type)}`
  const { error } = await supabase.storage.from('club-photos').upload(path, file, {
    cacheControl: '3600', contentType: file.type, upsert: false,
  })
  if (error) return { data: null, error }
  const { data } = supabase.storage.from('club-photos').getPublicUrl(path)
  return { data: { url: data.publicUrl }, url: data.publicUrl, error: null }
}

export const getCanchas = async (clubId) => supabase
  .from('canchas')
  .select('*')
  .eq('club_id', clubId)
  .eq('activa', true)
  .order('nombre')

export const createCancha = async (payload) => supabase
  .from('canchas')
  .insert(pick(payload, new Set(['club_id', 'nombre', 'superficie', 'techada', 'iluminacion', 'precio_hora', 'precio_offpeak', 'activa'])))
  .select()
  .single()

export const updateCancha = async (canchaId, updates) => supabase
  .from('canchas')
  .update(pick(updates, new Set(['nombre', 'superficie', 'techada', 'iluminacion', 'precio_hora', 'precio_offpeak', 'activa'])))
  .eq('id', canchaId)
  .select()
  .single()

// RLS oculta las reservas ajenas, así que el calendario no puede leer la tabla
// directamente: usa un RPC que devuelve sólo los rangos ocupados, sin identidad.
export const getAvailability = async (canchaId, fecha) => supabase.rpc('get_cancha_availability', {
  p_cancha_id: canchaId,
  p_fecha: fecha,
})

export const createReservation = async ({ canchaId, fecha, horaInicio, horaFin, partnerId = null }) => supabase.rpc(
  'create_reservation',
  {
    p_cancha_id: canchaId,
    p_fecha: fecha,
    p_hora_inicio: horaInicio,
    p_hora_fin: horaFin,
    p_partner_id: partnerId,
  },
)

export const getMyReservations = async (userId) => supabase
  .from('reservations')
  .select('*, clubs(nombre, zona), canchas(nombre)')
  .eq('player_id', userId)
  .order('fecha', { ascending: false })

export const getClubReservations = async (clubId, fecha = null) => {
  let query = supabase
    .from('reservations')
    .select('*, profiles!reservations_player_id_fkey(nombre, telefono), canchas(nombre)')
    .eq('club_id', clubId)
    .order('fecha', { ascending: false })
  if (fecha) query = query.eq('fecha', fecha)
  return query
}

export const cancelReservation = async (reservationId) => supabase.rpc('cancel_reservation', {
  p_reservation_id: reservationId,
})

export const confirmReservation = async (reservationId) => supabase.rpc('confirm_reservation', {
  p_reservation_id: reservationId,
})

export const createMatch = async ({ player2Id, winnerId, sets, fecha, reservationId = null }) => supabase.rpc(
  'submit_match_result',
  {
    p_player2_id: player2Id,
    p_winner_id: winnerId,
    p_sets: sets,
    p_fecha: fecha,
    p_reservation_id: reservationId,
  },
)

export const confirmMatch = async (matchId, accept) => supabase.rpc('confirm_match_result', {
  p_match_id: matchId, p_accept: accept,
})

export const getPlayerMatches = async (userId) => supabase
  .from('matches')
  .select('*, player1:profiles!matches_player1_id_fkey(nombre,nivel,avatar_url), player2:profiles!matches_player2_id_fkey(nombre,nivel,avatar_url)')
  .or(`player1_id.eq.${userId},player2_id.eq.${userId}`)
  .order('fecha', { ascending: false })
  .limit(20)

export const getRanking = async (zona = null) => {
  let query = supabase.from('ranking_competitivo').select('*').limit(50)
  if (zona) query = query.eq('zona', zona)
  return query.order('posicion')
}

export const getTournaments = async () => supabase
  .from('tournaments')
  .select('*, clubs(nombre,zona), tournament_players(count)')
  .in('status', ['open', 'in_progress'])
  .order('fecha_inicio')

export const joinTournament = async (tournamentId) => supabase.rpc('join_tournament', {
  p_tournament_id: tournamentId,
})

export const createTournament = async (payload) => supabase.from('tournaments').insert(payload).select().single()

export const getOpenMatches = async () => supabase
  .from('open_matches')
  .select('*, clubs(nombre,zona), profiles!open_matches_organizer_id_fkey(nombre,nivel), open_match_players(count)')
  .in('status', ['open', 'full'])
  .gte('fecha', localISODate())
  .order('fecha')
  .order('hora')

export const joinOpenMatch = async (openMatchId) => supabase.rpc('join_open_match', {
  p_open_match_id: openMatchId,
})

export const createOpenMatch = async ({ clubId, fecha, hora, nivelMin, nivelMax, modo, spotsTotal, costoPp, reservationId = null }) => supabase.rpc(
  'create_open_match',
  {
    p_club_id: clubId, p_fecha: fecha, p_hora: hora, p_nivel_min: nivelMin,
    p_nivel_max: nivelMax, p_modo: modo, p_spots_total: spotsTotal,
    p_costo_pp: costoPp, p_reservation_id: reservationId,
  },
)

export const findPartners = async ({ nivel, modo = 'Ambos', zona = null }) => supabase.rpc('find_partners', {
  p_nivel: Number(nivel), p_modo: modo, p_zona: zona || null,
})

export const sendPartnerInvitation = async (recipientId, message = null) => supabase.rpc('send_partner_invitation', {
  p_recipient_id: recipientId, p_message: message,
})

export const respondPartnerInvitation = async (invitationId, accept) => supabase.rpc('respond_partner_invitation', {
  p_invitation_id: invitationId, p_accept: accept,
})

export const getPendingPartnerInvitations = async () => supabase.rpc('get_pending_partner_invitations')

export const getAdminStats = async () => {
  const [players, clubs, reservations, matches] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'player'),
    supabase.from('clubs').select('id', { count: 'exact', head: true }).eq('activo', true),
    supabase.from('reservations').select('precio_total').eq('pagado', true),
    supabase.from('matches').select('id', { count: 'exact', head: true }).eq('status', 'confirmed'),
  ])
  const error = [players, clubs, reservations, matches].find((result) => result.error)?.error || null
  return {
    data: {
      totalPlayers: players.count || 0,
      totalClubs: clubs.count || 0,
      totalRevenue: (reservations.data || []).reduce((sum, item) => sum + Number(item.precio_total || 0), 0),
      totalMatches: matches.count || 0,
    },
    error,
  }
}

export const getAllClubStats = async () => supabase.rpc('get_club_stats')

export const getAllUsers = async () => supabase
  .from('profiles')
  .select('id,email,nombre,role,activo,nivel,zona,created_at')
  .order('created_at', { ascending: false })

// Superadmin updates still cross RLS, but the database trigger rejects these fields
// for every non-superadmin caller even if this client function is abused.
export const setUserRole = async (userId, role) => {
  if (!['player', 'club_admin', 'superadmin'].includes(role)) return { data: null, error: new Error('Rol inválido.') }
  return supabase.from('profiles').update({ role }).eq('id', userId).select().single()
}

export const approveClub = async (clubId) => supabase
  .from('clubs')
  .update({ verificado: true, activo: true })
  .eq('id', clubId)
  .select()
  .single()

export const setClubStatus = async (clubId, { activo, verificado }) => supabase
  .from('clubs')
  .update({ activo: Boolean(activo), verificado: Boolean(verificado) })
  .eq('id', clubId)
  .select()
  .single()

export const getAllReservations = async (limit = 100) => supabase
  .from('reservations')
  .select('id,fecha,hora_inicio,hora_fin,precio_total,pagado,status,clubs(nombre),canchas(nombre),profiles!reservations_player_id_fkey(nombre,email)')
  .order('created_at', { ascending: false })
  .limit(Math.min(Math.max(limit, 1), 500))

export const recordLegalAcceptance = async (documentType, documentVersion) => supabase.rpc('record_legal_acceptance', {
  p_document_type: documentType, p_document_version: documentVersion,
})

export const blockUser = async (userId) => {
  const { data: authData } = await supabase.auth.getUser()
  return supabase.from('user_blocks').insert({ blocker_id: authData.user?.id, blocked_id: userId })
}

export const reportContent = async ({ targetUserId = null, entityType, entityId = null, reason, details = null }) => {
  const { data: authData } = await supabase.auth.getUser()
  return supabase.from('content_reports').insert({
    reporter_id: authData.user?.id, target_user_id: targetUserId,
    entity_type: entityType, entity_id: entityId, reason, details,
  })
}
