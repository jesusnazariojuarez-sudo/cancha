# Matriz Apple App Privacy / Google Play Data Safety

Estado: evaluación conservadora del código y schema auditados. Debe repetirse sobre el binario final, SDKs transitivos, configuración de Supabase y proveedor de pagos.

No seleccionar respuestas definitivas en las consolas hasta que el dueño confirme retención, contratos con proveedores, países, uso secundario y funciones incluidas en el build.

## Evidencia observada

- Supabase Auth recibe email y contraseña.
- `profiles` almacena UUID, email, nombre, teléfono opcional, avatar, nivel, modo, zona, ELO y resultados.
- Existen reservas con jugador/partner, fecha, hora, precio, pago, identificador de pago y notas.
- Existen partidos, torneos, encuentros abiertos, badges y ratings con comentario.
- El código contempla avatars y fotografías de clubes en buckets públicos.
- No se observó SDK de anuncios, analytics, geolocalización del dispositivo, contactos, micrófono ni tracking publicitario.
- La baseline v1 no solicita notificaciones ni contiene suscripción/backend push.

## Matriz de datos

| Dato / categoría | Evidencia y estado | Apple App Privacy sugerido | Google Data Safety sugerido | Vinculado a identidad | Propósito previsto | Acción antes de declarar |
|---|---|---|---|---|---|---|
| Nombre | Requerido al registrarse; `profiles.nombre`. | Contact Info → Name | Personal info → Name | Sí | App functionality; Account management | Confirmar si se muestra a otros jugadores. |
| Email | Requerido por Supabase Auth y copiado a `profiles`. | Contact Info → Email Address | Personal info → Email address | Sí | Account management; Security | Documentar emails transaccionales y retención. |
| Contraseña | Enviada directamente a Supabase Auth; no debe almacenarse en tablas de app. | No tiene categoría separada; explicar proveedor en política | No declarar como texto libre; cubrir autenticación y seguridad | Sí | Account security | Confirmar TLS, política de reset y que logs nunca capturan contraseña. |
| UUID de usuario | Generado por Supabase y usado en todas las relaciones. | Identifiers → User ID | Personal info → User IDs | Sí | App functionality; Account management | Declarar como recolectado. |
| Teléfono | Campo opcional en perfiles; usado en consulta de reservas de club. | Contact Info → Phone Number | Personal info → Phone number | Sí | App functionality; Support/booking | Confirmar si el release permite capturarlo y quién puede verlo. |
| Zona declarada | Usuario elige zona de Acapulco; no usa GPS. | Evaluar Coarse Location de forma conservadora | Location → Approximate location | Sí | Personalization; App functionality | Confirmar interpretación en consola; aclarar que es manual, no ubicación del dispositivo. |
| Nivel, modo y preferencias | Perfil deportivo para matching. | Other Data / Other User Content, según formulario vigente | Personal info → Other info | Sí | Personalization; App functionality | Explicar lógica y visibilidad. |
| Avatar | Función de upload y URL pública contempladas. | User Content → Photos or Videos | Photos and videos → Photos | Sí | App functionality; Personalization | Declarar solo si se activa; definir borrado y moderación. |
| Fotos de clubes | Upload previsto; bucket público contemplado. | User Content → Photos or Videos | Photos and videos → Photos | Sí, al admin/club | App functionality | Confirmar derechos, moderación, límites y eliminación. |
| Mensaje de invitación | Persistido en `partner_invitations`, limitado a 280 caracteres y sujeto a bloqueo/reporte. | User Content → Other User Content | Messages → Other in-app messages | Sí | App functionality | Declarar; aprobar SLA de moderación y retención. |
| Ratings/comentarios | Tabla `club_ratings` contiene `comentario`; UI no confirmada. | User Content → Other User Content | App activity → Other user-generated content | Sí | App functionality | Implementar términos, reporte, moderación y borrado antes de activar. |
| Resultados y ELO | Partidos, marcador, ganador, wins/losses y ranking. | User Content / Other Data | App activity → Other user-generated content | Sí | App functionality | Definir verificación, disputas y retención. |
| Reservas | Jugadores, club, cancha, fecha/hora, precio, partner y notas. | Purchases → Purchase History; Other Data | Financial info → Purchase history; App activity | Sí | App functionality | Declarar cuando la reserva sea real; definir cancelación y retención. |
| Identificador de pago | `stripe_id` previsto; no hay flujo live verificado. | Purchases → Purchase History | Financial info → Purchase history | Sí | App functionality; Fraud prevention | Confirmar proveedor y webhook. No almacenar tarjeta/CVV. |
| Datos de tarjeta | No observados ni deben tocar el frontend/DB propio. | No recolectado por Cancha si el PSP lo procesa fuera del control del desarrollador; verificar reglas de Apple | No recolectado por Cancha si el PSP lo procesa y la definición aplicable lo permite; revisar SDK | No por Cancha | Payment processing | Confirmar integración real, DPA y comportamiento del SDK antes de contestar. |
| Diagnósticos/crashes | No SDK observado. | No recolectado en baseline | No recolectado en baseline | — | — | Recalcular si se añade Sentry/Crashlytics u otro SDK. |
| Analytics/uso | No SDK observado. | No recolectado en baseline | No recolectado en baseline | — | — | Recalcular si Hostinger, wrapper o SDK añade telemetría. |
| Device/Advertising ID | No observado. | No tracking; no IDFA observado | No advertising ID observado | — | — | No añadir AdSupport/ads sin nueva revisión. |
| Push token | No implementación completa observada. | No recolectado en baseline | Device or other IDs si se activa | Potencialmente | App functionality | Declarar y documentar solo cuando Push sea real. |

## Recolección, compartición y tracking

### Apple

- Tratar nombre, email, user ID, zona y perfil como datos recolectados y vinculados a la identidad.
- Supabase y cualquier procesador de pagos deben aparecer en la política como proveedores. Confirmar contractualmente si actúan como service providers.
- El baseline no contiene publicidad ni evidencia de tracking entre apps/sitios; no marcar “Data Used to Track You” sin evidencia.
- Si se integra analytics, crashes, social login, mapas o pagos nativos, repetir el cuestionario.

Apple exige declarar las prácticas de la app y de terceros integrados: https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy

### Google

- “Collected” y “Shared” tienen definiciones específicas. La exclusión de service provider no debe asumirse sin revisar contrato, instrucciones y uso secundario del proveedor.
- Declarar si cada dato es obligatorio/opcional y sus propósitos reales.
- No afirmar cifrado en tránsito hasta verificar HTTPS/TLS en todos los endpoints.
- No afirmar que el usuario puede solicitar borrado hasta que existan flujo in-app, recurso web externo y backend que borre datos asociados.

Guía oficial del formulario: https://support.google.com/googleplay/android-developer/answer/10787469

## Account deletion y retención

La eliminación técnica existe en app/web y Edge Function: revalida JWT, elimina avatars, borra Auth y aplica cascadas/desasociación. Sigue pendiente la aprobación humana de la política de retención.

Antes de marcar cumplimiento:

- [x] Opción de eliminación fácilmente descubrible dentro de la app.
- [x] Verificación mediante JWT vigente sin tácticas dilatorias.
- [x] Endpoint privilegiado que elimina `auth.users`, avatar y datos asociados por reglas explícitas.
- [x] Ruta web pública `/eliminar-cuenta` preparada para el dominio final requerido por Google.
- [x] Confirmación al usuario sólo después de respuesta servidor y estado auditable de la solicitud.
- [ ] Tabla de retención por categoría, motivo, periodo y responsable aprobada por el dueño/asesor legal.
- [ ] Privacidad explica excepciones legales de retención.
- [x] Avatars personales se incluyen en borrado; fotos operativas de clubes permanecen ligadas al club, no al admin que las subió.

Apple requiere eliminación dentro de la app cuando existe creación de cuenta: https://developer.apple.com/app-store/review/guidelines/#data-collection-and-storage

Google exige ruta in-app y recurso web externo, además de eliminar datos asociados: https://support.google.com/googleplay/android-developer/answer/13327111

## UGC y seguridad de comunidad

Perfiles, fotos, mensajes, comentarios y resultados pueden constituir contenido generado por usuarios. Antes de habilitarlos públicamente:

- [ ] Términos aceptados antes de crear/subir UGC.
- [ ] Definición de contenido y conducta prohibidos.
- [ ] Filtro preventivo razonable.
- [x] Reporte in-app de perfiles con motivo y detalles.
- [x] Bloqueo de usuarios aplicado a matching, invitaciones y Open Matches.
- [ ] Cola de moderación, evidencias, apelaciones y SLA definidos.
- [ ] Contacto público de seguridad/soporte.

Apple UGC Guideline 1.2: https://developer.apple.com/app-store/review/guidelines/#user-generated-content

Google Play UGC Policy: https://support.google.com/googleplay/android-developer/answer/9876937

## Aprobaciones pendientes del dueño

- Titular/controlador de datos y contacto de privacidad.
- Territorios y leyes aplicables.
- Periodos y bases de retención.
- Encargados/subencargados y transferencias internacionales.
- Política para menores y edad mínima.
- Fines secundarios, comunicaciones y marketing.
- Proveedor de pagos y soporte de disputas/reembolsos.
- Responsable y SLA de moderación.
