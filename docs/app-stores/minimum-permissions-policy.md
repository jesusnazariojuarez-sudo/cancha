# Política de permisos mínimos

Principio: no solicitar acceso al dispositivo por conveniencia. Cada permiso debe estar ligado a una función real, solicitarse en contexto y tener una alternativa razonable cuando el usuario lo rechace.

## Baseline observado

- La zona se elige manualmente; no existe necesidad de GPS.
- Las fotos se seleccionan mediante `input type="file"`; no existe una función que justifique leer toda la fototeca.
- No hay funciones de cámara, micrófono, contactos, calendario, Bluetooth, salud o movimiento.
- El service worker contiene listeners de Push, pero no hay suscripción completa ni backend observado.
- No hay publicidad ni tracking observados.

## Matriz de permisos

| Capacidad | Android | iOS | Decisión para primer build | Condición de activación |
|---|---|---|---|---|
| Internet | Permiso normal del manifest | Implícito | Permitido | Necesario para Supabase y contenido web. |
| Notificaciones | `POST_NOTIFICATIONS` en Android 13+ | Autorización de UserNotifications + APNs entitlement | No solicitar en baseline | Solo si existen token, backend, preferencias, baja y notificaciones útiles verificadas. Pedir tras una acción/contexto claro. |
| Seleccionar foto | Android Photo Picker, sin permiso amplio | PHPicker/system picker, sin acceso amplio cuando sea posible | Permitido mediante picker | Avatar/fotos reales, validación de archivo, borrado y moderación implementados. |
| Cámara | `CAMERA` | `NSCameraUsageDescription` | Prohibido en baseline | Solo si el dueño aprueba captura directa y existe función implementada. |
| Fototeca amplia | `READ_MEDIA_IMAGES`/storage | `NSPhotoLibraryUsageDescription` | Prohibido en baseline | Excepción documentada si el picker no cubre un caso real. |
| Ubicación precisa/aproximada | Fine/coarse location | When In Use/Always usage descriptions | Prohibido | La zona manual cubre el producto actual. |
| Contactos | `READ_CONTACTS` | Contacts usage description | Prohibido | No existe caso aprobado. |
| Micrófono | `RECORD_AUDIO` | Microphone usage description | Prohibido | No existe caso aprobado. |
| Calendario | Calendar permissions | EventKit usage description | Prohibido en baseline | Preferir exportar/compartir un evento puntual sin leer el calendario completo. |
| Tracking/Advertising ID | Advertising ID según SDK | AppTrackingTransparency/IDFA | Prohibido | Requiere decisión de negocio, nueva evaluación de privacidad y consentimiento aplicable. |
| Background location/tasks | Permisos/servicios especiales | Background Modes | Prohibido | No existe función que lo justifique. |

Android permissions overview: https://developer.android.com/guide/topics/permissions/overview

Android Photo Picker: https://developer.android.com/training/data-storage/shared/photopicker

Apple Photo Picker: https://developer.apple.com/documentation/photokit/selecting-photos-and-videos-in-ios

Apple notification authorization: https://developer.apple.com/documentation/usernotifications/asking-permission-to-use-notifications

## Patrón obligatorio de solicitud

1. Mostrar una pantalla previa que explique el beneficio concreto.
2. Solicitar el permiso únicamente al iniciar la función, no al primer launch.
3. Continuar con funcionalidad degradada si se rechaza.
4. No repetir prompts del sistema; ofrecer instrucciones para Settings solo cuando el usuario vuelva a intentar la función.
5. Registrar preferencia funcional sin inferir consentimiento para finalidades distintas.
6. Mantener los textos de propósito específicos y en ES-MX.

## Borrador de textos, solo si se activa la capacidad

Estos textos no autorizan añadir el permiso; son borradores sujetos al build final.

- Fotos/avatar: `Acancha usa la foto que elijas para mostrarla como avatar en tu perfil.`
- Fotos de club: `Acancha usa las fotos que elijas para mostrar las instalaciones del club que administras.`
- Notificaciones: `Acancha puede avisarte sobre cambios relevantes en encuentros y reservas. Puedes desactivarlas cuando quieras.`

No usar textos genéricos como “para mejorar tu experiencia”.

## Checklist de auditoría del binario

- [ ] Revisar `AndroidManifest.xml` merged manifest, no solo el archivo fuente.
- [ ] Revisar `Info.plist`, entitlements y Privacy Manifest del archive.
- [ ] Inventariar permisos agregados por plugins/SDKs transitivos.
- [ ] Probar instalación limpia y prompts en dispositivo real.
- [ ] Confirmar que App Privacy/Data Safety incluyen cualquier token o dato nuevo.
- [ ] Eliminar permisos no usados antes de firmar Release.
- [ ] Documentar evidencia y responsable de cada permiso permitido.

