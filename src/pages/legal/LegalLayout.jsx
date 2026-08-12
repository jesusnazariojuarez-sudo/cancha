import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../../components/Navbar.jsx'
import {
  LEGAL_UPDATED_LABEL,
  SUPPORT_EMAIL,
  SUPPORT_PHONE,
  SUPPORT_PHONE_LABEL,
} from './legalContent.js'

export function LegalFooter() {
  return (
    <footer style={{ background: '#061910', color: '#fff', padding: '32px 20px' }}>
      <div style={{ maxWidth: 980, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 24, flexWrap: 'wrap' }}>
        <div>
          <Link to="/" aria-label="Ir al inicio de Acancha" style={{ fontSize: 17, fontWeight: 800 }}>
            <span style={{ letterSpacing: '.16em' }}>ACANCHA</span>
          </Link>
          <p style={{ color: 'rgba(255,255,255,.72)', fontSize: 12, marginTop: 5 }}>La plataforma de pádel de Acapulco</p>
        </div>
        <nav aria-label="Información y ayuda" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 12, color: 'rgba(255,255,255,.82)' }}>
          <Link to="/privacidad">Privacidad</Link>
          <Link to="/terminos">Términos</Link>
          <Link to="/normas-comunidad">Normas de comunidad</Link>
          <Link to="/soporte">Soporte</Link>
          <Link to="/eliminar-cuenta">Eliminar cuenta</Link>
        </nav>
        <div style={{ display: 'grid', gap: 5, fontSize: 12 }}>
          <a href={`tel:${SUPPORT_PHONE}`} style={{ color: '#fff', textDecoration: 'underline', textUnderlineOffset: 3 }}>
            {SUPPORT_PHONE_LABEL}
          </a>
          {SUPPORT_EMAIL && (
            <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: '#fff', textDecoration: 'underline', textUnderlineOffset: 3 }}>
              {SUPPORT_EMAIL}
            </a>
          )}
        </div>
      </div>
    </footer>
  )
}

export default function LegalLayout({ title, version, intro, children }) {
  useEffect(() => {
    document.title = `${title} · Acancha`
  }, [title])

  return (
    <div style={{ minHeight: '100vh', background: '#F5F7F2' }}>
      <Navbar />
      <main id="contenido-principal" style={{ padding: '96px 20px 64px' }}>
        <article style={{ maxWidth: 820, margin: '0 auto', background: '#fff', borderRadius: 20, padding: 'clamp(24px,5vw,52px)', boxShadow: '0 8px 32px rgba(10,22,40,.08)', border: '1px solid #E8EDE2' }}>
          <header style={{ borderBottom: '1px solid #E8EDE2', paddingBottom: 22, marginBottom: 28 }}>
            <Link to="/" style={{ color: '#006F32', fontSize: 13, fontWeight: 700 }}>← Volver a Acancha</Link>
            <h1 style={{ fontFamily: 'var(--font-d)', fontSize: 'clamp(30px,5vw,46px)', lineHeight: 1.12, color: '#0D3221', marginTop: 16 }}>{title}</h1>
            {intro && <p style={{ color: '#4A6741', fontSize: 16, lineHeight: 1.75, marginTop: 12 }}>{intro}</p>}
            <p style={{ color: '#4A6741', fontSize: 12, marginTop: 14 }}>
              Vigente desde el {LEGAL_UPDATED_LABEL}{version ? ` · Versión ${version}` : ''}
            </p>
          </header>
          <div className="legal-copy">{children}</div>
        </article>
      </main>
      <LegalFooter />
      <style>{`
        .legal-copy h2 { color:#0D3221; font-size:20px; margin:30px 0 10px; }
        .legal-copy h2:first-child { margin-top:0; }
        .legal-copy h3 { color:#0D3221; font-size:16px; margin:22px 0 8px; }
        .legal-copy p, .legal-copy li { color:#334C3C; font-size:14px; line-height:1.8; }
        .legal-copy ul, .legal-copy ol { padding-left:22px; margin:10px 0 16px; }
        .legal-copy a { color:#006F32; font-weight:700; text-decoration:underline; text-underline-offset:3px; }
        .legal-copy .legal-note { background:#F5F7F2; border-left:4px solid #00873D; border-radius:10px; padding:14px 16px; margin:18px 0; }
      `}</style>
    </div>
  )
}
