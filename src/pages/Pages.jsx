import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../App.jsx'
import {
  confirmMatch, createMatch, createOpenMatch, findPartners, getClubs, getMyReservations,
  getOpenMatches, getPendingPartnerInvitations, getPlayerMatches, getRanking, getTournaments,
  joinOpenMatch, joinTournament, sendPartnerInvitation, signOut, updateProfile,
  respondPartnerInvitation, blockUser, reportContent,
} from '../lib/supabase.js'

const card = { background: '#fff', border: '1px solid #DCE5D8', borderRadius: 15, padding: 18, boxShadow: '0 2px 9px rgba(10,22,40,.05)' }
const button = { minHeight: 44, padding: '10px 16px', borderRadius: 9, background: '#00873D', color: '#fff', fontWeight: 800, fontSize: 13 }
const input = { width: '100%', minHeight: 44, padding: '10px 12px', borderRadius: 9, border: '1px solid #A9BBA4', background: '#fff', color: '#0D3221' }
// Fecha local del dispositivo. `toISOString()` devuelve UTC y en Acapulco (UTC-6)
// adelanta el día a partir de las 18:00 locales, invalidando fechas correctas.
const today = () => {
  const now = new Date()
  const pad = (value) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}
const messageFor = (error, fallback) => error?.message || fallback

function Page({ title, intro, actions, children }) {
  useEffect(() => { document.title = `${title} · Acancha` }, [title])
  return (
    <div style={{ minHeight: '100vh', background: '#F5F7F2' }}>
      <Navbar />
      <main id="contenido-principal" style={{ maxWidth: 1040, margin: '0 auto', padding: '84px 20px 54px' }}>
        <header className="page-header" style={{ display: 'flex', alignItems: 'end', justifyContent: 'space-between', gap: 16, marginBottom: 22 }}>
          <div><h1 style={{ color: '#0D3221', fontSize: 'clamp(24px,5vw,34px)' }}>{title}</h1>{intro && <p style={{ color: '#4A6741', marginTop: 5, lineHeight: 1.55 }}>{intro}</p>}</div>
          {actions}
        </header>
        {children}
      </main>
      <style>{`@media(max-width:680px){.page-header{align-items:stretch!important;flex-direction:column}.responsive-grid{grid-template-columns:1fr!important}.desktop-table{display:block!important;overflow-x:auto!important}}`}</style>
    </div>
  )
}

function Feedback({ error, success }) {
  if (!error && !success) return null
  return <div role={error ? 'alert' : 'status'} style={{ padding: 12, borderRadius: 9, marginBottom: 15, background: error ? '#FDF0F0' : '#EEF8ED', color: error ? '#A52828' : '#245F2B', border: `1px solid ${error ? '#E8A4A4' : '#A9D5A5'}` }}>{error || success}</div>
}

function Empty({ title, text, action }) {
  return <div style={{ ...card, padding: 30, textAlign: 'center' }}><h2 style={{ fontSize: 17, color: '#0D3221' }}>{title}</h2><p style={{ color: '#4A6741', fontSize: 13, lineHeight: 1.6, marginTop: 7 }}>{text}</p>{action}</div>
}

function Loading() {
  return <p role="status" aria-live="polite" style={{ ...card, color: '#4A6741' }}>Cargando datos actuales…</p>
}

export function Dashboard() {
  const { user } = useAuth()
  const [reservations, setReservations] = useState([])
  const [matches, setMatches] = useState([])
  const [invitations, setInvitations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    Promise.all([getMyReservations(user.id), getPlayerMatches(user.id), getPendingPartnerInvitations()]).then(([reservationResult, matchResult, invitationResult]) => {
      if (!active) return
      setReservations(reservationResult.data || [])
      setMatches(matchResult.data || [])
      setInvitations(invitationResult.data || [])
      const requestError = reservationResult.error || matchResult.error || invitationResult.error
      if (requestError) setError('Parte de tu actividad no pudo cargarse. Intenta actualizar.')
      setLoading(false)
    })
    return () => { active = false }
  }, [user.id])
  const upcoming = reservations.filter((item) => item.fecha >= today() && item.status !== 'cancelled')
  const confirmed = matches.filter((item) => item.status === 'confirmed')
  const answerInvitation = async (id, accept) => {
    const result = await respondPartnerInvitation(id, accept)
    if (result.error) setError(messageFor(result.error, 'No pudimos responder la invitación.'))
    else setInvitations((current) => current.filter((item) => item.id !== id))
  }
  return <Page title={`Hola, ${user.nombre?.split(' ')[0] || 'jugador'}`} intro="Tu actividad en Acancha, sin cifras de demostración." actions={<Link to="/canchas" style={button}>Reservar cancha</Link>}>
    <Feedback error={error} />
    {loading ? <Loading /> : <>
      <section aria-label="Resumen" className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 13, marginBottom: 20 }}>
        {[[upcoming.length, 'Reservas próximas'], [confirmed.length, 'Resultados confirmados'], [user.elo ?? '—', 'ELO actual']].map(([value, label]) => <div key={label} style={card}><div style={{ fontSize: 28, color: '#00873D', fontWeight: 900 }}>{value}</div><div style={{ color: '#4A6741', fontSize: 12 }}>{label}</div></div>)}
      </section>
      {invitations.length > 0 && <section style={{ marginBottom: 20 }}><h2 style={{ color: '#0D3221', fontSize: 17, marginBottom: 10 }}>Invitaciones pendientes</h2><div style={{ display: 'grid', gap: 8 }}>{invitations.map((item) => <article key={item.id} style={{ ...card, display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}><div><strong>{item.sender_name}</strong><p style={{ color: '#4A6741', fontSize: 12 }}>Nivel {item.sender_level}{item.message ? ` · ${item.message}` : ''}</p></div><div style={{ display: 'flex', gap: 7 }}><button onClick={() => answerInvitation(item.id, true)} style={button}>Aceptar</button><button onClick={() => answerInvitation(item.id, false)} style={{ ...button, background: '#A52828' }}>Rechazar</button></div></article>)}</div></section>}
      <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr .8fr', gap: 18 }}>
        <section><h2 style={{ color: '#0D3221', fontSize: 17, marginBottom: 10 }}>Próximas reservas</h2>{upcoming.length ? <div style={{ display: 'grid', gap: 9 }}>{upcoming.slice(0, 5).map((item) => <article key={item.id} style={card}><strong style={{ color: '#0D3221' }}>{item.clubs?.nombre || 'Club'}</strong><p style={{ color: '#4A6741', fontSize: 13, marginTop: 5 }}>{item.fecha} · {item.hora_inicio?.slice(0, 5)} · {item.canchas?.nombre}</p><span style={{ display: 'inline-block', marginTop: 8, fontSize: 11, color: item.status === 'confirmed' ? '#006F32' : '#8A6100', fontWeight: 800 }}>{item.status === 'confirmed' ? 'Confirmada' : 'Pendiente'}</span></article>)}</div> : <Empty title="Sin reservas próximas" text="Consulta clubes verificados y solicita un horario disponible." action={<Link to="/canchas" style={{ ...button, display: 'inline-block', marginTop: 14 }}>Explorar clubes</Link>} />}</section>
        <section><h2 style={{ color: '#0D3221', fontSize: 17, marginBottom: 10 }}>Acciones</h2><div style={{ display: 'grid', gap: 9 }}>{[['/match','Buscar partner'],['/open-match','Open Matches'],['/resultado','Registrar resultado'],['/torneos','Ver torneos']].map(([to,label]) => <Link key={to} to={to} style={{ ...card, minHeight: 50, color: '#0D3221', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>{label}<span aria-hidden="true">→</span></Link>)}</div></section>
      </div>
    </>}
  </Page>
}

export function Match() {
  const { user } = useAuth()
  const [filters, setFilters] = useState({ nivel: Number(user.nivel || 3), modo: user.modo || 'Ambos', zona: user.zona || '' })
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(new Set())
  const [reporting, setReporting] = useState(null)
  const [report, setReport] = useState({ reason: 'spam', details: '' })
  const search = async () => {
    setLoading(true); setError('')
    const result = await findPartners(filters)
    setPlayers(result.data || [])
    if (result.error) setError(messageFor(result.error, 'No pudimos buscar jugadores.'))
    setLoading(false)
  }
  useEffect(() => { if (user.account_holder_type !== 'guardian') search() }, [])
  const invite = async (player) => {
    setError('')
    const { error: invitationError } = await sendPartnerInvitation(player.id, `Invitación para jugar en ${filters.zona || 'Acapulco'}`)
    if (invitationError) setError(messageFor(invitationError, 'No pudimos enviar la invitación.'))
    else setSent((current) => new Set(current).add(player.id))
  }
  const block = async (player) => {
    if (!window.confirm(`¿Bloquear a ${player.nombre}? Ya no podrán encontrarse ni interactuar.`)) return
    const result = await blockUser(player.id)
    if (result.error) setError(messageFor(result.error, 'No pudimos bloquear al usuario.'))
    else setPlayers((current) => current.filter((item) => item.id !== player.id))
  }
  const submitReport = async (event) => {
    event.preventDefault()
    const result = await reportContent({ targetUserId: reporting.id, entityType: 'profile', reason: report.reason, details: report.details })
    if (result.error) setError(messageFor(result.error, 'No pudimos enviar el reporte.'))
    else { setReporting(null); setReport({ reason: 'spam', details: '' }) }
  }
  if (user.account_holder_type === 'guardian') return <Page title="Encontrar partner" intro="Esta función está limitada para proteger cuentas de personas menores."><Empty title="Perfil protegido" text="Las cuentas administradas por madre, padre o tutor no aparecen en búsquedas ni intercambian invitaciones. Puedes consultar clubes y gestionar actividades presenciales bajo supervisión." /></Page>
  return <Page title="Encontrar partner" intro="Perfiles disponibles que coinciden con tu nivel y preferencias.">
    <section style={{ ...card, marginBottom: 18 }}><div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 10 }}><label style={{ fontSize: 12, color: '#334C3C', fontWeight: 800 }}>Nivel<input type="number" min="1" max="7" step=".5" value={filters.nivel} onChange={(e) => setFilters({ ...filters, nivel: Number(e.target.value) })} style={{ ...input, marginTop: 5 }} /></label><label style={{ fontSize: 12, color: '#334C3C', fontWeight: 800 }}>Modo<select value={filters.modo} onChange={(e) => setFilters({ ...filters, modo: e.target.value })} style={{ ...input, marginTop: 5 }}><option>Ambos</option><option>Competitivo</option><option>Recreativo</option></select></label><label style={{ fontSize: 12, color: '#334C3C', fontWeight: 800 }}>Zona<input value={filters.zona} onChange={(e) => setFilters({ ...filters, zona: e.target.value })} style={{ ...input, marginTop: 5 }} /></label><button onClick={search} disabled={loading} style={{ ...button, alignSelf: 'end' }}>{loading ? 'Buscando…' : 'Buscar'}</button></div></section>
    <Feedback error={error} />
    {!loading && !players.length ? <Empty title="Sin coincidencias por ahora" text="Amplía el nivel o elimina la zona para buscar más perfiles disponibles." /> : <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12 }}>{players.map((player) => <article key={player.id} style={card}><div style={{ display: 'flex', gap: 13, alignItems: 'center' }}><div aria-hidden="true" style={{ width: 46, height: 46, borderRadius: '50%', background: '#0D3221', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 900 }}>{player.nombre?.[0]}</div><div style={{ flex: 1 }}><h2 style={{ fontSize: 15, color: '#0D3221' }}>{player.nombre}</h2><p style={{ fontSize: 12, color: '#4A6741' }}>Nivel {player.nivel} · {player.modo} · ELO {player.elo}</p></div><button disabled={sent.has(player.id)} onClick={() => invite(player)} style={{ ...button, background: sent.has(player.id) ? '#54705B' : '#00873D' }}>{sent.has(player.id) ? 'Enviada' : 'Invitar'}</button></div><div style={{ display: 'flex', gap: 12, justifyContent: 'end', marginTop: 10 }}><button onClick={() => setReporting(player)} style={{ background: 'none', color: '#8A6100', fontSize: 11, textDecoration: 'underline' }}>Reportar</button><button onClick={() => block(player)} style={{ background: 'none', color: '#A52828', fontSize: 11, textDecoration: 'underline' }}>Bloquear</button></div></article>)}</div>}
    {reporting && <form onSubmit={submitReport} style={{ ...card, maxWidth: 560, margin: '18px auto 0' }}><h2 style={{ fontSize: 17 }}>Reportar a {reporting.nombre}</h2><label style={{ display: 'block', marginTop: 12, fontSize: 12, fontWeight: 800 }}>Motivo<select value={report.reason} onChange={(e) => setReport({ ...report, reason: e.target.value })} style={{ ...input, marginTop: 5 }}><option value="harassment">Acoso</option><option value="spam">Spam</option><option value="fraud">Fraude</option><option value="unsafe">Conducta insegura</option><option value="impersonation">Suplantación</option><option value="other">Otro</option></select></label><label style={{ display: 'block', marginTop: 10, fontSize: 12, fontWeight: 800 }}>Detalles<textarea maxLength="2000" value={report.details} onChange={(e) => setReport({ ...report, details: e.target.value })} style={{ ...input, minHeight: 90, marginTop: 5 }} /></label><div style={{ display: 'flex', gap: 8, marginTop: 12 }}><button style={button}>Enviar reporte</button><button type="button" onClick={() => setReporting(null)} style={{ ...button, background: '#54705B' }}>Cancelar</button></div></form>}
  </Page>
}

export function Canchas() {
  const [clubs, setClubs] = useState([])
  const [zone, setZone] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => { let active = true; setLoading(true); getClubs(zone ? { zona: zone } : {}).then((result) => { if (!active) return; setClubs(result.data || []); if (result.error) setError('No pudimos cargar los clubes.'); setLoading(false) }); return () => { active = false } }, [zone])
  const zones = [...new Set(clubs.map((item) => item.zona))]
  return <Page title="Canchas" intro="Clubes activos y verificados; la disponibilidad se confirma antes de crear una reserva." actions={<select aria-label="Filtrar por zona" value={zone} onChange={(e) => setZone(e.target.value)} style={{ ...input, width: 210 }}><option value="">Todas las zonas</option>{zones.map((item) => <option key={item}>{item}</option>)}</select>}>
    <Feedback error={error} />{loading ? <Loading /> : clubs.length ? <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 15 }}>{clubs.map((club) => <article key={club.id} style={{ ...card, padding: 0, overflow: 'hidden' }}><div style={{ height: 116, background: club.cover_url ? `url(${club.cover_url}) center/cover` : 'linear-gradient(135deg,#0D3221,#1C623A)' }} /><div style={{ padding: 18 }}><p style={{ color: '#006F32', fontSize: 11, fontWeight: 900, textTransform: 'uppercase' }}>{club.zona}</p><h2 style={{ color: '#0D3221', fontSize: 17, marginTop: 4 }}>{club.nombre}</h2><p style={{ color: '#4A6741', fontSize: 12, margin: '8px 0 14px' }}>{club.canchas?.[0]?.count || 0} canchas · Desde ${club.precio_base} MXN/h</p><Link to={`/canchas/${club.id}`} style={{ ...button, display: 'block', textAlign: 'center' }}>Consultar horarios</Link></div></article>)}</div> : <Empty title="Aún no hay clubes publicados" text="Sólo mostramos clubes aprobados con canchas activas." />}
  </Page>
}

export function Ranking() {
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => { getRanking().then((result) => { setPlayers(result.data || []); if (result.error) setError('No pudimos cargar el ranking.'); setLoading(false) }) }, [])
  return <Page title="Ranking competitivo" intro="Sólo aparecen jugadores que habilitaron su perfil público; el ELO cambia al confirmar ambos el resultado.">
    <Feedback error={error} />{loading ? <Loading /> : players.length ? <div style={{ ...card, padding: 0, overflow: 'hidden' }}><table className="desktop-table" style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr style={{ background: '#0D3221', color: '#fff' }}>{['Posición','Jugador','Zona','Nivel','Partidos','Victorias','ELO'].map((item) => <th key={item} style={{ textAlign: 'left', padding: 13, fontSize: 12 }}>{item}</th>)}</tr></thead><tbody>{players.map((player) => <tr key={player.id} style={{ borderBottom: '1px solid #E8EDE2' }}><td style={{ padding: 13, fontWeight: 900 }}>#{player.posicion}</td><td style={{ padding: 13, fontWeight: 800 }}>{player.nombre}</td><td style={{ padding: 13, color: '#4A6741' }}>{player.zona}</td><td style={{ padding: 13 }}>{player.nivel}</td><td style={{ padding: 13 }}>{Number(player.wins || 0) + Number(player.losses || 0)}</td><td style={{ padding: 13 }}>{player.wins}</td><td style={{ padding: 13, color: '#006F32', fontWeight: 900 }}>{player.elo}</td></tr>)}</tbody></table></div> : <Empty title="Ranking sin participantes" text="Los jugadores pueden habilitar su perfil público desde Privacidad en su perfil." />}
  </Page>
}

export function Torneos() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const load = async () => { const result = await getTournaments(); setItems(result.data || []); if (result.error) setError('No pudimos cargar los torneos.'); setLoading(false) }
  useEffect(() => { load() }, [])
  const join = async (item) => { setError(''); setSuccess(''); const result = await joinTournament(item.id); if (result.error) setError(messageFor(result.error, 'No pudimos completar la inscripción.')); else { setSuccess(`Quedaste registrado en ${item.nombre}. Si existe una cuota, el organizador indicará cómo pagarla.`); await load() } }
  return <Page title="Torneos" intro="Inscripciones reales en eventos publicados; los pagos no se procesan dentro de esta versión."><Feedback error={error} success={success} />{loading ? <Loading /> : items.length ? <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 14 }}>{items.map((item) => { const count = item.tournament_players?.[0]?.count || 0; return <article key={item.id} style={card}><p style={{ color: '#006F32', fontSize: 11, fontWeight: 900 }}>{item.status === 'open' ? 'INSCRIPCIÓN ABIERTA' : 'EN CURSO'}</p><h2 style={{ color: '#0D3221', fontSize: 19, marginTop: 5 }}>{item.nombre}</h2><p style={{ color: '#4A6741', fontSize: 13, marginTop: 7 }}>{item.clubs?.nombre || 'Sede por confirmar'} · {item.fecha_inicio}</p><p style={{ color: '#4A6741', fontSize: 12, margin: '10px 0' }}>{item.formato} · Nivel {item.nivel_min}–{item.nivel_max} · {count}/{item.max_players} jugadores</p><button disabled={item.status !== 'open' || count >= item.max_players} onClick={() => join(item)} style={{ ...button, width: '100%', opacity: item.status !== 'open' || count >= item.max_players ? .55 : 1 }}>{count >= item.max_players ? 'Cupo completo' : 'Inscribirme'}</button></article> })}</div> : <Empty title="No hay torneos abiertos" text="Los próximos eventos aparecerán aquí cuando un organizador autorizado los publique." />}</Page>
}

export function OpenMatch() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [clubs, setClubs] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ clubId: '', fecha: today(), hora: '18:00', nivelMin: Math.max(1, Number(user.nivel || 3) - .5), nivelMax: Math.min(7, Number(user.nivel || 3) + .5), modo: user.modo || 'Ambos', spotsTotal: 3, costoPp: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const load = async () => { const [matchesResult, clubsResult] = await Promise.all([getOpenMatches(), getClubs()]); setItems(matchesResult.data || []); setClubs(clubsResult.data || []); setForm((current) => ({ ...current, clubId: current.clubId || clubsResult.data?.[0]?.id || '' })); if (matchesResult.error || clubsResult.error) setError('No pudimos cargar toda la información.'); setLoading(false) }
  useEffect(() => { load() }, [])
  const join = async (item) => { setError(''); setSuccess(''); const result = await joinOpenMatch(item.id); if (result.error) setError(messageFor(result.error, 'No pudimos reservar tu lugar.')); else { setSuccess('Tu lugar quedó registrado. Coordina los detalles con el organizador.'); await load() } }
  const publish = async (event) => { event.preventDefault(); setError(''); setSuccess(''); const result = await createOpenMatch(form); if (result.error) setError(messageFor(result.error, 'No pudimos publicar el Open Match.')); else { setSuccess('Open Match publicado.'); setShowForm(false); await load() } }
  if (user.account_holder_type === 'guardian') return <Page title="Open Match" intro="Esta función está limitada para proteger cuentas de personas menores."><Empty title="Open Match no disponible" text="Una cuenta administrada por tutor no puede publicar ni unirse a encuentros abiertos con personas desconocidas." /></Page>
  return <Page title="Open Match" intro="Publica o únete a partidos con lugares disponibles." actions={<button onClick={() => setShowForm((value) => !value)} style={button}>{showForm ? 'Cerrar formulario' : 'Publicar Open Match'}</button>}>
    <Feedback error={error} success={success} />
    {showForm && <form onSubmit={publish} style={{ ...card, marginBottom: 18 }}><h2 style={{ color: '#0D3221', fontSize: 17, marginBottom: 14 }}>Nuevo Open Match</h2><div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}><label style={{ fontSize: 12, fontWeight: 800 }}>Club<select required value={form.clubId} onChange={(e) => setForm({ ...form, clubId: e.target.value })} style={{ ...input, marginTop: 5 }}><option value="">Selecciona</option>{clubs.map((club) => <option key={club.id} value={club.id}>{club.nombre}</option>)}</select></label><label style={{ fontSize: 12, fontWeight: 800 }}>Fecha<input required type="date" min={today()} value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })} style={{ ...input, marginTop: 5 }} /></label><label style={{ fontSize: 12, fontWeight: 800 }}>Hora<input required type="time" value={form.hora} onChange={(e) => setForm({ ...form, hora: e.target.value })} style={{ ...input, marginTop: 5 }} /></label><label style={{ fontSize: 12, fontWeight: 800 }}>Nivel mínimo<input required type="number" min="1" max="7" step=".5" value={form.nivelMin} onChange={(e) => setForm({ ...form, nivelMin: Number(e.target.value) })} style={{ ...input, marginTop: 5 }} /></label><label style={{ fontSize: 12, fontWeight: 800 }}>Nivel máximo<input required type="number" min="1" max="7" step=".5" value={form.nivelMax} onChange={(e) => setForm({ ...form, nivelMax: Number(e.target.value) })} style={{ ...input, marginTop: 5 }} /></label><label style={{ fontSize: 12, fontWeight: 800 }}>Lugares<input required type="number" min="1" max="3" value={form.spotsTotal} onChange={(e) => setForm({ ...form, spotsTotal: Number(e.target.value) })} style={{ ...input, marginTop: 5 }} /></label><label style={{ fontSize: 12, fontWeight: 800 }}>Modo<select value={form.modo} onChange={(e) => setForm({ ...form, modo: e.target.value })} style={{ ...input, marginTop: 5 }}><option>Ambos</option><option>Competitivo</option><option>Recreativo</option></select></label><label style={{ fontSize: 12, fontWeight: 800 }}>Costo por persona<input type="number" min="0" value={form.costoPp} onChange={(e) => setForm({ ...form, costoPp: Number(e.target.value) })} style={{ ...input, marginTop: 5 }} /></label><button type="submit" style={{ ...button, alignSelf: 'end' }}>Publicar</button></div><p style={{ color: '#4A6741', fontSize: 11, marginTop: 10 }}>Publicar no cobra ni reserva una cancha. Asegúrate de tener autorización del club.</p></form>}
    {loading ? <Loading /> : items.length ? <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 13 }}>{items.map((item) => <article key={item.id} style={card}><p style={{ color: '#006F32', fontSize: 11, fontWeight: 900 }}>{item.spots_libres} LUGARES DISPONIBLES</p><h2 style={{ color: '#0D3221', fontSize: 18, marginTop: 5 }}>{item.clubs?.nombre}</h2><p style={{ color: '#4A6741', fontSize: 13, margin: '7px 0' }}>{item.fecha} · {item.hora?.slice(0, 5)} · organiza {item.profiles?.nombre}</p><p style={{ color: '#4A6741', fontSize: 12, marginBottom: 12 }}>Nivel {item.nivel_min}–{item.nivel_max} · {item.modo} · ${item.costo_pp} MXN/persona</p><button disabled={item.status !== 'open' || item.organizer_id === user.id} onClick={() => join(item)} style={{ ...button, width: '100%', opacity: item.status !== 'open' || item.organizer_id === user.id ? .55 : 1 }}>{item.organizer_id === user.id ? 'Tú organizas' : item.status === 'full' ? 'Completo' : 'Unirme'}</button></article>)}</div> : <Empty title="No hay Open Matches disponibles" text="Publica el primero con fecha, sede y nivel reales." />}
  </Page>
}

export function RegistrarResultado() {
  const { user } = useAuth()
  const [players, setPlayers] = useState([])
  const [opponent, setOpponent] = useState('')
  const [date, setDate] = useState(today())
  const [sets, setSets] = useState([{ p1: '', p2: '' }, { p1: '', p2: '' }, { p1: '', p2: '' }])
  const [winner, setWinner] = useState('me')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  useEffect(() => { findPartners({ nivel: Number(user.nivel || 3), modo: 'Ambos', zona: null }).then((result) => setPlayers(result.data || [])) }, [user.nivel])
  const submit = async (event) => { event.preventDefault(); setError(''); setSuccess(''); const playedSets = sets.filter((item) => item.p1 !== '' && item.p2 !== '').map((item) => ({ p1: Number(item.p1), p2: Number(item.p2) })); if (!opponent || playedSets.length < 2) { setError('Selecciona rival y registra al menos dos sets completos.'); return } setLoading(true); const result = await createMatch({ player2Id: opponent, winnerId: winner === 'me' ? user.id : opponent, sets: playedSets, fecha: date }); setLoading(false); if (result.error) setError(messageFor(result.error, 'No pudimos registrar el resultado.')); else { setSuccess('Resultado enviado. Tu rival debe confirmarlo antes de actualizar el ELO.'); setSets([{ p1: '', p2: '' }, { p1: '', p2: '' }, { p1: '', p2: '' }]) } }
  if (user.account_holder_type === 'guardian') return <Page title="Registrar resultado" intro="Esta función está limitada para proteger cuentas de personas menores."><Empty title="Registro público desactivado" text="Los perfiles administrados por tutor no se vinculan con perfiles desconocidos ni aparecen en ranking." /></Page>
  return <Page title="Registrar resultado" intro="El resultado queda pendiente hasta que el rival lo confirme."><Feedback error={error} success={success} /><form onSubmit={submit} style={{ ...card, maxWidth: 680, margin: '0 auto' }}><label style={{ display: 'block', fontSize: 12, fontWeight: 800 }}>Rival<select required value={opponent} onChange={(e) => setOpponent(e.target.value)} style={{ ...input, marginTop: 5 }}><option value="">Selecciona un jugador disponible</option>{players.map((player) => <option key={player.id} value={player.id}>{player.nombre} · nivel {player.nivel}</option>)}</select></label><label style={{ display: 'block', marginTop: 14, fontSize: 12, fontWeight: 800 }}>Fecha<input type="date" max={today()} value={date} onChange={(e) => setDate(e.target.value)} style={{ ...input, marginTop: 5 }} /></label><fieldset style={{ border: 0, marginTop: 17 }}><legend style={{ fontSize: 12, fontWeight: 800, marginBottom: 8 }}>Marcador por sets</legend>{sets.map((set, index) => <div key={index} style={{ display: 'grid', gridTemplateColumns: '70px 1fr 24px 1fr', gap: 8, alignItems: 'center', marginBottom: 8 }}><strong style={{ fontSize: 12 }}>Set {index + 1}</strong><input aria-label={`Tus juegos en set ${index + 1}`} type="number" min="0" max="7" value={set.p1} onChange={(e) => setSets((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, p1: e.target.value } : item))} style={input} /><span>–</span><input aria-label={`Juegos del rival en set ${index + 1}`} type="number" min="0" max="7" value={set.p2} onChange={(e) => setSets((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, p2: e.target.value } : item))} style={input} /></div>)}</fieldset><fieldset style={{ border: 0, marginTop: 13 }}><legend style={{ fontSize: 12, fontWeight: 800, marginBottom: 8 }}>Ganador</legend><label style={{ marginRight: 18 }}><input type="radio" checked={winner === 'me'} onChange={() => setWinner('me')} /> Yo</label><label><input type="radio" checked={winner === 'opponent'} onChange={() => setWinner('opponent')} /> Mi rival</label></fieldset><button disabled={loading} type="submit" style={{ ...button, width: '100%', marginTop: 18 }}>{loading ? 'Enviando…' : 'Enviar a confirmación'}</button></form></Page>
}

export function Perfil() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ nombre: user.nombre || '', telefono: user.telefono || '', nivel: user.nivel || 3, modo: user.modo || 'Ambos', zona: user.zona || '', discoverable: user.discoverable ?? true, public_profile: user.public_profile ?? false })
  const [matches, setMatches] = useState([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const loadMatches = async () => { const result = await getPlayerMatches(user.id); setMatches(result.data || []); if (result.error) setError('No pudimos cargar tus partidos.') }
  useEffect(() => { loadMatches() }, [user.id])
  const save = async (event) => { event.preventDefault(); setError(''); setSuccess(''); const result = await updateProfile(user.id, form); if (result.error) setError(messageFor(result.error, 'No pudimos guardar tu perfil.')); else { setUser(result.data); setSuccess('Perfil actualizado.') } }
  const review = async (matchId, accept) => { setError(''); const result = await confirmMatch(matchId, accept); if (result.error) setError(messageFor(result.error, 'No pudimos procesar el resultado.')); else { setSuccess(accept ? 'Resultado confirmado y ELO actualizado.' : 'Resultado rechazado sin modificar el ELO.'); await loadMatches() } }
  const logout = async () => { await signOut(); setUser(null); navigate('/') }
  return <Page title="Mi perfil" intro="Controla tus datos, visibilidad y resultados pendientes."><Feedback error={error} success={success} /><div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '.8fr 1.2fr', gap: 18 }}><form onSubmit={save} style={card}><h2 style={{ color: '#0D3221', fontSize: 17, marginBottom: 14 }}>Datos y privacidad</h2>{user.account_holder_type === 'guardian' && <p style={{ background: '#FFF7DF', color: '#6D4E00', borderRadius: 9, padding: 10, fontSize: 12, lineHeight: 1.5, marginBottom: 12 }}>Cuenta administrada por {user.guardian_name}. Para proteger a la persona menor, el perfil no puede ser descubierto ni aparecer en el ranking.</p>}{[['nombre','Nombre','text'],['telefono','Teléfono','tel'],['nivel','Nivel','number'],['zona','Zona','text']].map(([key,label,type]) => <label key={key} style={{ display: 'block', fontSize: 12, fontWeight: 800, marginBottom: 12 }}>{label}<input type={type} min={key === 'nivel' ? 1 : undefined} max={key === 'nivel' ? 7 : undefined} step={key === 'nivel' ? .5 : undefined} value={form[key]} onChange={(e) => setForm({ ...form, [key]: key === 'nivel' ? Number(e.target.value) : e.target.value })} style={{ ...input, marginTop: 5 }} /></label>)}<label style={{ display: 'block', fontSize: 12, fontWeight: 800, marginBottom: 12 }}>Modo<select value={form.modo} onChange={(e) => setForm({ ...form, modo: e.target.value })} style={{ ...input, marginTop: 5 }}><option>Ambos</option><option>Competitivo</option><option>Recreativo</option></select></label><label style={{ display: 'flex', gap: 9, color: '#334C3C', fontSize: 13, margin: '14px 0' }}><input type="checkbox" disabled={user.account_holder_type === 'guardian'} checked={form.discoverable} onChange={(e) => setForm({ ...form, discoverable: e.target.checked })} /> Permitir que otros jugadores me encuentren</label><label style={{ display: 'flex', gap: 9, color: '#334C3C', fontSize: 13, margin: '14px 0' }}><input type="checkbox" disabled={user.account_holder_type === 'guardian'} checked={form.public_profile} onChange={(e) => setForm({ ...form, public_profile: e.target.checked })} /> Mostrarme en el ranking público</label><button type="submit" style={{ ...button, width: '100%' }}>Guardar cambios</button><div style={{ borderTop: '1px solid #E8EDE2', marginTop: 18, paddingTop: 14, display: 'grid', gap: 8 }}><Link to="/privacidad">Aviso de privacidad</Link><Link to="/soporte">Soporte</Link><Link to="/eliminar-cuenta" style={{ color: '#A52828' }}>Eliminar cuenta</Link><button type="button" onClick={logout} style={{ ...button, background: '#0D3221' }}>Cerrar sesión</button></div></form><section><h2 style={{ color: '#0D3221', fontSize: 17, marginBottom: 10 }}>Partidos</h2>{matches.length ? <div style={{ display: 'grid', gap: 10 }}>{matches.map((match) => { const opponentName = match.player1_id === user.id ? match.player2?.nombre : match.player1?.nombre; const awaitingMe = match.status === 'pending' && match.player2_id === user.id; return <article key={match.id} style={card}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><div><strong style={{ color: '#0D3221' }}>vs. {opponentName || 'Jugador'}</strong><p style={{ color: '#4A6741', fontSize: 12, marginTop: 4 }}>{match.fecha} · {match.status === 'confirmed' ? 'Confirmado' : match.status === 'pending' ? 'Pendiente' : 'Rechazado'}</p></div>{match.status === 'confirmed' && <strong style={{ color: match.elo_change_p1 >= 0 ? '#006F32' : '#A52828' }}>{match.player1_id === user.id ? match.elo_change_p1 : match.elo_change_p2} ELO</strong>}</div>{awaitingMe && <div style={{ display: 'flex', gap: 8, marginTop: 12 }}><button onClick={() => review(match.id, true)} style={button}>Confirmar</button><button onClick={() => review(match.id, false)} style={{ ...button, background: '#A52828' }}>Rechazar</button></div>}</article> })}</div> : <Empty title="Sin resultados" text="Registra un resultado y espera la confirmación de tu rival." action={<Link to="/resultado" style={{ ...button, display: 'inline-block', marginTop: 12 }}>Registrar resultado</Link>} />}</section></div></Page>
}
