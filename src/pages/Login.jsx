import React, { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { signIn } from '../lib/supabase.js'

const fieldStyle = {
  width: '100%', padding: '11px 13px', borderRadius: 9,
  border: '1.5px solid #A9BBA4', fontSize: 14, color: '#0D3221',
  background: '#fff',
}

export default function Login() {
  const nav = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    document.title = 'Iniciar sesión · Acancha'
  }, [])

  const requestedReturnTo = searchParams.get('returnTo')
  const returnTo = requestedReturnTo?.startsWith('/') && !requestedReturnTo.startsWith('//')
    ? requestedReturnTo
    : '/dashboard'

  const handle = async (event) => {
    event.preventDefault()
    setError('')
    const email = form.email.trim().toLowerCase()
    if (!email || !email.includes('@') || !form.password) {
      setError('Ingresa un correo válido y tu contraseña.')
      return
    }

    setLoading(true)
    const { error: signInError } = await signIn({ email, password: form.password })
    setLoading(false)
    if (signInError) {
      setError(signInError.message === 'Invalid login credentials'
        ? 'Correo o contraseña incorrectos.'
        : 'No pudimos iniciar sesión. Revisa tu conexión e intenta de nuevo.')
      return
    }

    nav(returnTo, { replace: true })
  }

  return (
    <main id="contenido-principal" style={{ minHeight: '100vh', background: 'linear-gradient(155deg,#071220,#0D3221)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 390 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Link to="/" aria-label="Acancha, volver al inicio" style={{ display: 'inline-block', fontSize: 24, fontWeight: 800, color: '#fff', minHeight: 44, padding: '4px 8px' }}>
            <span style={{ letterSpacing: '.16em' }}>ACANCHA</span>
          </Link>
          <p style={{ color: 'rgba(255,255,255,.72)', fontSize: 13, marginTop: 5 }}>Bienvenido de regreso</p>
        </div>

        <section aria-labelledby="login-title" style={{ background: '#fff', borderRadius: 20, padding: '32px 28px', boxShadow: '0 24px 64px rgba(0,0,0,.25)' }}>
          <h1 id="login-title" style={{ fontSize: 20, fontWeight: 800, color: '#0D3221', marginBottom: 20 }}>Entrar a tu cuenta</h1>

          {location.state?.message && (
            <div role="status" style={{ background: '#EEF8ED', border: '1px solid #A9D5A5', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#245F2B', marginBottom: 14 }}>
              {location.state.message}
            </div>
          )}

          <form onSubmit={handle} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label htmlFor="login-email" style={{ fontSize: 12, fontWeight: 700, color: '#334C3C', display: 'block', marginBottom: 5 }}>Correo electrónico</label>
              <input
                id="login-email"
                type="email"
                placeholder="tu@correo.com"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                autoComplete="email"
                inputMode="email"
                required
                aria-invalid={Boolean(error)}
                aria-describedby="login-feedback"
                style={fieldStyle}
              />
            </div>
            <div>
              <label htmlFor="login-password" style={{ fontSize: 12, fontWeight: 700, color: '#334C3C', display: 'block', marginBottom: 5 }}>Contraseña</label>
              <input
                id="login-password"
                type="password"
                placeholder="Tu contraseña"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                autoComplete="current-password"
                required
                aria-invalid={Boolean(error)}
                aria-describedby="login-feedback"
                style={fieldStyle}
              />
              <div style={{ textAlign: 'right', marginTop: 6 }}>
                <Link to="/recuperar-contrasena" style={{ color: '#006F32', fontSize: 12, fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 3 }}>Olvidé mi contraseña</Link>
              </div>
            </div>

            <div id="login-feedback">
              {error && (
                <div role="alert" style={{ background: '#FDF0F0', border: '1px solid #E8A4A4', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#A52828' }}>
                  {error}
                </div>
              )}
            </div>

            <button type="submit" disabled={loading} aria-busy={loading} style={{ minHeight: 46, padding: '12px', borderRadius: 10, fontSize: 14, fontWeight: 800, background: '#00873D', color: '#fff', marginTop: 4, opacity: loading ? .7 : 1, cursor: loading ? 'wait' : 'pointer' }}>
              {loading ? 'Entrando…' : 'Entrar'}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: 13, color: '#4A6741', marginTop: 18 }}>
            ¿No tienes cuenta?{' '}
            <Link to="/registro" style={{ color: '#006F32', fontWeight: 800, textDecoration: 'underline', textUnderlineOffset: 3 }}>Créala gratis</Link>
          </p>
          <p style={{ textAlign: 'center', fontSize: 11, color: '#4A6741', marginTop: 12 }}>
            <Link to="/soporte" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>¿Necesitas ayuda?</Link>
          </p>
        </section>
      </div>
    </main>
  )
}
