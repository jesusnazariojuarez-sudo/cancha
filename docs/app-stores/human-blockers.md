# Bloqueos que requieren acción humana del dueño

Ningún agente puede decidir o inventar estos elementos. “Cerrado” exige la evidencia indicada.

| ID | Bloqueo / decisión | Responsable requerido | Evidencia de cierre | Impacto |
|---|---|---|---|---|
| H-001 | **CERRADO:** titular legal Jesús Nazario Juárez | Dueño / representante autorizado | Confirmado el 10 de agosto de 2026; falta que las cuentas de tienda coincidan | Ya puede usarse en fichas y aviso. |
| H-002 | **CERRADO:** canales de contacto públicos | Dueño | Teléfono +52 744 296 0920 y correo `acanchaapp@gmail.com`, confirmados el 13 de agosto de 2026 y publicados en `/soporte`, `/privacidad` y `/eliminar-cuenta` | Ninguno. Ambos canales resuelven públicamente. |
| H-003 | **CERRADO:** dominio canónico y control DNS | Dueño / administrador DNS | `https://acanchaapp.site` sirve la app con SSL; las seis rutas públicas responden 200 escribiendo la URL directa, con HSTS, CSP y X-Frame-Options aplicados por `public/.htaccess`. DNS gestionado en Hostinger | Ninguno. |
| H-004 | **CERRADO (declarado):** Apple Developer Program contratado y pagado | Account Holder | Declarado por el dueño el 10 de agosto de 2026. Falta adjuntar captura del estado "Active" en developer.apple.com y confirmar el tipo de membresía (Individual u Organization) | Ya no impide TestFlight; el tipo de membresía todavía define qué nombre aparece como vendedor. |
| H-005 | Team ID, Bundle ID y SKU definitivos | Account Holder + técnico | Identificadores aprobados y app record creado | Impide firma/upload iOS. |
| H-006 | **PARCIAL:** Google Play Console contratada y pagada | Account Owner | Declarado por el dueño el 10 de agosto de 2026. Falta el dato decisivo: **tipo de cuenta (personal u organización) y fecha de creación**, porque determina si aplica la prueba cerrada obligatoria de 12 testers × 14 días | Si la cuenta es personal y se creó después del 13/11/2023, no hay producción inmediata aunque el binario esté listo. |
| H-007 | Package name definitivo | Account Owner + técnico | App creada y package reservado | Impide firma/upload Android. |
| H-008 | Custodia de certificados y upload key | Dueño + release manager | Backup, accesos y recuperación probados | Riesgo de perder capacidad de actualizar. |
| H-009 | Países/regiones de distribución | Dueño / legal | Lista aprobada | Define cumplimiento y disponibilidad. |
| H-010 | **DECIDIDO:** sin edad mínima; menores mediante cuenta administrada por tutor | Dueño / legal | Falta completar Families, moderación infantil y respuestas de tienda | Activa requisitos de menores/Families y no permite submission inmediato. |
| H-011 | **PARCIAL:** controlador y retención definidos | Dueño / legal/privacidad | Domicilio y correo del responsable confirmados el 13 de agosto de 2026 y publicados: el aviso ya no se muestra como borrador. Falta revisión legal profesional y backup configurado | El aviso es publicable; la revisión legal sigue siendo recomendable antes de escalar. |
| H-012 | **CERRADO:** términos, privacidad y normas comunitarias | Dueño / asesor legal | Los tres textos publicados en `acanchaapp.site` y versionados en `2026-08-10`; el alta los registra en `legal_acceptances` con su versión, en la misma transacción que crea el usuario. La revisión legal profesional queda anotada en H-011 | Ninguno para revisión. |
| H-013 | Moderación, reportes, bloqueo y SLA | Dueño / operations | Responsable, canal, horarios y procedimiento | Impide lanzar UGC/social. |
| H-014 | Alcance público del primer release | Dueño de producto | Lista firmada de funciones incluidas/retiradas | Evita metadata engañosa y falsas confirmaciones. |
| H-015 | Pagos: proveedor y merchant of record | Dueño / finanzas | Cuenta live, contrato, responsable y flujo aprobado | Impide activar cobros. |
| H-016 | Cancelación, reembolso, disputas e impuestos | Dueño / legal/finanzas | Política publicada y proceso operativo | Impide pagos responsables. |
| H-017 | **PARCIAL:** accesos de producción Supabase/SMTP | Dueño / técnico autorizado | **Supabase cerrado:** proyecto `acancha-prod` (`bvawccjzqyfhuazljeva`) con migración aplicada y verificada, Edge Function desplegada, `ALLOWED_ORIGINS` configurado y las cinco `VITE_*` cargadas en Hostinger. **SMTP pendiente:** el correo sale por el compartido de Supabase (~4/hora y suele caer en spam); falta configurar Resend y sus registros DNS `send` y `resend._domainkey` | El backend real ya funciona de punta a punta. El SMTP compartido basta para pruebas, no para usuarios reales: el alta fallará de forma intermitente. |
| H-018 | Push notifications posteriores a v1 | Dueño de producto | La baseline v1 queda explícitamente sin push; cualquier activación futura requiere decisión, APNs/FCM y actualización de privacidad | No bloquea v1; bloquea añadir push sin nuevo release review. |
| H-019 | Cuentas demo y datos ficticios | Dueño de producto/operations | Tres roles verificados y credenciales cargadas en consolas | Impide revisión completa. |
| H-020 | **PARCIAL:** logotipo Acancha entregado por el dueño | Dueño / legal | El identidad visual (`resources/acancha-logo-master.png`) fue provista por el dueño el 10 de agosto de 2026 y de ahí se generan todos los iconos. Falta: (a) confirmar autoría/cesión de derechos del diseño, (b) verificar disponibilidad de la marca "Acancha" en IMPI, (c) autorización escrita de cada club para usar su nombre y fotos | El logo ya no es un placeholder; el riesgo restante es de marca registrada y de material de terceros. |
| H-021 | Aprobación final de metadata y screenshots | Dueño / marketing/legal | Sign-off del paquete final | Impide enviar fichas exactas. |
| H-022 | Testers Google si la cuenta está sujeta al requisito | Dueño / QA | 12 testers opt-in continuos por 14 días y producción habilitada | Impide producción Google mañana. |
| H-023 | Autoridad de “Submit for Review/Publish” | Account Holder | Persona y ventana de release confirmadas | Los agentes no deben publicar sin autorización. |

## Preguntas que deben contestarse primero

1. Confirmar que Jesús Nazario Juárez será también Account Holder en ambas tiendas.
2. Contestada: el dominio es `acanchaapp.site`, con DNS en Hostinger y bajo control del dueño.
3. Ambas cuentas de developer ya están pagadas. Falta el dato que cambia el calendario: **¿la cuenta de Google Play es personal o de organización, y en qué fecha se creó?**
4. ¿Se lanzan reservas/pagos reales en v1 o se retiran por completo?
5. Cerrado: admite menores únicamente con cuenta creada y administrada por madre, padre o tutor; falta operación Families completa.
6. ¿Quién modera, en cuánto tiempo y por qué canal?
7. ¿Cuánto tiempo se conserva cada categoría de datos y por qué?
8. ¿Qué proveedor cobra, reembolsa y resuelve disputas?
9. ¿Push forma parte de v1?
10. ¿Quién aprueba y ejecuta la publicación después de QA?

## Restricciones externas que no se pueden “programar”

- Google exige una prueba cerrada con al menos 12 testers opt-in durante 14 días continuos **sólo** a las cuentas **personales** creadas después del 13 de noviembre de 2023. Las cuentas de **organización** (verificadas con D-U-N-S) y las personales anteriores a esa fecha están exentas y pueden publicar directo a producción: https://support.google.com/googleplay/android-developer/answer/14151465
  - Verificado el 10 de agosto de 2026: sigue siendo 12 testers y 14 días; el mínimo bajó de 20 a 12 el 11 de diciembre de 2024 y no ha cambiado desde entonces.
  - Advertencia: hay reportes en el foro de desarrolladores de cuentas de organización a las que Play Console les pidió la prueba cerrada de todos modos. Conviene comprobar el requisito real en el panel antes de comprometer una fecha de lanzamiento.
- Google indica que la revisión puede tardar hasta siete días o más en casos excepcionales: https://support.google.com/googleplay/android-developer/answer/9859751
- Apple revisa cada versión y puede solicitar aclaraciones o rechazarla; enviar no equivale a publicar: https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/overview-of-submitting-for-review
