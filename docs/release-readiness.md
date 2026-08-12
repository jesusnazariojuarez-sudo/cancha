# Release readiness — Acancha

Fecha de baseline: 9 de agosto de 2026.

## Decisión actual

**NO-GO para publicación pública inmediata en App Store o Google Play.**

## Actualización técnica — 10 de agosto de 2026

El baseline crítico fue corregido en el repositorio: existe esquema RLS validado en PostgreSQL temporal, flujos reales sin mocks, PWA completa, proyectos Capacitor iOS/Android, eliminación de cuenta, reporte/bloqueo, CI, pruebas y documentación operativa. `npm run check`, `npm run test:schema`, `npx cap sync` y `npm audit` pasan localmente.

Titular confirmado: Jesús Nazario Juárez. Soporte telefónico: +52 744 296 0920. La retención quedó definida y el registro distingue cuentas propias de cuentas de menores administradas por madre, padre o tutor. Siguen pendientes el domicilio y correo públicos, revisión jurídica, cumplimiento operativo de menores/Families, credenciales y backend real.

La decisión continúa en NO-GO público exclusivamente porque faltan despliegue/QA con infraestructura real, identidad y textos legales aprobados, dominio/soporte, firma/cuentas de tienda y artefactos instalados desde TestFlight/Internal Testing. El release gate enumera estos datos en vez de permitir una declaración falsa de “100%”.

La meta realista para el 10 de agosto de 2026 es:

1. Una PWA segura y desplegable en dominio controlado.
2. Builds internos instalables para iOS y Android, si se resuelven identificadores, firma y toolchains.
3. Inicio de QA en TestFlight y Google Play Internal Testing.
4. Paquete de metadata, privacidad, soporte y review preparado con placeholders resueltos por el dueño.

La meta no es prometer disponibilidad pública mañana. Esa fecha depende de revisión externa y, para determinadas cuentas personales de Google, de un periodo obligatorio de pruebas.

## Segunda revisión técnica — 10 de agosto de 2026 (cierre de proyecto)

Una auditoría posterior encontró que **todas las pruebas pasaban y la app aun así tenía tres
defectos que rompían flujos centrales en ejecución**: la confirmación de resultados fallaba
siempre, llenar el último lugar de un Open Match fallaba, y el calendario de reservas mostraba
todos los horarios como libres. Los tres están corregidos y ahora existe una batería que los
ejecuta de verdad (ver [TESTING.md](./TESTING.md) y [FINAL_AUDIT.md](./FINAL_AUDIT.md)).

También se aplicó la identidad Acancha: el logotipo entregado por el dueño es ahora la fuente
única de iconos, splash, favicon, Open Graph y assets de tienda.

La decisión **sigue en NO-GO público**, pero la razón cambió: ya no hay defectos conocidos en
el repositorio. Lo que falta es infraestructura y decisiones humanas: backend Supabase
desplegado, dominio conectado, variables reales, firma de binarios y el tipo/fecha de la cuenta
de Google Play.

## Baseline técnico observado

- No existían proyectos nativos iOS/Android ni IPA/AAB auditables.
- Funciones visibles de reserva/pago, invitaciones y administración utilizaban estado local o mocks.
- No había eliminación de cuenta, soporte, privacidad ni términos funcionales en rutas de app.
- Las políticas RLS permitían cambios de alto riesgo, incluido autoascenso de rol y alteración de datos sensibles.
- La PWA refería assets faltantes y el dominio previsto estaba estacionado.
- No había evidencia de pruebas automatizadas, CI, migraciones controladas ni pipeline firmado en el baseline.

Estos puntos deben reauditarse porque otros cambios pueden ocurrir después de esta fecha.

## Gates de salida

### Gate A — Seguridad y backend

- [ ] Roles solo modificables por operación privilegiada.
- [ ] Usuarios no pueden modificar ELO, pago, precio o identidad ajena.
- [ ] No se exponen email/teléfono a usuarios no autorizados.
- [ ] Reservas evitan traslapes mediante constraint/transacción servidor.
- [ ] Resultados requieren validación/disputa antes de alterar ELO.
- [ ] Pagos, si existen, usan creación y webhook del lado servidor.
- [ ] Storage tiene límites, validación y políticas de acceso/borrado.
- [ ] Caché no conserva respuestas autenticadas entre sesiones.
- [ ] Backups y restore de producción probados.

### Gate B — Producto honesto

- [ ] Todo CTA visible completa una operación real o comunica claramente que no está disponible.
- [ ] No hay mocks indistinguibles de datos reales.
- [ ] Metadata y screenshots muestran exactamente el build.
- [ ] Errores de red/backend tienen estados claros y recuperables.
- [ ] Cuenta demo permite revisar todos los roles.

Apple exige app final, URLs funcionales, demo access y backend activo: https://developer.apple.com/app-store/review/guidelines/#app-completeness

### Gate C — Legal, privacidad y comunidad

- [ ] Privacidad, términos, soporte y normas comunitarias públicos y dentro de la app.
- [ ] App Privacy y Data Safety aprobados contra binario/SDKs finales.
- [ ] Eliminación in-app y recurso web externo operativos.
- [ ] Retención aprobada y explicada.
- [ ] Reportar, bloquear, filtrar y moderar UGC funcionan.
- [ ] Audiencia/edad y territorios decididos.

Apple UGC/privacidad: https://developer.apple.com/app-store/review/guidelines/#user-generated-content

Google Account Deletion: https://support.google.com/googleplay/android-developer/answer/13327111

Google UGC: https://support.google.com/googleplay/android-developer/answer/9876937

### Gate D — PWA y web production

- [ ] Dominio final bajo control, HTTPS y sin parking/lander.
- [ ] Rewrite de SPA para todas las rutas.
- [ ] Manifest, SW, iconos y screenshots válidos.
- [ ] Estrategia única de service worker.
- [ ] Pruebas online/offline y cambio de cuenta sin fuga de datos.
- [ ] Headers de seguridad y monitorización operativa revisados.
- [ ] Build reproducible y smoke test desde deploy limpio.

### Gate E — Builds internos

- [ ] Wrapper/arquitectura aprobada.
- [ ] Bundle ID/package, versiones y signing resueltos.
- [ ] Permisos mínimos auditados en binarios.
- [ ] TestFlight interno instalado desde Apple.
- [ ] AAB instalado desde Play Internal Testing.
- [ ] QA mínimo de [internal builds](./app-stores/internal-builds-guide.md) completo.

### Gate F — Envío público

- [ ] Todos los gates anteriores cerrados.
- [ ] Screenshots, copy, clasificación, privacidad y App Access cargados.
- [ ] Cuentas demo verificadas justo antes de enviar.
- [ ] Google production access disponible.
- [ ] Dueño autoriza explícitamente Submit for Review/Publish.
- [ ] Hay equipo disponible para responder a review y corregir rechazos.

## Definición de éxito para mañana

Se considera éxito si:

- La PWA candidata pasa smoke test en el dominio final.
- No quedan vulnerabilidades P0 conocidas en autorización, datos o falsas transacciones.
- Las URLs legales y de soporte están públicas con datos aprobados por el dueño.
- Al menos un build interno por plataforma objetivo está generado, o el bloqueo exacto de cuenta/toolchain está documentado con responsable.
- Las fichas ES-MX y declaraciones de privacidad están listas para completar, sin datos inventados.
- Se inicia un ciclo de QA con evidencia y responsables.

No se considera éxito:

- Generar un wrapper que solo abre el sitio sin resolver seguridad/funcionalidad.
- Subir un build con botones que simulan reservas, pagos o mensajes.
- Declarar “no data collected” cuando existen cuentas/perfiles.
- Usar score de Lighthouse/PWABuilder como único criterio.
- Confundir “submitted”, “in review”, “internal testing” o “TestFlight” con publicación pública.

## Dependencias externas y calendario

- Google: las cuentas personales creadas después del 13 de noviembre de 2023 deben mantener al menos 12 testers opt-in durante 14 días antes de solicitar acceso a producción: https://support.google.com/googleplay/android-developer/answer/14151465
- Google: una revisión puede tardar hasta siete días o más en casos excepcionales: https://support.google.com/googleplay/android-developer/answer/9859751
- Google: API 36 será obligatoria para nuevas apps/updates desde el 31 de agosto de 2026; construir ya con API 36 evita retrabajo inmediato: https://support.google.com/googleplay/android-developer/answer/11926878
- Apple: cada versión se somete a revisión y puede requerir interacción con App Review: https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/overview-of-submitting-for-review

## Owner sign-off

| Gate | Responsable | Fecha | Estado / evidencia |
|---|---|---|---|
| Seguridad/backend | `[POR DEFINIR]` | — | Abierto |
| Producto/QA | `[POR DEFINIR]` | — | Abierto |
| Legal/privacidad | `[POR DEFINIR]` | — | Abierto |
| PWA/deploy | `[POR DEFINIR]` | — | Abierto |
| iOS/TestFlight | `[POR DEFINIR]` | — | Abierto |
| Android/Internal Testing | `[POR DEFINIR]` | — | Abierto |
| Autorización de envío | `[POR DEFINIR POR EL DUEÑO]` | — | Abierto |

Detalle de bloqueos humanos: [human-blockers.md](./app-stores/human-blockers.md).
