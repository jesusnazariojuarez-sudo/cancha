import React, { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { CLUBS } from '../lib/data.js'

const HORAS = ['07:00','08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00','22:00']
const DIAS = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom']

// Simular disponibilidad: algunos slots ocupados
const isOcupado = (dia, hora) => {
  const seed = (dia * 7 + parseInt(hora)) % 5
  return seed === 0
}
const isPeakHour = hora => parseInt(hora) >= 17
const isOffPeak = hora => parseInt(hora) < 14

export function Canchas() {
  const nav = useNavigate()
  return (
    <div style={{ minHeight:'100vh', background:'#F5F7F2' }}>
      <Navbar />
      <div style={{ maxWidth:1060, margin:'0 auto', padding:'76px 20px 48px' }}>
        <div style={{ marginBottom:24 }}>
          <h1 style={{ fontFamily:'var(--font-d)', fontSize:'clamp(22px,4vw,34px)', color:'#0A1628', marginBottom:6 }}>Reserva de Canchas</h1>
          <p style={{ fontSize:14, color:'#8AAA82' }}>Todos los clubs en un solo lugar · Precio dinámico entre semana</p>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(290px,1fr))', gap:18 }}>
          {CLUBS.map(c => (
            <div key={c.id} onClick={() => nav(`/canchas/${c.id}`)}
              style={{ background:'#fff', borderRadius:18, overflow:'hidden', boxShadow:'0 2px 12px rgba(10,22,40,.06)', border:'1px solid #E8EDE2', cursor:'pointer', transition:'all .2s' }}
              onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 10px 30px rgba(10,22,40,.12)' }}
              onMouseLeave={e=>{ e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='0 2px 12px rgba(10,22,40,.06)' }}>
              <div style={{ height:90, background:`linear-gradient(135deg,${c.color},${c.color}99)`, display:'flex', flexDirection:'column', justifyContent:'flex-end', padding:'14px 18px' }}>
                <div style={{ fontSize:11, color:'rgba(255,255,255,.7)', fontWeight:600, textTransform:'uppercase', letterSpacing:.5, marginBottom:2 }}>{c.zona}</div>
                <h3 style={{ fontSize:17, fontWeight:700, color:'#fff' }}>{c.nombre}</h3>
              </div>
              <div style={{ padding:'16px 18px' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
                  <div style={{ display:'flex', gap:4 }}>
                    {Array.from({length:5}).map((_,i) => <span key={i} style={{ fontSize:13, color: i<Math.floor(c.rating)?'#F0A500':'#D0DCC8' }}>★</span>)}
                    <span style={{ fontSize:12, color:'#8AAA82', marginLeft:4 }}>{c.rating}</span>
                  </div>
                  <span style={{ fontSize:12, color:'#4A6741', fontWeight:600 }}>{c.canchas} cancha{c.canchas>1?'s':''}</span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
                  <span style={{ fontSize:14, fontWeight:800, color:'#0A1628' }}>Desde ${c.precio_base}<span style={{ fontSize:11, color:'#8AAA82', fontWeight:400' }}>/hr</span></span>
                  <span style={{ fontSize:11, padding:'3px 9px', borderRadius:99, background:'rgba(0,135,61,.1)', color:'#00873D', fontWeight:600 }}>Dynamic pricing ✓</span>
                </div>
                <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
                  {c.amenidades.slice(0,3).map(a => <span key={a} style={{ fontSize:10, padding:'3px 8px', borderRadius:99, background:'#F5F7F2', color:'#8AAA82', border:'1px solid #E8EDE2' }}>{a}</span>)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function CanchaDetalle() {
  const { id } = useParams()
  const nav = useNavigate()
  const club = CLUBS.find(c => c.id === Number(id)) || CLUBS[0]
  const [selectedDia, setSelectedDia] = useState(4) // Viernes por default
  const [selectedHora, setSelectedHora] = useState(null)
  const [showConfirm, setShowConfirm] = useState(false)
  const [booked, setBooked] = useState(false)
  const [split, setSplit] = useState(false)

  const getPrice = hora => {
    if (!hora) return club.precio_base
    const h = parseInt(hora)
    if (selectedDia >= 4) return Math.round(club.precio_base * 1.2) // Fin de semana
    if (h < 14) return Math.round(club.precio_base * 0.7) // Off-peak
    if (h >= 19) return Math.round(club.precio_base * 1.1) // Noche
    return club.precio_base
  }

  const precio = getPrice(selectedHora)
  const isPeak = selectedDia >= 4 || (selectedHora && parseInt(selectedHora) >= 19)
  const isOff = !isPeak && selectedHora && parseInt(selectedHora) < 14

  return (
    <div style={{ minHeight:'100vh', background:'#F5F7F2' }}>
      <Navbar />

      {/* Booking confirmation modal */}
      {showConfirm && (
        <div onClick={() => { if(!booked){ setShowConfirm(false) } }} style={{ position:'fixed', inset:0, background:'rgba(10,22,40,.85)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
          <div onClick={e=>e.stopPropagation()} style={{ background:'#fff', borderRadius:22, padding:'32px 28px', maxWidth:380, width:'100%' }}>
            {!booked ? (
              <>
                <h3 style={{ fontSize:18, fontWeight:700, color:'#0A1628', marginBottom:16 }}>Confirmar reserva</h3>
                <div style={{ background:'#F5F7F2', borderRadius:12, padding:'16px', marginBottom:18 }}>
                  {[['Club', club.nombre],['Día',DIAS[selectedDia]],['Hora',`${selectedHora} – ${String(parseInt(selectedHora)+1).padStart(2,'0')}:00`],['Duración','1 hora']].map(([l,v]) => (
                    <div key={l} style={{ display:'flex', justifyContent:'space-between', fontSize:14, padding:'5px 0', borderBottom:'1px solid #E8EDE2' }}>
                      <span style={{ color:'#8AAA82' }}>{l}</span><span style={{ fontWeight:600, color:'#0A1628' }}>{v}</span>
                    </div>
                  ))}
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize:15, padding:'10px 0 0' }}>
                    <span style={{ fontWeight:700, color:'#0A1628' }}>Total</span>
                    <span style={{ fontWeight:800, color:'#00873D' }}>${split ? Math.round(precio/2) : precio} MXN{split?' c/u':''}</span>
                  </div>
                </div>
                <label style={{ display:'flex', alignItems:'center', gap:10, marginBottom:18, cursor:'pointer' }}>
                  <input type="checkbox" checked={split} onChange={e=>setSplit(e.target.checked)} style={{ width:16, height:16, accentColor:'#00873D' }} />
                  <span style={{ fontSize:13, color:'#4A6741' }}>Dividir con partner (${Math.round(precio/2)} c/u)</span>
                </label>
                <button onClick={() => setBooked(true)} style={{ width:'100%', padding:'13px', borderRadius:10, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', fontSize:14, fontWeight:700, marginBottom:10 }}>
                  Pagar ${split ? Math.round(precio/2) : precio} MXN 🎾
                </button>
                <button onClick={() => setShowConfirm(false)} style={{ width:'100%', background:'none', color:'#8AAA82', fontSize:13 }}>Cancelar</button>
              </>
            ) : (
              <div style={{ textAlign:'center', padding:'16px 0' }}>
                <div style={{ fontSize:52, marginBottom:16 }}>✅</div>
                <h3 style={{ fontSize:18, fontWeight:700, color:'#0A1628', marginBottom:8 }}>¡Reserva confirmada!</h3>
                <p style={{ fontSize:14, color:'#8AAA82', marginBottom:4 }}>{club.nombre}</p>
                <p style={{ fontSize:14, fontWeight:600, color:'#00873D', marginBottom:20 }}>{DIAS[selectedDia]} · {selectedHora}</p>
                <p style={{ fontSize:12, color:'#8AAA82', marginBottom:22 }}>Te enviamos la confirmación por correo. ¡A jugar! 🎾</p>
                <button onClick={() => { setShowConfirm(false); nav('/dashboard') }} style={{ padding:'11px 24px', borderRadius:10, background:'#0A1628', color:'#fff', fontSize:14, fontWeight:600 }}>Ir al inicio</button>
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ maxWidth:1000, margin:'0 auto', padding:'76px 20px 48px' }}>
        <button onClick={() => nav('/canchas')} style={{ background:'none', color:'#00873D', fontSize:13, fontWeight:600, marginBottom:18, display:'flex', alignItems:'center', gap:5 }}>
          ← Volver a canchas
        </button>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 300px', gap:22, alignItems:'start' }}>
          {/* Main */}
          <div>
            <div style={{ height:160, background:`linear-gradient(135deg,${club.color},${club.color}88)`, borderRadius:18, display:'flex', flexDirection:'column', justifyContent:'flex-end', padding:'20px 24px', marginBottom:22 }}>
              <div style={{ fontSize:11, color:'rgba(255,255,255,.7)', fontWeight:600, textTransform:'uppercase', letterSpacing:1, marginBottom:3 }}>{club.zona} · {club.canchas} canchas</div>
              <h1 style={{ fontFamily:'var(--font-d)', fontSize:26, color:'#fff' }}>{club.nombre}</h1>
              <div style={{ display:'flex', gap:5, marginTop:8, flexWrap:'wrap' }}>
                {club.amenidades.map(a => <span key={a} style={{ fontSize:10, padding:'2px 9px', borderRadius:99, background:'rgba(255,255,255,.15)', color:'rgba(255,255,255,.85)' }}>{a}</span>)}
              </div>
            </div>

            {/* Calendar */}
            <div style={{ background:'#fff', borderRadius:16, padding:'22px', boxShadow:'0 2px 10px rgba(10,22,40,.05)', marginBottom:16 }}>
              <h3 style={{ fontSize:15, fontWeight:700, color:'#0A1628', marginBottom:16 }}>Disponibilidad — selecciona tu horario</h3>
              {/* Day selector */}
              <div style={{ display:'flex', gap:6, marginBottom:16 }}>
                {DIAS.map((d,i) => (
                  <button key={d} onClick={() => { setSelectedDia(i); setSelectedHora(null) }} style={{ flex:1, padding:'8px 4px', borderRadius:9, fontSize:12, fontWeight:600, background: selectedDia===i ? '#0A1628' : '#F5F7F2', color: selectedDia===i ? '#fff' : '#4A6741', border: selectedDia===i ? 'none' : '1px solid #D0DCC8', transition:'all .15s' }}>
                    {d}
                  </button>
                ))}
              </div>

              {/* Time slots */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8 }}>
                {HORAS.map(h => {
                  const ocupado = isOcupado(selectedDia, h)
                  const off = !ocupado && !isPeakHour(h) && selectedDia < 4
                  const selected = selectedHora === h
                  return (
                    <button key={h} disabled={ocupado} onClick={() => setSelectedHora(h)}
                      style={{ padding:'10px 6px', borderRadius:9, fontSize:12, fontWeight:600, position:'relative', transition:'all .15s',
                        background: ocupado ? '#F5F7F2' : selected ? '#00873D' : '#fff',
                        color: ocupado ? '#D0DCC8' : selected ? '#fff' : '#0A1628',
                        border: ocupado ? '1px solid #E8EDE2' : selected ? 'none' : '1px solid #D0DCC8',
                        cursor: ocupado ? 'not-allowed' : 'pointer',
                      }}>
                      {h}
                      {off && !ocupado && !selected && <span style={{ position:'absolute', top:-6, right:-4, fontSize:9, background:'#00873D', color:'#fff', borderRadius:99, padding:'1px 5px', fontWeight:700 }}>-30%</span>}
                    </button>
                  )
                })}
              </div>

              <div style={{ display:'flex', gap:14, marginTop:14, fontSize:11, color:'#8AAA82', flexWrap:'wrap' }}>
                <span>🟢 Disponible</span>
                <span>🏷️ Precio reducido (−30% off-peak)</span>
                <span>⬜ Ocupado</span>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ position:'sticky', top:76 }}>
            <div style={{ background:'#fff', borderRadius:16, padding:'22px', boxShadow:'0 4px 18px rgba(10,22,40,.08)', border:'1px solid #E8EDE2' }}>
              <h3 style={{ fontSize:14, fontWeight:700, color:'#0A1628', marginBottom:16 }}>Resumen de reserva</h3>
              {selectedHora ? (
                <>
                  <div style={{ background:'#F5F7F2', borderRadius:11, padding:'14px', marginBottom:14 }}>
                    {[['Día',DIAS[selectedDia]],['Hora',`${selectedHora} – ${String(parseInt(selectedHora)+1).padStart(2,'0')}:00`]].map(([l,v]) => (
                      <div key={l} style={{ display:'flex', justifyContent:'space-between', fontSize:13, marginBottom:6 }}>
                        <span style={{ color:'#8AAA82' }}>{l}</span><span style={{ fontWeight:600, color:'#0A1628' }}>{v}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginBottom:16 }}>
                    <div style={{ display:'flex', alignItems:'baseline', gap:6 }}>
                      <span style={{ fontSize:28, fontWeight:800, color:'#00873D', fontFamily:'var(--font-d)' }}>${precio}</span>
                      <span style={{ fontSize:12, color:'#8AAA82' }}>MXN / hora</span>
                    </div>
                    {isOff && <span style={{ fontSize:11, fontWeight:700, color:'#00873D', background:'rgba(0,135,61,.1)', padding:'2px 8px', borderRadius:99 }}>−30% precio off-peak ✓</span>}
                    {isPeak && <span style={{ fontSize:11, fontWeight:700, color:'#F0A500', background:'rgba(240,165,0,.1)', padding:'2px 8px', borderRadius:99 }}>Hora premium</span>}
                  </div>
                  <button onClick={() => setShowConfirm(true)} style={{ width:'100%', padding:'13px', borderRadius:11, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', fontSize:14, fontWeight:700, boxShadow:'0 4px 14px rgba(0,135,61,.35)', marginBottom:10 }}>
                    Reservar y pagar 🎾
                  </button>
                  <p style={{ fontSize:11, color:'#8AAA82', textAlign:'center' }}>Cancelación gratis hasta 24 hrs antes</p>
                </>
              ) : (
                <div style={{ textAlign:'center', padding:'24px 0', color:'#8AAA82' }}>
                  <div style={{ fontSize:32, marginBottom:10 }}>📅</div>
                  <p style={{ fontSize:13 }}>Selecciona un horario en el calendario para continuar</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <style>{`@media(max-width:640px){div[style*="1fr 300px"]{grid-template-columns:1fr!important}div[style*="repeat(4,1fr)"]{grid-template-columns:repeat(3,1fr)!important}}`}</style>
    </div>
  )
}
