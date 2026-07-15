import React from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { RANKING_COMPETITIVO } from '../lib/data.js'

export default function Landing() {
  const nav = useNavigate()
  return (
    <div style={{ background:'#fff', overflowX:'hidden' }}>
      <Navbar transparent />

      {/* HERO */}
      <section style={{ minHeight:'100vh', background:'linear-gradient(155deg,#071220 0%,#0A1628 50%,#0D2210 100%)', display:'flex', alignItems:'center', justifyContent:'center', padding:'100px 20px 80px', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:'12%', right:'-6%', width:380, height:380, borderRadius:'50%', background:'rgba(0,135,61,.07)', pointerEvents:'none' }} />
        <div style={{ position:'absolute', bottom:'8%', left:'-4%', width:250, height:250, borderRadius:'50%', background:'rgba(93,184,39,.05)', pointerEvents:'none' }} />
        <div style={{ textAlign:'center', maxWidth:700, position:'relative', zIndex:1 }}>
          <div className="fade" style={{ display:'inline-flex', alignItems:'center', gap:8, background:'rgba(0,135,61,.15)', border:'1px solid rgba(0,135,61,.3)', borderRadius:99, padding:'5px 16px', marginBottom:24 }}>
            <div style={{ width:6, height:6, borderRadius:'50%', background:'#5DB827', animation:'pulse 2s infinite' }} />
            <span style={{ fontSize:12, color:'#7DCB5A', fontWeight:600 }}>El pádel nació en Acapulco · La plataforma también</span>
          </div>
          <h1 className="fade1" style={{ fontFamily:'var(--font-d)', fontSize:'clamp(36px,6vw,68px)', fontWeight:400, color:'#fff', lineHeight:1.08, marginBottom:22 }}>
            Encuentra tu partner.<br />
            <span style={{ fontStyle:'italic', color:'#5DB827' }}>Domina</span> el ranking.
          </h1>
          <p className="fade2" style={{ fontSize:'clamp(15px,2vw,18px)', color:'rgba(255,255,255,.6)', maxWidth:500, margin:'0 auto 38px', lineHeight:1.7 }}>
            Partner match por nivel, reserva de canchas en tiempo real, ranking ELO y torneos — todo en una sola app para la comunidad de pádel de Acapulco.
          </p>
          <div className="fade3" style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={() => nav('/registro')} style={{ padding:'13px 30px', borderRadius:10, fontSize:15, fontWeight:700, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', boxShadow:'0 4px 20px rgba(0,135,61,.45)' }}>
              Únete gratis
            </button>
            <button onClick={() => nav('/login')} style={{ padding:'13px 26px', borderRadius:10, fontSize:15, fontWeight:500, background:'rgba(255,255,255,.08)', color:'#fff', border:'1px solid rgba(255,255,255,.15)' }}>
              Ya tengo cuenta
            </button>
          </div>

          {/* Stats */}
          <div style={{ marginTop:56, display:'flex', gap:36, justifyContent:'center', flexWrap:'wrap' }}>
            {[['500+','Jugadores activos'],['8','Clubs afiliados'],['120','Partidos esta semana'],['#1','Plataforma en Acapulco']].map(([n,l]) => (
              <div key={l} style={{ textAlign:'center' }}>
                <div style={{ fontSize:26, fontWeight:800, color:'#5DB827', fontFamily:'var(--font-d)' }}>{n}</div>
                <div style={{ fontSize:12, color:'rgba(255,255,255,.4)', marginTop:2 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section style={{ padding:'88px 20px', background:'#F5F7F2' }}>
        <div style={{ maxWidth:1060, margin:'0 auto' }}>
          <div style={{ textAlign:'center', marginBottom:52 }}>
            <span style={{ fontSize:11, fontWeight:700, letterSpacing:2, color:'#00873D', textTransform:'uppercase' }}>Todo en una app</span>
            <h2 style={{ fontFamily:'var(--font-d)', fontSize:'clamp(26px,4vw,42px)', marginTop:10, color:'#0A1628' }}>Tu plataforma completa de pádel</h2>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:20 }}>
            {[
              { emoji:'🎯', titulo:'Partner Match', desc:'Algoritmo que pondera nivel, estilo, zona y disponibilidad. Competitivo o recreativo — tú decides.', color:'#00873D' },
              { emoji:'🏟️', titulo:'Reserva de Canchas', desc:'Todos los clubs en un solo calendario. Precio dinámico: más barato entre semana. 3 clics y listo.', color:'#0A7E8C' },
              { emoji:'🏆', titulo:'Ranking ELO', desc:'Ranking real que sube y baja con cada partido. Liga competitiva y recreativa en paralelo.', color:'#F0A500' },
              { emoji:'📊', titulo:'Scoreboard en Vivo', desc:'Registra el marcador desde la app. El resultado actualiza el ranking automáticamente.', color:'#8E44AD' },
              { emoji:'⚡', titulo:'Open Match', desc:'Publica tu cancha y completa el equipo en minutos. El costo se divide entre todos automáticamente.', color:'#E74C3C' },
              { emoji:'📅', titulo:'Torneos Express', desc:'Crea un torneo en 4 minutos. Bracket automático, notificaciones y resultados en tiempo real.', color:'#2980B9' },
            ].map(f => (
              <div key={f.titulo} style={{ background:'#fff', borderRadius:16, padding:'28px 24px', boxShadow:'0 2px 14px rgba(10,22,40,.06)', position:'relative', overflow:'hidden' }}>
                <div style={{ position:'absolute', top:14, right:18, fontSize:40, opacity:.08 }}>{f.emoji}</div>
                <div style={{ width:42, height:42, borderRadius:11, background:f.color, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, marginBottom:16 }}>{f.emoji}</div>
                <h3 style={{ fontSize:16, fontWeight:700, color:'#0A1628', marginBottom:8 }}>{f.titulo}</h3>
                <p style={{ fontSize:13, color:'#4A6741', lineHeight:1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RANKING PREVIEW */}
      <section style={{ padding:'88px 20px', background:'#0A1628' }}>
        <div style={{ maxWidth:800, margin:'0 auto' }}>
          <div style={{ textAlign:'center', marginBottom:40 }}>
            <span style={{ fontSize:11, fontWeight:700, letterSpacing:2, color:'#5DB827', textTransform:'uppercase' }}>Ranking en vivo</span>
            <h2 style={{ fontFamily:'var(--font-d)', fontSize:'clamp(24px,4vw,38px)', marginTop:10, color:'#fff' }}>Los mejores de Acapulco</h2>
          </div>
          {/* Podium */}
          <div style={{ display:'flex', justifyContent:'center', alignItems:'flex-end', gap:16, marginBottom:32 }}>
            {[RANKING_COMPETITIVO[1], RANKING_COMPETITIVO[0], RANKING_COMPETITIVO[2]].map((j, i) => {
              const heights = [140, 180, 120]
              const medals = ['🥈','🥇','🥉']
              return (
                <div key={j.pos} style={{ textAlign:'center', flex:1, maxWidth:180 }}>
                  <div style={{ fontSize:28, marginBottom:8 }}>{medals[i]}</div>
                  <div style={{ width:52, height:52, borderRadius:'50%', background:`linear-gradient(135deg,#00873D,#5DB827)`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, fontWeight:800, color:'#fff', margin:'0 auto 10px', border:`3px solid ${i===1?'#F0A500':'rgba(255,255,255,.2)'}` }}>
                    {j.nombre.charAt(0)}
                  </div>
                  <div style={{ fontSize:13, fontWeight:700, color:'#fff', marginBottom:3 }}>{j.nombre}</div>
                  <div style={{ fontSize:12, color:'#5DB827', fontWeight:600 }}>ELO {j.elo}</div>
                  <div style={{ height:heights[i], background: i===1 ? 'linear-gradient(180deg,#F0A500,#C9951A)' : 'rgba(255,255,255,.08)', borderRadius:'8px 8px 0 0', marginTop:12, display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <span style={{ fontSize:22, fontWeight:800, color: i===1 ? '#fff' : 'rgba(255,255,255,.5)' }}>#{j.pos}</span>
                  </div>
                </div>
              )
            })}
          </div>
          <div style={{ textAlign:'center' }}>
            <button onClick={() => nav('/registro')} style={{ padding:'12px 28px', borderRadius:9, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', fontSize:14, fontWeight:700, boxShadow:'0 4px 16px rgba(0,135,61,.4)' }}>
              Ver ranking completo →
            </button>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding:'88px 20px', background:'linear-gradient(135deg,#00873D,#0A1628)' }}>
        <div style={{ textAlign:'center', maxWidth:600, margin:'0 auto' }}>
          <h2 style={{ fontFamily:'var(--font-d)', fontSize:'clamp(26px,4vw,44px)', color:'#fff', marginBottom:16 }}>
            El pádel nació aquí.<br />La comunidad también.
          </h2>
          <p style={{ fontSize:16, color:'rgba(255,255,255,.65)', marginBottom:36, lineHeight:1.7 }}>
            Únete a la plataforma de pádel de Acapulco. Gratis para jugadores.
          </p>
          <button onClick={() => nav('/registro')} style={{ padding:'14px 36px', borderRadius:11, fontSize:16, fontWeight:700, background:'#fff', color:'#00873D', boxShadow:'0 4px 20px rgba(0,0,0,.2)' }}>
            Crear mi perfil gratis
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background:'#071220', padding:'40px 20px', color:'rgba(255,255,255,.4)' }}>
        <div style={{ maxWidth:1060, margin:'0 auto', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:16 }}>
          <div>
            <span style={{ color:'#fff', fontWeight:800, fontSize:16 }}>Cancha<span style={{ color:'#5DB827' }}>.</span></span>
            <p style={{ fontSize:12, marginTop:4 }}>La plataforma de pádel de Acapulco · Donde nació el deporte</p>
          </div>
          <div style={{ fontSize:12 }}>
            <p>© 2026 Cancha · Acapulco, Guerrero</p>
            <p style={{ marginTop:3 }}>hola@canchapadel.mx</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
