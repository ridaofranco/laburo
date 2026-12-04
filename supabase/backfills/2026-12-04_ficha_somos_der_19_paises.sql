-- LABURO · la ficha de SOMOS DER decía «operación en seis países». Desde el 4/12/2026 va
-- «producción en 19 países» en todos los sitios. La fila de antes se suma al respaldo
-- staff_app.marketplace_profiles_resp_0412 (RLS prendido, sin permisos para anon ni authenticated).
insert into staff_app.marketplace_profiles_resp_0412
  select p.*, now() from staff_app.marketplace_profiles p
   where p.slug = 'somos-der' and p.bio like '%operación en seis países%';
update staff_app.marketplace_profiles
   set bio = replace(bio, 'operación en seis países', 'producción en 19 países'), updated_at = now()
 where slug = 'somos-der' and bio like '%operación en seis países%';
