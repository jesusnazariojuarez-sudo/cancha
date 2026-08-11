import React from 'react'
import ReactDOM from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App.jsx'
import './index.css'
import { initializeNativeBridge } from './lib/native.js'

registerSW({
  immediate: true,
  onNeedRefresh() {
    window.dispatchEvent(new CustomEvent('cancha:update-available'))
  },
  onOfflineReady() {
    window.dispatchEvent(new CustomEvent('cancha:offline-ready'))
  },
})

initializeNativeBridge().catch((error) => {
  console.error('No se pudo inicializar el puente nativo', error)
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
