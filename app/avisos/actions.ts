"use server";

/** Apagar o volver a prender los avisos de búsquedas desde el link del mail (0116). */

import { redirect } from "next/navigation";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { avisosTokenOk } from "@/lib/avisos-busquedas";

async function set(formData: FormData, on: boolean) {
  const p = String(formData.get("p") ?? "");
  const t = String(formData.get("t") ?? "");
  let ok = false;
  if (avisosTokenOk(p, t)) {
    const supabase = createServiceRoleClient();
    const { data, error } = await supabase.rpc("staff_app_set_avisos_busquedas_servicio", { p_id: p, p_on: on });
    if (error) console.error("[avisos] rpc failed:", error.message);
    ok = !error && data === true;
  }
  redirect(ok ? `/avisos?p=${encodeURIComponent(p)}&t=${encodeURIComponent(t)}` : "/avisos?estado=error");
}

export async function apagarAvisos(formData: FormData) {
  await set(formData, false);
}

export async function prenderAvisos(formData: FormData) {
  await set(formData, true);
}
