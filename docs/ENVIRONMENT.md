# Configuración de entorno — Acancha v2

Regla que no se negocia: **todo lo que lleve el prefijo `VITE_` termina dentro del bundle y es
público.** Cualquier persona que descargue la app puede leerlo. Un secreto nunca lleva ese
prefijo.

## Variables del cliente (`.env`, `.env.production`)

| Variable | Obligatoria | Propósito | Desarrollo | Producción |
|---|---|---|---|---|
| `VITE_SUPABASE_URL` | Sí | Endpoint del proyecto Supabase | URL del proyecto de desarrollo | URL del proyecto de producción. Debe empezar con `https://` |
| `VITE_SUPABASE_ANON_KEY` | Sí | Clave pública (anon/publishable). Toda la autorización real vive en RLS | Clave del proyecto de desarrollo | Clave del proyecto de producción |
| `VITE_APP_URL` | Sí | Origen canónico para enlaces, deep links y textos legales | `http://localhost:5173` | `https://acanchaapp.site` |
| `VITE_SUPPORT_EMAIL` | Sí | Contacto publicado en soporte, privacidad y fichas de tienda | Buzón de pruebas | `acanchaapp@gmail.com`. Buzón monitoreado de verdad; las tiendas escriben ahí |
| `VITE_LEGAL_ADDRESS` | Sí | Domicilio del responsable en el aviso de privacidad | Puede ser un marcador | Domicilio completo real. Sin él el aviso queda como borrador |

Valores vigentes en producción, cargados en **Hostinger → Variables de entorno** (el build
ocurre allí, no en local: sin ellos la web se publica sin backend aunque el repositorio esté
bien):

```bash
VITE_SUPABASE_URL=https://bvawccjzqyfhuazljeva.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_…      # clave publishable del proyecto acancha-prod
VITE_APP_URL=https://acanchaapp.site
VITE_SUPPORT_EMAIL=acanchaapp@gmail.com
VITE_LEGAL_ADDRESS=Av. Costera Miguel Alemán 3209, Costa Azul, 39860 Acapulco de Juárez, Guerrero, México
```

Cargarlas dispara un redespliegue automático de Hostinger. Si cambias una variable y además
mergeas código, saldrán dos builds; conviene cargar primero las variables y mergear después.

Sin `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` válidos, `isSupabaseConfigured` es `false`:
las rutas públicas y legales siguen renderizando, pero autenticación y datos quedan
deshabilitados con un mensaje explícito. Es intencional, para poder revisar textos legales sin
backend.

## Secretos del backend (nunca en archivos Vite, nunca en el repositorio)

| Variable | Dónde vive | Propósito |
|---|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | Runtime de Supabase Edge Functions (inyectada por la plataforma) | Permite a `delete-account` borrar la cuenta vía Admin Auth. Ignora RLS: exponerla equivale a entregar la base completa |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Runtime de Edge Functions | Revalidar el JWT de quien llama antes de actuar |
| `ALLOWED_ORIGINS` | Variables del proyecto Supabase | Orígenes extra permitidos por CORS, separados por coma. Los de producción y Capacitor ya están por defecto |

## Firma de binarios (entorno de CI/release)

| Variable | Propósito |
|---|---|
| `CANCHA_ANDROID_KEYSTORE` | Ruta absoluta al `upload-keystore.jks` |
| `CANCHA_ANDROID_KEYSTORE_PASSWORD` | Contraseña del keystore |
| `CANCHA_ANDROID_KEY_ALIAS` | Alias de la llave de upload |
| `CANCHA_ANDROID_KEY_PASSWORD` | Contraseña de la llave |

iOS no usa variables: requiere Team ID, certificados y perfiles del Account Holder en el
llavero de la máquina de build. El keystore y los certificados **no** se versionan; perderlos
significa perder la capacidad de actualizar la app publicada.

## Puesta en marcha

```bash
nvm use          # Node 22 según .nvmrc
npm ci
cp .env.example .env   # y completar los cinco valores
npm run dev
```

## Verificación

```bash
npm run release:check
```

Falla deliberadamente si falta cualquier variable, si contiene un marcador (`tu-proyecto`,
`example.com`, `DOMICILIO_COMPLETO…`), si alguna URL no usa HTTPS, si falta un archivo
requerido del build o si la metadata de tiendas conserva placeholders humanos.

Un NO-GO aquí no es un error del código: es la señal de que todavía falta una decisión o una
credencial de una persona.

## Qué hacer si un secreto se filtra

1. Rotarlo en Supabase (o regenerar el keystore, si aplica) antes de cualquier otra cosa.
2. Revisar `audit_events` y los logs de Supabase en la ventana de exposición.
3. Invalidar sesiones activas.
4. Registrar el incidente conforme a [operations-runbook.md](./operations-runbook.md).

Reescribir el historial de Git **no** basta: hay que asumir que la clave ya fue leída.
