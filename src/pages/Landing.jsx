import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { LegalFooter } from './legal/LegalLayout.jsx'

const FEATURES = [
  ['🎯', 'Partner Match', 'Encuentra perfiles compatibles por nivel, modalidad y zona.', '#00873D'],
  ['🏟️', 'Reserva de canchas', 'Consulta clubes, horarios y condiciones desde un solo lugar.', '#0A7E8C'],
  ['🏆', 'Ranking ELO', 'Sigue tu evolución deportiva con resultados registrados.', '#8A6200'],
  ['⚡', 'Open Match', 'Descubre partidos que buscan jugadores para completar el equipo.', '#B33B2E'],
  ['📅', 'Torneos', 'Consulta convocatorias, formato, nivel e información de inscripción.', '#245F9E'],
  ['📊', 'Historial', 'Mantén tus partidos y estadísticas principales en un mismo perfil.', '#6B3A8F'],
]

export default function Landing() {
  useEffect(() => {
    document.title = 'Acancha · Pádel Acapulco'
  }, [])

  return (
    <div style={{ background: '#fff', overflowX: 'hidden' }}>
      <Navbar />
      <main id="contenido-principal">
        <section aria-labelledby="hero-title" style={{ minHeight: '100vh', background: 'linear-gradient(155deg,#061910 0%,#0D3221 50%,#0D2210 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '96px 20px 72px', position: 'relative', overflow: 'hidden' }}>
          <div aria-hidden="true" style={{ position: 'absolute', top: '12%', right: '-6%', width: 380, height: 380, borderRadius: '50%', background: 'rgba(0,135,61,.08)' }} />
          <div style={{ textAlign: 'center', maxWidth: 720, position: 'relative', zIndex: 1 }}>
            <div className="fade" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(0,135,61,.18)', border: '1px solid rgba(125,203,90,.45)', borderRadius: 99, padding: '6px 16px', marginBottom: 22 }}>
              <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: '50%', background: '#A5E37F', animation: 'pulse 2s infinite' }} />
              <span style={{ fontSize: 12, color: '#C7F0AE', fontWeight: 700 }}>El pádel nació en Acapulco · La comunidad juega aquí</span>
            </div>
            <h1 id="hero-title" className="fade1" style={{ fontFamily: 'var(--font-d)', fontSize: 'clamp(38px,7vw,68px)', fontWeight: 400, color: '#fff', lineHeight: 1.06, marginBottom: 20 }}>
              Encuentra tu partner.<br /><span style={{ fontStyle: 'italic', color: '#A5E37F' }}>Haz cancha</span> en comunidad.
            </h1>
            <p className="fade2" style={{ fontSize: 'clamp(15px,2vw,18px)', color: 'rgba(255,255,255,.8)', maxWidth: 570, margin: '0 auto 34px', lineHeight: 1.7 }}>
              Organiza partidos, explora canchas y consulta tu actividad de pádel en Acapulco desde una sola cuenta.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/registro" style={{ minHeight: 48, padding: '13px 28px', borderRadius: 10, fontSize: 15, fontWeight: 800, background: '#00873D', color: '#fff', boxShadow: '0 4px 18px rgba(0,135,61,.4)', display: 'inline-flex', alignItems: 'center' }}>Crear cuenta</Link>
              <Link to="/login" style={{ minHeight: 48, padding: '13px 24px', borderRadius: 10, fontSize: 15, fontWeight: 700, background: 'rgba(255,255,255,.1)', color: '#fff', border: '1px solid rgba(255,255,255,.32)', display: 'inline-flex', alignItems: 'center' }}>Ya tengo cuenta</Link>
            </div>
            <p style={{ color: 'rgba(255,255,255,.72)', fontSize: 12, marginTop: 20 }}>
              Al registrarte puedes revisar antes nuestros <Link to="/terminos" style={{ color: '#fff', textDecoration: 'underline', textUnderlineOffset: 3 }}>Términos</Link> y <Link to="/privacidad" style={{ color: '#fff', textDecoration: 'underline', textUnderlineOffset: 3 }}>Aviso de privacidad</Link>.
            </p>
          </div>
        </section>

        <section aria-labelledby="features-title" style={{ padding: '80px 20px', background: '#F5F7F2' }}>
          <div style={{ maxWidth: 1000, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 48 }}>
              <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: '#006F32', textTransform: 'uppercase' }}>Todo en una cuenta</span>
              <h2 id="features-title" style={{ fontFamily: 'var(--font-d)', fontSize: 'clamp(28px,4vw,42px)', marginTop: 8, color: '#0D3221' }}>Tu pádel, más fácil de organizar</h2>
              <p style={{ color: '#4A6741', maxWidth: 620, margin: '12px auto 0', lineHeight: 1.7 }}>Elige la función que necesitas sin perder de vista quién organiza, dónde se juega y qué condiciones aplican.</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 16 }}>
              {FEATURES.map(([icon, title, description, color]) => (
                <article key={title} style={{ background: '#fff', borderRadius: 14, padding: 22, boxShadow: '0 2px 10px rgba(10,22,40,.05)', border: '1px solid #E1E8DC' }}>
                  <div aria-hidden="true" style={{ width: 42, height: 42, borderRadius: 10, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19, marginBottom: 13 }}>{icon}</div>
                  <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0D3221', marginBottom: 6 }}>{title}</h3>
                  <p style={{ fontSize: 13, color: '#4A6741', lineHeight: 1.6 }}>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="trust-title" style={{ padding: '76px 20px', background: '#0D3221', color: '#fff' }}>
          <div style={{ maxWidth: 960, margin: '0 auto' }}>
            <div style={{ maxWidth: 650, marginBottom: 34 }}>
              <span style={{ color: '#A5E37F', fontSize: 12, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase' }}>Confianza y claridad</span>
              <h2 id="trust-title" style={{ fontFamily: 'var(--font-d)', fontSize: 'clamp(28px,5vw,44px)', lineHeight: 1.15, marginTop: 8 }}>Información útil antes del primer saque</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 14 }}>
              {[
                ['Privacidad entendible', 'Conoce qué datos usamos, para qué y cómo solicitar acceso o eliminación.', '/privacidad', 'Leer privacidad'],
                ['Juego con respeto', 'Consulta las reglas de convivencia, juego limpio, seguridad y reportes.', '/normas-comunidad', 'Ver normas'],
                ['Ayuda accesible', 'Recupera tu contraseña, revisa opciones de cuenta o contacta al equipo.', '/soporte', 'Ir a soporte'],
              ].map(([title, copy, to, label]) => (
                <article key={title} style={{ background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.18)', borderRadius: 14, padding: 22 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>{title}</h3>
                  <p style={{ color: 'rgba(255,255,255,.78)', fontSize: 13, lineHeight: 1.65, marginBottom: 16 }}>{copy}</p>
                  <Link to={to} style={{ color: '#C7F0AE', fontSize: 13, fontWeight: 800, textDecoration: 'underline', textUnderlineOffset: 3 }}>{label} →</Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="cta-title" style={{ padding: '72px 20px', background: 'linear-gradient(135deg,#006F32,#0D3221)' }}>
          <div style={{ textAlign: 'center', maxWidth: 560, margin: '0 auto' }}>
            <h2 id="cta-title" style={{ fontFamily: 'var(--font-d)', fontSize: 'clamp(28px,5vw,44px)', color: '#fff', marginBottom: 14 }}>Tu siguiente partido empieza aquí.</h2>
            <p style={{ fontSize: 16, color: 'rgba(255,255,255,.8)', marginBottom: 28, lineHeight: 1.7 }}>Crea tu perfil y elige cómo te gusta jugar.</p>
            <Link to="/registro" style={{ minHeight: 48, padding: '13px 32px', borderRadius: 11, fontSize: 15, fontWeight: 800, background: '#fff', color: '#006F32', boxShadow: '0 4px 20px rgba(0,0,0,.2)', display: 'inline-flex', alignItems: 'center' }}>Crear mi perfil</Link>
          </div>
        </section>
      </main>
      <LegalFooter />
    </div>
  )
}
