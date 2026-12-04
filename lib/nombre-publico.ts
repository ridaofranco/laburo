/**
 * Nombre visible de una ficha pública sin datos de personas (4/12/2026).
 *
 * Al cargar proveedores y salones quedó, en 131 fichas, el nombre de un contacto,
 * su cargo o su teléfono entre paréntesis dentro de `display_name`. Mientras se
 * limpia la base, las pantallas públicas muestran el nombre de este mapa. Cuando
 * la base quede limpia la dirección vieja deja de existir, y `slugNuevo` permite
 * redirigirla a la nueva. El mapa lo genera el arreglo de la base; no se edita a mano.
 */
import mapa from "./fichas-nombre-limpio.json";

type Limpio = { nombre: string; slug: string; tipo: string };
const MAPA = mapa as Record<string, Limpio>;

export function nombrePublico(
  slug: string | null | undefined,
  displayName: string | null,
): string | null {
  const m = slug ? MAPA[slug] : undefined;
  return m ? m.nombre : displayName;
}

export function slugNuevo(slug: string, tipo: "proveedor" | "salon"): string | null {
  const m = MAPA[slug];
  return m && m.tipo === tipo && m.slug !== slug ? m.slug : null;
}
