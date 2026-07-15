export const NIVELES = [
  { nivel: '1.0–1.5', desc: 'Principiante absoluto', perfil: 'Primera vez en cancha o menos de 3 meses', modo: 'Recreativo' },
  { nivel: '2.0–2.5', desc: 'Logra peloteos cortos', perfil: 'Juega ocasionalmente, sin consistencia', modo: 'Recreativo' },
  { nivel: '3.0–3.5', desc: 'Control básico y posicionamiento', perfil: 'Juega 1-2 veces/semana, 6+ meses', modo: 'Ambos' },
  { nivel: '4.0–4.5', desc: 'Buen control y juego en equipo', perfil: 'Jugador habitual, torneos locales', modo: 'Ambos' },
  { nivel: '5.0–5.5', desc: 'Constancia alta y táctica', perfil: 'Competitivo, gana torneos amateurs', modo: 'Competitivo' },
  { nivel: '6.0–7.0', desc: 'Semi-profesional', perfil: 'Ex-profesional o circuito', modo: 'Competitivo' },
]

export const ZONAS = ['Zona Diamante', 'Zona Dorada', 'Centro', 'Pie de la Cuesta']

export const JUGADORES = [
  { id:1, nombre:'Rodrigo V.', nivel:4.5, elo:1420, modo:'Competitivo', zona:'Zona Diamante', wins:42, losses:18, winrate:70, disponibilidad:['Mañana','Tarde'], partidos:60, racha:5, avatar:'R', color:'#00873D' },
  { id:2, nombre:'Sofía M.', nivel:3.5, elo:1180, modo:'Recreativo', zona:'Zona Dorada', wins:28, losses:22, winrate:56, disponibilidad:['Tarde','Noche'], partidos:50, racha:2, avatar:'S', color:'#0A7E8C' },
  { id:3, nombre:'Diego A.', nivel:4.0, elo:1290, modo:'Ambos', zona:'Zona Diamante', wins:35, losses:15, winrate:70, disponibilidad:['Mañana'], partidos:50, racha:3, avatar:'D', color:'#8E44AD' },
  { id:4, nombre:'Valeria T.', nivel:3.0, elo:1090, modo:'Recreativo', zona:'Centro', wins:20, losses:25, winrate:44, disponibilidad:['Tarde'], partidos:45, racha:1, avatar:'V', color:'#E74C3C' },
  { id:5, nombre:'Carlos H.', nivel:5.0, elo:1580, modo:'Competitivo', zona:'Zona Diamante', wins:68, losses:12, winrate:85, disponibilidad:['Noche'], partidos:80, racha:8, avatar:'C', color:'#F0A500' },
  { id:6, nombre:'Ana L.', nivel:4.5, elo:1390, modo:'Ambos', zona:'Zona Dorada', wins:45, losses:20, winrate:69, disponibilidad:['Mañana','Tarde'], partidos:65, racha:4, avatar:'A', color:'#00873D' },
  { id:7, nombre:'Miguel F.', nivel:3.5, elo:1210, modo:'Recreativo', zona:'Pie de la Cuesta', wins:22, losses:28, winrate:44, disponibilidad:['Tarde','Noche'], partidos:50, racha:0, avatar:'M', color:'#2980B9' },
  { id:8, nombre:'Luisa P.', nivel:4.0, elo:1310, modo:'Competitivo', zona:'Centro', wins:38, losses:17, winrate:69, disponibilidad:['Mañana'], partidos:55, racha:6, avatar:'L', color:'#E74C8B' },
]

export const CLUBS = [
  { id:1, nombre:'Club Pádel Diamante', zona:'Zona Diamante', canchas:3, precio_base:300, rating:4.9, amenidades:['Estacionamiento','Vestidores','Iluminación','Pro shop'], color:'#00873D' },
  { id:2, nombre:'Racket Club Acapulco', zona:'Zona Dorada', canchas:2, precio_base:260, rating:4.7, amenidades:['Estacionamiento','Iluminación','Cafetería'], color:'#0A7E8C' },
  { id:3, nombre:'Pádel Deportivo Acapulco', zona:'Centro', canchas:4, precio_base:220, rating:4.6, amenidades:['Estacionamiento','Vestidores','Iluminación'], color:'#8E44AD' },
  { id:4, nombre:'Costa Pádel', zona:'Pie de la Cuesta', canchas:2, precio_base:200, rating:4.5, amenidades:['Estacionamiento','Vista al mar'], color:'#2980B9' },
  { id:5, nombre:'Las Brisas Courts', zona:'Zona Diamante', canchas:2, precio_base:350, rating:4.8, amenidades:['Estacionamiento','Vestidores','Alberca','Pro shop'], color:'#F0A500' },
]

export const TORNEOS = [
  { id:1, nombre:'Copa Diamante Julio', formato:'Eliminación', fecha:'20 Jul 2026', club:'Club Pádel Diamante', inscripcion:250, spots:16, inscritos:11, nivel:'3.5–5.0', premio:'$4,000 MXN', color:'#F0A500' },
  { id:2, nombre:'Open Recreativo Acapulco', formato:'Round Robin', fecha:'27 Jul 2026', club:'Racket Club Acapulco', inscripcion:150, spots:24, inscritos:18, nivel:'1.0–4.0', premio:'Trofeo + consumo', color:'#00873D' },
  { id:3, nombre:'Liga Empresarial Pádel', formato:'Americano', fecha:'3 Ago 2026', club:'Pádel Deportivo Acapulco', inscripcion:200, spots:32, inscritos:20, nivel:'Todos', premio:'$6,000 MXN', color:'#8E44AD' },
  { id:4, nombre:'Torneo Mensual Racket', formato:'Eliminación', fecha:'10 Ago 2026', club:'Racket Club Acapulco', inscripcion:180, spots:16, inscritos:8, nivel:'4.0–6.0', premio:'$3,000 MXN', color:'#2980B9' },
]

export const OPEN_MATCHES = [
  { id:1, organizador:'Rodrigo V.', nivel:'4.0–5.0', zona:'Zona Diamante', club:'Club Pádel Diamante', hora:'18:00', fecha:'Hoy', spots:2, costo_pp:150, modo:'Competitivo' },
  { id:2, organizador:'Sofía M.', nivel:'3.0–4.0', zona:'Zona Dorada', club:'Racket Club Acapulco', hora:'17:00', fecha:'Hoy', spots:1, costo_pp:130, modo:'Recreativo' },
  { id:3, organizador:'Carlos H.', nivel:'4.5–6.0', zona:'Zona Diamante', club:'Las Brisas Courts', hora:'20:00', fecha:'Mañana', spots:3, costo_pp:175, modo:'Competitivo' },
  { id:4, organizador:'Ana L.', nivel:'Cualquier nivel', zona:'Zona Dorada', club:'Racket Club Acapulco', hora:'10:00', fecha:'Mañana', spots:2, costo_pp:130, modo:'Recreativo' },
]

export const RANKING_COMPETITIVO = [
  { pos:1, nombre:'Carlos H.', nivel:5.0, elo:1580, wins:68, losses:12, winrate:85, zona:'Diamante', trend:'up' },
  { pos:2, nombre:'Rodrigo V.', nivel:4.5, elo:1420, wins:42, losses:18, winrate:70, zona:'Diamante', trend:'up' },
  { pos:3, nombre:'Ana L.', nivel:4.5, elo:1390, wins:45, losses:20, winrate:69, zona:'Dorada', trend:'stable' },
  { pos:4, nombre:'Luisa P.', nivel:4.0, elo:1310, wins:38, losses:17, winrate:69, zona:'Centro', trend:'up' },
  { pos:5, nombre:'Diego A.', nivel:4.0, elo:1290, wins:35, losses:15, winrate:70, zona:'Diamante', trend:'down' },
  { pos:6, nombre:'Miguel F.', nivel:3.5, elo:1210, wins:22, losses:28, winrate:44, zona:'Pie de la Cuesta', trend:'stable' },
  { pos:7, nombre:'Sofía M.', nivel:3.5, elo:1180, wins:28, losses:22, winrate:56, zona:'Dorada', trend:'up' },
  { pos:8, nombre:'Valeria T.', nivel:3.0, elo:1090, wins:20, losses:25, winrate:44, zona:'Centro', trend:'down' },
  { pos:9, nombre:'Jorge R.', nivel:3.0, elo:1070, wins:18, losses:22, winrate:45, zona:'Diamante', trend:'stable' },
  { pos:10, nombre:'Patricia N.', nivel:4.0, elo:1350, wins:40, losses:18, winrate:69, zona:'Dorada', trend:'up' },
]

export const INSIGNIAS = [
  { id:1, emoji:'🔥', nombre:'Racha Ganadora', desc:'5 victorias seguidas', desbloqueada:true },
  { id:2, emoji:'🌙', nombre:'Jugador Nocturno', desc:'10 partidos después de las 9pm', desbloqueada:true },
  { id:3, emoji:'🌍', nombre:'Social Ace', desc:'Jugó con 20 personas distintas', desbloqueada:false },
  { id:4, emoji:'📈', nombre:'En Ascenso', desc:'Subió 0.5 de nivel en 30 días', desbloqueada:true },
  { id:5, emoji:'🏆', nombre:'Campeón', desc:'Ganó un torneo en la plataforma', desbloqueada:false },
  { id:6, emoji:'🤝', nombre:'Partner Ideal', desc:'0 cancelaciones en 20 partidos', desbloqueada:true },
  { id:7, emoji:'⭐', nombre:'Favorito del Mes', desc:'Más invitaciones recibidas', desbloqueada:false },
  { id:8, emoji:'🎯', nombre:'Consistente', desc:'Jugó 1+ vez/semana por 3 meses', desbloqueada:false },
]

export const PARTIDOS_RECIENTES = [
  { rival:'Rodrigo V.', resultado:'Victoria', score:'6-3 / 6-4', fecha:'10 Jul', elo_change:+18 },
  { rival:'Carlos H.', resultado:'Derrota', score:'3-6 / 4-6', fecha:'8 Jul', elo_change:-12 },
  { rival:'Sofía M.', resultado:'Victoria', score:'6-2 / 6-1', fecha:'5 Jul', elo_change:+15 },
  { rival:'Diego A.', resultado:'Victoria', score:'7-5 / 6-4', fecha:'2 Jul', elo_change:+20 },
  { rival:'Valeria T.', resultado:'Derrota', score:'5-7 / 3-6', fecha:'29 Jun', elo_change:-10 },
]
