# Guía de builds internos

Objetivo inmediato: PWA segura y builds instalables para QA interno. Esta guía no autoriza una publicación pública hasta cerrar los gates de [release readiness](../release-readiness.md).

## 1. Gate común antes de empaquetar

- [ ] Alcance del build definido: funciones reales incluidas y demos retiradas/etiquetadas fuera de producción.
- [ ] RLS y privilegios auditados; un usuario no puede elevar rol ni alterar pago/ELO arbitrariamente.
- [ ] Reservas, resultados, moderación y eliminación probados end-to-end si están visibles.
- [ ] Variables de producción disponibles mediante canal seguro.
- [ ] URLs legales y soporte públicas.
- [ ] Build web reproducible desde lockfile.
- [ ] Tests/lint/build definidos por el equipo pasan.
- [ ] No hay secretos ni sourcemaps públicos con información sensible.
- [ ] Cuenta demo y datos ficticios listos.

## 2. PWA candidata

Procedimiento de referencia desde una copia limpia:

```sh
npm ci
npm run build
npm run preview
```

Validaciones:

- `/manifest.json`, service worker, iconos y screenshots responden 200 con MIME correcto.
- Inicio, login y cada ruta profunda cargan directamente y al recargar.
- Offline muestra un estado seguro; nunca datos autenticados cacheados de otro usuario.
- Actualización del service worker no deja clientes en una versión incompatible.
- Dominio final tiene HTTPS, no está estacionado y no redirige a un lander.
- Lighthouse/PWABuilder se usa como diagnóstico, no como sustituto de pruebas funcionales.
- Probar sesión A → logout → sesión B → sin red para descartar fuga por caché.

## 3. Decisión de wrapper

Debe quedar registrada por el dueño técnico:

- **Capacitor con assets empaquetados:** ruta consistente para iOS y Android; requiere proyectos nativos, sincronización y QA de navegación/deep links. Una envoltura web mínima aún debe ofrecer utilidad y experiencia de app suficientes para Apple.
- **TWA para Android:** viable solo con PWA pública excelente, dominio estable y Digital Asset Links. No resuelve iOS.
- **Implementación nativa dedicada:** mayor esfuerzo; no es objetivo de mañana.

Apple puede rechazar una web meramente reempaquetada bajo Guideline 4.2: https://developer.apple.com/app-store/review/guidelines/#minimum-functionality

TWA oficial: https://developer.android.com/develop/ui/views/layout/webapps/trusted-web-activities

## 4. iOS — TestFlight interno

Prerequisitos:

- Xcode compatible instalado.
- Apple Developer activo, Team ID, Bundle ID y signing resueltos.
- Proyecto `ios/` generado y versionado.
- Iconos, launch experience, Privacy Manifest, Info.plist y entitlements revisados.

Flujo de referencia después de integrar el wrapper elegido:

1. Generar el build web de producción.
2. Sincronizar assets/plugins con el proyecto iOS.
3. Abrir el workspace/project en Xcode.
4. Seleccionar Team, Bundle ID, versión y build number únicos.
5. Ejecutar en simulador y al menos un iPhone real.
6. Probar red lenta, sin red, background/foreground, links externos, login/logout y borrado.
7. `Product → Archive`, validar el archive y subir a App Store Connect.
8. Resolver warnings de privacidad/export compliance.
9. Asignar build a grupo de TestFlight interno y completar “What to Test”.

No promover a revisión pública hasta que el build haya sido procesado y el checklist funcional esté firmado.

Upload oficial: https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/

## 5. Android — Google Play Internal Testing

Prerequisitos:

- Android Studio/JDK/SDK disponibles.
- Package name y estrategia de firma aprobados.
- Proyecto `android/` o TWA generado y versionado.
- Target SDK verificado. Para evitar retrabajo inmediato, apuntar a API 36; Google lo exige para nuevas entregas desde el 31 de agosto de 2026.
- Adaptive icons, Android 12+ splash y merged manifest auditados.

Flujo de referencia:

1. Generar el build web de producción.
2. Sincronizar assets/plugins o generar TWA.
3. Ejecutar debug en emulador y dispositivo real.
4. Crear AAB release firmado con upload key.
5. Inspeccionar package, versionCode, target SDK, permisos y contenido del bundle.
6. Habilitar Play App Signing y subir el AAB a Internal Testing.
7. Cargar App Access, Data Safety y contenido mínimo requerido para revisión del track.
8. Instalar desde el enlace de Play, no únicamente por sideload.
9. Validar actualización desde build anterior y desinstalación/reinstalación.

Play App Signing/upload: https://developer.android.com/studio/publish/upload-bundle

Target API: https://support.google.com/googleplay/android-developer/answer/11926878

## 6. Matriz mínima de QA interno

| Caso | Web/PWA | iOS | Android |
|---|---:|---:|---:|
| Instalación/primer launch | Sí | Sí | Sí |
| Registro, confirmación y login | Sí | Sí | Sí |
| Logout y cambio de cuenta | Sí | Sí | Sí |
| Recuperación de contraseña | Sí | Sí | Sí |
| Perfil y preferencias | Sí | Sí | Sí |
| Reportar/bloquear UGC | Sí | Sí | Sí |
| Eliminación de cuenta | Sí | Sí | Sí |
| Rutas/deep links | Sí | Sí | Sí |
| Red lenta/sin red | Sí | Sí | Sí |
| Selector de fotos/rechazo de permiso | Si aplica | Si aplica | Si aplica |
| Notificaciones/rechazo de permiso | Si aplica | Si aplica | Si aplica |
| Reserva/pago/reembolso sandbox | Si aplica | Si aplica | Si aplica |
| Accesibilidad básica y tamaños de texto | Sí | Sí | Sí |
| Crash-free smoke test | Sí | Sí | Sí |

## 7. Evidencias del build

Conservar fuera de secretos:

- Commit o snapshot exacto.
- Hash del artefacto y version/build number.
- Resultado de tests y QA.
- Lista de permisos del binario.
- Capturas de URLs legales y backend disponible.
- Enlace TestFlight/internal testing.
- Aprobador técnico y del dueño.

