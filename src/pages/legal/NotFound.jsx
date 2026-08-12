import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../../components/Navbar.jsx'
import { LegalFooter } from './LegalLayout.jsx'

export default function NotFound() {
  useEffect(() => {
    document.title = 'Página no encontrada · Acancha'
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: '#F5F7F2', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main id="contenido-principal" style={{ flex: 1, display: 'grid', placeItems: 'center', padding: '100px 20px 64px' }}>
        <div style={{ maxWidth: 560, textAlign: 'center', background: '#fff', borderRadius: 22, padding: 'clamp(30px,7vw,58px)', boxShadow: '0 8px 32px rgba(10,22,40,.08)', border: '1px solid #E8EDE2' }}>
          <p style={{ color: '#006F32', fontSize: 13, fontWeight: 800, letterSpacing: 1.5, textTransform: 'uppercase' }}>Error 404</p>
          <h1 style={{ fontFamily: 'var(--font-d)', color: '#0D3221', fontSize: 'clamp(32px,7vw,48px)', lineHeight: 1.1, marginTop: 10 }}>Esta página no está en la cancha</h1>
          <p style={{ color: '#4A6741', fontSize: 15, lineHeight: 1.7, margin: '16px 0 26px' }}>El enlace puede haber cambiado o la dirección no existe. Puedes volver al inicio o pedir ayuda.</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/" style={{ background: '#00873D', color: '#fff', padding: '12px 20px', borderRadius: 10, fontWeight: 800 }}>Volver al inicio</Link>
            <Link to="/soporte" style={{ background: '#F5F7F2', color: '#0D3221', padding: '12px 20px', borderRadius: 10, border: '1px solid #A9BBA4', fontWeight: 700 }}>Ir a soporte</Link>
          </div>
        </div>
      </main>
      <LegalFooter />
    </div>
  )
}
