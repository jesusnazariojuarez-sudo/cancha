import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../App.jsx'

export default function Login() {
  const { setUser } = useAuth()
  const nav = useNavigate()
  const [form, setForm] = useState({ email:'', password:'' })
  const [loading, setLoading] = useState(false)

  const handle = async e => {
    e.preventDefault()
    setLoading(true)
    await new Promise(r => setTimeout(r, 900))
    setUser({ nombre:'Diego A.', email:form.email, nivel:4.0, elo:1290, modo:'Ambos', zona:'Zona Diamante', wins:35, losses:15, winrate:70, partidos:50, racha:3 })
    nav('/dashboard')
  }

  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(155deg,#071220,#0A1628)', display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
      <div style={{ width:'100%', maxWidth:400 }}>
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <button onClick={() => nav('/')} style={{ background:'none', fontSize:24, fontWeight:800, color:'#fff' }}>Cancha<span style={{ color:'#5DB827' }}>.</span></button>
          <p style={{ color:'rgba(255,255,255,.45)', fontSize:13, marginTop:5 }}>Bienvenido de regreso</p>
        </div>
        <div style={{ background:'#fff', borderRadius:20, padding:'32px 28px', boxShadow:'0 24px 64px rgba(0,0,0,.25)' }}>
          <h2 style={{ fontSize:19, fontWeight:700, color:'#0A1628', marginBottom:20 }}>Entrar a tu cuenta</h2>
          <form onSubmit={handle} style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {[['email','Correo','tu@correo.com'],['password','Contraseña','••••••••']].map(([k,l,ph]) => (
              <div key={k}>
                <label style={{ fontSize:12, fontWeight:600, color:'#4A6741', display:'block', marginBottom:5 }}>{l}</label>
                <input type={k==='password'?'password':'email'} placeholder={ph} value={form[k]} onChange={e => setForm(p=>({...p,[k]:e.target.value}))}
                  style={{ width:'100%', padding:'11px 13px', borderRadius:9, border:'1.5px solid #D0DCC8', fontSize:14, outline:'none', color:'#0A1628' }}
                  onFocus={e=>e.target.style.borderColor='#00873D'} onBlur={e=>e.target.style.borderColor='#D0DCC8'} />
              </div>
            ))}
            <button type="submit" disabled={loading} style={{ padding:'12px', borderRadius:10, fontSize:14, fontWeight:700, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', marginTop:4, opacity:loading?.8:1 }}>
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
          <p style={{ textAlign:'center', fontSize:13, color:'#8AAA82', marginTop:16 }}>
            ¿No tienes cuenta? <Link to="/registro" style={{ color:'#00873D', fontWeight:700 }}>Créala gratis</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
