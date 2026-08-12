# Checklist de credenciales, identidad y firma

Este documento registra qué debe existir; no debe contener los secretos mismos.

## Política de custodia

- Guardar secretos en un gestor de contraseñas o secret manager aprobado por el dueño.
- Conceder acceso por rol y con MFA.
- No enviar llaves por chat ni incluirlas en tickets, screenshots, `.env.example`, builds o repositorio.
- Mantener al menos dos administradores autorizados en cuentas organizacionales, si la política del dueño lo permite.
- Documentar recuperación, rotación y revocación.

## Apple Developer y App Store Connect

- [ ] Titular legal del Apple Developer Program: `Jesús Nazario Juárez`; confirmar que el alta de Apple coincida exactamente.
- [ ] Tipo de membresía: `[INDIVIDUAL / ORGANIZACIÓN — POR DEFINIR]`.
- [ ] Membresía activa y acuerdos pendientes aceptados por Account Holder.
- [ ] Team ID registrado en el inventario seguro: `[POR DEFINIR]`.
- [ ] App Store Connect record creado por el titular.
- [ ] Nombre y SKU aprobados.
- [ ] Bundle ID definitivo aprobado antes del primer upload: `[POR DEFINIR]`.
- [ ] Bundle ID de propuesta documentado, sin asumir que está disponible.
- [ ] Signing administrado por Xcode o proceso manual decidido por el responsable de release.
- [ ] Certificado Apple Distribution vigente.
- [ ] Provisioning profile correcto para Release/App Store.
- [ ] Capabilities/entitlements limitados a lo realmente usado.
- [ ] App Store Connect API key opcional almacenada fuera del repo; issuer ID y key ID inventariados sin exponer la llave `.p8`.
- [ ] Dispositivo y cuenta para TestFlight interno disponibles.
- [ ] Contacto de App Review, teléfono y email confirmados.
- [ ] Cuenta demo activa y sin MFA/OTP variable para revisión.

Apple requiere que el Bundle ID de App Store Connect coincida con el proyecto Xcode: https://developer.apple.com/help/app-store-connect/reference/app-information/app-information/

Apple documenta uploads desde Xcode/Transporter y versiones soportadas aquí: https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/

## Google Play Console y firma Android

- [ ] Titular legal de Play Console: `Jesús Nazario Juárez`; confirmar que la verificación de Google coincida exactamente.
- [ ] Tipo y fecha de alta: `[PERSONAL/ORGANIZACIÓN Y FECHA — POR DEFINIR]`.
- [ ] Verificación de identidad, contacto y dispositivo completada.
- [ ] Confirmado si la cuenta personal está sujeta a 12 testers durante 14 días.
- [ ] App creada en Play Console por el titular.
- [ ] Package name definitivo: `[POR DEFINIR]`.
- [ ] Play App Signing habilitado; es obligatorio para apps nuevas.
- [ ] Upload key generada y respaldada en custodia segura.
- [ ] Contraseña del keystore almacenada fuera del repo.
- [ ] Certificados SHA-256 de upload y app signing registrados por separado.
- [ ] `assetlinks.json` generado con el certificado correcto si se usa TWA/App Links.
- [ ] Service account de Google Play Developer API opcional, con privilegio mínimo y llave fuera del repo.
- [ ] Cuenta demo reusable y App Access instructions cargadas en inglés.
- [ ] Target SDK del build verificado en Play Console.

Play App Signing y carga de AAB: https://developer.android.com/studio/publish/upload-bundle

Requisito de pruebas para cuentas personales nuevas: https://support.google.com/googleplay/android-developer/answer/14151465

Requisitos de target API: https://support.google.com/googleplay/android-developer/answer/11926878

## Dominio y asociaciones

- [ ] Dominio canónico aprobado: `[POR DEFINIR POR EL DUEÑO]`.
- [ ] DNS y SSL bajo control del titular; no usar dominio estacionado.
- [ ] `/privacidad`, `/terminos`, `/soporte` y `/eliminar-cuenta` públicos y estables.
- [ ] Rutas profundas responden con la app y no con 404.
- [ ] `/.well-known/assetlinks.json` sirve JSON con MIME correcto si Android usa TWA/App Links.
- [ ] `/.well-known/apple-app-site-association` sirve contenido correcto si se activan Universal Links.
- [ ] Política documentada para cambios de dominio y continuidad de URLs legales.

Trusted Web Activities verifican propiedad mediante Digital Asset Links: https://developer.android.com/develop/ui/views/layout/webapps/trusted-web-activities

## Backend, correo y pagos

- [ ] Proyecto Supabase de producción identificado: `[POR DEFINIR]`.
- [ ] URL y anon key solo en entornos autorizados; la anon key no sustituye RLS seguro.
- [ ] `service_role` exclusivamente en backend/Edge Functions; nunca en Vite ni en binario.
- [ ] MFA activo en administradores Supabase.
- [ ] SMTP de producción, remitente y URLs de confirmación/reset aprobados.
- [ ] Backups, retención y restore test documentados.
- [ ] Procesador de pagos decidido: `[POR DEFINIR POR EL DUEÑO]`.
- [ ] Llaves live, webhook secret, merchant account y responsable de conciliación custodiados fuera del repo.
- [ ] Política de reembolsos/cancelaciones aprobada antes de activar cobros.
- [ ] APNs/FCM solo si Push forma parte del release; credenciales y rotación documentadas.

Las reservas de cancha son servicios físicos y no deben usar IAP/Play Billing: Apple 3.1.3(e) https://developer.apple.com/app-store/review/guidelines/#goods-and-services-outside-of-the-app y Google Payments https://support.google.com/googleplay/android-developer/answer/9858738

## Evidencia requerida para cerrar este checklist

- Captura o export de estado de membresía y verificación, sin secretos.
- Identificadores definitivos aprobados por escrito.
- Resultado de upload firmado a TestFlight y Play Internal Testing.
- Comprobación pública de URLs legales y archivos `.well-known`.
- Registro de quién puede revocar o rotar cada credencial.
