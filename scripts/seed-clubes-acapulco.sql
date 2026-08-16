-- Inventario oculto: los 17 clubes de pádel de Acapulco del censo de trabajo.
--
--   Pégalo completo en el SQL Editor de Supabase.
--
-- ────────────────────────────────────────────────────────────────────────────
-- ESTOS CLUBES NO SON VISIBLES PARA NADIE Y ASÍ DEBEN QUEDARSE.
--
-- Todos entran con verificado = false y activo = false. La política clubs_read
-- ya los oculta en ese estado:
--
--   create policy clubs_read on public.clubs for select
--     using ((activo and verificado) or public.is_club_admin(id));
--
-- Sólo el superadmin los ve. Ninguno de estos clubes ha firmado nada: mostrarlos
-- en la app antes del convenio sería afirmar una relación comercial que no
-- existe. Activarlos es una decisión comercial, no técnica, y se toma club por
-- club cuando cada uno acepte.
-- ────────────────────────────────────────────────────────────────────────────
--
-- QUÉ DATOS LLEVA Y CUÁLES NO
--
-- Sólo nombre, zona y —cuando consta— el número de canchas. Todo lo demás queda
-- NULL o en el valor por defecto del esquema:
--
--   · dirección, email, whatsapp          → NULL. El censo no los trae.
--   · teléfono                             → NULL, pero POR FALTA DE TRASVASE,
--                                             no porque no exista. Ver la nota
--                                             de abajo.
--   · precio_base, horarios                → valor por defecto del esquema, NO
--                                             son precios ni horarios reales.
--   · fotos, logo, cover                   → vacío. Las imágenes del paquete son
--                                             reconstrucciones, no fotos del club.
--   · canchas                              → NO se crean. Conocer el número no es
--                                             conocer su nombre, superficie ni
--                                             precio; inventarlos sería peor que
--                                             no tenerlos.
--
-- El número de canchas verificado va en `descripcion` como nota interna, que sólo
-- lee el superadmin mientras el club siga oculto.
--
-- ────────────────────────────────────────────────────────────────────────────
-- SOBRE LOS TELÉFONOS — dato pendiente, no inexistente
--
-- Los teléfonos de estos 17 clubes SÍ existen: el dueño los tiene recopilados.
-- No están aquí porque llegaron por mensaje y nunca se trasvasaron a los
-- `manifest.json` del paquete de assets, que es la fuente de la que se generó
-- este archivo. Dejarlos en NULL es deliberado: transcribir de memoria un número
-- de teléfono es la clase de error que sólo se descubre cuando alguien llama a
-- un desconocido.
--
-- Para completarlos, lo correcto es un UPDATE aparte con la lista revisada:
--
--   update public.clubs set telefono = '+52744XXXXXXX'
--    where nombre = 'La Curva Pádel Club Acapulco' and zona = 'Club Deportivo';
--
-- Este script no los pisa: el `on conflict` de abajo sólo toca `descripcion`,
-- así que los teléfonos que cargues después sobreviven a una reejecución.
-- ────────────────────────────────────────────────────────────────────────────
--
-- IDEMPOTENTE: la clave natural es (nombre, zona). Ejecutarlo dos veces no
-- duplica y no pisa ediciones hechas a mano en el panel.

begin;

-- Índice único parcial que hace posible el upsert y, de paso, impide duplicar un
-- club por descuido desde el panel.
create unique index if not exists clubs_nombre_zona_key
  on public.clubs (nombre, zona);

insert into public.clubs (nombre, zona, descripcion, activo, verificado)
values
  ('La Curva Pádel Club Acapulco',      'Club Deportivo',                   'Censo v1: 2 canchas verificadas en perfil oficial. Cubierta textil blanca; superficie azul.', false, false),
  ('Arena Padel Acapulco',              'Guitarrón',                        'Censo v1: 2 canchas verificadas.', false, false),
  ('RedBox Pádel Club',                 'Club Deportivo',                   'Censo v1: 3 canchas según directorio. Confianza media.', false, false),
  ('La Catedral del Padel',             'Costa Azul',                       'Censo v1: 3 canchas verificadas.', false, false),
  ('DNivel Padel Acapulco',             'Granjas del Marqués / Diamante',   'Censo v1: 3 canchas según fuente indirecta. Confianza media-baja: confirmar antes de activar.', false, false),
  ('Kanoa Park Pádel',                  'Playa Diamante / La Poza',         'Censo v1: 4 canchas según fuente indirecta. Confianza media.', false, false),
  ('Pádel Diamante',                    'Granjas del Marqués',              'Censo v1: número de canchas sin confirmar. Confianza media-baja.', false, false),
  ('Pádel Pedregal Costa Azul',         'Costa Azul',                       'Censo v1: número de canchas sin confirmar. Confianza media-baja.', false, false),
  ('Pádel Bahía',                       'Hornos',                           'Censo v1: número de canchas sin confirmar. Confianza media-baja.', false, false),
  ('Olimpo Pádel Acapulco',             'Magallanes',                       'Censo v1: número de canchas sin confirmar. Confianza media.', false, false),
  ('Botafumeiro Pádel Club',            'Lomas de Costa Azul',              'Censo v1: número de canchas sin confirmar. Confianza media-baja.', false, false),
  ('Pádel Marina Le Club Acapulco',     'Las Playas / Marina',              'Censo v1: número de canchas sin confirmar. Confianza media.', false, false),
  ('Aurora Padel Acapulco',             'Corbeta / Bahía',                  'Censo v1: 2 canchas verificadas.', false, false),
  ('Pádel Deportivo Acapulco',          'Club Deportivo',                   'Censo v1: número de canchas sin confirmar. Confianza media-baja.', false, false),
  ('Princess Mundo Imperial Pádel',     'Riviera Diamante',                 'Censo v1: dentro de complejo hotelero; número de canchas sin confirmar.', false, false),
  ('Las Brisas Acapulco Pádel',         'Las Brisas',                       'Censo v1: dentro de complejo hotelero; número de canchas sin confirmar.', false, false),
  ('Tres Vidas Acapulco Racquet Club',  'Barra Vieja / Plan de los Amates', 'Censo v1: 2 canchas verificadas.', false, false)
on conflict (nombre, zona) do update
  -- Sólo se refresca la nota del censo. NO se tocan activo ni verificado: si
  -- alguien ya activó un club tras firmar convenio, volver a correr esto no
  -- puede desactivarlo.
  set descripcion = excluded.descripcion,
      updated_at  = now();

commit;

-- ── Verificación ────────────────────────────────────────────────────────────
-- Debe devolver 17 filas, todas ocultas y sin canchas asociadas.
select
  count(*)                                          as clubes_censo,
  count(*) filter (where not activo and not verificado) as ocultos,
  count(*) filter (where activo or verificado)      as VISIBLES_REVISAR,
  (select count(*) from public.canchas c
     join public.clubs cl on cl.id = c.club_id
    where cl.descripcion like 'Censo v1:%')          as canchas_creadas
from public.clubs
where descripcion like 'Censo v1:%';
