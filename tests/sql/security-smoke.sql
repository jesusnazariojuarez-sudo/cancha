insert into auth.users(id, email, raw_user_meta_data) values (
  '00000000-0000-0000-0000-000000000001',
  'player@example.test',
  '{"nombre":"Jugador Prueba","nivel":3.5,"modo":"Competitivo","zona":"Zona Diamante","terms_accepted_version":"2026-08-10","privacy_accepted_version":"2026-08-10","community_rules_accepted_version":"2026-08-10"}'
);

do $$
begin
  if not exists (select 1 from public.profiles where id = '00000000-0000-0000-0000-000000000001' and role = 'player') then
    raise exception 'El trigger de alta no creó un perfil seguro';
  end if;
  if (select count(*) from public.legal_acceptances where user_id = '00000000-0000-0000-0000-000000000001') <> 3 then
    raise exception 'No se registraron las aceptaciones legales';
  end if;
end;
$$;

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
set request.jwt.claim.role = 'authenticated';

do $$
begin
  begin
    update public.profiles set role = 'superadmin' where id = auth.uid();
    raise exception 'El escalamiento de rol fue permitido';
  exception when insufficient_privilege then
    null;
  end;
end;
$$;

reset role;
