import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../App.jsx'
import { JUGADORES, ZONAS } from '../lib/data.js'

export default function Match() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [modo, setModo] = useState('Ambos')
  const [zona, setZona] = useState('Todos')
  const [disp, setDisp] = useState('Cualquiera')
  const [invite, setInvite] = useState(null)
  const [sent, setSent] = useState(false)

  const filtered = JUGADORES.filter(j => {
    if (j.nombre === user?.nombre) return false
    if (modo !== 'Ambos' && j.modo !== modo && j.modo !== 'Ambos') return false
    if (zona !== 'Todos' && j.zona !== zona) return false
    if (disp !== 'Cualquiera' && !j.disponibilidad.includes(disp)) return false
    return true
  })

  const compat = j => {
    let score = 100
    const diff = Math.abs((user?.nivel||4.0) - j.nivel)
    score -= diff * 15
    if (zona !== 'Todos' && j.zona === zona) score += 5
    return Math.max(55, Math.min(98, Math.round(score)))
  }

  return (
    <div style={{ minHeight:'100vh', background:'#F5F7F2' }}>
      <Navbar />

      {/* Invite modal */}
      {invite && (
        <div onClick={() => { setInvite(null); setSent(false) }} style={{ position:'fixed', inset:0, background:'rgba(10,22,40,.85)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
          <div onClick={e => e.stopPropagation()} style={{ background:'#fff', borderRadius:22, padding:'32px 28px', maxWidth:380, width:'100%', boxShadow:'0 32px 80px rgba(0,0,0,.35)' }}>
            {!sent ? (
              <>
                <div style={{ width:56, height:56, borderRadius:'50%', background:`linear-gradient(135deg,${invite.color},#5DB827)`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:800, color:'#fff', margin:'0 auto 16px' }}>{invite.avatar}</div>
                <h3 style={{ fontSize:18, fontWeight:700, color:'#0A1628', textAlign:'center', marginBottom:4 }}>Invitar a {invite.nombre}</h3>
                <p style={{ fontSize:13, color:'#8AAA82', textAlign:'center', marginBottom:22 }}>Nivel {invite.nivel} · {invite.zona}</p>
                <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                  <div>
                    <label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:5 }}>Fecha propuesta</label>
                    <input type="date" style={{ width:'100%', padding:'10px 13px', borderRadius:9, border:'1.5px solid #D0DCC8', fontSize:14, outline:'none', color:'#0A1628' }} />
                  </div>
                  <div>
                    <label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:5 }}>Hora</label>
                    <select style={{ width:'100%', padding:'10px 13px', borderRadius:9, border:'1.5px solid #D0DCC8', fontSize:14, outline:'none', color:'#0A1628' }}>
                      {['08:00','09:00','10:00','11:00','16:00','17:00','18:00','19:00','20:00'].map(h => <option key={h}>{h}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:5 }}>Mensaje (opcional)</label>
                    <textarea placeholder="Ej: ¿Jugamos este jueves en Diamante?" rows={3} style={{ width:'100%', padding:'10px 13px', borderRadius:9, border:'1.5px solid #D0DCC8', fontSize:14, outline:'none', color:'#0A1628', resize:'none' }} />
                  </div>
                  <button onClick={() => setSent(true)} style={{ padding:'12px', borderRadius:10, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', fontSize:14, fontWeight:700 }}>
                    Enviar invitación 🎾
                  </button>
                  <button onClick={() => setInvite(null)} style={{ background:'none', color:'#8AAA82', fontSize:13 }}>Cancelar</button>
                </div>
              </>
            ) : (
              <div style={{ textAlign:'center', padding:'16px 0' }}>
                <div style={{ fontSize:52, marginBottom:16 }}>✅</div>
                <h3 style={{ fontSize:18, fontWeight:700, color:'#0A1628', marginBottom:8 }}>¡Invitación enviada!</h3>
                <p style={{ fontSize:14, color:'#8AAA82', marginBottom:8 }}>Le notificamos a <strong>{invite.nombre}</strong> tu propuesta de partido.</p>
                <p style={{ fontSize:13, color:'#00873D', fontWeight:600, marginBottom:22 }}>Te avisamos cuando acepte 🎉</p>
                <button onClick={() => { setInvite(null); setSent(false) }} style={{ padding:'11px 24px', borderRadius:10, background:'#0A1628', color:'#fff', fontSize:14, fontWeight:600 }}>Listo</button>
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ maxWidth:1060, margin:'0 auto', padding:'76px 20px 48px' }}>
        <div style={{ marginBottom:24 }}>
          <h1 style={{ fontFamily:'var(--font-d)', fontSize:'clamp(22px,4vw,34px)', color:'#0A1628', marginBottom:6 }}>Partner Match</h1>
          <p style={{ fontSize:14, color:'#8AAA82' }}>Jugadores compatibles con tu nivel y estilo en Acapulco</p>
        </div>

        {/* Mode toggle */}
        <div style={{ display:'flex', gap:8, marginBottom:20 }}>
          {['Competitivo','Recreativo','Ambos'].map(m => (
            <button key={m} onClick={() => setModo(m)} style={{ padding:'9px 20px', borderRadius:99, fontSize:13, fontWeight:600, background: modo===m ? '#0A1628' : '#fff', color: modo===m ? '#fff' : '#4A6741', border: modo===m ? 'none' : '1px solid #D0DCC8', boxShadow: modo===m ? '0 2px 8px rgba(10,22,40,.2)' : 'none', transition:'all .2s' }}>
              {m==='Competitivo'?'🏆':m==='Recreativo'?'🎉':'⚡'} {m}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div style={{ background:'#fff', borderRadius:14, padding:'18px 20px', marginBottom:22, boxShadow:'0 2px 8px rgba(10,22,40,.05)', display:'flex', gap:16, flexWrap:'wrap', alignItems:'flex-end' }}>
          <div style={{ flex:1, minWidth:160 }}>
            <label style={{ fontSize:11, fontWeight:700, color:'#4A6741', textTransform:'uppercase', letterSpacing:.5, display:'block', marginBottom:6 }}>Zona</label>
            <select value={zona} onChange={e=>setZona(e.target.value)} style={{ width:'100%', padding:'9px 12px', borderRadius:8, border:'1.5px solid #D0DCC8', fontSize:13, outline:'none', color:'#0A1628' }}>
              <option value="Todos">Todas las zonas</option>
              {ZONAS.map(z => <option key={z}>{z}</option>)}
            </select>
          </div>
          <div style={{ flex:1, minWidth:160 }}>
            <label style={{ fontSize:11, fontWeight:700, color:'#4A6741', textTransform:'uppercase', letterSpacing:.5, display:'block', marginBottom:6 }}>Disponibilidad</label>
            <select value={disp} onChange={e=>setDisp(e.target.value)} style={{ width:'100%', padding:'9px 12px', borderRadius:8, border:'1.5px solid #D0DCC8', fontSize:13, outline:'none', color:'#0A1628' }}>
              {['Cualquiera','Mañana','Tarde','Noche'].map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <button onClick={() => { setModo('Ambos'); setZona('Todos'); setDisp('Cualquiera') }} style={{ padding:'9px 16px', borderRadius:8, background:'#F5F7F2', color:'#8AAA82', fontSize:13, border:'1px solid #D0DCC8' }}>
            Limpiar
          </button>
        </div>

        <p style={{ fontSize:12, color:'#8AAA82', marginBottom:16 }}>{filtered.length} jugadores encontrados</p>

        {/* Players grid */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:16 }}>
          {filtered.map(j => {
            const c = compat(j)
            return (
              <div key={j.id} style={{ background:'#fff', borderRadius:16, padding:'20px', boxShadow:'0 2px 10px rgba(10,22,40,.06)', border:'1px solid #E8EDE2', transition:'all .2s' }}
                onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 8px 28px rgba(10,22,40,.1)' }}
                onMouseLeave={e=>{ e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='0 2px 10px rgba(10,22,40,.06)' }}>
                {/* Header */}
                <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14 }}>
                  <div style={{ width:48, height:48, borderRadius:'50%', background:`linear-gradient(135deg,${j.color},#5DB827)`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, fontWeight:800, color:'#fff', flexShrink:0 }}>{j.avatar}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:15, fontWeight:700, color:'#0A1628' }}>{j.nombre}</div>
                    <div style={{ fontSize:12, color:'#8AAA82', marginTop:1 }}>📍 {j.zona}</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:12, fontWeight:700, padding:'3px 10px', borderRadius:99, background: c>=85?'rgba(0,135,61,.1)':c>=70?'rgba(93,184,39,.1)':'rgba(240,165,0,.1)', color: c>=85?'#00873D':c>=70?'#5DB827':'#C9951A' }}>
                      {c}% match
                    </div>
                  </div>
                </div>

                {/* Badges */}
                <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:14 }}>
                  <span style={{ fontSize:11, padding:'3px 10px', borderRadius:99, background:'rgba(10,22,40,.06)', color:'#0A1628', fontWeight:700 }}>Nivel {j.nivel}</span>
                  <span style={{ fontSize:11, padding:'3px 10px', borderRadius:99, background: j.modo==='Competitivo'?'rgba(0,135,61,.1)':j.modo==='Recreativo'?'rgba(240,165,0,.1)':'rgba(10,22,40,.06)', color: j.modo==='Competitivo'?'#00873D':j.modo==='Recreativo'?'#C9951A':'#0A1628', fontWeight:600 }}>
                    {j.modo==='Competitivo'?'🏆':j.modo==='Recreativo'?'🎉':'⚡'} {j.modo}
                  </span>
                  <span style={{ fontSize:11, padding:'3px 10px', borderRadius:99, background:'#F5F7F2', color:'#8AAA82' }}>ELO {j.elo}</span>
                </div>

                {/* Stats */}
                <div style={{ display:'flex', gap:0, background:'#F5F7F2', borderRadius:10, overflow:'hidden', marginBottom:14 }}>
                  {[['Win rate',`${j.winrate}%`],['Partidos',j.partidos],['Racha',`${j.racha}🔥`]].map(([l,v]) => (
                    <div key={l} style={{ flex:1, padding:'10px 8px', textAlign:'center', borderRight:'1px solid #E8EDE2' }}>
                      <div style={{ fontSize:14, fontWeight:800, color:'#0A1628' }}>{v}</div>
                      <div style={{ fontSize:10, color:'#8AAA82', marginTop:1 }}>{l}</div>
                    </div>
                  ))}
                </div>

                <div style={{ fontSize:11, color:'#8AAA82', marginBottom:14 }}>
                  🕒 Disponible: {j.disponibilidad.join(' · ')}
                </div>

                {/* Actions */}
                <div style={{ display:'flex', gap:8 }}>
                  <button onClick={() => setInvite(j)} style={{ flex:1, padding:'10px', borderRadius:9, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', fontSize:13, fontWeight:700 }}>
                    Invitar a jugar
                  </button>
                  <button style={{ padding:'10px 14px', borderRadius:9, background:'#F5F7F2', color:'#4A6741', fontSize:13, border:'1px solid #D0DCC8' }}>
                    Ver perfil
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign:'center', padding:'64px 0', color:'#8AAA82' }}>
            <div style={{ fontSize:40, marginBottom:12 }}>🎾</div>
            <p style={{ fontSize:16 }}>No encontramos jugadores con esos filtros.</p>
            <button onClick={() => { setModo('Ambos'); setZona('Todos'); setDisp('Cualquiera') }} style={{ marginTop:12, background:'none', color:'#00873D', fontSize:14, fontWeight:600 }}>Limpiar filtros</button>
          </div>
        )}
      </div>
    </div>
  )
}
