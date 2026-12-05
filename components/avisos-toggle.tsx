"use client";

/**
 * La casilla para aceptar (o dejar de recibir) los avisos por mail de búsquedas
 * nuevas (0116). Arranca destildada para todo el mundo: el aviso solo le llega a
 * quien la tildó.
 */

import { useState } from "react";
import { toast } from "sonner";
import { setAvisosBusquedas } from "@/app/trabajos/actions";

export function AvisosToggle({ inicial, className = "" }: { inicial: boolean; className?: string }) {
  const [on, setOn] = useState(inicial);
  const [busy, setBusy] = useState(false);

  async function cambiar(valor: boolean) {
    if (busy) return;
    setBusy(true);
    setOn(valor);
    try {
      const r = await setAvisosBusquedas(valor);
      if (!r.ok) {
        setOn(!valor);
        toast.error(r.error ?? "No se pudo guardar.");
      } else {
        toast.success(valor ? "Te vamos a avisar por mail" : "Avisos apagados");
      }
    } catch {
      setOn(!valor);
      toast.error("No se pudo guardar. Probá de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <label className={`flex items-start gap-3 cursor-pointer text-[15px] leading-[1.6] text-[#cfc4c5] ${className}`}>
      <input
        type="checkbox"
        checked={on}
        disabled={busy}
        onChange={(e) => cambiar(e.target.checked)}
        className="mt-[5px] h-[18px] w-[18px] shrink-0 accent-[#0047ff]"
      />
      <span>
        Quiero que LABURO me avise por mail cuando una productora publique una búsqueda de mi oficio y
        mi zona. Lo puedo apagar cuando quiera desde acá o desde cualquiera de esos mails.
      </span>
    </label>
  );
}
