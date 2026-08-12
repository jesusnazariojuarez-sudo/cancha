import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../App.jsx'
import { createReservation, getAvailability, getClub } from '../lib/supabase.js'

const pad = (value) => String(value).padStart(2, '0')
const isoDate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
const addHour = (time) => `${pad(Number(time.slice(0, 2)) + 1)}:00`
const trimTime = (time) => time?.slice(0, 5)

function nextDates() {
  return Array.from({ length: 7 }, (_, offset) => {
    const date = new Date()
    date.setHours(12, 0, 0, 0)
    date.setDate(date.getDate() + offset)
    return date
  })
}

export default function CanchaDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const dates = useMemo(nextDates, [])
  const [club, setClub] = useState(null)
  const [courtId, setCourtId] = useState('')
  const [date, setDate] = useState(isoDate(dates[0]))
  const [time, setTime] = useState('')
  const [occupied, setOccupied] = useState([])
  const [loading, setLoading] = useState(true)
  const [availabilityLoading, setAvailabilityLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [reservation, setReservation] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    getClub(id).then(({ data, error: requestError }) => {
      if (!active) return
      if (requestError || !data) setError('No encontramos un club activo con ese enlace.')
      else {
        setClub(data)
        setCourtId(data.canchas?.[0]?.id || '')
        document.title = `${data.nombre} · Reservar en Cancha`
      }
      setLoading(false)
    })
    return () => { active = false }
  }, [id])

  useEffect(() => {
    if (!courtId || !date) return undefined
    let active = true
    setAvailabilityLoading(true)
    setTime('')
    getAvailability(courtId, date).then(({ data, error: requestError }) => {
      if (!active) return
      setOccupied(requestError ? [] : (data || []))
      if (requestError) setError('No pudimos consultar la disponibilidad. Intenta de nuevo.')
      setAvailabilityLoading(false)
    })
    return () => { active = false }
  }, [courtId, date])

  const court = club?.canchas?.find((item) => item.id === courtId)
  const slots = useMemo(() => {
    if (!club) return []
    const open = Number(trimTime(club.horario_abre)?.slice(0, 2) || 7)
    const close = Number(trimTime(club.horario_cierra)?.slice(0, 2) || 22)
    return Array.from({ length: Math.max(0, close - open) }, (_, index) => `${pad(open + index)}:00`)
  }, [club])
  const selectedDate = new Date(`${date}T12:00:00`)
  const isOffPeak = selectedDate.getDay() >= 1 && selectedDate.getDay() <= 4 && Number(time.slice(0, 2)) < 14
  const price = isOffPeak && court?.precio_offpeak ? court.precio_offpeak : court?.precio_hora

  const isOccupied = (slot) => occupied.some((item) => {
    const start = trimTime(item.hora_inicio)
    const end = trimTime(item.hora_fin)
    return slot >= start && slot < end
  })

  const handleReserve = async () => {
    if (!courtId || !date || !time || !user) return
    setSubmitting(true)
    setError('')
    const { data, error: reservationError } = await createReservation({
      canchaId: courtId,
      fecha: date,
      horaInicio: `${time}:00`,
      horaFin: `${addHour(time)}:00`,
    })
    setSubmitting(false)
    if (reservationError) {
      setError(reservationError.code === '23P01'
        ? 'Ese horario acaba de reservarse. Elige otro.'
        : reservationError.message || 'No pudimos crear la reserva.')
      const refreshed = await getAvailability(courtId, date)
      setOccupied(refreshed.data || [])
      setTime('')
      return
    }
    setReservation(data)
  }

  if (loading) return <div role="status" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#F5F7F2', color: '#334C3C' }}>Cargando disponibilidad…</div>

  if (!club) return (
    <div style={{ minHeight: '100vh', background: '#F5F7F2' }}>
      <Navbar />
      <main style={{ maxWidth: 680, margin: '0 auto', padding: '110px 24px', textAlign: 'center' }}>
        <h1 style={{ color: '#0D3221' }}>Club no disponible</h1>
        <p role="alert" style={{ color: '#4A6741', margin: '12px 0 20px' }}>{error}</p>
        <button onClick={() => navigate('/canchas')} style={{ minHeight: 44, padding: '10px 18px', borderRadius: 9, background: '#00873D', color: '#fff' }}>Ver clubes activos</button>
      </main>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#F5F7F2' }}>
      <Navbar />
      <main style={{ maxWidth: 980, margin: '0 auto', padding: '82px 20px 52px' }}>
        <button onClick={() => navigate('/canchas')} style={{ minHeight: 44, background: 'none', color: '#006F32', fontSize: 13, fontWeight: 800 }}>← Volver a clubes</button>
        <header style={{ background: club.cover_url ? `linear-gradient(rgba(6,25,16,.56),rgba(6,25,16,.78)),url(${club.cover_url}) center/cover` : 'linear-gradient(135deg,#0D3221,#154D2D)', borderRadius: 18, padding: 'clamp(24px,6vw,42px)', color: '#fff', margin: '8px 0 20px' }}>
          <p style={{ color: '#A5E37F', fontSize: 12, fontWeight: 800, textTransform: 'uppercase' }}>{club.zona}</p>
          <h1 style={{ fontSize: 'clamp(24px,5vw,38px)', marginTop: 5 }}>{club.nombre}</h1>
          {club.direccion && <p style={{ color: 'rgba(255,255,255,.78)', fontSize: 13, marginTop: 8 }}>{club.direccion}</p>}
        </header>

        {reservation ? (
          <section aria-live="polite" style={{ maxWidth: 620, margin: '28px auto', padding: 28, borderRadius: 18, background: '#fff', border: '1px solid #A9D5A5', boxShadow: '0 8px 24px rgba(10,22,40,.08)', textAlign: 'center' }}>
            <div aria-hidden="true" style={{ width: 56, height: 56, borderRadius: '50%', background: '#00873D', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 26, margin: '0 auto 14px' }}>✓</div>
            <h2 style={{ color: '#0D3221', fontSize: 21 }}>Solicitud de reserva creada</h2>
            <p style={{ color: '#334C3C', margin: '9px 0' }}>{club.nombre} · {date} · {time}–{addHour(time)}</p>
            <p style={{ color: '#4A6741', fontSize: 13, lineHeight: 1.6 }}>Su estado es <strong>pendiente</strong>. El club debe confirmarla; no se realizó ningún cobro.</p>
            <button onClick={() => navigate('/dashboard')} style={{ minHeight: 44, marginTop: 18, padding: '10px 20px', borderRadius: 9, background: '#0D3221', color: '#fff', fontWeight: 800 }}>Ver mi actividad</button>
          </section>
        ) : (
          <div className="booking-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 300px', gap: 20, alignItems: 'start' }}>
            <section style={{ background: '#fff', borderRadius: 16, padding: 'clamp(18px,4vw,24px)', boxShadow: '0 2px 10px rgba(10,22,40,.06)' }}>
              <h2 style={{ fontSize: 17, color: '#0D3221', marginBottom: 17 }}>Elige cancha, fecha y hora</h2>
              <label htmlFor="court" style={{ display: 'block', color: '#334C3C', fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Cancha</label>
              <select id="court" value={courtId} onChange={(event) => setCourtId(event.target.value)} style={{ width: '100%', minHeight: 44, padding: '10px 12px', border: '1px solid #A9BBA4', borderRadius: 9, background: '#fff', color: '#0D3221' }}>
                {(club.canchas || []).map((item) => <option key={item.id} value={item.id}>{item.nombre} · ${item.precio_hora} MXN/h</option>)}
              </select>

              <fieldset style={{ border: 0, marginTop: 20 }}>
                <legend style={{ color: '#334C3C', fontSize: 12, fontWeight: 800, marginBottom: 8 }}>Fecha</legend>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,minmax(56px,1fr))', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
                  {dates.map((item) => {
                    const value = isoDate(item)
                    const selected = value === date
                    return <button key={value} type="button" aria-pressed={selected} onClick={() => setDate(value)} style={{ minHeight: 56, padding: '7px 4px', borderRadius: 9, background: selected ? '#0D3221' : '#F5F7F2', color: selected ? '#fff' : '#334C3C', border: '1px solid #D0DCC8', fontSize: 11 }}><strong>{item.toLocaleDateString('es-MX', { weekday: 'short' })}</strong><br />{item.getDate()}</button>
                  })}
                </div>
              </fieldset>

              <fieldset style={{ border: 0, marginTop: 20 }}>
                <legend style={{ color: '#334C3C', fontSize: 12, fontWeight: 800, marginBottom: 8 }}>Horario de una hora</legend>
                {availabilityLoading ? <p role="status" style={{ color: '#4A6741' }}>Consultando horarios…</p> : slots.length ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(82px,1fr))', gap: 8 }}>
                    {slots.map((slot) => {
                      const unavailable = isOccupied(slot)
                      const selected = slot === time
                      return <button key={slot} type="button" disabled={unavailable} aria-pressed={selected} onClick={() => setTime(slot)} style={{ minHeight: 44, borderRadius: 8, background: unavailable ? '#EDF0EA' : selected ? '#00873D' : '#fff', color: unavailable ? '#81907E' : selected ? '#fff' : '#0D3221', border: '1px solid #A9BBA4', fontWeight: 800, cursor: unavailable ? 'not-allowed' : 'pointer' }}>{slot}</button>
                    })}
                  </div>
                ) : <p role="status" style={{ color: '#4A6741' }}>No hay horarios configurados para este club.</p>}
              </fieldset>
              {error && <p role="alert" style={{ marginTop: 16, padding: 12, borderRadius: 9, background: '#FDF0F0', color: '#A52828' }}>{error}</p>}
            </section>

            <aside style={{ position: 'sticky', top: 80, background: '#fff', borderRadius: 16, padding: 22, boxShadow: '0 3px 14px rgba(10,22,40,.08)', border: '1px solid #DCE5D8' }}>
              <h2 style={{ fontSize: 16, color: '#0D3221' }}>Resumen</h2>
              <dl style={{ marginTop: 15, display: 'grid', gap: 9, fontSize: 13 }}>
                <div><dt style={{ color: '#4A6741' }}>Cancha</dt><dd style={{ color: '#0D3221', fontWeight: 800 }}>{court?.nombre || '—'}</dd></div>
                <div><dt style={{ color: '#4A6741' }}>Fecha y hora</dt><dd style={{ color: '#0D3221', fontWeight: 800 }}>{time ? `${date} · ${time}` : 'Selecciona un horario'}</dd></div>
                <div><dt style={{ color: '#4A6741' }}>Precio calculado</dt><dd style={{ color: '#006F32', fontSize: 24, fontWeight: 900 }}>{time && price ? `$${price} MXN` : '—'}</dd></div>
              </dl>
              {isOffPeak && court?.precio_offpeak && <p style={{ color: '#245F2B', background: '#EEF8ED', padding: 9, borderRadius: 8, fontSize: 12, marginTop: 10 }}>Tarifa off-peak aplicada.</p>}
              <button disabled={!time || submitting} onClick={handleReserve} aria-busy={submitting} style={{ width: '100%', minHeight: 48, marginTop: 17, borderRadius: 10, background: '#00873D', color: '#fff', fontWeight: 900, opacity: !time || submitting ? .55 : 1 }}>{submitting ? 'Creando solicitud…' : 'Solicitar reserva'}</button>
              <p style={{ color: '#4A6741', fontSize: 11, lineHeight: 1.55, textAlign: 'center', marginTop: 10 }}>No se realiza ningún cobro. La confirmación y forma de pago las gestiona el club.</p>
            </aside>
          </div>
        )}
      </main>
      <style>{`@media(max-width:760px){.booking-layout{grid-template-columns:1fr!important}.booking-layout aside{position:static!important}}`}</style>
    </div>
  )
}
