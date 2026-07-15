# Cancha — La plataforma de pádel de Acapulco

React + Vite · Deploy en Hostinger Deploy Web App

## Stack
- React 18 + React Router 6
- Vite 5 · CSS puro
- Sin backend (listo para conectar Supabase)

## Instalación local

```bash
cd cancha
npm install
npm run dev        # → http://localhost:5173
npm run build      # → genera dist/
```

## Deploy en Hostinger

1. Sube el código a GitHub: `git push origin main`
2. Hostinger → Sitios web → Añadir sitio web → **Deploy Web App**
3. Conectar repo `cancha`
4. Framework: **Vite** (auto-detectado)
5. Branch: `main` · Node: 18+
6. Deploy → live en 2-3 minutos

## Rutas

| Ruta | Descripción |
|------|-------------|
| `/` | Landing page |
| `/login` | Login |
| `/registro` | Registro con perfil de jugador |
| `/dashboard` | Dashboard principal |
| `/match` | Partner Match con filtros |
| `/canchas` | Catálogo de clubs |
| `/canchas/:id` | Calendario + reserva |
| `/ranking` | Leaderboard ELO / Recreativo |
| `/torneos` | Torneos y ligas |
| `/open-match` | Open Match |
| `/resultado` | Registrar resultado |
| `/perfil` | Perfil del jugador |

## Personalización

- **Colores**: `src/index.css` → variables CSS `--navy`, `--green`, `--lime`
- **Jugadores y datos**: `src/lib/data.js`
- **Clubs de pádel**: array `CLUBS` en `src/lib/data.js`
- **Torneos**: array `TORNEOS` en `src/lib/data.js`

## Siguiente paso — Supabase

```bash
npm install @supabase/supabase-js
```

Crear `src/lib/supabase.js` y reemplazar datos hardcoded con queries reales.

---
Construido con Claude · Julio 2026
