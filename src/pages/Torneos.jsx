import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../App.jsx'
import { TORNEOS, OPEN_MATCHES, JUGADORES, INSIGNIAS, PARTIDOS_RECIENTES } from '../lib/data.js'

// ─── TORNEOS ────────────────────────────────────────────────
export function Torneos() {
  const nav = useNavigate()
  const [showCreate, setShowCreate] = useState(false)
  const [inscrito, setInscrito] = useState(null)

  return (
    <div style={{ minHeight:'100vh', background:'#F5F7F2' }}>
      <Navbar />
      {inscrito && (
        <div onClick={() => setInscrito(null)} style={{ position:'fixed', inset:0, background:'rgba(10,22,40,.85)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
          <div onClick={e=>e.stopPropagation()} style={{ background:'#fff', borderRadius:22, padding:'32px 28px', maxWidth:360, width:'100%', textAlign:'center' }}>
            <div style={{ fontSize:52, marginBottom:16 }}>🏆</div>
            <h3 style={{ fontSize:18, fontWeight:700, color:'#0A1628', marginBottom:8 }}>¡Inscripción confirmada!</h3>
            <p style={{ fontSize:14, color:'#8AAA82', marginBottom:6 }}>{inscrito.nombre}</p>
            <p style={{ fontSize:14, color:'#00873D', fontWeight:600, marginBottom:8 }}>{inscrito.fecha} · {inscrito.club}</p>
            <p style={{ fontSize:13, color:'#8AAA82', marginBottom:22 }}>Recibirás los detalles del bracket por correo. ¡A entrenar! 💪</p>
            <button onClick={() => setInscrito(null)} style={{ padding:'11px 24px', borderRadius:10, background:'#0A1628', color:'#fff', fontSize:14, fontWeight:600 }}>Listo</button>
          </div>
        </div>
      )}

      <div style={{ maxWidth:900, margin:'0 auto', padding:'76px 20px 48px' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:24, flexWrap:'wrap', gap:12 }}>
          <div>
            <h1 style={{ fontFamily:'var(--font-d)', fontSize:'clamp(22px,4vw,34px)', color:'#0A1628', marginBottom:5 }}>Torneos y Ligas</h1>
            <p style={{ fontSize:14, color:'#8AAA82' }}>Bracket automático · Resultados en tiempo real</p>
          </div>
          <button onClick={() => setShowCreate(true)} style={{ padding:'10px 20px', borderRadius:9, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', fontSize:13, fontWeight:700, boxShadow:'0 2px 10px rgba(0,135,61,.3)' }}>
            + Crear torneo
          </button>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {TORNEOS.map(t => (
            <div key={t.id} style={{ background:'#fff', borderRadius:16, padding:'22px', boxShadow:'0 2px 10px rgba(10,22,40,.05)', borderLeft:`5px solid ${t.color}` }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr auto', gap:16, alignItems:'start' }}>
                <div>
                  <div style={{ display:'flex', gap:8, marginBottom:8, flexWrap:'wrap' }}>
                    <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:99, background:`${t.color}18`, color:t.color }}>{t.formato}</span>
                    <span style={{ fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:99, background:'#F5F7F2', color:'#4A6741' }}>Nivel {t.nivel}</span>
                  </div>
                  <h3 style={{ fontSize:17, fontWeight:700, color:'#0A1628', marginBottom:5 }}>{t.nombre}</h3>
                  <p style={{ fontSize:13, color:'#8AAA82', marginBottom:10 }}>📅 {t.fecha} · 📍 {t.club}</p>
                  <div style={{ display:'flex', gap:20, flexWrap:'wrap' }}>
                    <div><div style={{ fontSize:10, color:'#8AAA82', textTransform:'uppercase', letterSpacing:.5 }}>Inscripción</div><div style={{ fontSize:15, fontWeight:700, color:t.color }}>${t.inscripcion} MXN</div></div>
                    <div><div style={{ fontSize:10, color:'#8AAA82', textTransform:'uppercase', letterSpacing:.5 }}>Premio</div><div style={{ fontSize:15, fontWeight:700, color:'#0A1628' }}>{t.premio}</div></div>
                    <div><div style={{ fontSize:10, color:'#8AAA82', textTransform:'uppercase', letterSpacing:.5 }}>Spots</div><div style={{ fontSize:15, fontWeight:700, color: t.inscritos/t.spots>.8?'#E74C3C':'#00873D' }}>{t.inscritos}/{t.spots}</div></div>
                  </div>
                  {/* Progress bar */}
                  <div style={{ marginTop:12, height:4, borderRadius:99, background:'#F5F7F2', overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${(t.inscritos/t.spots)*100}%`, background:`linear-gradient(90deg,${t.color},${t.color}88)`, borderRadius:99, transition:'width .5s' }} />
                  </div>
                  <p style={{ fontSize:11, color:'#8AAA82', marginTop:4 }}>{t.spots-t.inscritos} lugares disponibles</p>
                </div>
                <button onClick={() => setInscrito(t)} style={{ padding:'11px 22px', borderRadius:10, background:`linear-gradient(135deg,${t.color},${t.color}bb)`, color:'#fff', fontSize:13, fontWeight:700, boxShadow:`0 2px 10px ${t.color}40`, whiteSpace:'nowrap' }}>
                  Inscribirme ${t.inscripcion}
                </button>
              </div>
            </div>
          ))}
        </div>

        {showCreate && (
          <div onClick={() => setShowCreate(false)} style={{ position:'fixed', inset:0, background:'rgba(10,22,40,.85)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
            <div onClick={e=>e.stopPropagation()} style={{ background:'#fff', borderRadius:22, padding:'28px', maxWidth:460, width:'100%', maxHeight:'90vh', overflowY:'auto' }}>
              <h3 style={{ fontSize:18, fontWeight:700, color:'#0A1628', marginBottom:20 }}>Crear torneo</h3>
              <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                {[['Nombre del torneo','Copa Diamante Agosto'],['Fecha',''],['Cancha / Club','']].map(([l,ph]) => (
                  <div key={l}><label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:5 }}>{l}</label>
                    <input type={l==='Fecha'?'date':'text'} placeholder={ph} style={{ width:'100%', padding:'10px 13px', borderRadius:9, border:'1.5px solid #D0DCC8', fontSize:14, outline:'none', color:'#0A1628' }} /></div>
                ))}
                <div><label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:5 }}>Formato</label>
                  <select style={{ width:'100%', padding:'10px 13px', borderRadius:9, border:'1.5px solid #D0DCC8', fontSize:14, outline:'none', color:'#0A1628' }}>
                    {['Eliminación directa','Round Robin','Americano'].map(f => <option key={f}>{f}</option>)}
                  </select></div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                  <div><label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:5 }}>Máx. jugadores</label>
                    <select style={{ width:'100%', padding:'10px 13px', borderRadius:9, border:'1.5px solid #D0DCC8', fontSize:14, outline:'none', color:'#0A1628' }}>
                      {['8','16','24','32'].map(n => <option key={n}>{n}</option>)}
                    </select></div>
                  <div><label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:5 }}>Inscripción ($MXN)</label>
                    <input type="number" placeholder="200" style={{ width:'100%', padding:'10px 13px', borderRadius:9, border:'1.5px solid #D0DCC8', fontSize:14, outline:'none', color:'#0A1628' }} /></div>
                </div>
                <div style={{ display:'flex', gap:10, marginTop:4 }}>
                  <button onClick={() => setShowCreate(false)} style={{ flex:1, padding:'12px', borderRadius:10, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', fontSize:14, fontWeight:700 }}>Crear torneo 🏆</button>
                  <button onClick={() => setShowCreate(false)} style={{ padding:'12px 18px', borderRadius:10, background:'#F5F7F2', color:'#8AAA82', fontSize:14, border:'1px solid #D0DCC8' }}>Cancelar</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── OPEN MATCH ─────────────────────────────────────────────
export function OpenMatch() {
  const [joined, setJoined] = useState(null)
  const [showCreate, setShowCreate] = useState(false)

  return (
    <div style={{ minHeight:'100vh', background:'#F5F7F2' }}>
      <Navbar />
      {joined && (
        <div onClick={() => setJoined(null)} style={{ position:'fixed', inset:0, background:'rgba(10,22,40,.85)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
          <div onClick={e=>e.stopPropagation()} style={{ background:'#fff', borderRadius:22, padding:'32px 28px', maxWidth:360, width:'100%', textAlign:'center' }}>
            <div style={{ fontSize:52, marginBottom:16 }}>⚡</div>
            <h3 style={{ fontSize:18, fontWeight:700, color:'#0A1628', marginBottom:8 }}>¡Te uniste al Open Match!</h3>
            <p style={{ fontSize:14, color:'#8AAA82', marginBottom:4 }}>{joined.club} · {joined.hora} · {joined.fecha}</p>
            <p style={{ fontSize:15, fontWeight:700, color:'#00873D', marginBottom:4 }}>Tu costo: ${joined.costo_pp} MXN</p>
            <p style={{ fontSize:12, color:'#8AAA82', marginBottom:22 }}>El organizador te confirma cuando el partido esté completo.</p>
            <button onClick={() => setJoined(null)} style={{ padding:'11px 24px', borderRadius:10, background:'#0A1628', color:'#fff', fontSize:14, fontWeight:600 }}>Perfecto</button>
          </div>
        </div>
      )}

      <div style={{ maxWidth:860, margin:'0 auto', padding:'76px 20px 48px' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:24, flexWrap:'wrap', gap:12 }}>
          <div>
            <h1 style={{ fontFamily:'var(--font-d)', fontSize:'clamp(22px,4vw,34px)', color:'#0A1628', marginBottom:5 }}>Open Match</h1>
            <p style={{ fontSize:14, color:'#8AAA82' }}>Únete a un partido o publica el tuyo — el costo se divide automáticamente</p>
          </div>
          <button onClick={() => setShowCreate(true)} style={{ padding:'10px 20px', borderRadius:9, background:'linear-gradient(135deg,#E74C3C,#C0392B)', color:'#fff', fontSize:13, fontWeight:700, boxShadow:'0 2px 10px rgba(231,76,60,.3)' }}>
            ⚡ Publicar Open Match
          </button>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {OPEN_MATCHES.map(m => (
            <div key={m.id} style={{ background:'#fff', borderRadius:15, padding:'20px', boxShadow:'0 2px 10px rgba(10,22,40,.05)', display:'flex', alignItems:'center', gap:16, flexWrap:'wrap' }}>
              <div style={{ flex:1, minWidth:240 }}>
                <div style={{ display:'flex', gap:7, marginBottom:8, flexWrap:'wrap' }}>
                  <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:99, background: m.modo==='Competitivo'?'rgba(0,135,61,.1)':'rgba(240,165,0,.1)', color: m.modo==='Competitivo'?'#00873D':'#C9951A' }}>
                    {m.modo==='Competitivo'?'🏆':'🎉'} {m.modo}
                  </span>
                  <span style={{ fontSize:11, fontWeight:600, padding:'3px 10px', borderRadius:99, background:'#F5F7F2', color:'#4A6741' }}>Nivel {m.nivel}</span>
                </div>
                <div style={{ fontSize:15, fontWeight:700, color:'#0A1628', marginBottom:3 }}>
                  Organiza: <span style={{ color:'#00873D' }}>{m.organizador}</span>
                </div>
                <div style={{ fontSize:13, color:'#8AAA82', marginBottom:8 }}>
                  📍 {m.club} · ⏰ {m.hora} · {m.fecha}
                </div>
                <div style={{ display:'flex', gap:16, flexWrap:'wrap' }}>
                  <div style={{ fontSize:12, color:'#E74C3C', fontWeight:700 }}>
                    ⚡ {m.spots} spot{m.spots>1?'s':''} libre{m.spots>1?'s':''}
                  </div>
                  <div style={{ fontSize:12, color:'#00873D', fontWeight:700 }}>
                    ${m.costo_pp} MXN / jugador
                  </div>
                </div>
              </div>
              <button onClick={() => setJoined(m)} style={{ padding:'11px 24px', borderRadius:10, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', fontSize:13, fontWeight:700, boxShadow:'0 2px 10px rgba(0,135,61,.3)', flexShrink:0 }}>
                Unirme →
              </button>
            </div>
          ))}
        </div>

        {showCreate && (
          <div onClick={() => setShowCreate(false)} style={{ position:'fixed', inset:0, background:'rgba(10,22,40,.85)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
            <div onClick={e=>e.stopPropagation()} style={{ background:'#fff', borderRadius:22, padding:'28px', maxWidth:420, width:'100%' }}>
              <h3 style={{ fontSize:18, fontWeight:700, color:'#0A1628', marginBottom:18 }}>Publicar Open Match</h3>
              <div style={{ display:'flex', flexDirection:'column', gap:13 }}>
                {[['Club / Cancha','Ej: Club Pádel Diamante'],['Hora del partido',''],['Nivel de juego','Ej: 3.5–4.5']].map(([l,ph]) => (
                  <div key={l}><label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:5 }}>{l}</label>
                    <input type={l==='Hora'?'time':'text'} placeholder={ph} style={{ width:'100%', padding:'10px 13px', borderRadius:9, border:'1.5px solid #D0DCC8', fontSize:14, outline:'none', color:'#0A1628' }} /></div>
                ))}
                <div><label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:5 }}>Spots necesarios</label>
                  <div style={{ display:'flex', gap:8 }}>
                    {[1,2,3].map(n => <button key={n} type="button" style={{ flex:1, padding:'10px', borderRadius:9, fontSize:14, fontWeight:700, background:'#F5F7F2', color:'#4A6741', border:'1px solid #D0DCC8' }}>{n}</button>)}
                  </div></div>
                <div style={{ display:'flex', gap:10, marginTop:4 }}>
                  <button onClick={() => setShowCreate(false)} style={{ flex:1, padding:'12px', borderRadius:10, background:'linear-gradient(135deg,#E74C3C,#C0392B)', color:'#fff', fontSize:14, fontWeight:700 }}>⚡ Publicar</button>
                  <button onClick={() => setShowCreate(false)} style={{ padding:'12px 16px', borderRadius:10, background:'#F5F7F2', color:'#8AAA82', fontSize:13, border:'1px solid #D0DCC8' }}>Cancelar</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── REGISTRAR RESULTADO ─────────────────────────────────────
export function RegistrarResultado() {
  const nav = useNavigate()
  const [rival, setRival] = useState('')
  const [sets, setSets] = useState([{a:'',b:''},{a:'',b:''}])
  const [done, setDone] = useState(false)
  const [eloChange] = useState(18)

  const updateSet = (i,side,v) => {
    const s = [...sets]
    s[i][side] = v
    setSets(s)
  }

  return (
    <div style={{ minHeight:'100vh', background:'#F5F7F2' }}>
      <Navbar />
      <div style={{ maxWidth:560, margin:'0 auto', padding:'76px 20px 48px' }}>
        <button onClick={() => nav('/ranking')} style={{ background:'none', color:'#00873D', fontSize:13, fontWeight:600, marginBottom:18, display:'flex', alignItems:'center', gap:5 }}>← Volver al ranking</button>
        <h1 style={{ fontFamily:'var(--font-d)', fontSize:28, color:'#0A1628', marginBottom:6 }}>Registrar resultado</h1>
        <p style={{ fontSize:14, color:'#8AAA82', marginBottom:24 }}>El ELO de ambos jugadores se actualiza automáticamente.</p>

        {!done ? (
          <div style={{ background:'#fff', borderRadius:18, padding:'28px', boxShadow:'0 4px 18px rgba(10,22,40,.07)' }}>
            <div style={{ marginBottom:18 }}>
              <label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:8 }}>Rival</label>
              <select value={rival} onChange={e=>setRival(e.target.value)} style={{ width:'100%', padding:'11px 13px', borderRadius:9, border:'1.5px solid #D0DCC8', fontSize:14, outline:'none', color:'#0A1628' }}>
                <option value="">Selecciona tu rival</option>
                {JUGADORES.map(j => <option key={j.id} value={j.nombre}>{j.nombre} (Nivel {j.nivel})</option>)}
              </select>
            </div>
            <div style={{ marginBottom:18 }}>
              <label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:10 }}>Marcador</label>
              {sets.map((s,i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
                  <span style={{ fontSize:12, color:'#8AAA82', minWidth:44 }}>Set {i+1}</span>
                  <input value={s.a} onChange={e=>updateSet(i,'a',e.target.value)} placeholder="0" type="number" min="0" max="7"
                    style={{ width:60, padding:'10px', borderRadius:9, border:'1.5px solid #D0DCC8', fontSize:18, fontWeight:800, textAlign:'center', outline:'none', color:'#00873D' }} />
                  <span style={{ fontSize:16, color:'#D0DCC8', fontWeight:700 }}>—</span>
                  <input value={s.b} onChange={e=>updateSet(i,'b',e.target.value)} placeholder="0" type="number" min="0" max="7"
                    style={{ width:60, padding:'10px', borderRadius:9, border:'1.5px solid #D0DCC8', fontSize:18, fontWeight:800, textAlign:'center', outline:'none', color:'#E74C3C' }} />
                  <span style={{ fontSize:12, color:'#8AAA82' }}>{rival||'Rival'}</span>
                </div>
              ))}
              <button onClick={() => setSets([...sets,{a:'',b:''}])} style={{ background:'none', color:'#00873D', fontSize:13, fontWeight:600, marginTop:4 }}>+ Añadir set 3</button>
            </div>
            <div style={{ marginBottom:18 }}>
              <label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:8 }}>Fecha</label>
              <input type="date" defaultValue={new Date().toISOString().split('T')[0]} style={{ width:'100%', padding:'11px 13px', borderRadius:9, border:'1.5px solid #D0DCC8', fontSize:14, outline:'none', color:'#0A1628' }} />
            </div>
            <button onClick={() => setDone(true)} style={{ width:'100%', padding:'13px', borderRadius:11, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', fontSize:14, fontWeight:700, boxShadow:'0 4px 14px rgba(0,135,61,.35)' }}>
              Registrar resultado ✓
            </button>
          </div>
        ) : (
          <div style={{ background:'#fff', borderRadius:18, padding:'36px 28px', boxShadow:'0 4px 18px rgba(10,22,40,.07)', textAlign:'center' }}>
            <div style={{ fontSize:52, marginBottom:16 }}>🎾</div>
            <h3 style={{ fontSize:20, fontWeight:700, color:'#0A1628', marginBottom:10 }}>¡Resultado registrado!</h3>
            <div style={{ background:'rgba(0,135,61,.08)', border:'1px solid rgba(0,135,61,.2)', borderRadius:12, padding:'18px', marginBottom:20 }}>
              <div style={{ fontSize:13, color:'#4A6741', marginBottom:6 }}>Cambio de ELO</div>
              <div style={{ fontSize:36, fontWeight:800, color:'#00873D', fontFamily:'var(--font-d)' }}>+{eloChange} puntos</div>
              <div style={{ fontSize:14, color:'#8AAA82', marginTop:4 }}>Nuevo ELO: <strong style={{ color:'#0A1628' }}>1,308</strong> · Posición: <strong style={{ color:'#0A1628' }}>#4</strong></div>
            </div>
            <button onClick={() => nav('/ranking')} style={{ padding:'12px 24px', borderRadius:10, background:'#0A1628', color:'#fff', fontSize:14, fontWeight:600 }}>Ver ranking actualizado →</button>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── PERFIL ──────────────────────────────────────────────────
export function Perfil() {
  const { user, setUser } = useAuth()
  const nav = useNavigate()

  return (
    <div style={{ minHeight:'100vh', background:'#F5F7F2' }}>
      <Navbar />
      <div style={{ maxWidth:760, margin:'0 auto', padding:'76px 20px 48px' }}>
        <h1 style={{ fontFamily:'var(--font-d)', fontSize:30, color:'#0A1628', marginBottom:22 }}>Mi perfil</h1>

        {/* Player card */}
        <div style={{ background:'linear-gradient(135deg,#0A1628,#0D2210)', borderRadius:18, padding:'24px', marginBottom:18, display:'flex', alignItems:'center', gap:20, flexWrap:'wrap' }}>
          <div style={{ width:64, height:64, borderRadius:'50%', background:'linear-gradient(135deg,#00873D,#5DB827)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:26, fontWeight:800, color:'#fff', flexShrink:0, border:'3px solid rgba(255,255,255,.15)' }}>
            {user?.nombre?.charAt(0)||'D'}
          </div>
          <div style={{ flex:1 }}>
            <h2 style={{ fontSize:19, fontWeight:800, color:'#fff', marginBottom:3 }}>{user?.nombre||'Diego A.'}</h2>
            <p style={{ fontSize:13, color:'rgba(255,255,255,.45)', marginBottom:8 }}>📍 {user?.zona||'Zona Diamante'} · {user?.modo||'Ambos'}</p>
            <div style={{ display:'flex', gap:8 }}>
              <span style={{ fontSize:11, fontWeight:700, padding:'3px 12px', borderRadius:99, background:'rgba(0,135,61,.2)', color:'#5DB827' }}>Nivel {user?.nivel||4.0}</span>
              <span style={{ fontSize:11, fontWeight:700, padding:'3px 12px', borderRadius:99, background:'rgba(93,184,39,.15)', color:'#5DB827' }}>ELO {user?.elo||1290}</span>
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, textAlign:'center' }}>
            {[['Win Rate',`${user?.winrate||70}%`],['Partidos',user?.partidos||50],['Victorias',user?.wins||35],['Racha',`${user?.racha||3}🔥`]].map(([l,v]) => (
              <div key={l}><div style={{ fontSize:18, fontWeight:800, color:'#5DB827', fontFamily:'var(--font-d)' }}>{v}</div><div style={{ fontSize:10, color:'rgba(255,255,255,.4)' }}>{l}</div></div>
            ))}
          </div>
        </div>

        {/* Insignias */}
        <div style={{ background:'#fff', borderRadius:16, padding:'22px', marginBottom:16, boxShadow:'0 2px 10px rgba(10,22,40,.05)' }}>
          <h3 style={{ fontSize:15, fontWeight:700, color:'#0A1628', marginBottom:16 }}>Insignias y logros</h3>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:10 }}>
            {INSIGNIAS.map(ins => (
              <div key={ins.id} style={{ background: ins.desbloqueada ? '#F5F7F2' : '#FAFAFA', borderRadius:11, padding:'14px', border:`1px solid ${ins.desbloqueada?'#D0DCC8':'#EFEFEF'}`, opacity: ins.desbloqueada ? 1 : .45 }}>
                <div style={{ fontSize:24, marginBottom:6 }}>{ins.emoji}</div>
                <div style={{ fontSize:12, fontWeight:700, color: ins.desbloqueada?'#0A1628':'#8AAA82', marginBottom:2 }}>{ins.nombre}</div>
                <div style={{ fontSize:10, color:'#8AAA82', lineHeight:1.4 }}>{ins.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Historial */}
        <div style={{ background:'#fff', borderRadius:16, padding:'22px', marginBottom:16, boxShadow:'0 2px 10px rgba(10,22,40,.05)' }}>
          <h3 style={{ fontSize:15, fontWeight:700, color:'#0A1628', marginBottom:16 }}>Últimos partidos</h3>
          {PARTIDOS_RECIENTES.map((p,i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'11px 0', borderBottom: i<PARTIDOS_RECIENTES.length-1?'1px solid #F5F7F2':'none' }}>
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <div style={{ width:8, height:8, borderRadius:'50%', background: p.resultado==='Victoria'?'#00873D':'#E74C3C', flexShrink:0 }} />
                <div>
                  <div style={{ fontSize:13, fontWeight:600, color:'#0A1628' }}>vs {p.rival}</div>
                  <div style={{ fontSize:11, color:'#8AAA82' }}>{p.score} · {p.fecha}</div>
                </div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:12, fontWeight:700, color: p.resultado==='Victoria'?'#00873D':'#E74C3C' }}>{p.resultado}</div>
                <div style={{ fontSize:11, fontWeight:600, color: p.elo_change>0?'#00873D':'#E74C3C' }}>{p.elo_change>0?'+':''}{p.elo_change} ELO</div>
              </div>
            </div>
          ))}
        </div>

        <button onClick={() => { setUser(null); nav('/') }} style={{ width:'100%', padding:'12px', borderRadius:10, background:'#FDF0F0', color:'#E74C3C', border:'1px solid #FACACA', fontSize:14, fontWeight:600 }}>
          Cerrar sesión
        </button>
      </div>
    </div>
  )
}
export default Torneos
