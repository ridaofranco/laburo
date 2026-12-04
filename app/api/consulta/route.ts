/**
 * LA CONSULTA DE LA PORTADA, SIN JAVASCRIPT (4/12/2026).
 *
 * El formulario de la portada se enviaba solo desde el JavaScript de la página.
 * Si el JavaScript no llegaba a cargar (conexión mala, navegador de adentro de
 * una app), el navegador mandaba el formulario por su cuenta a la misma página
 * y la consulta se perdía sin que nadie se enterara.
 *
 * Ahora el formulario apunta acá. Con JavaScript sigue saliendo como siempre,
 * sin cambiar de página. Sin JavaScript el navegador manda los datos a esta
 * ruta, que guarda la consulta con la misma función y lleva a una página que
 * dice si llegó o no.
 */

import { NextResponse } from "next/server";
import { enviarLeadProductor } from "@/app/landing/actions";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const { origin } = new URL(request.url);
  let ok = false;
  try {
    const r = await enviarLeadProductor(await request.formData());
    ok = r.ok;
  } catch {
    ok = false;
  }
  return NextResponse.redirect(`${origin}/consulta-recibida${ok ? "" : "?estado=error"}`, 303);
}
