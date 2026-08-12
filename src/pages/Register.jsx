import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signUp } from '../lib/supabase.js'
import {
  COMMUNITY_RULES_VERSION,
  LEGAL_UPDATED_LABEL,
  PRIVACY_VERSION,
  TERMS_VERSION,
} from './legal/legalContent.js'

const ZONAS = ['Zona Diamante', 'Zona Dorada', 'Centro', 'Pie de la Cuesta']
const NIVELES = ['1.0', '1.5', '2.0', '2.5', '3.0', '3.5', '4.0', '4.5', '5.0', '5.5', '6.0', '7.0']
const NIVEL_DESC = {
  '1.0': 'Principiante', '1.5': 'Principiante',
  '2.0': 'Básico', '2.5': 'Básico',
  '3.0': 'Intermedio', '3.5': 'Intermedio',
  '4.0': 'Avanzado', '4.5': 'Avanzado',
  '5.0': 'Competitivo', '5.5': 'Competitivo',
  '6.0': 'Semiprofesional', '7.0': 'Profesional',
}

const fieldStyle = {
  width: '100%', padding: '10px 13px', borderRadius: 9,
  border: '1.5px solid #A9BBA4', fontSize: 14, color: '#0D3221',
  background: '#fff',
}

export default function Register() {
  const nav = useNavigate()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    nombre: '', email: '', password: '', confirmPassword: '',
    nivel: '3.5', modo: 'Ambos', zona: 'Zona Diamante',
    accountHolderType: 'self', guardianName: '',
  })
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  useEffect(() => {
    document.title = 'Crear cuenta · Acancha'
  }, [])

  const validateStep1 = () => {
    if (form.nombre.trim().length < 2) return 'Ingresa tu nombre completo.'
    if (!form.email.trim().includes('@')) return 'Ingresa un correo electrónico válido.'
    if (form.password.length < 8) return 'La contraseña debe tener al menos 8 caracteres.'
    if (form.password !== form.confirmPassword) return 'Las contraseñas no coinciden.'
    return null
  }

  const handleNext = (event) => {
    event.preventDefault()
    const validationError = validateStep1()
    if (validationError) {
      setError(validationError)
      return
    }
    setError('')
    setStep(2)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (!consent) {
      setError('Debes leer y aceptar los términos, el aviso de privacidad y las normas de comunidad para crear tu cuenta.')
      return
    }
    if (form.accountHolderType === 'guardian' && form.guardianName.trim().length < 2) {
      setError('Ingresa el nombre completo de la madre, padre o tutor que administrará la cuenta.')
      return
    }

    setLoading(true)
    const { data, error: signUpError } = await signUp({
      email: form.email,
      password: form.password,
      nombre: form.nombre,
      nivel: form.nivel,
      modo: form.modo,
      zona: form.zona,
      accountHolderType: form.accountHolderType,
      guardianName: form.guardianName,
      legalVersions: {
          terms_accepted_version: TERMS_VERSION,
          privacy_accepted_version: PRIVACY_VERSION,
          community_rules_accepted_version: COMMUNITY_RULES_VERSION,
          ...(form.accountHolderType === 'guardian'
            ? { guardian_consent_version: TERMS_VERSION }
            : {}),
      },
    })
    setLoading(false)

    if (signUpError) {
      setError(signUpError.message === 'User already registered'
        ? 'Este correo ya está registrado. Inicia sesión o recupera tu contraseña.'
        : signUpError.status === 429
          ? 'Se realizaron demasiados intentos. Espera unos minutos e intenta de nuevo.'
          : 'No pudimos crear la cuenta. Revisa tu conexión e intenta de nuevo.')
      return
    }

    if (data.session) {
      nav('/dashboard', { replace: true })
      return
    }

    nav('/login', {
      replace: true,
      state: { message: 'Cuenta creada. Revisa tu correo y confirma la dirección antes de iniciar sesión.' },
    })
  }

  return (
    <main id="contenido-principal" style={{ minHeight: '100vh', background: 'linear-gradient(155deg,#071220,#0D3221)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 24px' }}>
      <div style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Link to="/" aria-label="Acancha, volver al inicio" style={{ display: 'inline-block', fontSize: 24, fontWeight: 800, color: '#fff', minHeight: 44, padding: '4px 8px' }}>
            <span style={{ letterSpacing: '.16em' }}>ACANCHA</span>
          </Link>
          <p style={{ color: 'rgba(255,255,255,.72)', fontSize: 13, marginTop: 5 }}>Crea tu perfil de jugador</p>
        </div>

        <ol aria-label="Progreso del registro" style={{ display: 'flex', gap: 8, marginBottom: 20, listStyle: 'none' }}>
          {['Tus datos', 'Tu juego'].map((label, index) => {
            const stepNumber = index + 1
            const active = stepNumber === step
            return (
              <li key={label} aria-current={active ? 'step' : undefined} style={{ flex: 1, textAlign: 'center' }}>
                <div aria-hidden="true" style={{ height: 4, borderRadius: 99, background: stepNumber <= step ? '#5DB827' : 'rgba(255,255,255,.25)', marginBottom: 5 }} />
                <span style={{ fontSize: 12, color: active ? '#A5E37F' : 'rgba(255,255,255,.65)', fontWeight: active ? 700 : 500 }}>{stepNumber}. {label}</span>
              </li>
            )
          })}
        </ol>

        <section aria-labelledby="register-title" style={{ background: '#fff', borderRadius: 20, padding: 'clamp(24px,6vw,30px)', boxShadow: '0 24px 64px rgba(0,0,0,.25)' }}>
          {step === 1 ? (
            <form onSubmit={handleNext} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h1 id="register-title" style={{ fontSize: 20, fontWeight: 800, color: '#0D3221', marginBottom: 4 }}>Tus datos</h1>
              {[
                ['nombre', 'Nombre completo', 'text', 'Tu nombre', 'name'],
                ['email', 'Correo electrónico', 'email', 'tu@correo.com', 'email'],
                ['password', 'Contraseña', 'password', 'Mínimo 8 caracteres', 'new-password'],
                ['confirmPassword', 'Confirmar contraseña', 'password', 'Repite tu contraseña', 'new-password'],
              ].map(([key, label, type, placeholder, autoComplete]) => (
                <div key={key}>
                  <label htmlFor={`register-${key}`} style={{ fontSize: 12, fontWeight: 700, color: '#334C3C', display: 'block', marginBottom: 5 }}>{label}</label>
                  <input
                    id={`register-${key}`}
                    type={type}
                    placeholder={placeholder}
                    value={form[key]}
                    autoComplete={autoComplete}
                    inputMode={type === 'email' ? 'email' : undefined}
                    minLength={type === 'password' ? 8 : undefined}
                    required
                    aria-invalid={Boolean(error)}
                    aria-describedby="register-feedback"
                    onChange={(event) => set(key, event.target.value)}
                    style={fieldStyle}
                  />
                </div>
              ))}
              <div id="register-feedback">
                {error && <div role="alert" style={{ background: '#FDF0F0', border: '1px solid #E8A4A4', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#A52828' }}>{error}</div>}
              </div>
              <button type="submit" style={{ minHeight: 46, padding: '12px', borderRadius: 10, fontSize: 14, fontWeight: 800, background: '#00873D', color: '#fff', marginTop: 4 }}>
                Continuar <span aria-hidden="true">→</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <h1 id="register-title" style={{ fontSize: 20, fontWeight: 800, color: '#0D3221', marginBottom: 4 }}>Tu perfil de juego</h1>
                <p style={{ fontSize: 13, color: '#4A6741' }}>Esta información ayuda a mostrar opciones compatibles.</p>
              </div>

              <div role="group" aria-labelledby="level-label">
                <p id="level-label" style={{ fontSize: 12, fontWeight: 700, color: '#334C3C', marginBottom: 8 }}>
                  Nivel de juego: <span style={{ color: '#006F32' }}>{form.nivel} ({NIVEL_DESC[form.nivel]})</span>
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 5 }}>
                  {NIVELES.map((level) => {
                    const selected = form.nivel === level
                    return (
                      <button key={level} type="button" aria-pressed={selected} onClick={() => set('nivel', level)} style={{ minHeight: 40, padding: '8px 4px', borderRadius: 8, fontSize: 11, fontWeight: 800, background: selected ? '#00873D' : '#F5F7F2', color: selected ? '#fff' : '#334C3C', border: selected ? '2px solid #00873D' : '1px solid #A9BBA4' }}>{level}</button>
                    )
                  })}
                </div>
              </div>

              <div role="group" aria-labelledby="mode-label">
                <p id="mode-label" style={{ fontSize: 12, fontWeight: 700, color: '#334C3C', marginBottom: 8 }}>Estilo de juego</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  {[['Competitivo', '🏆'], ['Recreativo', '🎉'], ['Ambos', '⚡']].map(([mode, icon]) => {
                    const selected = form.modo === mode
                    return (
                      <button key={mode} type="button" aria-pressed={selected} onClick={() => set('modo', mode)} style={{ flex: 1, minHeight: 46, padding: '10px 6px', borderRadius: 9, fontSize: 12, fontWeight: 800, background: selected ? '#0D3221' : '#F5F7F2', color: selected ? '#fff' : '#334C3C', border: selected ? '2px solid #0D3221' : '1px solid #A9BBA4' }}><span aria-hidden="true">{icon}</span> {mode}</button>
                    )
                  })}
                </div>
              </div>

              <div role="group" aria-labelledby="zone-label">
                <p id="zone-label" style={{ fontSize: 12, fontWeight: 700, color: '#334C3C', marginBottom: 8 }}>Zona de Acapulco</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {ZONAS.map((zone) => {
                    const selected = form.zona === zone
                    return (
                      <button key={zone} type="button" aria-pressed={selected} onClick={() => set('zona', zone)} style={{ minHeight: 46, padding: '10px 12px', borderRadius: 9, fontSize: 12, fontWeight: 700, background: selected ? '#00873D' : '#F5F7F2', color: selected ? '#fff' : '#334C3C', border: selected ? '2px solid #00873D' : '1px solid #A9BBA4', textAlign: 'left' }}><span aria-hidden="true">📍</span> {zone}</button>
                    )
                  })}
                </div>
              </div>

              <fieldset style={{ border: '1px solid #D0DCC8', borderRadius: 10, padding: 13 }}>
                <legend style={{ fontSize: 12, fontWeight: 800, color: '#334C3C', padding: '0 5px' }}>¿Quién administra esta cuenta?</legend>
                <div style={{ display: 'grid', gap: 9 }}>
                  {[
                    ['self', 'La persona jugadora administra su propia cuenta'],
                    ['guardian', 'La administra la madre, padre o tutor de una persona menor'],
                  ].map(([value, label]) => (
                    <label key={value} style={{ display: 'flex', gap: 9, alignItems: 'flex-start', fontSize: 12, color: '#334C3C', lineHeight: 1.5 }}>
                      <input
                        type="radio"
                        name="account-holder-type"
                        value={value}
                        checked={form.accountHolderType === value}
                        onChange={() => set('accountHolderType', value)}
                        style={{ width: 18, height: 18, marginTop: 1, accentColor: '#00873D', flexShrink: 0 }}
                      />
                      {label}
                    </label>
                  ))}
                </div>
                {form.accountHolderType === 'guardian' && (
                  <div style={{ marginTop: 12 }}>
                    <label htmlFor="guardian-name" style={{ fontSize: 12, fontWeight: 700, color: '#334C3C', display: 'block', marginBottom: 5 }}>Nombre completo de la madre, padre o tutor</label>
                    <input
                      id="guardian-name"
                      type="text"
                      value={form.guardianName}
                      onChange={(event) => set('guardianName', event.target.value)}
                      autoComplete="name"
                      minLength={2}
                      maxLength={80}
                      required
                      style={fieldStyle}
                    />
                    <p style={{ fontSize: 11, color: '#4A6741', lineHeight: 1.5, marginTop: 6 }}>La persona adulta conserva las credenciales, autoriza el tratamiento y supervisa las interacciones.</p>
                  </div>
                )}
              </fieldset>

              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', background: '#F5F7F2', borderRadius: 10, padding: 13, border: '1px solid #D0DCC8' }}>
                <input id="legal-consent" type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required aria-required="true" aria-describedby="legal-consent-copy register-submit-feedback" style={{ width: 20, height: 20, marginTop: 2, accentColor: '#00873D', flexShrink: 0 }} />
                <label id="legal-consent-copy" htmlFor="legal-consent" style={{ fontSize: 12, color: '#334C3C', lineHeight: 1.65 }}>
                  He leído y acepto los <Link to="/terminos" target="_blank" rel="noreferrer" style={{ color: '#006F32', fontWeight: 800, textDecoration: 'underline' }}>Términos v{TERMS_VERSION}</Link>, el <Link to="/privacidad" target="_blank" rel="noreferrer" style={{ color: '#006F32', fontWeight: 800, textDecoration: 'underline' }}>Aviso de privacidad v{PRIVACY_VERSION}</Link> y las <Link to="/normas-comunidad" target="_blank" rel="noreferrer" style={{ color: '#006F32', fontWeight: 800, textDecoration: 'underline' }}>Normas de comunidad v{COMMUNITY_RULES_VERSION}</Link>, vigentes desde el {LEGAL_UPDATED_LABEL}.{form.accountHolderType === 'guardian' ? ' Declaro ser madre, padre o tutor con facultades para crear y supervisar esta cuenta.' : ''}
                </label>
              </div>

              <div id="register-submit-feedback">
                {error && <div role="alert" style={{ background: '#FDF0F0', border: '1px solid #E8A4A4', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#A52828' }}>{error}</div>}
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button type="button" onClick={() => { setError(''); setStep(1) }} style={{ minHeight: 46, padding: '12px 18px', borderRadius: 10, background: '#F5F7F2', color: '#334C3C', fontSize: 14, border: '1px solid #A9BBA4' }}>
                  <span aria-hidden="true">←</span> Regresar
                </button>
                <button type="submit" disabled={loading} aria-busy={loading} style={{ flex: 1, minHeight: 46, padding: '12px', borderRadius: 10, fontSize: 14, fontWeight: 800, background: '#00873D', color: '#fff', opacity: loading ? .7 : 1, cursor: loading ? 'wait' : 'pointer' }}>
                  {loading ? 'Creando perfil…' : 'Crear mi perfil'}
                </button>
              </div>
            </form>
          )}

          <p style={{ textAlign: 'center', fontSize: 13, color: '#4A6741', marginTop: 18 }}>
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" style={{ color: '#006F32', fontWeight: 800, textDecoration: 'underline', textUnderlineOffset: 3 }}>Inicia sesión</Link>
          </p>
        </section>
      </div>
    </main>
  )
}
