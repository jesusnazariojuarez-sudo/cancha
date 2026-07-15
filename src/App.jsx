import React, { useState, createContext, useContext } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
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

export const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

function Private({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

export default function App() {
  const [user, setUser] = useState(null)
  return (
    <AuthContext.Provider value={{ user, setUser }}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Register />} />
          <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
          <Route path="/match" element={<Private><Match /></Private>} />
          <Route path="/canchas" element={<Private><Canchas /></Private>} />
          <Route path="/canchas/:id" element={<Private><CanchaDetalle /></Private>} />
          <Route path="/ranking" element={<Private><Ranking /></Private>} />
          <Route path="/torneos" element={<Private><Torneos /></Private>} />
          <Route path="/open-match" element={<Private><OpenMatch /></Private>} />
          <Route path="/perfil" element={<Private><Perfil /></Private>} />
          <Route path="/resultado" element={<Private><RegistrarResultado /></Private>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  )
}
