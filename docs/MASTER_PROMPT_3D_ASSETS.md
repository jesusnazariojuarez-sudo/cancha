# Master prompt — Pipeline de assets 3D de Acancha

Pega el bloque de abajo en Claude Code desde la raíz del repositorio.

Cubre dos entregables distintos que no deben mezclarse: material de marketing pesado que
**nunca** entra en la app, y un único modelo ligero que sí.

---

```
Vas a montar el pipeline de assets 3D de Acancha. El repositorio está en producción
(https://acanchaapp.site, backend Supabase, iOS en TestFlight), así que cualquier cosa que
añadas tiene que respetar lo que ya funciona.

## El principio que ordena todo

Existen DOS entregables, con reglas opuestas:

A) MARKETING — imágenes y modelos pesados para presentaciones, redes, landing y las fichas de
   tienda. Calidad máxima. NUNCA entran en el bundle de la app ni en `dist/`.

B) LA CANCHA ACANCHA — UN solo modelo 3D estilizado, ligero, que representa el lenguaje visual
   de la plataforma. Se muestra en todas las fichas de club por igual.

La distinción es deliberada y no es negociable: el pack de origen (`ACANCHA_ASSET_INDEX.csv`)
marca 13 de 17 clubes como `SOURCE_LINKS_ONLY__USE_RECONSTRUCTION_VIEWS`. Esos modelos NO son
esos clubes: son reconstrucciones genéricas. Presentarlos como "así es el club X" sería mostrar
datos inventados con mejor presentación, y contradice el principio que el propio README defiende:
los estados vacíos no se rellenan con demos.

Un modelo único y claramente estilizado no engaña a nadie. Diecisiete modelos con nombre de club
sí.

## Entregable A — Marketing

1. Crea `marketing/` en la raíz y añádelo a `.gitignore`. Ese material pesa cientos de MB y no
   pertenece al historial de git; si más adelante hace falta versionarlo, será con Git LFS o un
   bucket, decisión aparte.
2. Descomprime ahí el pack (`ACANCHA_ACAPULCO_PADEL_ASSET_PACK_v1.zip` y
   `ACANCHA_ACAPULCO_MESHY_READY_v1.zip`) conservando la estructura del CSV.
3. Escribe `marketing/README.md` que documente, leyendo `ACANCHA_ASSET_INDEX.csv`:
   - qué clubes tienen `DIRECT_PHOTOS_INCLUDED` (fotos reales) y cuáles no
   - que sólo los primeros pueden usarse en material que afirme representar a ese club
   - que el resto son reconstrucciones genéricas, válidas para material de marca sin nombre
4. Genera desde el pack, con sharp, los formatos que hacen falta y hoy no existen:
   - `marketing/social/` — 1080×1080 y 1080×1920 para redes
   - `marketing/deck/` — 1920×1080 para la presentación de venta a clubes
   - `store-assets/google-play-feature-1024x500.png` ya existe; NO lo toques

## Entregable B — La cancha Acancha

Éste sí entra en la app, y con presupuesto estricto.

1. Del pack, elige el GLB de mejor calidad como base. Ignora el resto: es UN modelo.
2. Optimízalo con `gltf-transform`:
   - texturas a 1024×1024 máximo, en WebP
   - geometría con compresión Meshopt
   - sin animaciones, sin cámaras, sin luces embebidas
   - PRESUPUESTO DURO: el `.glb` final debe pesar **menos de 800 KB**. Si no llegas, reduce
     texturas antes que geometría: la silueta importa más que el detalle de superficie.
3. Guárdalo en `public/3d/acancha-court.glb`.
4. Verifica el peso y falla ruidosamente si se pasa. Añade una prueba en
   `tests/production-files.test.js` que compruebe el tamaño: es el tipo de cosa que crece sin
   que nadie lo note hasta que la app tarda en abrir.

## Cómo mostrarlo

Usa `<model-viewer>` de Google, no react-three-fiber. Razones:
- Es un web component: no arrastra el árbol de dependencias de React Three Fiber
- Soporta AR nativo — en iOS abre Quick Look y el usuario ve la cancha a escala real en su suelo
- Carga diferida trivial

CUIDADO CON LA CSP. `public/.htaccess` declara `script-src 'self'`, así que cargar
model-viewer desde un CDN lo bloquearía. Instálalo como dependencia y sírvelo desde el propio
origen. NO relajes la CSP para esto: es una de las defensas que ya están en producción.

Requisitos de integración:
- Carga PEREZOSA. El `.glb` no se descarga hasta que el usuario abre la ficha de un club y el
  visor entra en viewport. Nunca en el arranque de la app.
- Mientras carga, muestra la portada del club o un placeholder con el color de marca. Nunca un
  hueco en blanco.
- Si falla la descarga o el dispositivo no soporta WebGL, la ficha funciona igual sin el visor.
  El 3D es adorno, la reserva es el producto.
- Etiqueta el visor de forma honesta: algo como "Vista de referencia — cancha estándar de pádel".
  NO lo presentes como el club.
- Accesibilidad: el visor no puede ser el único medio para ninguna información, y necesita
  alternativa textual.

## Lo que NO debes hacer

- No metas ningún `.glb` en el bundle de iOS o Android. Se sirven desde la web.
- No añadas los 8K al service worker: el precache actual son 29 entradas y ~1.2 MB, y debe
  seguir siendo del mismo orden.
- No toques `generate-icons.js` ni los assets de marca: `resources/acancha-logo-master.png`
  sigue siendo la fuente única de la identidad.
- No relajes la CSP.
- No crees un modelo por club.

## Validación

Al terminar, ejecuta y muéstrame el resultado real:
- `npm run lint` y `npm test` en verde
- el peso exacto de `public/3d/acancha-court.glb`
- el tamaño del precache del service worker antes y después
- `npm run build` y el peso total de `dist/`
- una captura del visor cargado en una ficha de club

Si el peso del precache sube más de un 10 %, para y dime por qué antes de continuar.

Trabaja en una rama aparte. No mergees a `main` sin confirmármelo: dispara despliegue a
producción.
```

---

## Por qué un solo modelo y no diecisiete

| | Un modelo estilizado | Diecisiete reconstrucciones |
|---|---|---|
| Honestidad | Es claramente el lenguaje de la plataforma | Dice ser un club que no retrata |
| Peso | <800 KB, una vez | Decenas de MB, imposible en móvil |
| Mantenimiento | Uno | Diecisiete, y crece con cada club nuevo |
| Cuando el club dé fotos reales | Conviven: 3D de marca + fotos del club | Hay que rehacer el modelo |

Cuando un club firme y entregue material, sus fotos entran en `cover_url` y `fotos`, que ya
existen en el esquema. El 3D se queda como firma visual de Acancha, no como sustituto.
