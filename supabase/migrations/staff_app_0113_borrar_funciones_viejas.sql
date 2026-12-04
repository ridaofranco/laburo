-- BORRAR DOS FUNCIONES VIEJAS QUE YA NO USA NADIE (4/12/2026).
--
-- tmp_red_cargar(jsonb) se usó una sola vez para cargar la red de proveedores y
-- staff_app_prueba_destinatarios() para armar una lista de prueba de un envío.
-- Las dos estaban desactivadas (solo las podía ejecutar postgres) y ninguna
-- parte de la app las llama. La definición quedó guardada en
-- supabase/respaldos/2026-12-04_funciones_viejas.sql por si hiciera falta.

DROP FUNCTION IF EXISTS public.tmp_red_cargar(jsonb);
DROP FUNCTION IF EXISTS public.staff_app_prueba_destinatarios();
