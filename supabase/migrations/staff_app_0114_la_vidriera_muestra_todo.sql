-- LA VIDRIERA MUESTRA TODAS LAS FICHAS (4/12/2026).
--
-- POR QUÉ. Midiendo en producción: de 621 proveedores publicados con servicios,
-- la búsqueda devolvía 100 (un LIMIT sin orden, o sea cien cualesquiera), y de 93
-- salones publicados devolvía 7, porque exigía la ficha de capacidad
-- (venue_details) y casi ningún salón de la red la cargó. El mapa del sitio se
-- arma con esas mismas funciones, así que Google tampoco veía el resto.
--
-- QUÉ CAMBIA.
-- 1. staff_app_vidriera_buscar: orden fijo (verificados primero, después por
--    nombre) ANTES del tope, y el tope sube a 200. Con filtros de rubro,
--    provincia o país casi ninguna búsqueda llega al tope.
-- 2. staff_app_vidriera_salones: LEFT JOIN con venue_details, para que el salón
--    que no cargó capacidad aparezca igual. Si alguien filtra por cantidad de
--    personas, solo salen los que sí declararon capacidad: no se promete que
--    entra gente en un salón que no lo dijo. Primero van los que tienen foto.
-- 3. staff_app_vidriera_slugs (nueva): todas las direcciones públicas de
--    proveedores y salones, sin tope, para el mapa del sitio. Solo devuelve
--    direcciones, que ya son públicas.
--
-- 4. staff_app_vidriera_salon (la ficha): también LEFT JOIN. Sin esto, 86 de los
--    93 salones publicados daban 404 en su propia página.
--
-- No toca datos. Las firmas no cambian, así que la app publicada sigue andando.

CREATE OR REPLACE FUNCTION public.staff_app_vidriera_buscar(p_texto text DEFAULT NULL::text, p_categoria text DEFAULT NULL::text, p_provincia text DEFAULT NULL::text, p_pais text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'staff_app', 'pg_temp'
AS $function$
DECLARE
  v_t text := nullif(btrim(lower(coalesce(p_texto, ''))), '');
BEGIN
  RETURN coalesce((
    SELECT jsonb_agg(x ORDER BY x->>'orden', x->>'display_name')
    FROM (
      SELECT jsonb_build_object(
        'profile_id',   mp.id,
        'slug',         mp.slug,
        'display_name', mp.display_name,
        'headline',     mp.headline,
        'bio',          mp.bio,
        'ciudad',       mp.ciudad,
        'provincia',    mp.provincia,
        'pais',         mp.pais,
        'website',      mp.website,
        'instagram',    mp.instagram,
        'is_verified',  mp.is_verified,
        'orden',        CASE WHEN mp.is_verified THEN '0' ELSE '1' END,
        'servicios', (
          SELECT coalesce(jsonb_agg(jsonb_build_object(
            'categoria',    s.categoria,
            'titulo',       s.titulo,
            'descripcion',  s.descripcion,
            'precio_desde', CASE WHEN mp.armado_por IS NULL OR mp.precios_publicos THEN s.precio_desde END,
            'moneda',       s.moneda,
            'unidad',       s.unidad,
            'provincias',   s.provincias
          )), '[]'::jsonb)
          FROM staff_app.provider_services s
          WHERE s.profile_id = mp.id AND s.activo
        )
      ) AS x
      FROM staff_app.marketplace_profiles mp
      WHERE mp.tipo = 'proveedor'
        AND mp.activo
        AND mp.is_public
        AND mp.slug IS NOT NULL
        AND (p_pais IS NULL OR mp.pais = p_pais)
        AND EXISTS (
          SELECT 1 FROM staff_app.provider_services s
           WHERE s.profile_id = mp.id AND s.activo
             AND (p_categoria IS NULL OR s.categoria = p_categoria)
             AND (p_provincia IS NULL OR p_provincia = ANY (s.provincias))
        )
        AND (v_t IS NULL OR (
          lower(coalesce(mp.display_name,'')) LIKE '%' || v_t || '%'
          OR lower(coalesce(mp.headline,'')) LIKE '%' || v_t || '%'
          OR lower(coalesce(mp.bio,'')) LIKE '%' || v_t || '%'
          OR EXISTS (
            SELECT 1 FROM staff_app.provider_services s2
             WHERE s2.profile_id = mp.id AND s2.activo
               AND (lower(s2.titulo) LIKE '%' || v_t || '%'
                 OR lower(coalesce(s2.descripcion,'')) LIKE '%' || v_t || '%'
                 OR lower(s2.categoria) LIKE '%' || v_t || '%')
          )
        ))
      ORDER BY mp.is_verified DESC, lower(mp.display_name), mp.id
      LIMIT 200
    ) sub
  ), '[]'::jsonb);
END;
$function$;

CREATE OR REPLACE FUNCTION public.staff_app_vidriera_salones(p_texto text DEFAULT NULL::text, p_provincia text DEFAULT NULL::text, p_personas integer DEFAULT NULL::integer, p_pais text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'staff_app', 'pg_temp'
AS $function$
DECLARE
  v_t text := nullif(btrim(lower(coalesce(p_texto, ''))), '');
BEGIN
  RETURN coalesce((
    SELECT jsonb_agg(x ORDER BY (x->>'portada' IS NULL), lower(x->>'display_name'))
    FROM (
      SELECT jsonb_build_object(
        'slug', p.slug, 'display_name', p.display_name, 'headline', p.headline,
        'bio', p.bio, 'ciudad', p.ciudad, 'provincia', p.provincia, 'pais', p.pais,
        'is_verified', p.is_verified,
        'capacidad_min', v.capacidad_min, 'capacidad_max', v.capacidad_max,
        'superficie_m2', v.superficie_m2,
        'amenities', to_jsonb(v.amenities), 'tipos_evento', to_jsonb(v.tipos_evento),
        'catering_propio', v.catering_propio, 'estacionamiento', v.estacionamiento,
        'portada', v.fotos[1],
        'cuantas_fotos', coalesce(array_length(v.fotos, 1), 0)
      ) AS x
      FROM staff_app.marketplace_profiles p
      LEFT JOIN staff_app.venue_details v ON v.profile_id = p.id
      WHERE p.tipo = 'salon' AND p.activo AND p.is_public AND p.slug IS NOT NULL
        AND (p_provincia IS NULL OR p.provincia = p_provincia)
        AND (p_pais IS NULL OR p.pais = p_pais)
        AND (p_personas IS NULL OR (
              (v.capacidad_max IS NOT NULL OR v.capacidad_min IS NOT NULL)
          AND coalesce(v.capacidad_max, 2147483647) >= p_personas
          AND coalesce(v.capacidad_min, 0) <= p_personas))
        AND (v_t IS NULL OR (
             lower(coalesce(p.display_name,'')) LIKE '%' || v_t || '%'
          OR lower(coalesce(p.headline,''))     LIKE '%' || v_t || '%'
          OR lower(coalesce(p.bio,''))          LIKE '%' || v_t || '%'
          OR lower(coalesce(p.ciudad,''))       LIKE '%' || v_t || '%'
          OR EXISTS (SELECT 1 FROM unnest(v.tipos_evento) t WHERE lower(t) LIKE '%' || v_t || '%')
          OR EXISTS (SELECT 1 FROM unnest(v.amenities) a WHERE lower(a) LIKE '%' || v_t || '%')))
      ORDER BY (v.fotos[1] IS NULL), lower(p.display_name), p.id
      LIMIT 200
    ) sub
  ), '[]'::jsonb);
END;
$function$;

CREATE OR REPLACE FUNCTION public.staff_app_vidriera_salon(p_slug text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'staff_app', 'pg_temp'
AS $function$
DECLARE
  v jsonb;
BEGIN
  SELECT jsonb_build_object(
    'profile_id', p.id, 'slug', p.slug, 'display_name', p.display_name,
    'headline', p.headline, 'bio', p.bio, 'ciudad', p.ciudad,
    'provincia', p.provincia, 'pais', p.pais, 'direccion', v2.direccion,
    'website', p.website, 'instagram', p.instagram, 'is_verified', p.is_verified,
    'capacidad_min', v2.capacidad_min, 'capacidad_max', v2.capacidad_max,
    'superficie_m2', v2.superficie_m2,
    'amenities', to_jsonb(v2.amenities), 'tipos_evento', to_jsonb(v2.tipos_evento),
    'catering_propio', v2.catering_propio, 'estacionamiento', v2.estacionamiento,
    'fotos', to_jsonb(v2.fotos)
  ) INTO v
  FROM staff_app.marketplace_profiles p
  LEFT JOIN staff_app.venue_details v2 ON v2.profile_id = p.id
  WHERE p.slug = p_slug AND p.tipo = 'salon' AND p.activo AND p.is_public;

  IF v IS NULL THEN RETURN jsonb_build_object('ok', false, 'reason', 'no_disponible'); END IF;
  RETURN v || jsonb_build_object('ok', true);
END;
$function$;

CREATE OR REPLACE FUNCTION public.staff_app_vidriera_slugs()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'staff_app', 'pg_temp'
AS $function$
  SELECT jsonb_build_object(
    'proveedores', coalesce((
      SELECT jsonb_agg(mp.slug ORDER BY mp.slug)
        FROM staff_app.marketplace_profiles mp
       WHERE mp.tipo = 'proveedor' AND mp.activo AND mp.is_public AND mp.slug IS NOT NULL
         AND EXISTS (SELECT 1 FROM staff_app.provider_services s
                      WHERE s.profile_id = mp.id AND s.activo)), '[]'::jsonb),
    'salones', coalesce((
      SELECT jsonb_agg(p.slug ORDER BY p.slug)
        FROM staff_app.marketplace_profiles p
       WHERE p.tipo = 'salon' AND p.activo AND p.is_public AND p.slug IS NOT NULL), '[]'::jsonb)
  );
$function$;

REVOKE EXECUTE ON FUNCTION public.staff_app_vidriera_slugs() FROM public;
GRANT EXECUTE ON FUNCTION public.staff_app_vidriera_slugs() TO anon, authenticated;
