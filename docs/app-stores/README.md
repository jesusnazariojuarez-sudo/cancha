# Paquete documental para App Store y Google Play

Estado del paquete: borrador operativo basado en el código auditado el 9 de agosto de 2026.

Este directorio prepara la información necesaria para builds internos y futuras entregas a tiendas. No certifica que la app ya cumpla los requisitos ni sustituye la revisión legal. Todo campo marcado como `[POR DEFINIR POR EL DUEÑO]` debe resolverse antes de una entrega pública.

## Documentos

- [Metadatos ES-MX](./metadata-es-MX.md): textos de ficha para Apple y Google.
- [Credenciales y firma](./credentials-and-signing-checklist.md): accesos, identificadores, secretos y evidencias requeridas.
- [Privacidad y Data Safety](./privacy-data-safety-matrix.md): inventario conservador de datos basado en el código.
- [Review notes y cuentas demo](./review-notes-and-demo-accounts.md): plantillas para los revisores de ambas tiendas.
- [Permisos mínimos](./minimum-permissions-policy.md): permisos permitidos, prohibidos y condiciones de activación.
- [Builds internos](./internal-builds-guide.md): procedimiento y gates para PWA, TestFlight y Google Play Internal Testing.
- [Bloqueos humanos](./human-blockers.md): decisiones y accesos que solo puede aportar el dueño.
- [Readiness general](../release-readiness.md): meta realista y criterio de go/no-go.

## Reglas de uso

1. No copiar metadata a una tienda hasta que cada función mencionada haya pasado una prueba end-to-end en el mismo build.
2. No reemplazar placeholders con datos supuestos. El nombre legal, domicilio, contacto, retención, territorios y políticas comerciales requieren confirmación del dueño y, cuando corresponda, revisión legal.
3. Las declaraciones de privacidad deben cubrir el comportamiento real del binario, backend y SDKs de terceros, no solamente el código React.
4. Las credenciales, llaves privadas, archivos `.p8`, keystores y contraseñas nunca se guardan en este repositorio.
5. Cada entrega requiere revalidar este paquete contra el build final y las políticas vigentes.

## Fuentes normativas principales

- Apple App Review Guidelines: https://developer.apple.com/app-store/review/guidelines/
- Apple App Privacy: https://developer.apple.com/help/app-store-connect/manage-app-information/manage-app-privacy
- Google Play Developer Program Policy: https://support.google.com/googleplay/android-developer/answer/17190352
- Google Play Data Safety: https://support.google.com/googleplay/android-developer/answer/10787469
- Google Play Account Deletion: https://support.google.com/googleplay/android-developer/answer/13327111

