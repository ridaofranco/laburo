-- LABURO · ajustes de contenido de la red de proveedores (4/12/2026), aplicados en producción.
-- 1. La ficha «Imagen e Información (Fujifilm Instax)» deja de mostrarse: vende insumos,
--    no presta un servicio en el evento. No se borra: queda con is_public = false.
-- 2. Las dos fichas de Ezeiza que no tenían provincia pasan a «Buenos Aires (Provincia)».
-- Las filas completas de antes quedan en staff_app.marketplace_profiles_resp_0412
-- (RLS prendido, sin permisos para anon ni authenticated).
create table if not exists staff_app.marketplace_profiles_resp_0412 as
  select p.*, now() as guardado_at from staff_app.marketplace_profiles p
   where p.id = '0aa820f1-1774-4f16-be16-b79001d1dd50'
      or (p.is_public and p.tipo <> 'persona' and p.pais = 'Argentina'
          and (p.provincia is null or btrim(p.provincia) = '') and p.ciudad = 'Ezeiza');
alter table staff_app.marketplace_profiles_resp_0412 enable row level security;
revoke all on staff_app.marketplace_profiles_resp_0412 from anon, authenticated, public;
update staff_app.marketplace_profiles set is_public = false, updated_at = now()
 where id = '0aa820f1-1774-4f16-be16-b79001d1dd50' and is_public;
update staff_app.marketplace_profiles set provincia = 'Buenos Aires (Provincia)', updated_at = now()
 where is_public and tipo <> 'persona' and pais = 'Argentina'
   and (provincia is null or btrim(provincia) = '') and ciudad = 'Ezeiza';
