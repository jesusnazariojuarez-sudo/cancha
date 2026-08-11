# Runbook de despliegue y rollback

## Promoción

1. Crear rama/revisión y exigir CI verde.
2. Aplicar migración primero en staging; ejecutar smoke tests por rol.
3. Ejecutar `npm ci && npm run check && npm run cap:sync` con Node 22.
4. Desplegar `dist/` en staging y probar todas las rutas profundas, manifest, SW y headers.
5. Ejecutar `npm run release:check` con `.env.production` real.
6. Aplicar la migración de producción en una ventana aprobada y desplegar Edge Functions.
7. Desplegar web con artefacto inmutable y registrar SHA/fecha/operador.
8. Generar builds firmados desde ese mismo SHA; no volver a compilar código distinto para cada tienda.

## Smoke test mínimo

- Alta y confirmación de email; login, logout y recuperación por web/deep link.
- Dos jugadores: invitar/aceptar, bloquear/reportar y resultado aceptar/rechazar.
- Admin de club: crear cancha, confirmar/cancelar reserva, subir imagen válida y rechazar archivo inválido.
- Superadmin: aprobar club, cambiar rol ajeno y observar auditoría.
- Eliminación desde app y URL pública; confirmar que ya no se puede iniciar sesión.
- PWA: instalación, actualización de SW, offline sólo para shell y cambio de cuenta sin datos heredados.

## Rollback

- Web: conservar los últimos tres artefactos y revertir el alias al SHA anterior.
- App stores: usar phased release/managed publishing; detener rollout si hay severidad alta. Un binario ya instalado no se “retira”, por lo que el backend debe mantener compatibilidad.
- Base de datos: las migraciones publicadas son forward-only. Preparar una migración correctiva; no ejecutar `down` destructivo sobre datos reales.
- Edge Functions: conservar versión anterior y redeploy inmediato si aumenta error rate.

No avanzar si la migración, backup o rollback no tiene dueño y ventana definidos.
