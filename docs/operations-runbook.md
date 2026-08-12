# Operación, continuidad e incidentes

## Monitoreo mínimo

- Disponibilidad y latencia de landing, login, Supabase y `delete-account`.
- Tasa de errores de Auth/RPC/Edge Functions y fallos de reserva por conflicto.
- Crecimiento de storage y base, invitaciones/reportes abusivos y cuentas privilegiadas.
- Alertas de certificados/dominio, cuotas y expiración de membresías de tiendas.

Asignar severidad: SEV-1 (datos/seguridad/indisponibilidad total), SEV-2 (flujo crítico degradado), SEV-3 (función secundaria). Para SEV-1: detener despliegues, preservar evidencia, revocar secretos comprometidos, informar al responsable y documentar cronología/impacto.

## Backup y restauración

1. Activar backups y, si el plan lo permite, PITR en Supabase producción.
2. Exportar mensualmente esquema y datos cifrados a almacenamiento con retención aprobada.
3. Trimestralmente restaurar a un proyecto aislado, ejecutar conteos/integridad y los smoke tests.
4. Registrar RPO/RTO observado, responsable y evidencia; un backup nunca restaurado no cierra el gate.

## Rotación

- Clave pública Supabase: rotar cuando cambie política o exista exposición; requiere rebuild web/nativo.
- Service role: rotación inmediata ante sospecha; actualizar Edge Functions y CI antes de revocar la anterior.
- Android upload key y certificados Apple: custodia dual, backup cifrado y prueba de recuperación anual.
- Acceso humano: revisión trimestral y revocación el mismo día de baja/cambio de función.

## Privacidad y moderación

- Atender reportes en el SLA aprobado, registrar decisión y permitir revisión.
- Solicitudes de datos/ARCO requieren verificación de identidad y registro de fecha/respuesta.
- La eliminación automática debe monitorear errores; fallos nunca se presentan al usuario como éxito.
- No extraer emails/teléfonos para marketing sin una base y consentimiento independientes.
- Ejecutar mensualmente `select public.purge_expired_data();` desde un job con `service_role`; nunca desde el cliente.
- Alertar si la purga falla o deja de ejecutarse durante 40 días.
- Verificar cada seis meses la matriz de [privacidad y retención](./privacy-and-retention.md).
- No iniciar datos reales hasta confirmar domicilio, correo público y backups con ciclo máximo de 35 días.

## Cierre de incidente

Documentar causa raíz, alcance, datos afectados, decisiones, notificaciones necesarias, acciones con dueño/fecha y una prueba que evite regresión. Publicar un postmortem interno sin secretos ni PII.
