"use client";

/**
 * Postularse desde la misma página de la búsqueda (0116, m7019).
 *
 * Quien ya tiene perfil y sesión se postula con un toque, sin pasar por
 * Trabajos disponibles. Quien tiene perfil pero no entró todavía toca «Ya tengo
 * perfil»: se guarda en una cookie corta a qué búsqueda quería volver, y después
 * de entrar el panel lo trae de nuevo acá.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { postularme } from "@/app/trabajos/actions";
import { AvisosToggle } from "@/components/avisos-toggle";

const COOKIE = "laburo_volver";

const BTN_CLARO =
  "inline-flex items-center justify-center bg-[#f5f5f5] text-black px-8 py-4 font-[family-name:var(--font-syne)] font-bold text-[12px] uppercase tracking-widest hover:bg-[#0047ff] hover:text-white transition-colors duration-300 disabled:opacity-60";
const BTN_BORDE =
  "inline-flex items-center justify-center border border-[#f5f5f5] text-[#f5f5f5] px-8 py-4 font-[family-name:var(--font-syne)] font-bold text-[12px] uppercase tracking-widest hover:border-[#0047ff] hover:text-[#0047ff] transition-colors duration-300";

/** Con perfil y sesión: el botón que postula. */
export function PostularUnToque({
  openingId,
  postuladoInicial,
  avisosInicial,
}: {
  openingId: string;
  postuladoInicial: boolean;
  avisosInicial: boolean;
}) {
  const [postulado, setPostulado] = useState(postuladoInicial);
  const [busy, setBusy] = useState(false);

  // Si llegó acá después de entrar, la cookie de retorno ya cumplió.
  useEffect(() => {
    document.cookie = `${COOKIE}=; path=/; max-age=0; samesite=lax`;
  }, []);

  async function postular() {
    if (busy) return;
    setBusy(true);
    try {
      const r = await postularme(openingId);
      if (r.ok) {
        setPostulado(true);
        toast.success("Te postulaste");
      } else {
        toast.error(r.error ?? "No se pudo. Probá de nuevo.");
      }
    } catch {
      toast.error("No se pudo. Probá de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {postulado ? (
        <>
          <p className="text-[16px] leading-[1.7] text-[#f5f5f5]" role="status">
            Tu postulación a esta búsqueda ya está enviada. La productora ve tu perfil y, si te elige, te manda una
            oferta con el monto y las condiciones para que la aceptes o la rechaces.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/trabajos" className={BTN_BORDE}>
              Ver mis postulaciones
            </Link>
          </div>
        </>
      ) : (
        <>
          <p className="text-[16px] leading-[1.7] text-[#8a8a8a]">
            Te postulás con el perfil que ya tenés cargado. Postularte no te compromete: si la productora
            te elige, te llega una oferta y ahí decidís.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button type="button" onClick={postular} disabled={busy} className={BTN_CLARO}>
              {busy ? "Enviando…" : "Postularme"}
            </button>
          </div>
        </>
      )}
      <AvisosToggle inicial={avisosInicial} className="max-w-[620px]" />
    </div>
  );
}

/** Sin sesión: crear el perfil o entrar, recordando a qué búsqueda volver. */
export function EntrarYVolver({ openingId }: { openingId: string }) {
  function recordar() {
    document.cookie = `${COOKIE}=${openingId}; path=/; max-age=1800; samesite=lax`;
  }
  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <Link href="/acceso-staff" onClick={recordar} className={BTN_CLARO}>
        Ya tengo perfil
      </Link>
      <Link href="/sumate" className={BTN_BORDE}>
        Crear mi perfil
      </Link>
    </div>
  );
}
