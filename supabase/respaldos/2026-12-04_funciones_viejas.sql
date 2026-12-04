-- Respaldo del 4/12/2026 de dos funciones viejas y desactivadas, borradas por la migración 0113.
CREATE OR REPLACE FUNCTION public.staff_app_prueba_destinatarios()
 RETURNS TABLE(email text, tipo text, nombre text, pais text, baja_token text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'staff_app', 'public'
AS $function$
  select null::text, null::text, null::text, null::text, null::text where false;
$function$
;

CREATE OR REPLACE FUNCTION public.tmp_red_cargar(p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'staff_app', 'public'
AS $function$
begin
  raise exception 'retirada: la carga de la red ya se hizo el 14/11';
end $function$
;
