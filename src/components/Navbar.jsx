import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../App.jsx'

const NAV_LINKS = [
  { to: '/dashboard', label: 'Inicio' },
  { to: '/match', label: 'Partner Match' },
  { to: '/canchas', label: 'Canchas' },
  { to: '/ranking', label: 'Ranking' },
  { to: '/torneos', label: 'Torneos' },
  { to: '/open-match', label: 'Open Match' },
]

export default function Navbar({ transparent = false }) {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  const solid = !transparent || scrolled
  const bg = solid ? 'rgba(10,22,40,.97)' : 'transparent'

  return (
    <nav style={{ position:'fixed', top:0, left:0, right:0, zIndex:100, background:bg, backdropFilter: solid ? 'blur(12px)' : 'none', borderBottom: solid ? '1px solid rgba(255,255,255,.07)' : 'none', transition:'all .3s', padding:'0 20px' }}>
      <div style={{ maxWidth:1100, margin:'0 auto', height:60, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        {/* Logo */}
        <button onClick={() => navigate(user ? '/dashboard' : '/')} style={{ background:'none', display:'flex', alignItems:'center', gap:8 }}>
          <div style={{ width:32, height:32, borderRadius:9, background:'linear-gradient(135deg,#00873D,#00A84D)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:17, fontWeight:800, color:'#fff' }}>C</div>
          <span style={{ fontSize:18, fontWeight:800, color:'#fff', letterSpacing:'.3px' }}>
            Cancha<span style={{ color:'#5DB827' }}>.</span>
          </span>
        </button>

        {/* Desktop */}
        <div style={{ display:'flex', alignItems:'center', gap:2 }} className="desk-nav">
          {user ? (
            <>
              {NAV_LINKS.map(l => (
                <button key={l.to} onClick={() => navigate(l.to)} style={{ background:'none', color: location.pathname===l.to ? '#5DB827' : 'rgba(255,255,255,.75)', fontSize:13, fontWeight: location.pathname===l.to ? 700 : 400, padding:'6px 11px', borderRadius:6, transition:'all .15s' }}>
                  {l.label}
                </button>
              ))}
              <button onClick={() => navigate('/perfil')} style={{ marginLeft:6, width:32, height:32, borderRadius:'50%', background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', fontSize:13, fontWeight:800, border:'2px solid rgba(255,255,255,.2)' }}>
                {user.nombre?.charAt(0) || 'U'}
              </button>
              <button onClick={() => { setUser(null); navigate('/') }} style={{ marginLeft:4, padding:'7px 14px', borderRadius:7, background:'rgba(255,255,255,.08)', color:'rgba(255,255,255,.7)', fontSize:12, border:'1px solid rgba(255,255,255,.12)' }}>
                Salir
              </button>
            </>
          ) : (
            <>
              <button onClick={() => navigate('/login')} style={{ padding:'7px 16px', borderRadius:7, background:'rgba(255,255,255,.08)', color:'#fff', fontSize:13, border:'1px solid rgba(255,255,255,.15)' }}>Entrar</button>
              <button onClick={() => navigate('/registro')} style={{ marginLeft:6, padding:'8px 18px', borderRadius:8, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', fontSize:13, fontWeight:700, boxShadow:'0 2px 10px rgba(0,135,61,.4)' }}>Únete gratis</button>
            </>
          )}
        </div>

        <button onClick={() => setOpen(!open)} style={{ display:'none', background:'none', color:'#fff', fontSize:22 }} className="ham">
          {open ? '✕' : '☰'}
        </button>
      </div>

      {open && (
        <div style={{ background:'rgba(10,22,40,.98)', padding:'12px 20px 20px', borderTop:'1px solid rgba(255,255,255,.07)' }}>
          {user ? (
            <>
              {NAV_LINKS.map(l => (
                <button key={l.to} onClick={() => { navigate(l.to); setOpen(false) }} style={{ display:'block', width:'100%', background:'none', color:'rgba(255,255,255,.8)', fontSize:15, padding:'11px 0', textAlign:'left', borderBottom:'1px solid rgba(255,255,255,.05)' }}>{l.label}</button>
              ))}
              <button onClick={() => { setUser(null); navigate('/'); setOpen(false) }} style={{ marginTop:10, width:'100%', padding:'11px', borderRadius:8, background:'rgba(255,255,255,.08)', color:'rgba(255,255,255,.7)', fontSize:14 }}>Salir</button>
            </>
          ) : (
            <>
              <button onClick={() => { navigate('/login'); setOpen(false) }} style={{ display:'block', width:'100%', background:'none', color:'rgba(255,255,255,.8)', fontSize:15, padding:'12px 0', textAlign:'left' }}>Entrar</button>
              <button onClick={() => { navigate('/registro'); setOpen(false) }} style={{ marginTop:8, width:'100%', padding:'12px', borderRadius:8, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', fontSize:14, fontWeight:700 }}>Únete gratis</button>
            </>
          )}
        </div>
      )}
      <style>{`@media(max-width:768px){.desk-nav{display:none!important}.ham{display:block!important}}`}</style>
    </nav>
  )
}
