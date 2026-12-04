/**
 * PASO INTERMEDIO DE LOS LINKS DE UN SOLO USO (4/12/2026).
 *
 * Los links que mandamos por mail (elegir contraseña y entrar) sirven una sola
 * vez. Hotmail, Outlook y varios antivirus ABREN los links de cada mail que
 * llega para revisarlos, y con eso el link quedaba gastado antes de que la
 * persona lo tocara: a una trabajadora se le gastó 25 segundos después de
 * salir el mail y no pudo entrar durante días.
 *
 * Ahora el link del mail cae acá, que solo muestra un botón. El link se gasta
 * recién cuando la persona aprieta el botón, porque eso manda un formulario
 * (POST) y los revisores de mail solo abren direcciones, no envían formularios.
 *
 * Es un formulario HTML común, sin JavaScript, a propósito: tiene que andar en
 * el navegador de adentro de la app de correo de cualquier teléfono.
 */

import type { Metadata } from "next";
import { LaburoWordmark } from "@/components/laburo-wordmark";

export const metadata: Metadata = {
  title: "LABURO. | Abrir el link",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const uno = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function AbrirLinkPage({ searchParams }: Props) {
  const sp = await searchParams;
  const tokenHash = uno(sp.token_hash);
  const type = uno(sp.type);
  const como = uno(sp.como);
  const paraContrasena = uno(sp.para) === "contrasena";

  const accion = paraContrasena ? "/definir-contrasena/confirmar" : "/auth/callback";
  const titulo = paraContrasena ? "Elegí tu contraseña" : "Entrá a tu cuenta";
  const boton = paraContrasena ? "Elegir contraseña" : "Entrar a LABURO";
  const texto = paraContrasena
    ? "Tocá el botón para elegir la contraseña con la que vas a entrar a LABURO de acá en adelante."
    : "Tocá el botón para entrar a tu cuenta de LABURO.";

  return (
    <main className="relative min-h-dvh flex flex-col items-center justify-center overflow-hidden bg-black text-[#e5e2e1] px-6">
      <div className="relative z-10 w-full max-w-[448px] flex flex-col items-center">
        <h1 className="mb-4">
          <LaburoWordmark className="h-[64px] md:h-[88px] w-auto" priority />
          <span className="sr-only">{titulo}</span>
        </h1>
        <p className="label-tech text-[12px] uppercase tracking-[0.3em] text-[#cfc4c5] mb-[48px] md:mb-[72px]">
          {titulo}
        </p>

        {tokenHash ? (
          <form method="post" action={accion} className="w-full flex flex-col gap-8">
            <input type="hidden" name="token_hash" value={tokenHash} />
            {type ? <input type="hidden" name="type" value={type} /> : null}
            {como ? <input type="hidden" name="como" value={como} /> : null}
            <p className="text-center text-[16px] leading-[1.6] text-[#cfc4c5]">{texto}</p>
            <button
              type="submit"
              className="w-full border border-[#e5e2e1] bg-transparent text-[#e5e2e1] py-6 px-8 flex items-center justify-center gap-4 hover:bg-[#e5e2e1] hover:text-black transition-colors duration-150 cursor-pointer"
            >
              <span className="font-[family-name:var(--font-geist)] text-[12px] uppercase tracking-[0.2em]">
                {boton}
              </span>
            </button>
            <p className="text-center text-[13px] leading-[1.5] text-[#8a8a8a]">
              El link del mail sirve una sola vez. Si ya lo usaste, podés pedir otro desde la{" "}
              <a href="/entrar" className="underline underline-offset-4">
                pantalla de acceso
              </a>
              .
            </p>
          </form>
        ) : (
          <p className="text-center text-[16px] leading-[1.6] text-[#cfc4c5]">
            Este link llegó incompleto. Copialo entero desde el mail o pedí uno nuevo desde la{" "}
            <a href="/entrar" className="underline underline-offset-4">
              pantalla de acceso
            </a>
            .
          </p>
        )}
      </div>
    </main>
  );
}
