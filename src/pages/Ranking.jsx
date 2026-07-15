import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { useAuth } from '../App.jsx'
import { RANKING_COMPETITIVO } from '../lib/data.js'

const RANKING_RECREATIVO = [
  { pos:1, nombre:'Sofía M.', partidos:50, partners:18, puntos:340, zona:'Dorada', insignias:5 },
  { pos:2, nombre:'Valeria T.', partidos:45, partners:22, puntos:310, zona:'Centro', insignias:4 },
  { pos:3, nombre:'Miguel F.', partidos:50, partners:15, puntos:295, zona:'Pie de la Cuesta', insignias:3 },
  { pos:4, nombre:'Ana L.', partidos:65, partners:20, puntos:280, zona:'Dorada', insignias:6 },
  { pos:5, nombre:'Diego A.', partidos:50, partners:12, puntos:260, zona:'Diamante', insignias:4 },
  { pos:6, nombre:'Rodrigo V.', partidos:60, partners:10, puntos:245, zona:'Diamante', insignias:3 },
  { pos:7, nombre:'Carlos H.', partidos:80, partners:8, puntos:230, zona:'Diamante', insignias:4 },
  { pos:8, nombre:'Luisa P.', partidos:55, partners:16, puntos:215, zona:'Centro', insignias:3 },
]

export default function Ranking() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [tab, setTab] = useState('competitivo')

  const podium = [RANKING_COMPETITIVO[1], RANKING_COMPETITIVO[0], RANKING_COMPETITIVO[2]]
  const podiumH = [150, 190, 120]
  const medals = ['🥈','🥇','🥉']

  return (
    <div style={{ minHeight:'100vh', background:'#F5F7F2' }}>
      <Navbar />
      <div style={{ maxWidth:900, margin:'0 auto', padding:'76px 20px 48px' }}>
        <div style={{ marginBottom:24 }}>
          <h1 style={{ fontFamily:'var(--font-d)', fontSize:'clamp(22px,4vw,34px)', color:'#0A1628', marginBottom:6 }}>Ranking Acapulco</h1>
          <p style={{ fontSize:14, color:'#8AAA82' }}>Actualizado en tiempo real después de cada partido registrado</p>
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', gap:4, background:'#fff', borderRadius:11, padding:4, marginBottom:24, width:'fit-content', boxShadow:'0 2px 8px rgba(10,22,40,.06)' }}>
          {[['competitivo','🏆 Competitivo'],['recreativo','🎉 Recreativo']].map(([id,l]) => (
            <button key={id} onClick={() => setTab(id)} style={{ padding:'8px 20px', borderRadius:8, fontSize:13, fontWeight:600, background: tab===id ? '#0A1628' : 'transparent', color: tab===id ? '#fff' : '#4A6741', border:'none', transition:'all .2s' }}>{l}</button>
          ))}
        </div>

        {tab === 'competitivo' && (
          <>
            {/* Podium */}
            <div style={{ background:'linear-gradient(135deg,#0A1628,#0D2210)', borderRadius:18, padding:'32px 24px', marginBottom:22 }}>
              <h3 style={{ fontSize:13, fontWeight:700, color:'rgba(255,255,255,.5)', textAlign:'center', textTransform:'uppercase', letterSpacing:2, marginBottom:28 }}>Top 3 — Ranking Competitivo</h3>
              <div style={{ display:'flex', justifyContent:'center', alignItems:'flex-end', gap:12 }}>
                {podium.map((j,i) => (
                  <div key={j.pos} style={{ textAlign:'center', flex:1, maxWidth:180 }}>
                    <div style={{ fontSize:26, marginBottom:8 }}>{medals[i]}</div>
                    <div style={{ width:50, height:50, borderRadius:'50%', background:'linear-gradient(135deg,#00873D,#5DB827)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, fontWeight:800, color:'#fff', margin:'0 auto 8px', border:`3px solid ${i===1?'#F0A500':'rgba(255,255,255,.2)'}` }}>
                      {j.nombre.charAt(0)}
                    </div>
                    <div style={{ fontSize:13, fontWeight:700, color:'#fff', marginBottom:2 }}>{j.nombre}</div>
                    <div style={{ fontSize:11, color:'#5DB827', fontWeight:600, marginBottom:10 }}>ELO {j.elo}</div>
                    <div style={{ height:podiumH[i], background: i===1?'linear-gradient(180deg,#F0A500,#C9951A)':'rgba(255,255,255,.07)', borderRadius:'8px 8px 0 0', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <span style={{ fontSize:24, fontWeight:800, color: i===1?'#fff':'rgba(255,255,255,.4)', fontFamily:'var(--font-d)' }}>#{j.pos}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Full table */}
            <div style={{ background:'#fff', borderRadius:16, overflow:'hidden', boxShadow:'0 2px 10px rgba(10,22,40,.05)' }}>
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                <thead>
                  <tr style={{ background:'#F5F7F2', borderBottom:'2px solid #E8EDE2' }}>
                    {['#','Jugador','Nivel','ELO','W/L','Win%','Zona','↕'].map(h => (
                      <th key={h} style={{ padding:'11px 12px', textAlign:'left', fontSize:11, color:'#8AAA82', fontWeight:700, textTransform:'uppercase', letterSpacing:.5 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {RANKING_COMPETITIVO.map((j,i) => (
                    <tr key={j.pos} style={{ borderBottom:'1px solid #F5F7F2', background: j.nombre===(user?.nombre||'Diego A.')?'rgba(0,135,61,.04)':'transparent' }}>
                      <td style={{ padding:'11px 12px', fontWeight:800, color:'#0A1628', fontFamily:'var(--font-d)' }}>{j.pos}</td>
                      <td style={{ padding:'11px 12px' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <div style={{ width:30, height:30, borderRadius:'50%', background:'linear-gradient(135deg,#00873D,#5DB827)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:800, color:'#fff', flexShrink:0 }}>{j.nombre.charAt(0)}</div>
                          <span style={{ fontWeight: j.nombre===(user?.nombre||'Diego A.')?700:500, color:'#0A1628' }}>{j.nombre} {j.nombre===(user?.nombre||'Diego A.')&&'← tú'}</span>
                        </div>
                      </td>
                      <td style={{ padding:'11px 12px', color:'#4A6741', fontWeight:600 }}>{j.nivel}</td>
                      <td style={{ padding:'11px 12px', fontWeight:700, color:'#00873D' }}>{j.elo}</td>
                      <td style={{ padding:'11px 12px', color:'#8AAA82' }}>{j.wins}/{j.losses}</td>
                      <td style={{ padding:'11px 12px', fontWeight:600, color:'#0A1628' }}>{j.winrate}%</td>
                      <td style={{ padding:'11px 12px', color:'#8AAA82', fontSize:11 }}>{j.zona}</td>
                      <td style={{ padding:'11px 12px' }}>
                        <span style={{ fontSize:14, color: j.trend==='up'?'#00873D':j.trend==='down'?'#E74C3C':'#8AAA82' }}>
                          {j.trend==='up'?'↑':j.trend==='down'?'↓':'→'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'recreativo' && (
          <>
            <div style={{ background:'linear-gradient(135deg,#00873D,#0A1628)', borderRadius:18, padding:'20px 24px', marginBottom:22 }}>
              <p style={{ fontSize:13, color:'rgba(255,255,255,.75)', lineHeight:1.6 }}>🎉 <strong style={{ color:'#fff' }}>Modo Recreativo</strong> — Los puntos se ganan por participar, conocer nuevos partners y mantener fair play. ¡No importa si ganas o pierdes!</p>
            </div>
            <div style={{ background:'#fff', borderRadius:16, overflow:'hidden', boxShadow:'0 2px 10px rgba(10,22,40,.05)' }}>
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
                <thead>
                  <tr style={{ background:'#F5F7F2', borderBottom:'2px solid #E8EDE2' }}>
                    {['#','Jugador','Partidos','Partners distintos','Puntos','Zona','Insignias'].map(h => (
                      <th key={h} style={{ padding:'11px 12px', textAlign:'left', fontSize:11, color:'#8AAA82', fontWeight:700, textTransform:'uppercase', letterSpacing:.5 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {RANKING_RECREATIVO.map(j => (
                    <tr key={j.pos} style={{ borderBottom:'1px solid #F5F7F2' }}>
                      <td style={{ padding:'11px 12px', fontWeight:800, color:'#0A1628', fontFamily:'var(--font-d)' }}>{j.pos}</td>
                      <td style={{ padding:'11px 12px' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <div style={{ width:30, height:30, borderRadius:'50%', background:'linear-gradient(135deg,#F0A500,#C9951A)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:800, color:'#fff' }}>{j.nombre.charAt(0)}</div>
                          <span style={{ fontWeight:500, color:'#0A1628' }}>{j.nombre}</span>
                        </div>
                      </td>
                      <td style={{ padding:'11px 12px', color:'#4A6741', fontWeight:600 }}>{j.partidos}</td>
                      <td style={{ padding:'11px 12px', color:'#4A6741', fontWeight:600 }}>{j.partners}</td>
                      <td style={{ padding:'11px 12px', fontWeight:800, color:'#F0A500', fontFamily:'var(--font-d)' }}>{j.puntos}</td>
                      <td style={{ padding:'11px 12px', color:'#8AAA82', fontSize:11 }}>{j.zona}</td>
                      <td style={{ padding:'11px 12px' }}>{'⭐'.repeat(j.insignias)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Mi posición */}
        <div style={{ marginTop:16, background:'linear-gradient(135deg,#0A1628,#0D2210)', borderRadius:13, padding:'16px 20px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <div style={{ fontSize:11, color:'rgba(255,255,255,.5)', marginBottom:3 }}>Tu posición actual</div>
            <div style={{ fontSize:15, fontWeight:700, color:'#fff' }}>#{tab==='competitivo'?5:5} de {tab==='competitivo'?RANKING_COMPETITIVO.length:RANKING_RECREATIVO.length} jugadores</div>
          </div>
          <button onClick={() => nav('/resultado')} style={{ padding:'10px 20px', borderRadius:9, background:'linear-gradient(135deg,#00873D,#5DB827)', color:'#fff', fontSize:13, fontWeight:700 }}>
            + Registrar resultado
          </button>
        </div>
      </div>
    </div>
  )
}
