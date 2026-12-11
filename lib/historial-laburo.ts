import "server-only";
import type { createClient } from "@/lib/supabase/server";

/**
 * LO QUE LA PERSONA HIZO POR LABURO Y QUIÉN LA CONTRATA (11/12/2026).
 *
 * Dos huecos que salieron de la investigación de competidores del 11/12: las
 * quejas contra Instawork, Qwick y Temper son de mozos que no aparecen y de
 * gente que no sabe con quién va a trabajar. Los datos estaban en la base y no
 * se mostraban:
 *
 * 1. En la ficha que ve una productora, el número de eventos era el que la
 *    persona cargó a mano al anotarse. Los eventos que trabajó por LABURO (una
 *    propuesta aceptada de un evento que ya terminó) y si fichó desde el
 *    teléfono no aparecían.
 * 2. En el panel del trabajador, las propuestas, la agenda y el historial
 *    mostraban el evento y el rol pero no la productora o agencia que contrata.
 *
 * ── TODO CON LA SESIÓN DE QUIEN MIRA ──
 * La llave de servicio no tiene permiso sobre las tablas de staff_app (está
 * cerrada a propósito), así que acá no hay atajos: se lee con el cliente de la
 * sesión y la RLS decide. Eso deja dos límites, que se levantan con la función
 * nueva escrita en PARA-FRANCO/PLAN-NUMERO-1/PARA-APROBAR.md (11/12):
 * - La ficha muestra lo que la persona trabajó con la productora que mira; lo
 *   trabajado con otras productoras no se puede leer todavía.
 * - El panel conoce el nombre de la productora solo de los eventos que tienen
 *   una búsqueda abierta (la función de búsquedas ya lo trae). La función de
 *   ofertas del trabajador no lo devuelve.
 */

type Db = Awaited<ReturnType<typeof createClient>>;

export interface EventoTrabajado {
  gigId: string;
  fecha: string | null;
  rol: string | null;
  titulo: string | null;
  fichoEntrada: boolean;
  fichoSalida: boolean;
}

/**
 * ¿El evento ya terminó? Misma regla que el panel del trabajador: con hora de
 * fin, dos horas después del fin; sin hora de fin, doce horas después del inicio.
 */
export function eventoTerminado(
  startsAt: string | null,
  endsAt: string | null,
  ahora = Date.now(),
): boolean {
  const t = (iso: string | null) => (iso ? new Date(iso).getTime() : NaN);
  const fin = t(endsAt);
  if (!Number.isNaN(fin)) return fin < ahora - 2 * 3600 * 1000;
  const ini = t(startsAt);
  return !Number.isNaN(ini) && ini < ahora - 12 * 3600 * 1000;
}

/**
 * Eventos que la persona ya trabajó con esta productora: las propuestas
 * aceptadas (que la ficha ya leyó, filtradas por la productora) de eventos
 * terminados, con lo que fichó. Si la lectura del fichaje falla, se muestran
 * los eventos sin ese dato.
 */
export async function eventosTrabajados(
  supabase: Db,
  staffProfileId: string,
  ofertas: {
    gig_id: string | null;
    role: string | null;
    gig_title: string | null;
    status: string | null;
    gig_starts_at: string | null;
    gig_ends_at: string | null;
  }[],
  orgId: string | null,
): Promise<EventoTrabajado[]> {
  const ahora = Date.now();
  const vistos = new Set<string>();
  const hechos = ofertas.filter((o) => {
    if (o.status !== "accepted" || !o.gig_id || vistos.has(o.gig_id)) return false;
    if (!eventoTerminado(o.gig_starts_at, o.gig_ends_at, ahora)) return false;
    vistos.add(o.gig_id);
    return true;
  });
  if (hechos.length === 0) return [];

  const fichaje = new Map<string, { in: boolean; out: boolean }>();
  let q = supabase
    .from("staff_app_attendance")
    .select("gig_id,check_in_at,check_out_at")
    .eq("staff_profile_id", staffProfileId)
    .in("gig_id", hechos.map((o) => o.gig_id!));
  if (orgId) q = q.eq("organization_id", orgId);
  const { data, error } = await q;
  if (error) console.error("[historial] no se pudo leer el fichaje:", error.message);
  for (const a of (data ?? []) as {
    gig_id: string;
    check_in_at: string | null;
    check_out_at: string | null;
  }[]) {
    fichaje.set(a.gig_id, { in: a.check_in_at != null, out: a.check_out_at != null });
  }

  return hechos
    .map((o) => {
      const f = fichaje.get(o.gig_id!);
      return {
        gigId: o.gig_id!,
        fecha: o.gig_starts_at,
        rol: o.role?.trim() || null,
        titulo: o.gig_title?.trim() || null,
        fichoEntrada: f?.in ?? false,
        fichoSalida: f?.out ?? false,
      };
    })
    .sort((a, b) => (b.fecha ?? "").localeCompare(a.fecha ?? ""));
}

/**
 * gig_id → nombre de la productora, para el panel del trabajador, con lo que ya
 * devuelve la función de búsquedas abiertas (cada búsqueda trae quién publica).
 * Cubre los eventos con una búsqueda abierta; los demás quedan sin nombre hasta
 * que la función de ofertas lo devuelva. Si falla, el panel queda como estaba.
 */
export async function productorasPorBusquedas(supabase: Db): Promise<Map<string, string>> {
  const res = new Map<string, string>();
  const { data, error } = await supabase.rpc("staff_app_trabajos_abiertos");
  if (error) {
    console.error("[historial] no se pudo leer quién publica:", error.message);
    return res;
  }
  for (const t of (data ?? []) as { gig_id?: string | null; productora?: string | null }[]) {
    const n = t.productora?.trim();
    if (t.gig_id && n && !res.has(t.gig_id)) res.set(t.gig_id, n);
  }
  return res;
}
