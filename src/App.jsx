import React, { useState, useEffect, createContext, useContext } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { supabase, getProfile, getSession, isSupabaseConfigured } from './lib/supabase.js'

// Pages
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Match from './pages/Match.jsx'
import Canchas from './pages/Canchas.jsx'
import CanchaDetalle from './pages/CanchaDetalle.jsx'
import Ranking from './pages/Ranking.jsx'
import Torneos from './pages/Torneos.jsx'
import OpenMatch from './pages/OpenMatch.jsx'
import Perfil from './pages/Perfil.jsx'
import RegistrarResultado from './pages/RegistrarResultado.jsx'
import SuperAdmin from './pages/admin/SuperAdmin.jsx'
import ClubAdmin from './pages/admin/ClubAdmin.jsx'
import { Privacy, Terms, CommunityRules, Support } from './pages/legal/LegalPages.jsx'
import { DeleteAccount, PasswordRecovery, UpdatePassword } from './pages/legal/AccountPages.jsx'
import NotFound from './pages/legal/NotFound.jsx'

export const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

// ── Guards ──────────────────────────────────────────────────
function Private({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Loader />
  return user ? children : <Navigate to="/login" replace />
}

function AdminGuard({ children, role }) {
  const { user, loading } = useAuth()
  if (loading) return <Loader />
  if (!user) return <Navigate to="/login" replace />
  if (role === 'superadmin' && user.role !== 'superadmin') return <Navigate to="/dashboard" replace />
  if (role === 'club_admin' && !['club_admin','superadmin'].includes(user.role)) return <Navigate to="/dashboard" replace />
  return children
}

// index.html declara una canónica fija en la portada. Como la SPA nunca recarga
// el documento, toda ruta profunda se anunciaba a los buscadores como duplicado
// de la portada. Aquí se reescribe en cada navegación.
function CanonicalUrl() {
  const { pathname } = useLocation()
  useEffect(() => {
    const base = (import.meta.env.VITE_APP_URL?.trim() || window.location.origin).replace(/\/+$/, '')
    let link = document.head.querySelector('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'canonical'
      document.head.appendChild(link)
    }
    // Sin query ni fragmento: son variantes de la misma página, no páginas nuevas.
    link.setAttribute('href', `${base}${pathname}`)
  }, [pathname])
  return null
}

function Loader() {
  return (
    <div role="status" aria-live="polite" aria-label="Cargando Acancha" style={{ minHeight: '100vh', background: '#0D3221', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
      <div aria-hidden="true" style={{ width: 44, height: 44, border: '3px solid rgba(0,135,61,.2)', borderTopColor: '#7DCB5A', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      <div style={{ fontSize: 18, fontWeight: 800, color: '#fff', letterSpacing: '.16em' }}>ACANCHA</div>
    </div>
  )
}

// ── PWA Install Banner ───────────────────────────────────────
function InstallBanner({ onInstall, onDismiss }) {
  return (
    <aside role="region" aria-label="Instalar Acancha" style={{
      position: 'fixed', bottom: 20, left: 16, right: 16, zIndex: 999,
      background: '#0D3221', borderRadius: 16, padding: '16px 18px',
      boxShadow: '0 8px 32px rgba(0,0,0,.35)', display: 'flex',
      alignItems: 'center', gap: 14, border: '1px solid rgba(0,135,61,.3)',
    }}>
      <div aria-hidden="true" style={{ width: 44, height: 44, borderRadius: 12, background: '#00873D', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <svg width="27" height="27" viewBox="0 0 64 64" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round">
          <path d="M32 11 L53 53 H11 Z" />
          <path d="M18 41 H46" />
          <path d="M32 11 V53" />
        </svg>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#fff', marginBottom: 2 }}>Instalar Acancha</div>
        <div style={{ fontSize: 12, color: 'rgba(255,255,255,.55)' }}>Añadir a la pantalla de inicio</div>
      </div>
      <button onClick={onInstall} style={{ minHeight: 44, padding: '8px 16px', borderRadius: 8, background: '#00873D', color: '#fff', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
        Instalar
      </button>
      <button onClick={onDismiss} aria-label="Cerrar sugerencia de instalación" style={{ minWidth: 44, minHeight: 44, background: 'none', color: '#fff', fontSize: 18, padding: '4px', flexShrink: 0 }}>✕</button>
    </aside>
  )
}

// ── APP ──────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [installPrompt, setInstallPrompt] = useState(null)
  const [showInstallBanner, setShowInstallBanner] = useState(false)

  // Auth listener
  useEffect(() => {
    let active = true
    const hydrate = async (session) => {
      if (!active) return
      if (session?.user) {
        const { data: profile } = await getProfile(session.user.id)
        if (active) setUser(profile || { ...session.user, role: 'player' })
      } else {
        if (active) setUser(null)
      }
      if (active) setLoading(false)
    }
    if (!isSupabaseConfigured) {
      setLoading(false)
      return () => { active = false }
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => hydrate(session))
    getSession().then(({ data: session }) => hydrate(session))
    return () => { active = false; subscription.unsubscribe() }
  }, [])

  // PWA install prompt
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setInstallPrompt(e)
      // Mostrar banner después de 30 segundos en la app
      installTimer = window.setTimeout(() => setShowInstallBanner(true), 30000)
    }
    let installTimer
    window.addEventListener('beforeinstallprompt', handler)
    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
      if (installTimer) window.clearTimeout(installTimer)
    }
  }, [])

  const handleInstall = async () => {
    if (!installPrompt) return
    installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'accepted') setInstallPrompt(null)
    setShowInstallBanner(false)
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading }}>
      <BrowserRouter>
        <CanonicalUrl />
        <Routes>
          {/* Públicas */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Register />} />
          <Route path="/recuperar-contrasena" element={<PasswordRecovery />} />
          <Route path="/actualizar-contrasena" element={<UpdatePassword />} />
          <Route path="/privacidad" element={<Privacy />} />
          <Route path="/terminos" element={<Terms />} />
          <Route path="/soporte" element={<Support />} />
          <Route path="/normas-comunidad" element={<CommunityRules />} />
          <Route path="/eliminar-cuenta" element={<DeleteAccount />} />

          {/* Jugador autenticado */}
          <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
          <Route path="/match" element={<Private><Match /></Private>} />
          <Route path="/canchas" element={<Private><Canchas /></Private>} />
          <Route path="/canchas/:id" element={<Private><CanchaDetalle /></Private>} />
          <Route path="/ranking" element={<Private><Ranking /></Private>} />
          <Route path="/torneos" element={<Private><Torneos /></Private>} />
          <Route path="/open-match" element={<Private><OpenMatch /></Private>} />
          <Route path="/perfil" element={<Private><Perfil /></Private>} />
          <Route path="/resultado" element={<Private><RegistrarResultado /></Private>} />

          {/* Admin del club */}
          <Route path="/admin/club" element={<AdminGuard role="club_admin"><ClubAdmin /></AdminGuard>} />

          {/* Superadmin */}
          <Route path="/admin" element={<AdminGuard role="superadmin"><SuperAdmin /></AdminGuard>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>

      {/* PWA Install Banner */}
      {showInstallBanner && installPrompt && (
        <InstallBanner onInstall={handleInstall} onDismiss={() => setShowInstallBanner(false)} />
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        a:focus-visible, button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible {
          outline: 3px solid #F0A500 !important;
          outline-offset: 3px !important;
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            scroll-behavior: auto !important;
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
    </AuthContext.Provider>
  )
}
