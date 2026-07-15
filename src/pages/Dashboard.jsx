import React from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../App.jsx'
import { JUGADORES, OPEN_MATCHES, TORNEOS } from '../lib/data.js'

export default function Dashboard() {
  const { user } = useAuth()
  const nav = useNavigate()

  return (
    <div style={{ minHeight:'100vh', background:'#F5F7F2' }}>
      <Navbar />
      <div style={{ maxWidth:1060, margin:'0 auto', padding:'76px 20px 48px' }}>
        {/* Header */}
        <div style={{ marginBottom:24 }}>
          <p style={{ fontSize:13, color:'#8AAA82' }}>{new Date().toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'})}</p>
          <h1 style={{ fontFamily:'var(--font-d)', fontSize:'clamp(22px,4vw,34px)', color:'#0A1628', marginTop:2 }}>
            Hola, <span style={{ fontStyle:'italic', color:'#00873D' }}>{user?.nombre?.split(' ')[0]||'Jugador'}</span> 🎾
          </h1>
        </div>

        {/* Player card + stats */}
        <div style={{ display:'grid', gridTemplateColumns:'260px 1fr', gap:18, marginBottom:20 }}>
          {/* Card */}
          <div style={{ background:'linear-gradient(135deg,#0A1628,#0D2210)', borderRadius:18, padding:'22px', boxShadow:'0 8px 28px rgba(10,22,40,.2)', position:'relative', overflow:'hidden' }}>
            <div style={{ position:'absolute', bottom:-24, right:-24, width:110, height:110, borderRadius:'50%', background:'rgba(0,135,61,.08)' }} />
            <div style={{ width:52, height:52, borderRadius:'50%', background:'linear-gradient(135deg,#00873D,#5DB827)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, fontWeight:800, color:'#fff', marginBottom:14, border:'2px solid rgba(255,255,255,.15)' }}>
              {user?.nombre?.charAt(0)||'D'}
            </div>
            <div style={{ fontSize:16, fontWeight:700, color:'#fff', marginBottom:2 }}>{user?.nombre||'Diego A.'}</div>
            <div style={{ fontSize:12, color:'rgba(255,255,255,.45)', marginBottom:14 }}>{user?.zona||'Zona Diamante'}</div>
            <div style={{ display:'flex', gap:6, marginBottom:14 }}>
              <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:99, background:'rgba(0,135,61,.2)', color:'#5DB827' }}>
                Nivel {user?.nivel||4.0}
              </span>
              <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:99, background:'rgba(255,255,255,.1)', color:'rgba(255,255,255,.7)' }}>
                {user?.modo||'Ambos'}
              </span>
            </div>
            <div style={{ display:'flex', gap:20 }}>
              <div><div style={{ fontSize:10, color:'rgba(255,255,255,.4)', marginBottom:2 }}>ELO</div><div style={{ fontSize:24, fontWeight:800, color:'#5DB827', fontFamily:'var(--font-d)' }}>{user?.elo||1290}</div></div>
              <div><div style={{ fontSize:10, color:'rgba(255,255,255,.4)', marginBottom:2 }}>Win Rate</div><div style={{ fontSize:24, fontWeight:800, color:'#fff', fontFamily:'var(--font-d)' }}>{user?.winrate||70}%</div></div>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14 }}>
            {[
              { l:'Partidos jugados', v:user?.partidos||50, ic:'🎾', c:'#00873D' },
              { l:'Victorias', v:user?.wins||35, ic:'🏆', c:'#F0A500' },
              { l:'Racha actual', v:`${user?.racha||3} victorias`, ic:'🔥', c:'#E74C3C' },
            ].map(s => (
              <div key={s.l} style={{ background:'#fff', borderRadius:14, padding:'18px', boxShadow:'0 2px 10px rgba(10,22,40,.05)' }}>
                <div style={{ fontSize:22, marginBottom:6 }}>{s.ic}</div>
                <div style={{ fontSize:24, fontWeight:800, color:s.c, fontFamily:'var(--font-d)' }}>{s.v}</div>
                <div style={{ fontSize:12, color:'#8AAA82', marginTop:2 }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:20 }}>
          {[
            { label:'Buscar partner', icon:'🎯', to:'/match', color:'#00873D' },
            { label:'Reservar cancha', icon:'🏟️', to:'/canchas', color:'#0A7E8C' },
            { label:'Ver ranking', icon:'🏆', to:'/ranking', color:'#F0A500' },
            { label:'Open Match', icon:'⚡', to:'/open-match', color:'#E74C3C' },
          ].map(a => (
            <button key={a.label} onClick={() => nav(a.to)} style={{ background:'#fff', borderRadius:13, padding:'18px 12px', boxShadow:'0 2px 10px rgba(10,22,40,.05)', border:`2px solid transparent`, transition:'all .2s', cursor:'pointer' }}
              onMouseEnter={e=>{ e.currentTarget.style.borderColor=a.color; e.currentTarget.style.transform='translateY(-2px)' }}
              onMouseLeave={e=>{ e.currentTarget.style.borderColor='transparent'; e.currentTarget.style.transform='none' }}>
              <div style={{ fontSize:26, marginBottom:8 }}>{a.icon}</div>
              <div style={{ fontSize:12, fontWeight:700, color:'#0A1628' }}>{a.label}</div>
            </button>
          ))}
        </div>

        {/* Open matches + Torneos */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:18 }}>
          {/* Open Matches */}
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
              <h2 style={{ fontSize:16, fontWeight:700, color:'#0A1628' }}>Open Matches disponibles</h2>
              <button onClick={() => nav('/open-match')} style={{ background:'none', color:'#00873D', fontSize:13, fontWeight:600 }}>Ver todos →</button>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {OPEN_MATCHES.slice(0,3).map(m => (
                <div key={m.id} style={{ background:'#fff', borderRadius:13, padding:'14px 16px', boxShadow:'0 2px 8px rgba(10,22,40,.05)', display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:700, color:'#0A1628', marginBottom:2 }}>{m.organizador}</div>
                    <div style={{ fontSize:11, color:'#8AAA82' }}>{m.club} · {m.hora} · {m.fecha}</div>
                    <div style={{ display:'flex', gap:6, marginTop:6 }}>
                      <span style={{ fontSize:10, padding:'2px 8px', borderRadius:99, background:'#F5F7F2', color:'#4A6741', fontWeight:600 }}>Nivel {m.nivel}</span>
                      <span style={{ fontSize:10, padding:'2px 8px', borderRadius:99, background: m.modo==='Competitivo'?'rgba(0,135,61,.1)':'rgba(240,165,0,.1)', color: m.modo==='Competitivo'?'#00873D':'#C9951A', fontWeight:600 }}>{m.modo}</span>
                    </div>
                  </div>
                  <div style={{ textAlign:'right', flexShrink:0 }}>
                    <div style={{ fontSize:14, fontWeight:800, color:'#00873D', marginBottom:4 }}>${m.costo_pp}/pp</div>
                    <div style={{ fontSize:11, color:'#E74C3C', fontWeight:600 }}>{m.spots} spot{m.spots>1?'s':''} libre{m.spots>1?'s':''}</div>
                    <button onClick={() => nav('/open-match')} style={{ marginTop:6, padding:'5px 12px', borderRadius:7, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', fontSize:11, fontWeight:700 }}>Unirme</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Torneos */}
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
              <h2 style={{ fontSize:16, fontWeight:700, color:'#0A1628' }}>Próximos torneos</h2>
              <button onClick={() => nav('/torneos')} style={{ background:'none', color:'#00873D', fontSize:13, fontWeight:600 }}>Ver todos →</button>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {TORNEOS.slice(0,3).map(t => (
                <div key={t.id} style={{ background:'#fff', borderRadius:13, padding:'14px 16px', boxShadow:'0 2px 8px rgba(10,22,40,.05)', borderLeft:`4px solid ${t.color}` }}>
                  <div style={{ fontSize:13, fontWeight:700, color:'#0A1628', marginBottom:2 }}>{t.nombre}</div>
                  <div style={{ fontSize:11, color:'#8AAA82', marginBottom:6 }}>{t.fecha} · {t.club}</div>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <div style={{ display:'flex', gap:6 }}>
                      <span style={{ fontSize:10, padding:'2px 8px', borderRadius:99, background:'#F5F7F2', color:'#4A6741', fontWeight:600 }}>{t.formato}</span>
                      <span style={{ fontSize:10, padding:'2px 8px', borderRadius:99, background:'#F5F7F2', color:'#4A6741', fontWeight:600 }}>Nivel {t.nivel}</span>
                    </div>
                    <div style={{ fontSize:12, fontWeight:700, color:t.color }}>${t.inscripcion}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <style>{`@media(max-width:768px){div[style*="260px 1fr"]{grid-template-columns:1fr!important}div[style*="repeat(4,1fr)"]{grid-template-columns:1fr 1fr!important}div[style*="grid-template-columns: 1fr 1fr"]:last-child{grid-template-columns:1fr!important}div[style*="repeat(3,1fr)"]{grid-template-columns:1fr 1fr!important}}`}</style>
    </div>
  )
}
