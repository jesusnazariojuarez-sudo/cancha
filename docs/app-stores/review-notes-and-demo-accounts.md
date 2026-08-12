# Review notes y cuentas demo

No guardar credenciales reales en este archivo. Los placeholders se sustituyen directamente en App Store Connect y Play Console por una persona autorizada.

## Inventario de cuentas de revisión

| Rol | Email/usuario | Contraseña | MFA/OTP | Datos ficticios preparados | Estado |
|---|---|---|---|---|---|
| Jugador | `[CARGAR EN CONSOLA, NO AQUÍ]` | `[CARGAR EN CONSOLA, NO AQUÍ]` | Debe estar desactivado o ser reusable para revisión | `[POR PREPARAR]` | Bloqueado |
| Club admin | `[CARGAR EN CONSOLA, NO AQUÍ]` | `[CARGAR EN CONSOLA, NO AQUÍ]` | Debe estar desactivado o ser reusable para revisión | `[POR PREPARAR]` | Bloqueado |
| Superadmin | `[CARGAR EN CONSOLA, NO AQUÍ]` | `[CARGAR EN CONSOLA, NO AQUÍ]` | Debe estar desactivado o ser reusable para revisión | `[POR PREPARAR]` | Bloqueado |

Las cuentas deben:

- Permanecer activas durante toda la revisión.
- Funcionar desde cualquier ubicación razonable del revisor.
- No contener PII de clientes reales.
- Tener datos suficientes para mostrar estados vacíos, activos, cancelados y completados sin pagos reales.
- No requerir SMS, OTP variable, invitación manual ni aprobación posterior.
- Permitir revisar eliminación de cuenta sin destruir la única cuenta demo; mantener cuentas separadas para ese caso.

Apple solicita demo account o demo mode y backend activo: https://developer.apple.com/app-store/review/guidelines/#before-you-submit

Google exige credenciales reusables e instrucciones en inglés: https://support.google.com/googleplay/android-developer/answer/15748846

## Apple — Notes for Review (plantilla en inglés)

Copiar solo después de sustituir todos los placeholders y verificar el build.

```text
Acancha is a padel community app focused on Acapulco, Mexico.

DEMO ACCESS
Player account
Email: [ENTER IN APP STORE CONNECT]
Password: [ENTER IN APP STORE CONNECT]

Club administrator account
Email: [ENTER IN APP STORE CONNECT]
Password: [ENTER IN APP STORE CONNECT]

Super administrator account
Email: [ENTER IN APP STORE CONNECT]
Password: [ENTER IN APP STORE CONNECT]

No OTP, SMS, invitation, or location-specific access is required. The accounts contain fictional review data only.

REVIEW PATH
1. Sign in with the player account.
2. Open Profile to review account settings and account deletion.
3. Open Partner Match to review player discovery and user reporting/blocking.
4. Open Clubs, Open Match, Tournaments, and Ranking to review community features.
5. Sign in with the club administrator account to review club management.
6. Sign in with the super administrator account to review moderation and administration.

PAYMENTS
[CHOOSE ONE AFTER OWNER DECISION]
- Payments and real bookings are not enabled in this build. No button claims to complete a purchase or booking.
OR
- Court bookings are physical services consumed outside the app. Payment is processed by [OWNER-CONFIRMED PROVIDER]. No digital content or app functionality is sold. A sandbox/test path is available as follows: [EXACT REVIEW STEPS].

ACCOUNT DELETION
The in-app path is: [EXACT NAVIGATION]. The external privacy/deletion resource is: [PUBLIC HTTPS URL].

USER-GENERATED CONTENT
Users can report content/users at: [EXACT NAVIGATION], block users at: [EXACT NAVIGATION], and contact support at: [PUBLIC SUPPORT URL]. Moderation is handled by: [OWNER-CONFIRMED PROCESS, WITHOUT PERSONAL SECRETS].

MINORS
Acancha has no minimum sporting participation age. A minor's account must be created, consented to, and supervised by their parent or legal guardian. The registration flow records this account mode and a separate guardian acceptance. [ADD THE VERIFIED CHILD-SAFETY AND MODERATION PROCESS BEFORE SUBMISSION].

BACKEND AND SUPPORT
The production review backend will remain available throughout review. Support phone: +52 744 296 0920. Support email: [OWNER-CONFIRMED OPERATIONAL EMAIL].

NON-OBVIOUS NATIVE FEATURES
[LIST ONLY FEATURES PRESENT IN THIS BUILD, OR WRITE "None"].
```

## Google Play — App Access instructions (plantilla en inglés)

```text
All core areas require a demo account. The credentials are reusable, do not expire during review, and do not require 2-Step Verification, SMS, OTP, a QR code, paid membership, or location-specific access.

Player access
Username/email: [ENTER IN PLAY CONSOLE]
Password: [ENTER IN PLAY CONSOLE]
Steps: Open the app, tap "Entrar", and enter the credentials.

Club administrator access
Username/email: [ENTER IN PLAY CONSOLE]
Password: [ENTER IN PLAY CONSOLE]
Steps: Sign in, open the profile/navigation menu, then tap "Mi Club".

Super administrator access
Username/email: [ENTER IN PLAY CONSOLE]
Password: [ENTER IN PLAY CONSOLE]
Steps: Sign in, open the profile/navigation menu, then tap "Admin".

Account deletion test
Use this separate disposable account: [ENTER IN PLAY CONSOLE]. Navigate to [EXACT IN-APP PATH]. The external deletion page is [PUBLIC HTTPS URL].

Special instructions
[EXPLAIN ANY FEATURE FLAG, SANDBOX PAYMENT, OR REVIEW-SPECIFIC DATA. DO NOT REQUIRE THE REVIEWER TO CONTACT SUPPORT TO UNLOCK ACCESS.]
```

## Smoke test previo a entregar credenciales

- [ ] Login desde una instalación limpia.
- [ ] Logout/login repetido.
- [ ] Recuperación de contraseña no invalida las cuentas demo principales.
- [ ] Todos los tabs y datos visibles para cada rol son correctos.
- [ ] Los reviewers no encuentran mocks presentados como producción.
- [ ] Eliminación funciona con cuenta desechable.
- [ ] Reportar y bloquear funciona con dos cuentas demo.
- [ ] Backend, imágenes y rutas legales cargan desde otra red.
- [ ] Las instrucciones coinciden con labels reales del build ES-MX.
- [ ] No se requieren acciones manuales del equipo durante revisión.
