# Deuda técnica

Defectos latentes conocidos: reproducidos y entendidos, pero **no corregidos a propósito**.

Ninguno bloquea el envío a App Review del 14 de agosto de 2026. Se anotan aquí para que la
próxima persona que los encuentre —o yo dentro de seis meses— no tenga que volver a
diagnosticarlos desde cero, y para que nadie los "arregle" sin ver el efecto secundario.

Cada entrada dice: qué pasa, por qué, cómo se reprodujo, a quién afecta y cuál es la corrección
correcta. Si una entrada no tiene reproducción, no pertenece a este archivo.

---

## DT-001 · `handle_new_user` asigna nivel 7.0 cuando el alta no trae metadatos

**Gravedad:** baja hoy, media en cuanto existan altas fuera del registro web.
**Detectado:** 14 de agosto de 2026, al crear las cuentas demo desde el panel de Supabase.

### Qué pasa

Un usuario creado sin `raw_user_meta_data` recibe `nivel = 7.0` —el máximo de la escala— en vez
del 3.0 previsto. Nivel 7 es competidor avanzado.

### Por qué

```sql
declare
  v_nivel numeric := 3.0;          -- ← esta línea es código muerto
begin
  v_nivel := greatest(1.0, least(7.0, (new.raw_user_meta_data->>'nivel')::numeric));
  exception when others then v_nivel := 3.0;
```

`least()` y `greatest()` **ignoran los NULL** en PostgreSQL, al contrario que la mayoría de
funciones escalares. Con el metadato ausente:

```
(NULL)::numeric              → NULL
least(7.0, NULL)             → 7.0     ← el NULL se descarta, no propaga
greatest(1.0, 7.0)           → 7.0
```

El bloque `exception` **no se dispara**: convertir NULL a `numeric` no es un error, devuelve NULL
limpiamente. Y como la asignación siempre sobrescribe la variable, el `:= 3.0` de la declaración
no llega a usarse nunca.

Es un fallo silencioso de los peores: no lanza excepción, no deja traza, y produce un valor
plausible dentro del rango válido.

### Reproducción

Verificado contra la base de producción:

```sql
select greatest(1.0, least(7.0, null::numeric));   -- devuelve 7.0, no 3.0
```

Y empíricamente: las tres cuentas demo creadas el 14/08/2026 con *Auto Confirm User* desde el
panel, sin metadatos, nacieron las tres con `nivel = 7.0`.

### A quién afecta

- **No afecta al registro web**, que es la vía normal: `Register.jsx` siempre envía `nivel`.
- **Sí afecta** a cualquier alta que no pase por ese formulario: panel de Supabase, Admin API,
  importaciones, invitaciones futuras, y a un eventual login social.

El daño no es cosmético. `find_partners` filtra por ±1.0 de nivel, así que una cuenta que nace en
7.0 sólo ve —y sólo es vista por— jugadores de 6.0 a 7.0. Un usuario nuevo por una vía alternativa
quedaría emparejado con el extremo competitivo de la comunidad sin haber elegido nada.

### Corrección

Envolver el valor antes de acotarlo, para que el NULL no se pierda:

```sql
v_nivel := greatest(1.0, least(7.0, coalesce((new.raw_user_meta_data->>'nivel')::numeric, 3.0)));
```

Va en `supabase-schema.sql` y en `supabase/migrations/`, que deben quedar idénticos —hay una
prueba que lo verifica— y se aplica a producción con una migración nueva, no editando la inicial.

Conviene acompañarla de una prueba en `tests/sql/behavior-smoke.sql` que dé de alta un usuario sin
metadatos y afirme `nivel = 3.0`. Sin esa prueba, la próxima refactorización lo reintroduce.

### Por qué no se corrige ahora

Requiere migración sobre una base de producción con usuarios reales, en el mismo día del envío a
revisión. El riesgo de tocar el trigger que crea perfiles supera al de tres cuentas demo con un
nivel alto, que además ya se corrigieron a mano.

---

## DT-002 · El `grant select on clubs to anon` está muerto

**Gravedad:** ninguna hoy; bloquea una funcionalidad futura.
**Detectado:** 14 de agosto de 2026, verificando el estado previo a los seeds.

### Qué pasa

Un visitante sin sesión no puede leer el catálogo de clubes. No es que vea cero filas: la consulta
**falla entera**.

```
GET /rest/v1/clubs   (con la anon key)
→ 401  {"code":"42501","message":"permission denied for function is_club_admin"}
```

### Por qué

El esquema concede el `select`:

```sql
grant select on public.clubs, public.canchas, public.tournaments, public.club_ratings
  to anon, authenticated;
```

Pero la política que evalúa ese `select` llama a una función que `anon` no puede ejecutar:

```sql
create policy clubs_read on public.clubs for select
  using ((activo and verificado) or public.is_club_admin(id));
```

El `revoke all on all functions in schema public from public, anon, authenticated` devolvió el
`execute` sólo a `authenticated`. Comprobado en producción:

| función | anon | authenticated |
|---|---|---|
| `is_club_admin` | **false** | true |
| `is_superadmin` | false | true |
| `local_today` | false | true |
| `get_cancha_availability` | false | true |

El `grant select` a `anon` no sirve para nada: no hay ninguna consulta que pueda completar.

### A quién afecta

**A nadie hoy.** `/canchas` está detrás de `<Private>`: sólo se llega con sesión, y ahí
`is_club_admin` sí es ejecutable y la política filtra correctamente por `activo and verificado`.

Muerde el día que quieras:

- un catálogo público de clubes sin login,
- páginas de club indexables por buscadores,
- una vista previa antes de registrarse.

Y morderá de forma confusa: el error señala una función, no el permiso que falta.

### Corrección

**Conceder el `execute`, no revocar el `select`.**

```sql
grant execute on function public.is_club_admin(uuid) to anon;
```

Es seguro: `is_club_admin` es `security definer` con `search_path` fijado, consulta si el usuario
actual administra ese club, y para `anon` —donde `auth.uid()` es NULL— devuelve `false` siempre.
No filtra nada; sólo permite que la política se evalúe hasta el final.

La alternativa —quitar el `grant select` a `anon`— dejaría el sistema coherente pero cerraría la
puerta al catálogo público, que es una función que sí queremos.

Al hacerlo, revisar en el mismo movimiento `canchas`, `tournaments` y `club_ratings`: tienen el
mismo `grant` y sus políticas pueden depender de las mismas funciones.

### Por qué no se corrige ahora

No aporta nada al envío —la app exige sesión en todas las rutas de datos— y es una escritura al
esquema de producción. Cuando exista la decisión de producto de abrir el catálogo, se hace junto
con el diseño de esas páginas.

---

## Cómo usar este archivo

- Una entrada entra aquí cuando está **reproducida**, no cuando se sospecha.
- Al corregir una, se mueve a un apartado de resueltos con el commit y la fecha, en vez de
  borrarla: el rastro de por qué existía vale más que la limpieza.
- Si una entrada lleva aquí más de dos releases, o se prioriza o se cierra como "aceptado".
