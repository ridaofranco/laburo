/**
 * Panel del STAFF (fork "staff con cuenta") con DATOS REALES. Gate por identidad
 * de staff (requireStaff → perfil por email verificado). Muestra el próximo
 * evento confirmado, la agenda completa de próximos confirmados, las propuestas
 * pendientes, stats reales, y el historial de laburos con ganancias acumuladas y
 * horas fichadas. "Cómo llegar" (Google Maps) por venue. Todo se deriva de las
 * ofertas que ya trae getMyStaffOffers (sin queries nuevas). Chrome propio del
 * staff vía <StaffNav>. Estilos Stitch.
 */

export const dynamic = "force-dynamic";

import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { MapPin, ChevronDown } from "lucide-react";
import { StaffNav } from "@/components/staff-nav";
import { requireStaff, getMyStaffOffers, comoLlegarUrl, type StaffOffer } from "@/lib/staff";
import { offerLabel } from "@/lib/offers";
import { PendingOfferActions } from "./pending-offer-actions";
import { fmtFecha, fmtHora as fmtHoraTz } from "@/lib/dates";
import { money } from "@/lib/format";
import { PAGO_TEXTO, pagoTexto } from "@/lib/pago";
import { productorasPorBusquedas } from "@/lib/historial-laburo";
import { createClient } from "@/lib/supabase/server";



function fmtDia(iso: string | null): string {
  return fmtFecha(iso, { day: "2-digit", month: "short", year: "numeric" }) ?? "Fecha a confirmar";
}

function fmtHora(iso: string | null): string | null {
  const h = fmtHoraTz(iso);
  return h ? `${h} hs` : null;
}

/** Link a Google Maps: el punto, la dirección o el nombre (ver comoLlegarUrl). */
function mapsUrl(o: StaffOffer): string | null {
  return comoLlegarUrl(o.gig_venue, o.gig_address, o.gig_lat, o.gig_lng);
}

/** Duración fichada "Xh Ym" a partir de check-in/out, o null si falta alguno. */
function duracion(inIso: string | null, outIso: string | null): string | null {
  if (!inIso || !outIso) return null;
  const a = new Date(inIso).getTime();
  const b = new Date(outIso).getTime();
  if (Number.isNaN(a) || Number.isNaN(b) || b <= a) return null;
  const min = Math.round((b - a) / 60000);
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

/** timestamp para ordenar; los sin fecha van al final (Infinity). */
function ts(iso: string | null): number {
  if (!iso) return Infinity;
  const t = new Date(iso).getTime();
  return Number.isNaN(t) ? Infinity : t;
}

export default async function PanelStaffPage() {
  const profile = await requireStaff();
  // Quien entró desde la página de una búsqueda («Ya tengo perfil», 0116) vuelve
  // a esa búsqueda para postularse. La cookie dura 30 minutos y la borra la
  // propia página de la búsqueda al cargar.
  const volver = (await cookies()).get("laburo_volver")?.value ?? "";
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(volver)) {
    // Solo si la búsqueda sigue abierta: si cerró, la persona se queda en su panel.
    const { getEmpleoPublico } = await import("@/lib/empleos");
    if (await getEmpleoPublico(volver).catch(() => null)) redirect(`/empleos/${volver}`);
  }
  const offers = await getMyStaffOffers();
  // Quién contrata cada evento (11/12): la función de ofertas no lo trae y la
  // persona veía el evento y el rol sin saber de qué productora era. Por ahora
  // sale de las búsquedas abiertas (ver lib/historial-laburo.ts).
  const productoraDe = await productorasPorBusquedas(await createClient());
  const quien = (o: StaffOffer): string | null =>
    (o.gig_id && productoraDe.get(o.gig_id)) || null;

  const now = Date.now();
  const cutoff = now - 12 * 3600 * 1000; // margen: un evento de hoy sigue siendo "próximo".
  const accepted = offers.filter((o) => o.status === "accepted");
  const pending = offers.filter((o) => {
    const l = offerLabel(o);
    return l === "Enviada" || l === "Vista";
  });

  // ¿Ya pasó? Con hora de fin cargada, cuenta como realizado 2 h después del
  // fin (margen para fichar la salida desde el panel). Antes se miraba solo el
  // inicio + 12 h: un evento terminado seguía como «Tu evento de hoy · Ir a
  // fichar», con 0 realizados y sin «a cobrar» (recorrido del 31/10).
  // Sin hora de fin, la regla de siempre.
  const terminado = (o: StaffOffer) =>
    o.gig_ends_at
      ? ts(o.gig_ends_at) < now - 2 * 3600 * 1000
      : o.gig_starts_at != null && ts(o.gig_starts_at) < cutoff;

  // Confirmados a futuro (incluye hoy) y pasados, ordenados.
  const upcoming = accepted
    .filter((o) => !terminado(o))
    .sort((a, b) => ts(a.gig_starts_at) - ts(b.gig_starts_at));
  const past = accepted
    .filter((o) => terminado(o))
    .sort((a, b) => ts(b.gig_starts_at) - ts(a.gig_starts_at));

  // Próximo = el confirmado futuro más cercano. Si no hay ninguno a futuro, NO
  // caemos a un evento pasado (sería mentira rotularlo "Próximo"): el hero muestra
  // el estado "sin eventos" y los pasados viven en el Historial.
  const next: StaffOffer | null = upcoming[0] ?? null;
  // Ya arrancó y no terminó: decir "en curso" y no "próximo" (29/10).
  const enCurso =
    next != null &&
    ts(next.gig_starts_at) <= now &&
    (next.gig_ends_at ? ts(next.gig_ends_at) > now : true);
  const agenda = upcoming.filter((o) => o.id !== next?.id); // el resto (el próximo va en el hero)
  const totalGanado = past.reduce((s, o) => s + (Number(o.amount) || 0), 0);

  // ── EL ESTADO DEL PAGO (0051) ──
  // Hasta hoy el historial le decía cuánto GANÓ y nunca si le PAGARON, así que
  // la única forma de saberlo era escribir por WhatsApp. Con el pago a 10 días
  // hábiles, esa pregunta se repite en cada evento y con cada persona.
  // No se inventa un estado nuevo: pago_listo_at es el mismo dato que la
  // productora estampa cuando coordina el pago (0032).
  const aCobrar = past.filter(
    (o) => o.pago_listo_at == null && Number(o.amount) > 0,
  );
  const totalACobrar = aCobrar.reduce((s, o) => s + (Number(o.amount) || 0), 0);
  // Quién paga: la productora que contrató (11/12). Antes decía siempre SOMOS
  // DER, también en eventos de otra productora. Con una sola, su nombre; con
  // varias, cada una el suyo; sin el dato, el texto de siempre.
  const pagadoras = [...new Set(aCobrar.map(quien).filter((v): v is string => Boolean(v)))];
  const textoPagos =
    pagadoras.length === 1 && aCobrar.every((o) => quien(o))
      ? pagoTexto(pagadoras[0])
      : pagadoras.length > 0
        ? "El pago de cada evento lo coordina la productora que te contrató, dentro de los 10 días hábiles de realizado el trabajo."
        : PAGO_TEXTO;

  const nombre = (profile.nombre ?? "").trim() || "Hola";
  // `eventos_trabajados` es el número cargado a mano (lo de antes de la app);
  // si en la app ya trabajó más, gana lo que trabajó. Confirmados = los que vienen.
  const eventosRealizados = Math.max(profile.eventos_trabajados ?? 0, past.length);
  const confirmados = upcoming.length;

  return (
    <div className="min-h-dvh bg-[#131313] text-[#e5e2e1] antialiased flex flex-col md:flex-row">
      <StaffNav />

      <main className="flex-1 w-full md:pl-[280px] pt-16 md:pt-0 pb-[100px] md:pb-0 relative">
        <div className="w-full max-w-[1440px] mx-auto px-6 md:px-20 py-12 md:py-32 flex flex-col gap-12">
          {/* Hero / próximo evento */}
          <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <div className="col-span-1 md:col-span-8 flex flex-col gap-2">
              <p className="label-tech text-[12px] uppercase tracking-[0.2em] text-[#c6c6c6]">
                {next
                  ? enCurso
                    ? "Evento en curso"
                    : next.gig_ends_at && ts(next.gig_ends_at) <= now
                      ? "Terminó: fichá tu salida si no lo hiciste"
                      : ts(next.gig_starts_at) <= now
                      ? "Tu evento de hoy"
                      : "Próximo evento"
                  : `Hola, ${nombre}`}
              </p>
              <h1 className="t-display text-[#e5e2e1] break-words">
                {next
                  ? (next.gig_title?.trim() || "Evento confirmado")
                  : pending.length > 0
                    ? pending.length === 1
                      ? "Tenés una propuesta para responder"
                      : `Tenés ${pending.length} propuestas para responder`
                    : "Todavía sin eventos"}
              </h1>
              {next ? (
                <div className="flex flex-col gap-2 mt-4">
                {quien(next) && (
                  <p className="text-[18px] text-[#e5e2e1]">Te contrata {quien(next)}</p>
                )}
                <div className="flex flex-wrap items-center gap-4">
                  {next.gig_venue?.trim() && (
                    <>
                      <span className="text-[18px] text-[#cfc4c5]">{next.gig_venue}</span>
                      <span className="w-1 h-1 rounded-full bg-[#4c4546]" />
                    </>
                  )}
                  <span className="text-[18px] text-[#cfc4c5]">{fmtDia(next.gig_starts_at)}</span>
                  {fmtHora(next.gig_starts_at) && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-[#4c4546]" />
                      <span className="text-[18px] text-[#cfc4c5]">{fmtHora(next.gig_starts_at)}</span>
                    </>
                  )}
                  {next.role?.trim() && (
                    <>
                      <span className="w-1 h-1 rounded-full bg-[#4c4546]" />
                      <span className="text-[18px] text-[#cfc4c5]">{next.role}</span>
                    </>
                  )}
                </div>
                </div>
              ) : pending.length > 0 ? (
                <div className="flex flex-col items-start gap-5 mt-4">
                  <p className="text-[18px] text-[#cfc4c5] max-w-[520px] leading-[1.6]">
                    Mirá el rol, la fecha y el pago, y aceptala o rechazala desde acá.
                    Cuando la confirmes, el evento aparece en este lugar.
                  </p>
                  <a
                    href="#propuestas"
                    className="bg-[#c6c6c6] text-[#303030] label-tech text-[12px] px-10 py-5 uppercase tracking-widest border border-[#c6c6c6] hover:bg-transparent hover:text-[#c6c6c6] transition-all duration-200"
                  >
                    {pending.length === 1 ? "Ver la propuesta" : "Ver las propuestas"}
                  </a>
                </div>
              ) : (
                <p className="text-[18px] text-[#cfc4c5] mt-4 max-w-[520px] leading-[1.6]">
                  Cuando una productora te mande una oferta y la confirmes, tu próximo
                  evento aparece acá con la fecha, el lugar y tu rol.
                </p>
              )}
            </div>
            <div className="col-span-1 md:col-span-4 flex flex-col items-start md:items-end gap-3 mt-8 md:mt-0">
              {next && (
                <Link
                  href="/fichaje"
                  className="bg-[#c6c6c6] text-[#303030] label-tech text-[12px] px-10 py-5 uppercase tracking-widest border border-[#c6c6c6] hover:bg-transparent hover:text-[#c6c6c6] transition-all duration-200"
                >
                  Ir a fichar
                </Link>
              )}
              {next && mapsUrl(next) && (
                <a
                  href={mapsUrl(next) ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 label-tech text-[12px] text-[#cfc4c5] hover:text-[#c6c6c6] uppercase tracking-widest transition-colors"
                >
                  <MapPin size={14} /> Cómo llegar
                </a>
              )}
              <Link
                href="/editar-perfil-staff"
                className="label-tech text-[12px] text-[#cfc4c5] hover:text-[#c6c6c6] uppercase tracking-widest transition-colors"
              >
                Editar mi perfil
              </Link>
              {/* ⚠️ La misma persona puede además armar sus propios eventos o
                * prestar un servicio. Sin este link, para eso había que salir y
                * volver a entrar por otra puerta. */}
              <Link
                href="/soy"
                className="label-tech text-[12px] text-[#cfc4c5] hover:text-[#c6c6c6] uppercase tracking-widest transition-colors"
              >
                Mis perfiles
              </Link>
            </div>
          </section>

          {/* Mi agenda: el resto de los confirmados a futuro (el próximo está en el hero) */}
          {agenda.length > 0 && (
            <section className="flex flex-col gap-6">
              <div className="flex justify-between items-end border-b border-[#1A1A1A] pb-4">
                <h3 className="t-section text-[#e5e2e1]">
                  Mi agenda
                </h3>
                <span className="label-tech text-[12px] text-[#cfc4c5] uppercase tracking-widest">
                  {agenda.length} {agenda.length === 1 ? "evento más" : "eventos más"}
                </span>
              </div>
              <div className="flex flex-col">
                {agenda.map((o) => (
                  <div
                    key={o.id}
                    className="flex flex-col md:flex-row justify-between md:items-center py-6 border-b border-[#1A1A1A] gap-3 md:gap-6"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="label-tech text-[12px] text-[#cfc4c5] uppercase">
                        {fmtDia(o.gig_starts_at)}
                        {fmtHora(o.gig_starts_at) ? ` · ${fmtHora(o.gig_starts_at)}` : ""}
                      </span>
                      <h4 className="text-[18px] font-semibold text-[#e5e2e1]">
                        {o.gig_title?.trim() || "Evento"}
                      </h4>
                      {quien(o) && (
                        <span className="text-[15px] text-[#e5e2e1]">Te contrata {quien(o)}</span>
                      )}
                      <span className="text-[15px] text-[#cfc4c5]">
                        {o.role?.trim() || "Rol a confirmar"}
                        {o.gig_venue?.trim() ? ` • ${o.gig_venue}` : ""}
                        {o.amount != null && Number(o.amount) > 0 ? ` • ${money(Number(o.amount))}` : ""}
                      </span>
                    </div>
                    {mapsUrl(o) && (
                      <a
                        href={mapsUrl(o) ?? undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 label-tech text-[11px] uppercase tracking-widest text-[#cfc4c5] hover:text-[#c6c6c6] border border-[#4c4546] hover:border-[#c6c6c6] px-4 py-2 transition-colors w-fit shrink-0"
                      >
                        <MapPin size={14} /> Cómo llegar
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Mis pagos: solo aparece si hay algo por cobrar. Si está todo
              coordinado, no se muestra nada (un cartel que dice "no debés nada"
              es ruido). */}
          {totalACobrar > 0 && (
            <section className="border border-[#4c4546]/40 p-6 md:p-8 flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="label-tech text-[12px] uppercase tracking-[0.2em] text-[#c6c6c6]">
                  Tus pagos
                </h3>
                <span className="label-tech text-[12px] uppercase tracking-widest text-[#cfc4c5]">
                  {aCobrar.length}{" "}
                  {aCobrar.length === 1 ? "evento por cobrar" : "eventos por cobrar"}
                </span>
              </div>
              <p className="text-[22px] md:text-[26px] text-[#e5e2e1] font-semibold">
                {money(totalACobrar)} a cobrar
              </p>
              <p className="text-[15px] text-[#cfc4c5] leading-[1.6] max-w-[640px]">
                {textoPagos} Cuando quede coordinado te llega un mail y acá lo vas
                a ver como pago coordinado. Si pasó el plazo y seguís viendo esto,
                escribinos.
              </p>
            </section>
          )}

          {/* Stats reales */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-0 border-y border-[#4c4546]/20 py-12 my-4">
            <div className="flex flex-col gap-4 items-center justify-center border-b md:border-b-0 md:border-r border-[#1A1A1A] pb-10 md:pb-0">
              <span className="t-stat text-[#c6c6c6]">
                {eventosRealizados}
              </span>
              <span className="label-tech text-[12px] uppercase text-[#cfc4c5] tracking-widest">
                {eventosRealizados === 1 ? "Evento realizado" : "Eventos realizados"}
              </span>
            </div>
            <div className="flex flex-col gap-4 items-center justify-center pt-10 md:pt-0">
              <span className="t-stat text-[#c6c6c6]">
                {confirmados}
              </span>
              <span className="label-tech text-[12px] uppercase text-[#cfc4c5] tracking-widest">
                {confirmados === 1 ? "Evento por venir" : "Eventos por venir"}
              </span>
            </div>
          </section>

          {/* Propuestas pendientes reales */}
          <section id="propuestas" className="flex flex-col gap-6 mt-6 scroll-mt-24">
            <div className="flex justify-between items-end gap-4 border-b border-[#1A1A1A] pb-4">
              <h3 className="t-section text-[#e5e2e1]">
                Propuestas pendientes
              </h3>
              {pending.length > 0 && (
                <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
                  <span className="w-2 h-2 rounded-full bg-[#c6c6c6]" />
                  <span className="label-tech text-[12px] text-[#c6c6c6] uppercase tracking-widest">
                    {pending.length} {pending.length === 1 ? "nueva" : "nuevas"}
                  </span>
                </div>
              )}
            </div>

            {pending.length === 0 ? (
              <p className="text-[16px] text-[#cfc4c5] py-6">
                No tenés propuestas pendientes. Cuando te llegue una oferta, la
                vas a ver acá para aceptarla o rechazarla (también te llega el
                link por email o WhatsApp).
              </p>
            ) : (
              <div className="flex flex-col">
                {pending.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-col md:flex-row justify-between items-start md:items-center py-6 border-b border-[#1A1A1A] gap-4 md:gap-0"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="label-tech text-[12px] text-[#cfc4c5] uppercase">
                        {[fmtDia(p.gig_starts_at), fmtHora(p.gig_starts_at)].filter(Boolean).join(" · ")}
                      </span>
                      <h4 className="text-[18px] font-semibold text-[#e5e2e1]">
                        {p.gig_title?.trim() || "Evento"}
                      </h4>
                      {quien(p) && (
                        <span className="text-[16px] text-[#e5e2e1]">Te la manda {quien(p)}</span>
                      )}
                      <span className="text-[16px] text-[#cfc4c5]">
                        {p.role?.trim() || "Rol a confirmar"}
                        {p.gig_venue?.trim() ? ` • ${p.gig_venue}` : ""}
                        {p.amount != null && Number(p.amount) > 0
                          ? ` • ${money(Number(p.amount))}`
                          : ""}
                      </span>
                    </div>
                    <PendingOfferActions offerId={p.id} />
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Historial de laburos (colapsable): eventos pasados + ganancias + horas fichadas */}
          {past.length > 0 && (
            <section className="flex flex-col">
              <details className="group">
                <summary className="flex justify-between items-end border-b border-[#1A1A1A] pb-4 cursor-pointer list-none">
                  <div className="flex flex-col gap-1">
                    <h3 className="t-section text-[#e5e2e1]">
                      Historial
                    </h3>
                    {totalGanado > 0 ? (
                      <span className="text-[15px] text-[#cfc4c5]">
                        Ganaste{" "}
                        <span className="text-[#c6c6c6] font-semibold">{money(totalGanado)}</span>{" "}
                        en eventos
                      </span>
                    ) : (
                      <span className="text-[15px] text-[#cfc4c5]">
                        {past.length} {past.length === 1 ? "evento trabajado" : "eventos trabajados"}
                      </span>
                    )}
                  </div>
                  <ChevronDown
                    size={22}
                    className="text-[#c6c6c6] transition-transform group-open:rotate-180 mb-2 shrink-0"
                  />
                </summary>
                <div className="flex flex-col pt-2">
                  {past.map((o) => {
                    const dur = duracion(o.check_in_at, o.check_out_at);
                    return (
                      <div
                        key={o.id}
                        className="flex flex-col md:flex-row justify-between md:items-center py-5 border-b border-[#1A1A1A] gap-2 md:gap-6"
                      >
                        <div className="flex flex-col gap-1">
                          <span className="label-tech text-[12px] text-[#cfc4c5] uppercase">
                            {fmtDia(o.gig_starts_at)}
                          </span>
                          <h4 className="text-[17px] font-semibold text-[#e5e2e1]">
                            {o.gig_title?.trim() || "Evento"}
                          </h4>
                          <span className="text-[14px] text-[#cfc4c5]">
                            {o.role?.trim() || "sin rol"}
                            {quien(o) ? ` • para ${quien(o)}` : ""}
                            {dur ? ` • ${dur} fichadas` : ""}
                          </span>
                        </div>
                        {o.amount != null && Number(o.amount) > 0 && (
                          <div className="flex flex-col items-start md:items-end shrink-0">
                            <span className="text-[16px] text-[#c6c6c6] font-semibold">
                              {money(Number(o.amount))}
                            </span>
                            {/* El estado del pago, evento por evento (0051). */}
                            <span
                              className={`label-tech text-[11px] uppercase tracking-widest mt-1 ${
                                o.pago_listo_at ? "text-[#7fae7f]" : "text-[#cfc4c5]"
                              }`}
                            >
                              {o.pago_listo_at ? "Pago coordinado" : "A cobrar"}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </details>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
