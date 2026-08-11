# Bloqueos que requieren acción humana del dueño

Ningún agente puede decidir o inventar estos elementos. “Cerrado” exige la evidencia indicada.

| ID | Bloqueo / decisión | Responsable requerido | Evidencia de cierre | Impacto |
|---|---|---|---|---|
| H-001 | Titular legal que publicará la app | Dueño / representante autorizado | Nombre legal confirmado y cuenta de tienda coincidente | Impide fichas, privacidad y publicación. |
| H-002 | Contacto público de soporte y privacidad | Dueño | Email, teléfono si aplica y URL pública operativa | Impide soporte, UGC y revisión. |
| H-003 | Dominio canónico y control DNS | Dueño / administrador DNS | Dominio resolviendo app y rutas legales por HTTPS | Impide PWA/TWA, privacidad y eliminación externa. |
| H-004 | Apple Developer activo y tipo de membresía | Account Holder | Estado activo y acceso App Store Connect | Impide TestFlight/App Store. |
| H-005 | Team ID, Bundle ID y SKU definitivos | Account Holder + técnico | Identificadores aprobados y app record creado | Impide firma/upload iOS. |
| H-006 | Google Play Console, tipo y fecha de cuenta | Account Owner | Cuenta verificada; elegibilidad de producción documentada | Puede imponer 12 testers/14 días. |
| H-007 | Package name definitivo | Account Owner + técnico | App creada y package reservado | Impide firma/upload Android. |
| H-008 | Custodia de certificados y upload key | Dueño + release manager | Backup, accesos y recuperación probados | Riesgo de perder capacidad de actualizar. |
| H-009 | Países/regiones de distribución | Dueño / legal | Lista aprobada | Define cumplimiento y disponibilidad. |
| H-010 | Audiencia, edad mínima y menores | Dueño / legal | Política y respuestas de tienda aprobadas | Puede activar requisitos de menores/Families. |
| H-011 | Controlador de datos, retención y borrado | Dueño / legal/privacidad | Matriz de retención y política aprobadas | Impide App Privacy, Data Safety y account deletion. |
| H-012 | Términos, privacidad y normas comunitarias | Dueño / asesor legal | Textos publicados y versionados | Impide UGC y revisión. |
| H-013 | Moderación, reportes, bloqueo y SLA | Dueño / operations | Responsable, canal, horarios y procedimiento | Impide lanzar UGC/social. |
| H-014 | Alcance público del primer release | Dueño de producto | Lista firmada de funciones incluidas/retiradas | Evita metadata engañosa y falsas confirmaciones. |
| H-015 | Pagos: proveedor y merchant of record | Dueño / finanzas | Cuenta live, contrato, responsable y flujo aprobado | Impide activar cobros. |
| H-016 | Cancelación, reembolso, disputas e impuestos | Dueño / legal/finanzas | Política publicada y proceso operativo | Impide pagos responsables. |
| H-017 | Accesos de producción Supabase/SMTP | Dueño / técnico autorizado | Secretos cargados en entorno y recovery owner registrado | Impide backend/auth real. |
| H-018 | Push notifications posteriores a v1 | Dueño de producto | La baseline v1 queda explícitamente sin push; cualquier activación futura requiere decisión, APNs/FCM y actualización de privacidad | No bloquea v1; bloquea añadir push sin nuevo release review. |
| H-019 | Cuentas demo y datos ficticios | Dueño de producto/operations | Tres roles verificados y credenciales cargadas en consolas | Impide revisión completa. |
| H-020 | Derechos sobre logos, fotos, nombres y clubes | Dueño / legal | Autorizaciones o sustitución por material propio | Riesgo de rechazo/reclamo. |
| H-021 | Aprobación final de metadata y screenshots | Dueño / marketing/legal | Sign-off del paquete final | Impide enviar fichas exactas. |
| H-022 | Testers Google si la cuenta está sujeta al requisito | Dueño / QA | 12 testers opt-in continuos por 14 días y producción habilitada | Impide producción Google mañana. |
| H-023 | Autoridad de “Submit for Review/Publish” | Account Holder | Persona y ventana de release confirmadas | Los agentes no deben publicar sin autorización. |

## Preguntas que deben contestarse primero

1. ¿Cuál es el nombre legal exacto y quién será Account Holder en ambas tiendas?
2. ¿Qué dominio final se usará y quién puede modificar DNS hoy?
3. ¿Ya existen ambas cuentas de developer y cuándo se creó la cuenta de Google?
4. ¿Se lanzan reservas/pagos reales en v1 o se retiran por completo?
5. ¿La app admite menores? Si no, ¿cuál será la edad mínima contractual?
6. ¿Quién modera, en cuánto tiempo y por qué canal?
7. ¿Cuánto tiempo se conserva cada categoría de datos y por qué?
8. ¿Qué proveedor cobra, reembolsa y resuelve disputas?
9. ¿Push forma parte de v1?
10. ¿Quién aprueba y ejecuta la publicación después de QA?

## Restricciones externas que no se pueden “programar”

- Google exige a cuentas personales nuevas una prueba cerrada con al menos 12 testers durante 14 días continuos: https://support.google.com/googleplay/android-developer/answer/14151465
- Google indica que la revisión puede tardar hasta siete días o más en casos excepcionales: https://support.google.com/googleplay/android-developer/answer/9859751
- Apple revisa cada versión y puede solicitar aclaraciones o rechazarla; enviar no equivale a publicar: https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/overview-of-submitting-for-review
