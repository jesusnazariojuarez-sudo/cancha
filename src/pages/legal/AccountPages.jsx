import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../App.jsx'
import { supabase } from '../../lib/supabase.js'
import LegalLayout from './LegalLayout.jsx'
import {
  SUPPORT_EMAIL,
  SUPPORT_PHONE,
  SUPPORT_PHONE_LABEL,
} from './legalContent.js'

const fieldStyle = {
  width: '100%', padding: '12px 13px', borderRadius: 9,
  border: '1.5px solid #A9BBA4', fontSize: 15, color: '#0D3221',
  background: '#fff',
}

const primaryButton = {
  width: '100%', padding: '13px 18px', borderRadius: 10,
  background: '#00873D', color: '#fff', fontSize: 14, fontWeight: 800,
}

function Feedback({ error, success }) {
  if (error) return <div role="alert" style={{ background: '#FDF0F0', border: '1px solid #E8A4A4', borderRadius: 9, padding: '11px 13px', color: '#A52828', fontSize: 13 }}>{error}</div>
  if (success) return <div role="status" aria-live="polite" style={{ background: '#EEF8ED', border: '1px solid #A9D5A5', borderRadius: 9, padding: '11px 13px', color: '#245F2B', fontSize: 13 }}>{success}</div>
  return null
}

export function PasswordRecovery() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      setError('Ingresa un correo electrónico válido.')
      return
    }

    setLoading(true)
    // La recuperación termina SIEMPRE en la web, también desde la app nativa.
    // El salto por el esquema `acancha://` fallaba en iPhone —Safari respondía
    // "no se encuentra servidor"— y una recuperación rota deja al usuario sin
    // ninguna salida: no puede entrar para arreglarlo desde dentro. Por la web
    // el flujo se completa siempre, y después inicia sesión en la app con la
    // contraseña nueva. Un paso más, pero funciona en todos los casos.
    const base = (import.meta.env.VITE_APP_URL?.trim() || window.location.origin).replace(/\/+$/, '')
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo: `${base}/actualizar-contrasena`,
    })
    setLoading(false)

    if (resetError) {
      setError(resetError.status === 429
        ? 'Se solicitaron demasiados enlaces. Espera unos minutos e intenta de nuevo.'
        : 'No pudimos solicitar el enlace. Revisa tu conexión e intenta de nuevo.')
      return
    }

    setSuccess('Si existe una cuenta asociada, recibirás un enlace para actualizar la contraseña. Revisa también correo no deseado.')
  }

  return (
    <LegalLayout title="Recuperar contraseña" intro="Solicita un enlace de recuperación para el correo asociado a tu cuenta.">
      <form onSubmit={handleSubmit} noValidate style={{ maxWidth: 480, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label htmlFor="recovery-email" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334C3C', marginBottom: 6 }}>Correo electrónico</label>
          <input id="recovery-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" inputMode="email" required aria-invalid={Boolean(error)} aria-describedby="recovery-help recovery-feedback" style={fieldStyle} />
          <p id="recovery-help" style={{ fontSize: 12, color: '#4A6741', marginTop: 6 }}>El enlace solo puede utilizarse durante el periodo indicado en el correo.</p>
        </div>
        <Feedback error={error} success={success} />
        <button type="submit" disabled={loading} aria-busy={loading} style={{ ...primaryButton, opacity: loading ? .7 : 1, cursor: loading ? 'wait' : 'pointer' }}>
          {loading ? 'Solicitando enlace…' : 'Enviar enlace de recuperación'}
        </button>
        <Link to="/login" style={{ textAlign: 'center' }}>Volver a iniciar sesión</Link>
      </form>
    </LegalLayout>
  )
}

export function UpdatePassword() {
  const nav = useNavigate()
  const [checking, setChecking] = useState(true)
  const [hasSession, setHasSession] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const checkSession = async () => {
      const { data, error: sessionError } = await supabase.auth.getSession()
      if (!active) return
      setHasSession(Boolean(data.session) && !sessionError)
      setChecking(false)
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return
      if (event === 'PASSWORD_RECOVERY' || session) {
        setHasSession(true)
        setChecking(false)
      }
    })
    checkSession()
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (password.length < 8) {
      setError('La nueva contraseña debe tener al menos 8 caracteres.')
      return
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setLoading(true)
    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) {
      setLoading(false)
      setError('No pudimos actualizar la contraseña. Solicita un enlace nuevo e intenta otra vez.')
      return
    }

    await supabase.auth.signOut()
    nav('/login', {
      replace: true,
      state: { message: 'Contraseña actualizada. Ya puedes iniciar sesión con tu nueva contraseña.' },
    })
  }

  return (
    <LegalLayout title="Actualizar contraseña" intro="Elige una contraseña nueva y distinta de las que utilizas en otros servicios.">
      {checking ? (
        <div role="status" aria-live="polite" style={{ color: '#334C3C' }}>Verificando el enlace de recuperación…</div>
      ) : !hasSession ? (
        <div role="alert" className="legal-note">
          <h2 style={{ marginTop: 0 }}>El enlace no es válido o expiró</h2>
          <p>Solicita un enlace nuevo y abre el más reciente que recibas.</p>
          <p style={{ marginTop: 12 }}><Link to="/recuperar-contrasena">Solicitar otro enlace</Link></p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate style={{ maxWidth: 480, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label htmlFor="new-password" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334C3C', marginBottom: 6 }}>Nueva contraseña</label>
            <input id="new-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={8} required aria-invalid={Boolean(error)} aria-describedby="password-requirements update-password-feedback" style={fieldStyle} />
            <p id="password-requirements" style={{ fontSize: 12, color: '#4A6741', marginTop: 6 }}>Mínimo 8 caracteres.</p>
          </div>
          <div>
            <label htmlFor="confirm-new-password" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334C3C', marginBottom: 6 }}>Confirmar contraseña</label>
            <input id="confirm-new-password" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" minLength={8} required aria-invalid={Boolean(error)} aria-describedby="update-password-feedback" style={fieldStyle} />
          </div>
          <div id="update-password-feedback"><Feedback error={error} /></div>
          <button type="submit" disabled={loading} aria-busy={loading} style={{ ...primaryButton, opacity: loading ? .7 : 1, cursor: loading ? 'wait' : 'pointer' }}>
            {loading ? 'Actualizando…' : 'Actualizar contraseña'}
          </button>
        </form>
      )}
    </LegalLayout>
  )
}

export function DeleteAccount() {
  const { user, setUser, loading: authLoading } = useAuth()
  const [confirmation, setConfirmation] = useState('')
  const [acknowledged, setAcknowledged] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [deleted, setDeleted] = useState(false)

  const handleDelete = async (event) => {
    event.preventDefault()
    setError('')
    if (!user) {
      setError('Inicia sesión para verificar la titularidad de la cuenta.')
      return
    }
    if (!acknowledged || confirmation.trim().toUpperCase() !== 'ELIMINAR') {
      setError('Confirma las consecuencias y escribe ELIMINAR para continuar.')
      return
    }

    setDeleting(true)
    const { data, error: invokeError } = await supabase.functions.invoke('delete-account')
    if (invokeError) {
      setDeleting(false)
      setError('No pudimos confirmar la eliminación. Tu cuenta sigue activa; intenta de nuevo o contacta a soporte.')
      return
    }

    const deletionConfirmed = data?.deleted === true || data?.success === true || data?.status === 'deleted'
    if (!deletionConfirmed) {
      setDeleting(false)
      setError('El servicio no confirmó la eliminación. Tu cuenta puede seguir activa; contacta a soporte antes de asumir que fue eliminada.')
      return
    }

    await supabase.auth.signOut()
    setUser(null)
    setDeleting(false)
    setDeleted(true)
  }

  return (
    <LegalLayout title="Eliminar cuenta" intro="Puedes eliminar tu cuenta y retirar tus datos del uso activo de Acancha.">
      {deleted ? (
        <div role="status" className="legal-note">
          <h2 style={{ marginTop: 0 }}>Eliminación confirmada</h2>
          <p>El servicio confirmó la eliminación y cerramos tu sesión. Si necesitas conservar comprobantes de operaciones previas, solicita ayuda al <a href={`tel:${SUPPORT_PHONE}`}>{SUPPORT_PHONE_LABEL}</a>{SUPPORT_EMAIL && <> o en <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></>}.</p>
          <p style={{ marginTop: 12 }}><Link to="/">Volver al inicio</Link></p>
        </div>
      ) : (
        <>
          <h2>Qué ocurre al eliminarla</h2>
          <ul>
            <li>Perderás acceso a tu perfil, preferencias y funciones asociadas a la cuenta.</li>
            <li>Tu información dejará de utilizarse para mostrarte como jugador disponible.</li>
            <li>Podemos conservar información mínima cuando sea necesaria para seguridad, disputas, prevención de fraude u obligaciones aplicables.</li>
            <li>La eliminación no sustituye la cancelación de una reserva, inscripción o pago pendiente.</li>
          </ul>

          {authLoading ? (
            <div role="status" aria-live="polite">Verificando tu sesión…</div>
          ) : !user ? (
            <div className="legal-note">
              <h2 style={{ marginTop: 0 }}>Verifica tu cuenta</h2>
              <ol>
                <li><Link to="/login?returnTo=/eliminar-cuenta">Inicia sesión</Link> con la cuenta que quieres eliminar.</li>
                <li>Regresa a esta página.</li>
                <li>Confirma las consecuencias y escribe la palabra solicitada.</li>
              </ol>
              <p>Si no puedes iniciar sesión, comunícate al <a href={`tel:${SUPPORT_PHONE}`}>{SUPPORT_PHONE_LABEL}</a>{SUPPORT_EMAIL && <> o escribe desde el correo asociado a <a href={`mailto:${SUPPORT_EMAIL}?subject=Solicitud%20de%20eliminaci%C3%B3n%20de%20cuenta`}>{SUPPORT_EMAIL}</a></>}. Te pediremos verificar la titularidad antes de procesar la solicitud.</p>
            </div>
          ) : (
            <form onSubmit={handleDelete} noValidate style={{ maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 14, marginTop: 22 }}>
              <p style={{ fontWeight: 700 }}>Cuenta a eliminar: {user.email || 'sesión autenticada'}</p>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <input id="delete-acknowledgement" type="checkbox" checked={acknowledged} onChange={(event) => setAcknowledged(event.target.checked)} style={{ width: 20, height: 20, marginTop: 3, accentColor: '#A52828', flexShrink: 0 }} />
                <label htmlFor="delete-acknowledgement" style={{ color: '#334C3C', fontSize: 14, lineHeight: 1.6 }}>Entiendo que esta acción es permanente y que debo gestionar por separado cualquier operación pendiente.</label>
              </div>
              <div>
                <label htmlFor="delete-confirmation" style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#334C3C', marginBottom: 6 }}>Escribe ELIMINAR</label>
                <input id="delete-confirmation" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="off" aria-invalid={Boolean(error)} aria-describedby="delete-feedback" style={fieldStyle} />
              </div>
              <div id="delete-feedback"><Feedback error={error} /></div>
              <button type="submit" disabled={deleting || !acknowledged || confirmation.trim().toUpperCase() !== 'ELIMINAR'} aria-busy={deleting} style={{ ...primaryButton, background: '#A52828', opacity: deleting || !acknowledged || confirmation.trim().toUpperCase() !== 'ELIMINAR' ? .55 : 1, cursor: deleting ? 'wait' : 'pointer' }}>
                {deleting ? 'Solicitando eliminación…' : 'Eliminar mi cuenta permanentemente'}
              </button>
            </form>
          )}
        </>
      )}
    </LegalLayout>
  )
}
