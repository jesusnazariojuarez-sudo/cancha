# Checklist QA de release

## Entornos y cuentas

- [ ] SHA, versión, backend y dataset de prueba registrados.
- [ ] Cuentas demo player A, player B, club_admin y superadmin sin PII real.
- [ ] Correo de confirmación/recuperación funciona y no cae en spam.
- [ ] Estado vacío probado sin clubes, torneos, ranking ni reservas.

## Funcional

- [ ] Registro acepta versiones legales vigentes y rechaza contraseña inválida.
- [ ] Matching, invitación, aceptar/rechazar, bloquear y reportar completan operaciones reales.
- [ ] Reserva evita doble booking concurrente y comunica `pending` sin cobro.
- [ ] Resultado inválido se rechaza; ELO sólo cambia al confirmar rival y no cambia dos veces.
- [ ] Torneo y Open Match controlan cupo concurrente.
- [ ] Roles no ven rutas/datos ajenos; autoascenso falla.
- [ ] Eliminación borra acceso y muestra éxito sólo tras confirmación servidor.

## Dispositivos y accesibilidad

- [ ] iPhone pequeño/grande, iPad si se distribuye, Android API 24 y API 36.
- [ ] Retrato, teclado, safe areas, volver atrás, deep links y pérdida/recuperación de red.
- [ ] VoiceOver/TalkBack, orden de foco, labels, contraste, zoom 200% y reduced motion.
- [ ] Sin overflow horizontal a 320/390/768/1440 px.

## Release

- [ ] `npm run check`, `npm run test:schema`, `npm audit` y `npm run release:check` verdes.
- [ ] AAB/IPA se instalaron desde Internal Testing/TestFlight, no por cable únicamente.
- [ ] Privacy/Data Safety, permisos, screenshots y metadata coinciden con el binario.
- [ ] URLs públicas responden 200 sin login; rutas profundas no dan 404.
- [ ] Rollback, soporte y guardia de revisión tienen dueño.
