import React, { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../App.jsx'
import { signOut } from '../lib/supabase.js'

const NAV = [
  ['/dashboard', 'Inicio'], ['/match', 'Partner Match'],
  ['/canchas', 'Canchas'], ['/ranking', 'Ranking'],
  ['/torneos', 'Torneos'], ['/open-match', 'Open Match'],
]

const linkStyle = {
  minHeight: 36, display: 'inline-flex', alignItems: 'center',
  padding: '5px 10px', borderRadius: 6, fontSize: 12,
}

export default function Navbar({ transparent = false }) {
  const { user, setUser } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const [open, setOpen] = useState(false)
  const [signOutError, setSignOutError] = useState('')

  useEffect(() => {
    setOpen(false)
  }, [loc.pathname])

  const handleSignOut = async () => {
    setSignOutError('')
    const { error } = await signOut()
    if (error) {
      setSignOutError('No pudimos cerrar la sesión. Revisa tu conexión e intenta de nuevo.')
      return
    }
    setUser(null)
    nav('/')
  }

  const isAdmin = user?.role === 'superadmin' || user?.role === 'club_admin'
  const home = user ? '/dashboard' : '/'

  const NavLink = ({ to, children, mobile = false }) => (
    <Link
      to={to}
      aria-current={loc.pathname === to ? 'page' : undefined}
      onClick={() => mobile && setOpen(false)}
      style={mobile ? {
        display: 'flex', width: '100%', minHeight: 46, alignItems: 'center',
        color: loc.pathname === to ? '#7DCB5A' : 'rgba(255,255,255,.88)',
        fontSize: 14, padding: '10px 0', textAlign: 'left',
        borderBottom: '1px solid rgba(255,255,255,.08)',
      } : {
        ...linkStyle,
        color: loc.pathname === to ? '#7DCB5A' : 'rgba(255,255,255,.82)',
        fontWeight: loc.pathname === to ? 700 : 500,
      }}
    >
      {children}
    </Link>
  )

  return (
    <nav aria-label="Navegación principal" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, background: transparent ? 'rgba(6,25,16,.9)' : 'rgba(13,50,33,.98)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,.1)', padding: '0 20px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', minHeight: 58, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link to={home} aria-label="Acancha, ir al inicio" style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44 }}>
          <span aria-hidden="true" style={{ width: 30, height: 30, borderRadius: 9, background: '#00873D', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="19" height="19" viewBox="0 0 64 64" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round">
              <path d="M32 11 L53 53 H11 Z" />
              <path d="M18 41 H46" />
              <path d="M32 11 V53" />
            </svg>
          </span>
          <span style={{ fontSize: 17, fontWeight: 800, color: '#fff', letterSpacing: '.14em' }}>ACANCHA</span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }} className="desk-nav">
          {user && NAV.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
          {!user && <NavLink to="/soporte">Soporte</NavLink>}
          {isAdmin && (
            <NavLink to={user.role === 'superadmin' ? '/admin' : '/admin/club'}>
              {user.role === 'superadmin' ? '⚙ Admin' : '🏟 Mi club'}
            </NavLink>
          )}
          {user ? (
            <>
              <Link to="/perfil" aria-label="Abrir mi perfil" aria-current={loc.pathname === '/perfil' ? 'page' : undefined} style={{ marginLeft: 8, width: 38, height: 38, borderRadius: '50%', background: '#00873D', color: '#fff', fontSize: 12, fontWeight: 800, border: '2px solid rgba(255,255,255,.35)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {user.nombre?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
              </Link>
              <button onClick={handleSignOut} style={{ minHeight: 38, marginLeft: 4, padding: '6px 12px', borderRadius: 7, background: 'rgba(255,255,255,.1)', color: '#fff', fontSize: 12, border: '1px solid rgba(255,255,255,.18)' }}>
                Salir
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Entrar</NavLink>
              <Link to="/registro" style={{ minHeight: 38, marginLeft: 5, padding: '7px 16px', borderRadius: 8, background: '#00873D', color: '#fff', fontSize: 12, fontWeight: 800, display: 'inline-flex', alignItems: 'center' }}>Únete gratis</Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          aria-controls="menu-movil"
          style={{ display: 'none', minWidth: 44, minHeight: 44, background: 'none', color: '#fff', fontSize: 20 }}
          className="ham"
        >
          <span aria-hidden="true">{open ? '✕' : '☰'}</span>
        </button>
      </div>

      {open && (
        <div id="menu-movil" style={{ background: 'rgba(13,50,33,.99)', padding: '8px 20px 20px', borderTop: '1px solid rgba(255,255,255,.08)' }}>
          {user ? (
            <>
              {NAV.map(([to, label]) => <NavLink key={to} to={to} mobile>{label}</NavLink>)}
              <NavLink to="/perfil" mobile>Mi perfil</NavLink>
              <NavLink to="/soporte" mobile>Soporte</NavLink>
              {isAdmin && (
                <NavLink to={user.role === 'superadmin' ? '/admin' : '/admin/club'} mobile>
                  {user.role === 'superadmin' ? 'Panel Admin' : 'Mi club'}
                </NavLink>
              )}
              <button onClick={handleSignOut} style={{ marginTop: 10, width: '100%', minHeight: 46, padding: '11px', borderRadius: 8, background: 'rgba(255,255,255,.1)', color: '#fff', fontSize: 13 }}>Salir</button>
            </>
          ) : (
            <>
              <NavLink to="/soporte" mobile>Soporte</NavLink>
              <NavLink to="/login" mobile>Entrar</NavLink>
              <Link to="/registro" onClick={() => setOpen(false)} style={{ marginTop: 10, width: '100%', minHeight: 46, padding: '12px', borderRadius: 8, background: '#00873D', color: '#fff', fontSize: 14, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Únete gratis</Link>
            </>
          )}
        </div>
      )}

      {signOutError && <div role="alert" style={{ maxWidth: 1100, margin: '0 auto 10px', padding: '8px 10px', borderRadius: 7, background: '#FDF0F0', color: '#A52828', fontSize: 12 }}>{signOutError}</div>}
      <style>{`@media(max-width:768px){.desk-nav{display:none!important}.ham{display:block!important}}`}</style>
    </nav>
  )
}
