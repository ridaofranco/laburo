/**
 * A dónde llega quien mandó la consulta de la portada sin JavaScript
 * (app/api/consulta/route.ts). Con JavaScript esta página no se ve nunca: el
 * formulario muestra el mismo aviso sin cambiar de página.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { LaburoWordmark } from "@/components/laburo-wordmark";

export const metadata: Metadata = {
  title: "LABURO. | Consulta",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ConsultaRecibidaPage({ searchParams }: Props) {
  const error = (await searchParams).estado === "error";
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center bg-black text-[#f5f5f5] px-6">
      <div className="w-full max-w-[480px] flex flex-col items-center text-center">
        <Link href="/" aria-label="LABURO, volver al inicio">
          <LaburoWordmark className="h-[56px] md:h-[72px] w-auto" priority />
        </Link>
        <h1 className="font-[family-name:var(--font-syne)] text-[26px] md:text-[32px] font-bold uppercase tracking-tight mt-12">
          {error ? "No pudimos enviar tu consulta" : "Consulta recibida"}
        </h1>
        <p className="text-[16px] leading-[1.7] text-[#8a8a8a] mt-4">
          {error
            ? "Faltó tu nombre, tu email o el detalle de lo que necesitás, o hubo un problema al guardarla. Volvé al formulario y probá de nuevo."
            : "Te escribimos a la casilla que dejaste para coordinar los próximos pasos. Revisá también el correo no deseado, por las dudas."}
        </p>
        <Link
          href={error ? "/#productores" : "/"}
          className="mt-10 border border-[#f5f5f5] py-5 px-8 font-[family-name:var(--font-geist)] text-[12px] uppercase tracking-[0.2em] hover:bg-[#f5f5f5] hover:text-black transition-colors duration-150"
        >
          {error ? "Volver al formulario" : "Volver al inicio"}
        </Link>
      </div>
    </main>
  );
}
