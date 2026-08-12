# Privacidad y retención operativa

Versión: 2026-08-10

Responsable confirmado: **Jesús Nazario Juárez**  
Teléfono de soporte y privacidad: **+52 744 296 0920**  
Domicilio del responsable: **pendiente de confirmación antes de producción**  
Correo público de privacidad: **pendiente de confirmar mediante `VITE_SUPPORT_EMAIL`**

Esta política operacionaliza el aviso publicado en `/privacidad`. Debe ser validada por asesoría jurídica antes de tratar datos reales.

## Participación de menores

Acancha no establece una edad mínima deportiva. Una persona menor no crea ni administra la cuenta por sí misma: la cuenta debe ser creada, consentida y supervisada por su madre, padre o tutor. El registro guarda el tipo de titular y una aceptación legal separada cuando se elige la modalidad de tutor. Estas cuentas no son descubribles, no aparecen en ranking y no pueden usar invitaciones, búsqueda de partner, Open Match ni registro público de rivales.

Esta decisión implica que, antes de publicar para audiencias infantiles, producto y operaciones deben completar las medidas de Families/menores exigidas por las tiendas, incluyendo moderación prioritaria, declaraciones de audiencia y pruebas del flujo de tutor. No se integran anuncios ni tracking en v1.

## Matriz aprobada de retención

| Categoría | Periodo | Inicio del cómputo | Disposición |
|---|---:|---|---|
| Cuenta, perfil, avatar e historial deportivo | Cuenta activa | Creación de cuenta | Eliminación del sistema activo al confirmar borrado |
| Invitación pendiente | 180 días | Creación | Eliminación automática |
| Invitación respondida o cancelada | 90 días | Respuesta o cancelación | Eliminación automática |
| Reserva sin pago | 24 meses | Fecha de reserva | Eliminación o disociación, salvo disputa u obligación legal |
| Reporte de seguridad cerrado | 24 meses | Resolución | Eliminación; legal hold sólo si está documentado |
| Evento de auditoría | 12 meses | Evento | Eliminación automática |
| Evidencia disociada de solicitud de borrado | 24 meses | Cierre | Eliminación automática |
| Backup cifrado | Máximo 35 días rodantes | Creación del backup | Sobrescritura automática; sin restauración selectiva para uso ordinario |
| Evidencia de incumplimiento contractual, si existe | Máximo 72 meses | Incumplimiento | Eliminación al concluir el plazo aplicable |

La función `public.purge_expired_data()` implementa la purga de invitaciones, reportes cerrados, auditoría y evidencia de borrado. Sólo `service_role` puede ejecutarla.

## Gate operativo

1. Programar `public.purge_expired_data()` mensualmente desde un job backend autenticado como `service_role`.
2. Alertar si el job falla o no se ejecuta durante 40 días.
3. Configurar backups cifrados con retención máxima de 35 días y probar restauración antes de datos reales.
4. Registrar cualquier legal hold con categoría, fundamento, responsable y fecha de revisión; no usarlo como retención indefinida.
5. Revisar la matriz cada seis meses o antes de añadir pagos, analytics, publicidad, push, mapas o nuevos proveedores.

## Derechos ARCO

Las solicitudes deben recibirse desde la cuenta o mediante el contacto publicado. Se verifica identidad, se acusa recepción y se responde en un máximo de 20 días hábiles; si procede, se ejecuta dentro de los 15 días hábiles siguientes. La solicitud y respuesta se conservan únicamente en la medida necesaria para probar su atención.
