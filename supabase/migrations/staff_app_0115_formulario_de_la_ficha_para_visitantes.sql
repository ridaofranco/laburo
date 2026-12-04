-- EL FORMULARIO DE CONSULTA DE UNA FICHA LO PUEDE LEER UN VISITANTE (4/12/2026).
--
-- La ficha pública de un salón lee su formulario de consulta con
-- staff_app_formulario_proveedor, pero la función solo estaba habilitada para
-- usuarios con sesión. A un visitante le fallaba, la página caía al formulario
-- de siempre y dejaba un error en el registro por cada visita. La función solo
-- devuelve el nombre y los campos del formulario de fichas publicadas, que es lo
-- mismo que ya se ve en la página, así que se habilita también para anon.

GRANT EXECUTE ON FUNCTION public.staff_app_formulario_proveedor(uuid) TO anon;
