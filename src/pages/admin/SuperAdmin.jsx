import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../App.jsx'
import {
  approveClub, createClub, getAdminStats, getAllClubStats, getAllReservations,
  getAllUsers, setClubStatus, setUserRole,
} from '../../lib/supabase.js'

const card = { background: '#fff', border: '1px solid #DCE5D8', borderRadius: 14, padding: 18, boxShadow: '0 2px 8px rgba(10,22,40,.05)' }
const input = { width: '100%', minHeight: 42, padding: '9px 11px', border: '1px solid #A9BBA4', borderRadius: 8, color: '#0D3221', background: '#fff' }
const primary = { minHeight: 42, padding: '9px 14px', borderRadius: 8, background: '#00873D', color: '#fff', fontSize: 12, fontWeight: 800 }

function Feedback({ error, success }) {
  if (!error && !success) return null
  return <p role={error ? 'alert' : 'status'} style={{ padding: 11, borderRadius: 8, marginBottom: 14, color: error ? '#A52828' : '#245F2B', background: error ? '#FDF0F0' : '#EEF8ED' }}>{error || success}</p>
}

export default function SuperAdmin() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('summary')
  const [stats, setStats] = useState({ totalPlayers: 0, totalClubs: 0, totalRevenue: 0, totalMatches: 0 })
  const [clubs, setClubs] = useState([])
  const [users, setUsers] = useState([])
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [query, setQuery] = useState('')
  const [showClubForm, setShowClubForm] = useState(false)
  const [newClub, setNewClub] = useState({ nombre: '', zona: 'Zona Diamante', direccion: '', precio_base: 300, admin_id: '' })

  const load = async () => {
    setLoading(true); setError('')
    const [statsResult, clubsResult, usersResult, reservationsResult] = await Promise.all([
      getAdminStats(), getAllClubStats(), getAllUsers(), getAllReservations(),
    ])
    setStats(statsResult.data || stats)
    setClubs(clubsResult.data || [])
    setUsers(usersResult.data || [])
    setReservations(reservationsResult.data || [])
    if ([statsResult, clubsResult, usersResult, reservationsResult].some((result) => result.error)) setError('Algunos datos administrativos no pudieron cargarse. Revisa permisos y conexión.')
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const approve = async (club) => {
    setWorking(true); setError(''); setSuccess('')
    const result = await approveClub(club.id)
    if (result.error) setError(result.error.message || 'No pudimos aprobar el club.')
    else { setSuccess(`${club.nombre} quedó activo y verificado.`); await load() }
    setWorking(false)
  }

  const toggleClub = async (club) => {
    setWorking(true); setError(''); setSuccess('')
    const result = await setClubStatus(club.id, { activo: !club.activo, verificado: club.verificado })
    if (result.error) setError(result.error.message || 'No pudimos cambiar el estado del club.')
    else { setSuccess(`Club ${result.data.activo ? 'activado' : 'desactivado'}.`); await load() }
    setWorking(false)
  }

  const changeRole = async (target, role) => {
    if (target.id === user.id) { setError('No puedes cambiar tu propio rol desde esta pantalla.'); return }
    setWorking(true); setError(''); setSuccess('')
    const result = await setUserRole(target.id, role)
    if (result.error) setError(result.error.message || 'No pudimos cambiar el rol.')
    else { setUsers((current) => current.map((item) => item.id === target.id ? { ...item, role } : item)); setSuccess(`Rol de ${target.nombre} actualizado.`) }
    setWorking(false)
  }

  const addClub = async (event) => {
    event.preventDefault(); setWorking(true); setError(''); setSuccess('')
    const result = await createClub(newClub)
    if (result.error) setError(result.error.message || 'No pudimos crear el club.')
    else { setSuccess('Club creado como no verificado. Añade canchas antes de aprobarlo.'); setShowClubForm(false); setNewClub({ nombre: '', zona: 'Zona Diamante', direccion: '', precio_base: 300, admin_id: '' }); await load() }
    setWorking(false)
  }

  const filteredUsers = users.filter((item) => `${item.nombre} ${item.email}`.toLowerCase().includes(query.toLowerCase()))
  const pendingClubs = clubs.filter((item) => !item.verificado)
  const tabs = [['summary','Resumen'],['clubs','Clubes'],['users','Usuarios'],['reservations','Reservas'],['security','Controles']]

  if (loading) return <div role="status" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#F5F7F2' }}>Cargando administración…</div>

  return <div style={{ minHeight: '100vh', background: '#F5F7F2' }}>
    <header style={{ position: 'sticky', top: 0, zIndex: 5, background: '#0D3221', color: '#fff', padding: '15px 20px' }}><div style={{ maxWidth: 1180, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div><strong style={{ letterSpacing: '.14em' }}>ACANCHA</strong><span style={{ marginLeft: 8, fontWeight: 700 }}>Operaciones</span><span style={{ color: 'rgba(255,255,255,.65)', marginLeft: 12, fontSize: 11 }}>acceso superadmin</span></div><button onClick={() => navigate('/dashboard')} style={{ minHeight: 39, padding: '8px 12px', borderRadius: 8, background: 'rgba(255,255,255,.1)', color: '#fff' }}>Volver a la app</button></div></header>
    <main style={{ maxWidth: 1180, margin: '0 auto', padding: '24px 20px 52px' }}>
      <nav aria-label="Secciones de administración" style={{ display: 'flex', gap: 7, overflowX: 'auto', marginBottom: 20 }}>{tabs.map(([id,label]) => <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)} style={{ minHeight: 42, padding: '9px 15px', whiteSpace: 'nowrap', borderRadius: 99, border: '1px solid #D0DCC8', background: tab === id ? '#00873D' : '#fff', color: tab === id ? '#fff' : '#334C3C', fontWeight: 800 }}>{label}</button>)}</nav>
      <Feedback error={error} success={success} />

      {tab === 'summary' && <section><h1 style={{ color: '#0D3221', fontSize: 25, marginBottom: 15 }}>Estado actual</h1><div className="admin-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>{[[stats.totalPlayers,'Jugadores'],[stats.totalClubs,'Clubes activos'],[`$${stats.totalRevenue}`,'Ingresos pagados'],[stats.totalMatches,'Partidos confirmados']].map(([value,label]) => <div key={label} style={card}><strong style={{ color: '#00873D', fontSize: 26 }}>{value}</strong><p style={{ color: '#4A6741', fontSize: 12, marginTop: 4 }}>{label}</p></div>)}</div>{pendingClubs.length ? <div style={{ ...card, marginTop: 16 }}><h2 style={{ color: '#0D3221', fontSize: 17 }}>Pendientes de revisión</h2><div style={{ display: 'grid', gap: 8, marginTop: 11 }}>{pendingClubs.map((club) => <div key={club.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 11, borderRadius: 9, background: '#F5F7F2' }}><span><strong>{club.nombre}</strong><small style={{ color: '#4A6741', display: 'block' }}>{club.zona} · {club.total_canchas || 0} canchas</small></span><button disabled={working || !club.total_canchas} title={!club.total_canchas ? 'Añade al menos una cancha antes de aprobar' : undefined} onClick={() => approve(club)} style={{ ...primary, opacity: !club.total_canchas ? .5 : 1 }}>Aprobar</button></div>)}</div></div> : <p style={{ ...card, color: '#4A6741', marginTop: 16 }}>No hay clubes pendientes de revisión.</p>}</section>}

      {tab === 'clubs' && <section><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 12, marginBottom: 15 }}><div><h1 style={{ color: '#0D3221', fontSize: 25 }}>Clubes</h1><p style={{ color: '#4A6741', fontSize: 13 }}>Aprobación y estado operativo.</p></div><button onClick={() => setShowClubForm((value) => !value)} style={primary}>{showClubForm ? 'Cerrar' : 'Crear club'}</button></div>{showClubForm && <form onSubmit={addClub} style={{ ...card, marginBottom: 15 }}><div className="admin-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}><input required placeholder="Nombre" value={newClub.nombre} onChange={(e) => setNewClub({ ...newClub, nombre: e.target.value })} style={input} /><input required placeholder="Zona" value={newClub.zona} onChange={(e) => setNewClub({ ...newClub, zona: e.target.value })} style={input} /><input placeholder="Dirección" value={newClub.direccion} onChange={(e) => setNewClub({ ...newClub, direccion: e.target.value })} style={input} /><input required type="number" min="1" aria-label="Precio base" value={newClub.precio_base} onChange={(e) => setNewClub({ ...newClub, precio_base: Number(e.target.value) })} style={input} /><select required aria-label="Administrador del club" value={newClub.admin_id} onChange={(e) => setNewClub({ ...newClub, admin_id: e.target.value })} style={input}><option value="">Asignar administrador</option>{users.filter((item) => ['club_admin','superadmin'].includes(item.role)).map((item) => <option key={item.id} value={item.id}>{item.nombre} · {item.email}</option>)}</select><button disabled={working} style={primary}>Crear sin verificar</button></div></form>}<div style={{ display: 'grid', gap: 9 }}>{clubs.map((club) => <article key={club.id} style={{ ...card, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}><div><strong style={{ color: '#0D3221' }}>{club.nombre}</strong><p style={{ color: '#4A6741', fontSize: 12, marginTop: 4 }}>{club.zona} · {club.total_canchas || 0} canchas · {club.total_reservas || 0} reservas · ${club.revenue_total || 0}</p></div><div style={{ display: 'flex', gap: 7, alignItems: 'center' }}><span style={{ color: club.verificado ? '#006F32' : '#8A6100', fontSize: 11, fontWeight: 900 }}>{club.verificado ? 'Verificado' : 'Pendiente'}</span>{!club.verificado && <button disabled={working || !club.total_canchas} onClick={() => approve(club)} style={primary}>Aprobar</button>}<button disabled={working} onClick={() => toggleClub(club)} style={{ ...primary, background: club.activo ? '#A52828' : '#00873D' }}>{club.activo ? 'Desactivar' : 'Activar'}</button></div></article>)}</div></section>}

      {tab === 'users' && <section><h1 style={{ color: '#0D3221', fontSize: 25 }}>Usuarios</h1><input aria-label="Buscar usuarios" placeholder="Buscar por nombre o correo" value={query} onChange={(e) => setQuery(e.target.value)} style={{ ...input, maxWidth: 400, margin: '13px 0' }} /><div style={{ ...card, padding: 0, overflow: 'hidden' }}><div style={{ overflowX: 'auto' }}><table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 720 }}><thead><tr style={{ background: '#0D3221', color: '#fff' }}>{['Nombre','Correo','Nivel','Zona','Rol','Registro'].map((item) => <th key={item} style={{ textAlign: 'left', padding: 12, fontSize: 11 }}>{item}</th>)}</tr></thead><tbody>{filteredUsers.slice(0,100).map((item) => <tr key={item.id} style={{ borderBottom: '1px solid #E8EDE2' }}><td style={{ padding: 12, fontWeight: 800 }}>{item.nombre}</td><td style={{ padding: 12, color: '#4A6741' }}>{item.email}</td><td style={{ padding: 12 }}>{item.nivel}</td><td style={{ padding: 12 }}>{item.zona}</td><td style={{ padding: 12 }}><select disabled={working || item.id === user.id} aria-label={`Rol de ${item.nombre}`} value={item.role} onChange={(e) => changeRole(item, e.target.value)} style={{ ...input, minHeight: 36, padding: 6 }}><option value="player">player</option><option value="club_admin">club_admin</option><option value="superadmin">superadmin</option></select></td><td style={{ padding: 12, fontSize: 11 }}>{new Date(item.created_at).toLocaleDateString('es-MX')}</td></tr>)}</tbody></table></div></div></section>}

      {tab === 'reservations' && <section><h1 style={{ color: '#0D3221', fontSize: 25, marginBottom: 15 }}>Últimas reservas</h1>{reservations.length ? <div style={{ display: 'grid', gap: 8 }}>{reservations.map((item) => <article key={item.id} style={{ ...card, display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}><div><strong>{item.clubs?.nombre} · {item.canchas?.nombre}</strong><p style={{ color: '#4A6741', fontSize: 12, marginTop: 4 }}>{item.fecha} {item.hora_inicio?.slice(0,5)} · {item.profiles?.nombre} ({item.profiles?.email})</p></div><div style={{ textAlign: 'right' }}><strong style={{ color: '#00873D' }}>${item.precio_total}</strong><small style={{ display: 'block', color: '#4A6741' }}>{item.status} · {item.pagado ? 'pagada' : 'no pagada'}</small></div></article>)}</div> : <p style={{ ...card, color: '#4A6741' }}>No hay reservas registradas.</p>}</section>}

      {tab === 'security' && <section><h1 style={{ color: '#0D3221', fontSize: 25, marginBottom: 15 }}>Controles operativos</h1><div className="admin-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12 }}>{[['Acceso','Los roles se validan en RLS y los campos protegidos del perfil no pueden alterarse desde el cliente.'],['Pagos','Sólo el rol de servicio puede marcar una reserva como pagada mediante un webhook validado.'],['Resultados','El ELO se actualiza únicamente cuando el rival confirma el resultado.'],['Auditoría','Cambios críticos generan eventos inmutables visibles para superadministración.']].map(([title,text]) => <article key={title} style={card}><h2 style={{ color: '#0D3221', fontSize: 16 }}>{title}</h2><p style={{ color: '#4A6741', fontSize: 13, lineHeight: 1.6, marginTop: 7 }}>{text}</p></article>)}</div></section>}
    </main>
    <style>{`@media(max-width:760px){.admin-grid{grid-template-columns:1fr!important}}`}</style>
  </div>
}
