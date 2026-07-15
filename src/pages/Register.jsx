import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../App.jsx'
import { ZONAS } from '../lib/data.js'

const NIVELES_OPT = ['1.0','1.5','2.0','2.5','3.0','3.5','4.0','4.5','5.0','5.5','6.0','7.0']
const NIVEL_DESC = { '1.0':'Principiante','1.5':'Principiante','2.0':'Básico','2.5':'Básico','3.0':'Intermedio','3.5':'Intermedio','4.0':'Avanzado','4.5':'Avanzado','5.0':'Competitivo','5.5':'Competitivo','6.0':'Semi-pro','7.0':'Profesional' }

export default function Register() {
  const { setUser } = useAuth()
  const nav = useNavigate()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ nombre:'', email:'', password:'', nivel:'3.5', modo:'Ambos', zona:'Zona Diamante' })
  const [loading, setLoading] = useState(false)
  const set = (k,v) => setForm(p=>({...p,[k]:v}))

  const submit = async e => {
    e.preventDefault()
    if (step === 1) { setStep(2); return }
    setLoading(true)
    await new Promise(r => setTimeout(r, 900))
    setUser({ ...form, elo:1000, wins:0, losses:0, winrate:0, partidos:0, racha:0 })
    nav('/dashboard')
  }

  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(155deg,#071220,#0A1628)', display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
      <div style={{ width:'100%', maxWidth:460 }}>
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <button onClick={() => nav('/')} style={{ background:'none', fontSize:24, fontWeight:800, color:'#fff' }}>Cancha<span style={{ color:'#5DB827' }}>.</span></button>
          <p style={{ color:'rgba(255,255,255,.45)', fontSize:13, marginTop:5 }}>Crea tu perfil de jugador</p>
        </div>

        {/* Steps indicator */}
        <div style={{ display:'flex', gap:8, marginBottom:22 }}>
          {['Tus datos','Tu perfil de juego'].map((s,i) => (
            <div key={s} style={{ flex:1, textAlign:'center' }}>
              <div style={{ height:3, borderRadius:99, background:i<step?'#00873D':'rgba(255,255,255,.12)', marginBottom:5, transition:'background .3s' }} />
              <span style={{ fontSize:11, color:i+1===step?'#5DB827':'rgba(255,255,255,.3)' }}>{s}</span>
            </div>
          ))}
        </div>

        <div style={{ background:'#fff', borderRadius:20, padding:'32px 28px', boxShadow:'0 24px 64px rgba(0,0,0,.25)' }}>
          <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {step === 1 ? (
              <>
                <h2 style={{ fontSize:19, fontWeight:700, color:'#0A1628', marginBottom:4 }}>Tus datos</h2>
                {[['nombre','Nombre completo','Tu nombre'],['email','Correo electrónico','tu@correo.com']].map(([k,l,ph]) => (
                  <div key={k}>
                    <label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:5 }}>{l}</label>
                    <input placeholder={ph} value={form[k]} onChange={e=>set(k,e.target.value)} style={{ width:'100%', padding:'11px 13px', borderRadius:9, border:'1.5px solid #D0DCC8', fontSize:14, outline:'none', color:'#0A1628' }} onFocus={e=>e.target.style.borderColor='#00873D'} onBlur={e=>e.target.style.borderColor='#D0DCC8'} />
                  </div>
                ))}
                <div>
                  <label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:5 }}>Contraseña</label>
                  <input type="password" placeholder="Mínimo 8 caracteres" value={form.password} onChange={e=>set('password',e.target.value)} style={{ width:'100%', padding:'11px 13px', borderRadius:9, border:'1.5px solid #D0DCC8', fontSize:14, outline:'none', color:'#0A1628' }} onFocus={e=>e.target.style.borderColor='#00873D'} onBlur={e=>e.target.style.borderColor='#D0DCC8'} />
                </div>
                <button type="submit" style={{ padding:'12px', borderRadius:10, fontSize:14, fontWeight:700, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', marginTop:4 }}>Continuar →</button>
              </>
            ) : (
              <>
                <h2 style={{ fontSize:19, fontWeight:700, color:'#0A1628', marginBottom:4 }}>Tu perfil de juego</h2>
                {/* Nivel */}
                <div>
                  <label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:8 }}>Nivel de juego</label>
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:6 }}>
                    {NIVELES_OPT.map(n => (
                      <button key={n} type="button" onClick={()=>set('nivel',n)} style={{ padding:'8px 4px', borderRadius:8, fontSize:12, fontWeight:600, background: form.nivel===n ? '#00873D' : '#F5F7F2', color: form.nivel===n ? '#fff' : '#4A6741', border: form.nivel===n ? 'none' : '1px solid #D0DCC8', transition:'all .15s' }}>{n}</button>
                    ))}
                  </div>
                  <p style={{ fontSize:12, color:'#8AAA82', marginTop:6 }}>Nivel seleccionado: <strong style={{ color:'#00873D' }}>{form.nivel} — {NIVEL_DESC[form.nivel]}</strong></p>
                </div>
                {/* Modo */}
                <div>
                  <label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:8 }}>Estilo de juego</label>
                  <div style={{ display:'flex', gap:8 }}>
                    {['Competitivo','Recreativo','Ambos'].map(m => (
                      <button key={m} type="button" onClick={()=>set('modo',m)} style={{ flex:1, padding:'10px 6px', borderRadius:9, fontSize:13, fontWeight:600, background: form.modo===m ? '#0A1628' : '#F5F7F2', color: form.modo===m ? '#fff' : '#4A6741', border: form.modo===m ? 'none' : '1px solid #D0DCC8', transition:'all .15s' }}>
                        {m==='Competitivo'?'🏆':m==='Recreativo'?'🎉':'⚡'} {m}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Zona */}
                <div>
                  <label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:8 }}>Zona de Acapulco</label>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                    {ZONAS.map(z => (
                      <button key={z} type="button" onClick={()=>set('zona',z)} style={{ padding:'10px', borderRadius:9, fontSize:12, fontWeight:500, background: form.zona===z ? '#00873D' : '#F5F7F2', color: form.zona===z ? '#fff' : '#4A6741', border: form.zona===z ? 'none' : '1px solid #D0DCC8', transition:'all .15s' }}>📍 {z}</button>
                    ))}
                  </div>
                </div>
                <button type="submit" disabled={loading} style={{ padding:'12px', borderRadius:10, fontSize:14, fontWeight:700, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', marginTop:4, opacity:loading?.8:1 }}>
                  {loading ? 'Creando perfil...' : 'Crear mi perfil ✓'}
                </button>
                <button type="button" onClick={()=>setStep(1)} style={{ background:'none', color:'#8AAA82', fontSize:13, textAlign:'center' }}>← Regresar</button>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}
