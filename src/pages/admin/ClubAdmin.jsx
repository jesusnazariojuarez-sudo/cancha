import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../App.jsx'
import {
  cancelReservation, confirmReservation, createCancha, getClubByAdmin,
  getClubReservations, localISODate, updateCancha, updateClub, uploadClubPhoto,
} from '../../lib/supabase.js'

const card = { background: '#fff', border: '1px solid #DCE5D8', borderRadius: 14, padding: 18, boxShadow: '0 2px 8px rgba(10,22,40,.05)' }
const input = { width: '100%', minHeight: 43, padding: '9px 11px', borderRadius: 8, border: '1px solid #A9BBA4', color: '#0D3221', background: '#fff' }
const primary = { minHeight: 43, padding: '9px 16px', borderRadius: 8, background: '#00873D', color: '#fff', fontSize: 12, fontWeight: 800 }
const editableClubFields = ['nombre', 'descripcion', 'zona', 'direccion', 'telefono', 'email', 'whatsapp', 'precio_base', 'horario_abre', 'horario_cierra']

function Feedback({ error, success }) {
  if (!error && !success) return null
  return <p role={error ? 'alert' : 'status'} style={{ padding: 11, borderRadius: 8, color: error ? '#A52828' : '#245F2B', background: error ? '#FDF0F0' : '#EEF8ED', marginBottom: 14 }}>{error || success}</p>
}

export default function ClubAdmin() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const fileRef = useRef(null)
  const coverRef = useRef(null)
  const [tab, setTab] = useState('club')
  const [club, setClub] = useState(null)
  const [form, setForm] = useState({})
  const [reservations, setReservations] = useState([])
  const [date, setDate] = useState(localISODate())
  const [loading, setLoading] = useState(true)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [newCourt, setNewCourt] = useState({ nombre: '', superficie: 'Cristal', precio_hora: 300, precio_offpeak: 210, techada: false, iluminacion: true })

  const loadReservations = async (clubId, selectedDate = date) => {
    const result = await getClubReservations(clubId, selectedDate)
    setReservations(result.data || [])
    if (result.error) setError('No pudimos cargar las reservas del día.')
  }

  const load = async () => {
    setLoading(true); setError('')
    const result = await getClubByAdmin(user.id)
    if (result.error) setError(result.error.message || 'No pudimos cargar tu club.')
    if (result.data) {
      setClub(result.data); setForm(result.data)
      await loadReservations(result.data.id)
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [user.id])
  useEffect(() => { if (club?.id) loadReservations(club.id, date) }, [date])

  const save = async () => {
    setWorking(true); setError(''); setSuccess('')
    const payload = Object.fromEntries(editableClubFields.map((key) => [key, form[key]]))
    payload.amenidades = form.amenidades || []
    const result = await updateClub(club.id, payload)
    setWorking(false)
    if (result.error) setError(result.error.message || 'No pudimos guardar los cambios.')
    else { setClub((current) => ({ ...current, ...result.data })); setSuccess('Información del club actualizada.') }
  }

  const upload = async (event, type) => {
    const file = event.target.files?.[0]
    if (!file) return
    setWorking(true); setError(''); setSuccess('')
    const result = await uploadClubPhoto(club.id, file, type)
    if (result.error) setError(result.error.message || 'No pudimos subir la imagen.')
    else {
      const changes = type === 'cover' ? { cover_url: result.url } : { fotos: [...(club.fotos || []), result.url] }
      const updateResult = await updateClub(club.id, changes)
      if (updateResult.error) setError('La imagen subió, pero no pudimos asociarla al club.')
      else { setClub(updateResult.data); setForm(updateResult.data); setSuccess('Imagen publicada.') }
    }
    setWorking(false)
    event.target.value = ''
  }

  const processReservation = async (reservationId, action) => {
    setWorking(true); setError(''); setSuccess('')
    const result = action === 'confirm' ? await confirmReservation(reservationId) : await cancelReservation(reservationId)
    if (result.error) setError(result.error.message || 'No pudimos procesar la reserva.')
    else { setSuccess(action === 'confirm' ? 'Reserva confirmada.' : 'Reserva cancelada.'); await loadReservations(club.id) }
    setWorking(false)
  }

  const addCourt = async (event) => {
    event.preventDefault(); setWorking(true); setError(''); setSuccess('')
    const result = await createCancha({ ...newCourt, club_id: club.id, activa: true })
    if (result.error) setError(result.error.message || 'No pudimos crear la cancha.')
    else { setClub((current) => ({ ...current, canchas: [...(current.canchas || []), result.data] })); setNewCourt({ ...newCourt, nombre: '' }); setSuccess('Cancha creada.') }
    setWorking(false)
  }

  const toggleCourt = async (court) => {
    setWorking(true); setError('')
    const result = await updateCancha(court.id, { activa: !court.activa })
    if (result.error) setError(result.error.message || 'No pudimos actualizar la cancha.')
    else setClub((current) => ({ ...current, canchas: current.canchas.map((item) => item.id === court.id ? result.data : item) }))
    setWorking(false)
  }

  if (loading) return <div role="status" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#F5F7F2' }}>Cargando panel del club…</div>
  if (!club) return <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#F5F7F2', padding: 24 }}><div style={{ ...card, maxWidth: 540, textAlign: 'center' }}><h1 style={{ color: '#0D3221' }}>Sin club asignado</h1><p style={{ color: '#4A6741', lineHeight: 1.6, margin: '10px 0 18px' }}>Tu cuenta tiene acceso administrativo, pero todavía no tiene un club asignado. Un superadministrador debe crear y verificar la ficha.</p><Feedback error={error} /><button onClick={() => navigate('/dashboard')} style={primary}>Volver a la app</button></div></main>

  const paidRevenue = reservations.filter((item) => item.pagado).reduce((sum, item) => sum + Number(item.precio_total || 0), 0)
  const tabs = [['club','Mi club'],['reservations','Reservas'],['courts','Canchas'],['photos','Fotos'],['metrics','Resumen']]
  const field = (key, label, type = 'text') => <label style={{ display: 'block', fontSize: 12, fontWeight: 800, color: '#334C3C' }}>{label}{type === 'textarea' ? <textarea value={form[key] || ''} onChange={(event) => setForm({ ...form, [key]: event.target.value })} rows="4" style={{ ...input, marginTop: 5, resize: 'vertical' }} /> : <input type={type} value={form[key] || ''} onChange={(event) => setForm({ ...form, [key]: key === 'precio_base' ? Number(event.target.value) : event.target.value })} style={{ ...input, marginTop: 5 }} />}</label>

  return <div style={{ minHeight: '100vh', background: '#F5F7F2' }}>
    <header style={{ background: '#0D3221', color: '#fff', padding: '15px 20px', position: 'sticky', top: 0, zIndex: 5 }}><div style={{ maxWidth: 1120, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}><div><strong style={{ letterSpacing: '.14em' }}>ACANCHA</strong><span style={{ marginLeft: 8, fontWeight: 700 }}>Club</span><span style={{ marginLeft: 12, color: 'rgba(255,255,255,.7)', fontSize: 12 }}>{club.nombre}</span></div><button onClick={() => navigate('/dashboard')} style={{ minHeight: 40, padding: '8px 12px', borderRadius: 8, color: '#fff', background: 'rgba(255,255,255,.1)' }}>Volver a la app</button></div></header>
    <main style={{ maxWidth: 1120, margin: '0 auto', padding: '25px 20px 50px' }}>
      <nav aria-label="Secciones del panel" style={{ display: 'flex', gap: 7, overflowX: 'auto', marginBottom: 20, paddingBottom: 3 }}>{tabs.map(([id, label]) => <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)} style={{ minHeight: 42, whiteSpace: 'nowrap', padding: '9px 15px', borderRadius: 99, background: tab === id ? '#00873D' : '#fff', color: tab === id ? '#fff' : '#334C3C', border: '1px solid #D0DCC8', fontWeight: 800 }}>{label}</button>)}</nav>
      <Feedback error={error} success={success} />

      {tab === 'club' && <section><div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'end', marginBottom: 15 }}><div><h1 style={{ color: '#0D3221', fontSize: 24 }}>Información del club</h1><p style={{ color: '#4A6741', fontSize: 13 }}>Sólo estos campos públicos pueden modificarse.</p></div><button disabled={working} onClick={save} style={primary}>{working ? 'Guardando…' : 'Guardar cambios'}</button></div><div className="admin-grid" style={{ ...card, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>{field('nombre','Nombre')}{field('zona','Zona')}{field('descripcion','Descripción','textarea')}{field('direccion','Dirección')}{field('telefono','Teléfono','tel')}{field('email','Correo','email')}{field('whatsapp','WhatsApp','tel')}{field('precio_base','Precio base (MXN)','number')}{field('horario_abre','Apertura','time')}{field('horario_cierra','Cierre','time')}</div></section>}

      {tab === 'reservations' && <section><div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'end', marginBottom: 15 }}><div><h1 style={{ color: '#0D3221', fontSize: 24 }}>Reservas</h1><p style={{ color: '#4A6741', fontSize: 13 }}>Datos reales del día seleccionado.</p></div><input aria-label="Fecha de reservas" type="date" value={date} onChange={(event) => setDate(event.target.value)} style={{ ...input, width: 180 }} /></div>{reservations.length ? <div style={{ display: 'grid', gap: 9 }}>{reservations.map((item) => <article key={item.id} style={{ ...card, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}><div><strong style={{ color: '#0D3221' }}>{item.hora_inicio?.slice(0,5)}–{item.hora_fin?.slice(0,5)} · {item.canchas?.nombre}</strong><p style={{ color: '#4A6741', fontSize: 12, marginTop: 4 }}>{item.profiles?.nombre || 'Jugador'} · ${item.precio_total} MXN · {item.pagado ? 'pagada' : 'sin pago en app'}</p></div><div style={{ display: 'flex', gap: 7, alignItems: 'center' }}><span style={{ fontSize: 11, fontWeight: 900, color: item.status === 'confirmed' ? '#006F32' : item.status === 'cancelled' ? '#A52828' : '#8A6100' }}>{item.status}</span>{item.status === 'pending' && <button disabled={working} onClick={() => processReservation(item.id, 'confirm')} style={primary}>Confirmar</button>}{!['cancelled','completed'].includes(item.status) && <button disabled={working} onClick={() => processReservation(item.id, 'cancel')} style={{ ...primary, background: '#A52828' }}>Cancelar</button>}</div></article>)}</div> : <div style={{ ...card, textAlign: 'center', color: '#4A6741' }}>No hay reservas para esta fecha.</div>}</section>}

      {tab === 'courts' && <section><h1 style={{ color: '#0D3221', fontSize: 24, marginBottom: 15 }}>Canchas</h1><div className="admin-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}><div style={{ display: 'grid', gap: 9 }}>{(club.canchas || []).map((court) => <article key={court.id} style={card}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}><div><strong>{court.nombre}</strong><p style={{ color: '#4A6741', fontSize: 12, marginTop: 4 }}>{court.superficie} · ${court.precio_hora}/h · {court.activa ? 'activa' : 'inactiva'}</p></div><button disabled={working} onClick={() => toggleCourt(court)} style={{ ...primary, background: court.activa ? '#A52828' : '#00873D' }}>{court.activa ? 'Desactivar' : 'Activar'}</button></div></article>)}</div><form onSubmit={addCourt} style={card}><h2 style={{ fontSize: 16, color: '#0D3221', marginBottom: 12 }}>Añadir cancha</h2><div style={{ display: 'grid', gap: 10 }}><input required placeholder="Nombre" value={newCourt.nombre} onChange={(e) => setNewCourt({ ...newCourt, nombre: e.target.value })} style={input} /><input required placeholder="Superficie" value={newCourt.superficie} onChange={(e) => setNewCourt({ ...newCourt, superficie: e.target.value })} style={input} /><input required aria-label="Precio normal" type="number" min="1" value={newCourt.precio_hora} onChange={(e) => setNewCourt({ ...newCourt, precio_hora: Number(e.target.value) })} style={input} /><input aria-label="Precio off-peak" type="number" min="1" value={newCourt.precio_offpeak} onChange={(e) => setNewCourt({ ...newCourt, precio_offpeak: Number(e.target.value) })} style={input} /><label><input type="checkbox" checked={newCourt.techada} onChange={(e) => setNewCourt({ ...newCourt, techada: e.target.checked })} /> Techada</label><label><input type="checkbox" checked={newCourt.iluminacion} onChange={(e) => setNewCourt({ ...newCourt, iluminacion: e.target.checked })} /> Iluminación</label><button disabled={working} style={primary}>Crear cancha</button></div></form></div></section>}

      {tab === 'photos' && <section><h1 style={{ color: '#0D3221', fontSize: 24, marginBottom: 15 }}>Fotos</h1><div style={{ display: 'flex', gap: 9, marginBottom: 16 }}><button disabled={working} onClick={() => coverRef.current?.click()} style={primary}>Cambiar portada</button><button disabled={working} onClick={() => fileRef.current?.click()} style={primary}>Añadir foto</button><input ref={coverRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => upload(e, 'cover')} /><input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => upload(e, 'foto')} /></div>{club.cover_url && <img src={club.cover_url} alt="Portada actual del club" style={{ width: '100%', maxHeight: 260, objectFit: 'cover', borderRadius: 14, marginBottom: 14 }} />}<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 10 }}>{(club.fotos || []).map((url, index) => <img key={url} src={url} alt={`Instalación del club ${index + 1}`} style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 10 }} />)}</div>{!club.cover_url && !(club.fotos || []).length && <div style={{ ...card, textAlign: 'center', color: '#4A6741' }}>Aún no hay imágenes publicadas. Formatos permitidos: JPG, PNG y WebP.</div>}</section>}

      {tab === 'metrics' && <section><h1 style={{ color: '#0D3221', fontSize: 24, marginBottom: 15 }}>Resumen del {date}</h1><div className="admin-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>{[[reservations.length,'Reservas'],[reservations.filter((item) => item.status === 'confirmed').length,'Confirmadas'],[reservations.filter((item) => item.status === 'pending').length,'Pendientes'],[`$${paidRevenue}`,'Ingresos marcados como pagados']].map(([value,label]) => <div key={label} style={card}><strong style={{ color: '#00873D', fontSize: 24 }}>{value}</strong><p style={{ color: '#4A6741', fontSize: 12, marginTop: 4 }}>{label}</p></div>)}</div><p style={{ ...card, color: '#4A6741', fontSize: 12, lineHeight: 1.6, marginTop: 14 }}>Estas cifras se calculan únicamente con las reservas visibles del día. Acancha no marca pagos desde el panel; ese estado sólo debe actualizarlo un webhook del proveedor de pago.</p></section>}
    </main>
    <style>{`@media(max-width:720px){.admin-grid{grid-template-columns:1fr!important}}`}</style>
  </div>
}
