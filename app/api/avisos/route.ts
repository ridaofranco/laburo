/**
 * One-click del cliente de correo (RFC 8058) para los avisos de búsquedas
 * (0116). POST apaga los avisos de esa ficha; GET solo lleva a la página.
 */

import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { avisosTokenOk } from "@/lib/avisos-busquedas";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const p = searchParams.get("p") ?? "";
  const t = searchParams.get("t") ?? "";
  return NextResponse.redirect(`${origin}/avisos?p=${encodeURIComponent(p)}&t=${encodeURIComponent(t)}`);
}

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const p = searchParams.get("p") ?? "";
  const t = searchParams.get("t") ?? "";
  if (!avisosTokenOk(p, t)) return NextResponse.json({ ok: false, error: "token" }, { status: 400 });
  const supabase = createServiceRoleClient();
  const { error } = await supabase.rpc("staff_app_set_avisos_busquedas_servicio", { p_id: p, p_on: false });
  if (error) {
    console.error("[api/avisos] rpc failed:", error.message);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
