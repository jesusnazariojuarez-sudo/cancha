# Metadatos de tienda — ES-MX

Estado: borrador. Los textos evitan afirmar que pagos y reservas están disponibles. Añadir esas funciones únicamente después de verificarlas end-to-end en producción.

## Posicionamiento aprobado para este borrador

Acancha es una plataforma de comunidad de pádel enfocada en Acapulco. El valor comunicado es crear un perfil deportivo, descubrir jugadores y clubes, consultar encuentros, torneos y ranking, y llevar historial de actividad.

No afirmar todavía:

- “Reserva y paga” o disponibilidad en tiempo real.
- “Pagos seguros” o compatibilidad con un procesador específico.
- “Notificaciones push”.
- “Offline-ready”.
- Cantidades de clubes, jugadores, reservas o calificaciones no verificadas.
- Patrocinios, afiliaciones o carácter “oficial” de clubes/ligas sin autorización.

## Apple App Store — localización Español (México)

| Campo | Borrador | Límite / estado |
|---|---|---|
| Nombre | `Acancha` | 7/30. Disponibilidad del nombre no verificada. |
| Subtítulo | `Pádel y comunidad local` | 23/30. |
| Texto promocional | `Encuentra jugadores de nivel similar, consulta clubes y sigue la actividad de la comunidad de pádel en Acapulco.` | 112/170. |
| Categoría primaria | `Deportes` | Confirmada para v1. |
| Categoría secundaria | `Estilo de vida` | Confirmada para v1. |
| Palabras clave | `pádel,Acapulco,jugadores,clubes,canchas,partidos,ranking,torneos,deportes,comunidad` | 83/100. Revalidar marcas y duplicados. |
| URL de soporte | `https://acanchaapp.site/soporte` | Debe resolver públicamente antes de revisión. |
| URL de marketing | `https://acanchaapp.site/` | Debe resolver públicamente antes de revisión. |
| URL de privacidad | `https://acanchaapp.site/privacidad` | Debe resolver públicamente antes de revisión. |
| Copyright | `2026 Jesús Nazario Juárez` | Titular confirmado el 10 de agosto de 2026. |
| SKU | `CANCHA-IOS-001` | Candidato definitivo; confirmar antes de crear el registro porque no se podrá cambiar. |
| Bundle ID | `mx.acancha.app` | Candidato configurado en Xcode; el dueño debe aprobarlo antes de la primera carga, después será permanente. |
| Clasificación por edad | `[POR COMPLETAR EN APP STORE CONNECT]` | Responder con el contenido real, incluido UGC. |

### Descripción larga

> Acancha reúne a la comunidad de pádel de Acapulco en un solo lugar.
>
> Crea tu perfil de jugador con tu nivel, estilo de juego y zona. Descubre personas con un perfil compatible, consulta clubes y revisa la actividad de la comunidad.
>
> Con Acancha puedes:
>
> • Crear y administrar tu perfil deportivo.  
> • Encontrar jugadores por nivel, estilo y zona.  
> • Consultar clubes y sus características.  
> • Explorar encuentros abiertos y torneos.  
> • Revisar el ranking y tu historial de resultados.
>
> La mayor parte de las funciones requiere una cuenta. La disponibilidad de clubes, encuentros y torneos depende de la información publicada en la plataforma.
>
> ¿Necesitas ayuda? Visita https://acanchaapp.site/soporte o llama al +52 744 296 0920.

Antes de enviar, eliminar los backticks y sustituir la URL. Si reservas o pagos no funcionan realmente, sus botones deben retirarse del build; no basta con omitirlos de la descripción.

### Novedades de la versión 1.0

> Primera versión de Acancha para la comunidad de pádel de Acapulco, con perfiles de jugador, búsqueda de comunidad, clubes, encuentros, torneos, ranking e historial deportivo.

Usar este texto solo si todas las funciones enumeradas están disponibles para el revisor.

### Assets requeridos

- Icono nativo incluido en el asset catalog de Xcode.
- Entre 1 y 10 screenshots reales del build. Deben mostrar uso de la app, no solo splash o login.
- **Ranura de esta ficha: iPhone 6.5", que acepta 1284×2778** — la resolución nativa del iPhone
  13 Pro Max. Las capturas salen del dispositivo real con TestFlight; no hace falta simulador ni
  una pantalla de 6.9". Verificado en App Store Connect el 14 de agosto de 2026.
- Usar datos y cuentas ficticias; no mostrar información de personas reales sin consentimiento.
- El target v1 está limitado a iPhone; generar para el display de iPhone de mayor resolución requerido por App Store Connect. Añadir iPad sólo en un release que lo declare y haya pasado QA específico.
- Preview de video: opcional.

Especificaciones oficiales: https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications

## Google Play — ficha principal Español (México)

| Campo | Borrador | Límite / estado |
|---|---|---|
| Nombre de la app | `Acancha` | 7/30. Disponibilidad no verificada. |
| Descripción breve | `Encuentra jugadores, clubes, encuentros y ranking de pádel en Acapulco.` | 71/80. |
| Categoría | `Deportes` | Confirmada para v1. |
| Email de soporte | `acanchaapp@gmail.com` | Confirmado el 13 de agosto de 2026; es el mismo que publica la app en `VITE_SUPPORT_EMAIL`. El teléfono es +52 744 296 0920. |
| Sitio web | `https://acanchaapp.site/` | Debe resolver públicamente antes de revisión. |
| URL de privacidad | `https://acanchaapp.site/privacidad` | Debe resolver públicamente antes de revisión. |
| URL externa de eliminación | `https://acanchaapp.site/eliminar-cuenta` | Debe resolver públicamente antes de revisión. |
| Package name | `mx.acancha.app` | Candidato configurado en Android; el dueño debe aprobarlo antes de crear la app, después será permanente. |
| Audiencia objetivo | `Todas las edades mediante cuenta propia o administrada por tutor` | Decisión del titular. No seleccionar grupos infantiles ni enviar hasta cerrar Families, moderación y QA del consentimiento de tutor. |
| Clasificación de contenido | `[POR COMPLETAR EN PLAY CONSOLE]` | Debe cubrir interacción/UGC real. |
| Contiene anuncios | `No` | El código v1 auditado no integra anuncios ni tracking. Revalidar el binario final. |

### Descripción completa

> Acancha es una plataforma para la comunidad de pádel de Acapulco.
>
> Crea tu perfil con nivel, estilo de juego y zona para descubrir jugadores con intereses compatibles. Consulta clubes, explora encuentros abiertos y torneos, revisa el ranking y lleva un historial de tu actividad deportiva.
>
> FUNCIONES PRINCIPALES
>
> • Perfil de jugador con nivel y preferencias.  
> • Descubrimiento de jugadores por nivel, estilo y zona.  
> • Directorio de clubes y canchas.  
> • Encuentros abiertos y torneos de la comunidad.  
> • Ranking e historial de resultados.
>
> La mayor parte de las funciones requiere una cuenta. La disponibilidad de clubes, encuentros y torneos depende de la información publicada en la plataforma.
>
> Soporte: https://acanchaapp.site/soporte · +52 744 296 0920

Antes de enviar, eliminar los backticks y reemplazar soporte. No añadir precios, descuentos, rankings promocionales, testimonios anónimos ni afirmaciones no verificables.

### Notas de la versión 1.0

> Primera versión para pruebas de Acancha, con perfiles, comunidad de jugadores, clubes, encuentros, torneos y ranking.

Para producción, retirar “para pruebas”. Una beta no debe promoverse como versión pública completa.

### Assets requeridos

- Icono Play de 512 × 512 PNG, distinto del adaptive launcher icon del binario cuando corresponda.
- Feature graphic y screenshots reales del build.
- Capturas en español de México; crear versiones separadas para cualquier otro idioma.
- No mostrar precios, descuentos o datos personales reales en imágenes promocionales.
- Preparar assets para teléfono y, si se distribuye allí, tablet/Chromebook.

Requisitos oficiales: https://support.google.com/googleplay/android-developer/answer/9866151

## Checklist de exactitud antes de copiar

- [ ] Cada función mencionada pasó smoke test en el build firmado.
- [ ] Se sustituyeron todos los placeholders.
- [ ] Las URLs legales y de soporte cargan sin login, geobloqueo ni redirección a una página estacionada.
- [ ] Screenshots corresponden exactamente al build enviado.
- [ ] No aparecen mocks presentados como datos reales.
- [ ] Se confirmaron derechos sobre logos, nombres, clubes, fotografías y tipografías.
- [ ] La ficha, App Privacy y Data Safety describen el mismo tratamiento de datos.

Fuentes: Apple App Information https://developer.apple.com/help/app-store-connect/reference/app-information/app-information/ y Google Play Store Listing https://support.google.com/googleplay/android-developer/answer/13393723
