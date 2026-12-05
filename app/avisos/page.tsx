/**
 * La página del link «no quiero recibir más avisos» que va al pie del mail de
 * búsquedas nuevas (0116). Abrirla no cambia nada: los lectores de correo abren
 * los links solos, así que el cambio se hace recién con el botón.
 * Apaga SOLO los avisos; la ficha y la baja del pool van por /baja.
 */

import { LaburoWordmark } from "@/components/laburo-wordmark";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { avisosTokenOk } from "@/lib/avisos-busquedas";
import { apagarAvisos, prenderAvisos } from "./actions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Avisos de búsquedas · LABURO",
  robots: { index: false, follow: false },
};

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh flex flex-col bg-surface-0">
      <header className="px-md py-md pt-[max(var(--spacing-md),env(safe-area-inset-top))]">
        <LaburoWordmark className="h-[24px] w-auto" />
      </header>
      <main className="flex-1 w-full max-w-[440px] mx-auto px-md pb-[max(var(--spacing-2xl),env(safe-area-inset-bottom))]">
        <div className="flex flex-col gap-md rounded-none bg-surface-1 border border-border p-lg mt-xl">{children}</div>
      </main>
    </div>
  );
}

export default async function AvisosPage({
  searchParams,
}: {
  searchParams: Promise<{ p?: string; t?: string; estado?: string }>;
}) {
  const { p = "", t = "" } = await searchParams;

  let avisos: boolean | null = null;
  if (avisosTokenOk(p, t)) {
    const supabase = createServiceRoleClient();
    const { data } = await supabase.rpc("staff_app_avisos_busquedas_estado", { p_id: p });
    const d = data as { avisos?: boolean } | null;
    avisos = d ? Boolean(d.avisos) : null;
  }

  if (avisos === null) {
    return (
      <Shell>
        <h1 className="font-display text-[32px] text-fg">Link inválido</h1>
        <p className="text-body text-fg-muted">
          Este link no es válido o está incompleto. Abrilo desde el mail que te mandamos. También podés
          prender o apagar los avisos entrando a LABURO, en la pantalla de Trabajos disponibles.
        </p>
      </Shell>
    );
  }

  return (
    <Shell>
      <h1 className="font-display text-[32px] text-fg">
        {avisos ? "Avisos de búsquedas nuevas" : "Los avisos están apagados"}
      </h1>
      {avisos ? (
        <p className="text-body text-fg-muted">
          Hoy te avisamos por mail cuando una productora publica una búsqueda de tu oficio y tu zona. Si
          los apagás, dejás de recibir esos mails. Tu perfil queda como está y podés seguir postulándote
          desde LABURO.
        </p>
      ) : (
        <p className="text-body text-fg-muted">
          No te vamos a mandar más avisos de búsquedas nuevas. Tu perfil sigue activo y podés ver las
          búsquedas abiertas entrando a LABURO. Si fue sin querer, los volvés a prender con el botón.
        </p>
      )}
      <form action={avisos ? apagarAvisos : prenderAvisos}>
        <input type="hidden" name="p" value={p} />
        <input type="hidden" name="t" value={t} />
        <button
          type="submit"
          className={
            avisos
              ? "w-full bg-fg text-surface-0 px-md py-sm text-body font-semibold hover:opacity-90 transition-opacity"
              : "w-full border border-border px-md py-sm text-body text-fg hover:bg-surface-0 transition-colors"
          }
        >
          {avisos ? "No quiero recibir más avisos" : "Volver a recibir avisos"}
        </button>
      </form>
    </Shell>
  );
}
