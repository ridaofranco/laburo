-- staff_app_0116_avisos_de_busquedas (5/12/2026, tablero m7019)
--
-- Dos cosas:
--
-- 1. POSTULACIÓN CON UN TOQUE desde la página pública de la búsqueda
--    (/empleos/<id>). La página necesita saber, de quien mira con sesión, si
--    tiene perfil, si ya se postuló a ESA búsqueda y si aceptó los avisos.
--    staff_app_mi_postulacion devuelve eso y nada más.
--
-- 2. AVISO AL POOL POR CADA BÚSQUEDA NUEVA, por mail. Reglas:
--    * Solo a quien lo aceptó de forma expresa (avisos_busquedas_at con fecha).
--      Nadie queda anotado por defecto: la columna nace en NULL para todo el pool.
--    * Nunca a quien pidió la baja (baja_at), ni a fichas sin mail.
--    * Solo si la búsqueda es de su oficio Y de su zona (staff_app.encaje, 0107).
--    * No se le avisa a quien ya se postuló a esa búsqueda.
--    * Un solo aviso por persona y por búsqueda: la fila en gig_opening_avisos se
--      inserta AL SELECCIONAR (mismo criterio que las otras tandas: se prefiere
--      perder un mail antes que mandar dos).
--    * Solo búsquedas publicadas desde p_desde: las que ya estaban publicadas
--      cuando esto se prendió no generan una catarata de mails viejos.
--
-- Todo aditivo. No cambia ninguna función existente.

ALTER TABLE staff_app.staff_profiles
  ADD COLUMN IF NOT EXISTS avisos_busquedas_at timestamptz;

COMMENT ON COLUMN staff_app.staff_profiles.avisos_busquedas_at IS
  'Cuándo la persona aceptó recibir por mail las búsquedas nuevas de su oficio y zona. NULL = no aceptó (o lo apagó). Solo lo cambia la persona: desde su perfil, al postularse o desde el link del mail.';

CREATE TABLE IF NOT EXISTS staff_app.gig_opening_avisos (
  opening_id       uuid NOT NULL REFERENCES staff_app.gig_openings(id) ON DELETE CASCADE,
  staff_profile_id uuid NOT NULL REFERENCES staff_app.staff_profiles(id) ON DELETE CASCADE,
  enviado_at       timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (opening_id, staff_profile_id)
);
COMMENT ON TABLE staff_app.gig_opening_avisos IS
  'A quién se le avisó por mail de cada búsqueda. La clave primaria garantiza un solo aviso por persona y por búsqueda. Solo la toca el servidor (service_role).';
ALTER TABLE staff_app.gig_opening_avisos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON staff_app.gig_opening_avisos FROM anon, authenticated;

-- ── Lo que la página de la búsqueda necesita saber de quien mira ────────────
CREATE OR REPLACE FUNCTION public.staff_app_mi_postulacion(p_opening_id uuid)
RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path TO 'staff_app', 'pg_temp'
AS $$
DECLARE
  v_pid uuid := staff_app.my_staff_profile_id(NULL);
BEGIN
  IF v_pid IS NULL THEN
    RETURN jsonb_build_object('perfil', false, 'postulado', false, 'avisos', false);
  END IF;
  RETURN jsonb_build_object(
    'perfil', true,
    'postulado', EXISTS (SELECT 1 FROM staff_app.gig_applications a
                          WHERE a.opening_id = p_opening_id AND a.staff_profile_id = v_pid),
    'avisos', (SELECT sp.avisos_busquedas_at IS NOT NULL FROM staff_app.staff_profiles sp WHERE sp.id = v_pid)
  );
END;
$$;
REVOKE ALL ON FUNCTION public.staff_app_mi_postulacion(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.staff_app_mi_postulacion(uuid) TO authenticated;

-- ── La persona prende o apaga sus avisos (con sesión) ───────────────────────
CREATE OR REPLACE FUNCTION public.staff_app_set_avisos_busquedas(p_on boolean)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'staff_app', 'pg_temp'
AS $$
DECLARE
  v_pid uuid := staff_app.my_staff_profile_id(NULL);
BEGIN
  IF v_pid IS NULL THEN RETURN jsonb_build_object('ok', false, 'reason', 'not_staff'); END IF;
  UPDATE staff_app.staff_profiles sp
     SET avisos_busquedas_at = CASE WHEN p_on THEN coalesce(sp.avisos_busquedas_at, now()) ELSE NULL END
   WHERE sp.id = v_pid;
  RETURN jsonb_build_object('ok', true, 'avisos', p_on);
END;
$$;
REVOKE ALL ON FUNCTION public.staff_app_set_avisos_busquedas(boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.staff_app_set_avisos_busquedas(boolean) TO authenticated;

-- ── Lo mismo desde el link del mail (sin sesión; el servidor valida el token) ─
CREATE OR REPLACE FUNCTION public.staff_app_set_avisos_busquedas_servicio(p_id uuid, p_on boolean)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'staff_app', 'pg_temp'
AS $$
BEGIN
  UPDATE staff_app.staff_profiles sp
     SET avisos_busquedas_at = CASE WHEN p_on THEN coalesce(sp.avisos_busquedas_at, now()) ELSE NULL END
   WHERE sp.id = p_id;
  RETURN FOUND;
END;
$$;
REVOKE ALL ON FUNCTION public.staff_app_set_avisos_busquedas_servicio(uuid, boolean) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.staff_app_set_avisos_busquedas_servicio(uuid, boolean) TO service_role;

CREATE OR REPLACE FUNCTION public.staff_app_avisos_busquedas_estado(p_id uuid)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path TO 'staff_app', 'pg_temp'
AS $$
  SELECT jsonb_build_object('avisos', sp.avisos_busquedas_at IS NOT NULL, 'nombre', sp.nombre)
    FROM staff_app.staff_profiles sp WHERE sp.id = p_id;
$$;
REVOKE ALL ON FUNCTION public.staff_app_avisos_busquedas_estado(uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.staff_app_avisos_busquedas_estado(uuid) TO service_role;

-- ── La tanda: a quién hay que avisarle de qué ───────────────────────────────
-- p_solo: si viene, la tanda se limita a esa ficha (es la prueba con la cuenta
-- de DER: recorre el mismo camino que la tanda real pero no toca a nadie más).
CREATE OR REPLACE FUNCTION public.staff_app_aviso_busquedas_batch(
  p_limit integer,
  p_desde timestamptz,
  p_solo  uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'staff_app', 'pg_temp'
AS $$
DECLARE
  v jsonb;
BEGIN
  WITH candidatos AS (
    SELECT o.id AS opening_id, sp.id AS staff_profile_id
      FROM staff_app.gig_openings o
      JOIN staff_app.gigs g ON g.id = o.gig_id
      JOIN staff_app.staff_profiles sp
        ON sp.avisos_busquedas_at IS NOT NULL
       AND sp.baja_at IS NULL
       AND nullif(btrim(coalesce(sp.email, '')), '') IS NOT NULL
     WHERE o.publicado_at IS NOT NULL
       AND o.publicado_at >= p_desde
       AND o.cerrado_at IS NULL
       AND o.moderada_at IS NULL
       AND (g.starts_at IS NULL OR g.starts_at > now())
       AND (p_solo IS NULL OR sp.id = p_solo)
       AND NOT EXISTS (SELECT 1 FROM staff_app.gig_opening_avisos x
                        WHERE x.opening_id = o.id AND x.staff_profile_id = sp.id)
       AND NOT EXISTS (SELECT 1 FROM staff_app.gig_applications a
                        WHERE a.opening_id = o.id AND a.staff_profile_id = sp.id)
       AND (staff_app.encaje(sp.id, o.id)->>'rubro')::boolean
       AND (staff_app.encaje(sp.id, o.id)->>'zona')::boolean
     ORDER BY o.publicado_at ASC
     LIMIT greatest(least(coalesce(p_limit, 0), 200), 0)
  ),
  marcados AS (
    INSERT INTO staff_app.gig_opening_avisos (opening_id, staff_profile_id)
    SELECT opening_id, staff_profile_id FROM candidatos
    ON CONFLICT DO NOTHING
    RETURNING opening_id, staff_profile_id
  )
  SELECT coalesce(jsonb_agg(jsonb_build_object(
           'profile_id', sp.id,
           'email', sp.email,
           'nombre', sp.nombre,
           'opening_id', o.id,
           'role', o.role,
           'cupo', o.cupo,
           'evento', g.title,
           'empieza', g.starts_at,
           'lugar', g.venue_name,
           'publica', org.name
         )), '[]'::jsonb)
    INTO v
    FROM marcados m
    JOIN staff_app.gig_openings o ON o.id = m.opening_id
    JOIN staff_app.gigs g ON g.id = o.gig_id
    JOIN staff_app.organizations org ON org.id = o.organization_id
    JOIN staff_app.staff_profiles sp ON sp.id = m.staff_profile_id;
  RETURN v;
END;
$$;
REVOKE ALL ON FUNCTION public.staff_app_aviso_busquedas_batch(integer, timestamptz, uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.staff_app_aviso_busquedas_batch(integer, timestamptz, uuid) TO service_role;

-- Para deshacer una prueba: borra la marca de un aviso, así la tanda real puede
-- volver a avisarle a esa ficha de esa búsqueda.
CREATE OR REPLACE FUNCTION public.staff_app_aviso_busquedas_desmarcar(p_opening_id uuid, p_profile_id uuid)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'staff_app', 'pg_temp'
AS $$
BEGIN
  DELETE FROM staff_app.gig_opening_avisos
   WHERE opening_id = p_opening_id AND staff_profile_id = p_profile_id;
  RETURN FOUND;
END;
$$;
REVOKE ALL ON FUNCTION public.staff_app_aviso_busquedas_desmarcar(uuid, uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.staff_app_aviso_busquedas_desmarcar(uuid, uuid) TO service_role;

NOTIFY pgrst, 'reload schema';
