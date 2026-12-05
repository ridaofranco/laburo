/**
 * AVISO AL POOL POR CADA BÚSQUEDA NUEVA (0116, tablero m7019).
 *
 * Por cada búsqueda publicada desde AVISOS_ARRANQUE, le manda un mail a quien
 * aceptó recibir avisos y encaja por oficio y zona. La RPC marca el aviso AL
 * SELECCIONAR (gig_opening_avisos), así que un reintento no manda dos.
 *
 * ARRANQUE: antes del miércoles 9/12/2026 a las 10:30 de Argentina la tanda no
 * hace nada. AVISOS_BUSQUEDAS_BATCH en Vercel cambia el tope por corrida (por
 * defecto 30; 0 la apaga).
 *
 * PRUEBA: con ?prueba=1 manda SOLO a la ficha de prueba de DER
 * (FICHA_DE_PRUEBA), sin mirar la fecha de arranque ni la de publicación. No
 * hay forma de que el modo de prueba le escriba a otra persona. Se llama a
 * mano; el orquestador (/api/cron/diario) no pasa ese parámetro.
 */

import { createElement } from "react";
import { render } from "@react-email/components";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { sendMail, emailEnabled } from "@/lib/email/mailer";
import { AvisoBusquedaEmail, asuntoAvisoBusqueda } from "@/components/emails/aviso-busqueda-email";
import { AVISOS_ARRANQUE, FICHA_DE_PRUEBA, avisosHeaders, avisosReady, avisosUrl } from "@/lib/avisos-busquedas";
import { capitalizar } from "@/lib/empleos";
import { fmtFecha, fmtHora } from "@/lib/dates";
import { siteUrl } from "@/lib/site";
import { alerta } from "@/lib/alerta";

export const dynamic = "force-dynamic";

function batchSize(): number {
  const env = process.env.AVISOS_BUSQUEDAS_BATCH;
  if (env === undefined || env === "") return 30;
  const n = Number(env);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(Math.floor(n), 200);
}

interface Fila {
  profile_id: string;
  email: string | null;
  nombre: string | null;
  opening_id: string;
  role: string;
  cupo: number;
  evento: string | null;
  empieza: string | null;
  lugar: string | null;
  publica: string | null;
}

export async function GET(request: Request) {
  const aceptados = [process.env.CRON_SECRET, process.env.CF_CRON_SECRET].filter(Boolean);
  const auth = request.headers.get("authorization");
  const url = new URL(request.url);
  const prueba = url.pathname.endsWith("/aviso-busquedas") && url.searchParams.get("prueba") === "1";
  // La prueba solo le escribe a la ficha de DER, así que además de las claves
  // del cron acepta la llave de servicio (que es la que hay en el servidor).
  if (prueba && process.env.SUPABASE_SERVICE_ROLE_KEY) aceptados.push(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!aceptados.length || !aceptados.some((s) => auth === `Bearer ${s}`)) {
    return new Response("Unauthorized", { status: 401 });
  }

  const limit = batchSize();
  if (!prueba && Date.now() < AVISOS_ARRANQUE.getTime()) {
    return Response.json({ ok: true, tanda: "todavia_no", arranca: AVISOS_ARRANQUE.toISOString(), sent: 0 });
  }
  if (!prueba && limit === 0) {
    return Response.json({ ok: true, tanda: "apagada", sent: 0 });
  }
  if (!avisosReady()) {
    return Response.json({ ok: false, error: "sin_secreto", sent: 0 }, { status: 503 });
  }
  if (!emailEnabled()) {
    return Response.json({ ok: false, error: "sin_email", sent: 0 }, { status: 503 });
  }

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase.rpc("staff_app_aviso_busquedas_batch", {
    p_limit: prueba ? 1 : limit,
    p_desde: prueba ? "2000-01-01T00:00:00Z" : AVISOS_ARRANQUE.toISOString(),
    p_solo: prueba ? FICHA_DE_PRUEBA : null,
  });
  if (error) {
    console.error("[cron/aviso-busquedas] rpc failed:", error.message);
    if (!prueba) await alerta({ titulo: "La tanda de avisos de búsquedas se rompió", detalle: error.message });
    return Response.json({ ok: false, error: error.message }, { status: 500 });
  }

  const filas = (data as Fila[] | null) ?? [];
  let sent = 0;
  let failed = 0;
  const canales: string[] = [];
  for (const f of filas) {
    const to = f.email?.trim();
    if (!to) continue;
    const puesto = capitalizar(f.role);
    const lugar = f.lugar?.trim() ? capitalizar(f.lugar) : null;
    const cuando = [fmtFecha(f.empieza, { weekday: "long", day: "numeric", month: "long" }), fmtHora(f.empieza) ? `${fmtHora(f.empieza)} hs` : null].filter(Boolean).join(", ") || null;
    try {
      const html = await render(
        createElement(AvisoBusquedaEmail, {
          firstName: (f.nombre ?? "").trim().split(/\s+/)[0] ?? "",
          puesto,
          cupo: f.cupo,
          publica: f.publica,
          evento: f.evento,
          cuando,
          lugar,
          link: siteUrl(`/empleos/${f.opening_id}`),
          avisosLink: avisosUrl(f.profile_id),
        }),
      );
      const r = await sendMail({
        to,
        subject: asuntoAvisoBusqueda(puesto, lugar),
        html,
        headers: avisosHeaders(f.profile_id),
      });
      if (r.ok) sent += 1;
      else failed += 1;
      canales.push(r.ok ? r.channel : `falló: ${r.error ?? ""}`.slice(0, 200));
    } catch (e) {
      console.error("[cron/aviso-busquedas] send failed", f.profile_id, e instanceof Error ? e.message : String(e));
      failed += 1;
    }
  }

  return Response.json({
    ok: true,
    tanda: prueba ? "prueba" : limit,
    avisos: filas.length,
    sent,
    failed,
    ...(prueba ? { canales, busquedas: filas.map((f) => f.opening_id) } : {}),
  });
}
