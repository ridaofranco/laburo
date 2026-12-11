/**
 * Landing publica de LABURO ("/").
 *
 * Reemplaza el app/route.ts anterior (HTML estatico exportado de Stitch, con
 * Tailwind por CDN, Google Fonts por CDN e imagenes hoteadas en Google). Esta
 * version es una page real del App Router: usa las fuentes self-hosted del
 * layout (next/font), los tokens del design system (globals.css) y Motion para
 * las apariciones.
 *
 * Decisiones de venta (diagnostico 2026-07-28):
 * - DOS caminos separados: productor -> formulario de lead SIN login (antes el
 *   CTA "Buscar staff" chocaba contra el login gateado) y trabajador -> /sumate.
 * - Numero real del pool en el hero, redondeado hacia abajo. Al 2/8/2026 son
 *   1016 personas activas medidas contra produccion (antes decia "+680" sobre
 *   los 687 de julio, y habia quedado corto por mas de 300). Se publica "+1000"
 *   para que la cifra no quede vieja ni prometa de mas.
 * - Prueba social con las cifras OFICIALES de SOMOS DER: +100 eventos,
 *   +150.000 asistentes, 6 paises. Nunca otra cifra de asistentes.
 * - Meta description + OG image 1200x630 (public/brand/laburo-og.png, del
 *   brand kit oficial).
 * - Copy legal-safe: nadie "forma parte del equipo"; la persona "queda
 *   confirmada para ese evento".
 */

import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Reveal } from "./landing/reveal";
import { LeadForm } from "./landing/lead-form";
import { WhatsAppGlyph } from "@/components/icons/whatsapp-glyph";
import { LaburoWordmark } from "@/components/laburo-wordmark";
import { waLink } from "@/lib/wa";
import { PAGO_TEXTO } from "@/lib/pago";
import { createClient } from "@/lib/supabase/server";

const DESCRIPCION =
  "Portal gratuito de ofertas de trabajo en eventos y perfiles de personal para eventos. Quien publica elige y contrata directo. LABURO no contrata ni intermedia.";

/* EL TÍTULO DE LA PESTAÑA DICE LO QUE LA GENTE BUSCA (16/11). Con «LABURO. Todo
 * lo que necesita tu evento», Search Console no registró ni una aparición de la
 * portada para «personal para eventos», «staff para eventos» ni «trabajo en
 * eventos» en 28 días: esas palabras no estaban ni en el título, ni en el h1, ni
 * en el texto. Al compartir (OG y Twitter) sigue saliendo la frase de marca. */
export const metadata: Metadata = {
  title: "Personal para eventos y trabajo en eventos | LABURO",
  description: DESCRIPCION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "LABURO",
    locale: "es_AR",
    title: "LABURO. Todo lo que necesita tu evento",
    description: DESCRIPCION,
    images: [
      {
        url: "/brand/laburo-og.png",
        width: 1200,
        height: 630,
        alt: "LABURO. Todo lo que necesita tu evento",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "LABURO. Todo lo que necesita tu evento",
    description: DESCRIPCION,
    images: ["/brand/laburo-og.png"],
  },
};

/* Idioma visual: Radical Minimalist (globals.css). Negro absoluto, hairlines
 * #1a1a1a, acento #0047ff con cuentagotas, Syne monumental, Geist para labels. */

const WRAP = "max-w-[1440px] mx-auto w-full px-6 md:px-20";

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="label-tech text-[11px] tracking-[0.3em] text-[#0047ff] block">
      {children}
    </span>
  );
}

/**
 * El WhatsApp de SOMOS DER (el mismo de la web, de los mails y de la ruta /o).
 * La landing no tenía NINGÚN link de WhatsApp: el productor apurado que no
 * quiere llenar un formulario no tenía por dónde entrar.
 */
const WA_NUMERO = "5491171540675";
/* El mensaje NO nombra staff (7/8). Decía "Necesito staff para un evento" y el
 * que entra buscando un salón o un proveedor arrancaba la conversación pidiendo
 * otra cosa. Queda abierto a los cuatro lados, igual que el título. */
const WA_MENSAJE =
  "Hola, los encontré por LABURO. Estoy armando un evento y quería consultarles.";
const WA_HREF = waLink(WA_NUMERO, WA_MENSAJE);

/**
 * Link a WhatsApp, discreto a propósito: el CTA principal sigue siendo el
 * formulario (deja el lead guardado y trazable). Esto es la salida para el que
 * prefiere escribir. Glifo OFICIAL de WhatsApp (regla dura de marca).
 */
function WhatsAppLink({
  children,
  className = "",
  size = 15,
}: {
  children: React.ReactNode;
  className?: string;
  size?: number;
}) {
  return (
    <a
      href={WA_HREF}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 label-tech transition-colors duration-300 ${className}`}
    >
      <WhatsAppGlyph size={size} className="shrink-0" />
      {children}
    </a>
  );
}

/* Fotos de eventos de SOMOS DER (trabajos propios), para que la home muestre
 * gente trabajando y no solo texto (Franco, 14/11: «no hay gente y es verdad»).
 * Los pies dicen el evento y NUNCA que esa gente es del pool de LABURO: hoy no
 * hay fotos del pool con permiso de cada persona. */
const FOTOS = [
  {
    src: "/img/eventos/feel-gin-festival-2026-3.webp",
    alt: "Bartender sirviendo gin en la barra de un festival nocturno",
    pie: "Barra, Feel Gin Festival 2026",
  },
  {
    src: "/img/eventos/acreditacion-en-la-puerta.webp",
    alt: "Acreditadora de remera negra revisando en el teléfono la entrada de un asistente en la puerta de un evento",
    pie: "Acreditación en la puerta de un evento",
  },
  {
    src: "/img/eventos/carmeet-2026-puerto-madero-2.webp",
    alt: "Staff entregando material al público en un evento al aire libre",
    pie: "Promotoras, CARMEET 2026",
  },
  {
    src: "/img/eventos/feel-gin-festival-2026-5.webp",
    alt: "Equipo descargando estructuras de un camión durante un montaje",
    pie: "Montaje, Feel Gin Festival 2026",
  },
];

/**
 * QUÉ HAY EN LABURO, CON EL NOMBRE CON QUE SE BUSCA (16/11).
 *
 * Search Console (18/10 al 14/11): 512 apariciones del sitio, todas por notas
 * del blog, y cero para «personal para eventos», «mozos para eventos»,
 * «trabajo en eventos», «proveedores para eventos» o «salones para eventos».
 * La portada no decía ninguna de esas frases ni enlazaba a /salones.
 *
 * Los puestos salen del catálogo de oficios (lib/oficios.ts) y los rubros, del
 * de proveedores (lib/categorias-proveedor.ts). Nada de cifras acá.
 */
const QUE_HAY: { titulo: string; texto: string; enlaces: { label: string; href: string }[] }[] = [
  {
    titulo: "Personal para eventos",
    texto:
      "Mozos, bartenders, promotoras, azafatas, recepcionistas, acreditadores, control de accesos, montaje y técnica. Publicás gratis qué puestos te faltan, con el pago y los horarios.",
    enlaces: [
      { label: "Personal para eventos", href: "/para/personal-para-eventos" },
      { label: "Mozos y bartenders para eventos", href: "/para/mozos-y-bartenders-para-eventos" },
      { label: "Promotoras y azafatas para eventos", href: "/para/promotoras-y-azafatas-para-activaciones" },
      { label: "Personal de acreditación y control de accesos", href: "/para/personal-de-control-de-accesos-y-acreditacion" },
      { label: "Staff para eventos en Buenos Aires", href: "/para/staff-para-eventos-en-buenos-aires" },
      { label: "Staff para eventos corporativos", href: "/para/staff-para-eventos-corporativos" },
    ],
  },
  {
    titulo: "Trabajo en eventos",
    texto:
      "Cargás tu perfil una vez y te postulás a las búsquedas abiertas. Cargar el perfil y postularte es gratis.",
    enlaces: [
      { label: "Trabajo en eventos", href: "/para/trabajo-en-eventos" },
      { label: "Bolsa de trabajo en eventos", href: "/empleos" },
      { label: "Trabajo en eventos en Buenos Aires", href: "/para/trabajo-en-eventos-buenos-aires" },
      { label: "Trabajo de mozo en eventos", href: "/blog/trabajar-de-mozo-en-eventos" },
      { label: "Trabajo de promotora o azafata", href: "/para/trabajar-de-promotora-o-azafata" },
    ],
  },
  {
    titulo: "Proveedores para eventos",
    texto:
      "Catering, sonido, iluminación, fotografía, seguridad, estructuras y más. Entrás a la ficha y le pedís el presupuesto directo al proveedor.",
    enlaces: [
      { label: "Proveedores para eventos", href: "/servicios" },
      { label: "Publicar tu servicio gratis", href: "/para/proveedores-para-eventos-publicar-servicio" },
    ],
  },
  {
    titulo: "Salones para eventos",
    texto:
      "Salones y espacios para buscar por cuánta gente entra y por dónde quedan. La fecha se consulta directo con el salón.",
    enlaces: [
      { label: "Salones para eventos", href: "/salones" },
      { label: "Publicar tu salón gratis", href: "/para/publicar-salon-para-eventos" },
    ],
  },
];

const PASOS = [
  {
    n: "PASO 01",
    titulo: "Cargás tu evento",
    texto:
      "Creás tu cuenta gratis y cargás la fecha, el lugar y qué te falta. Lleva un par de minutos.",
  },
  {
    n: "PASO 02",
    titulo: "Publicás y elegís vos",
    texto:
      "Publicás una búsqueda por cada puesto, se postula la gente del pool que hace ese trabajo y elegís mirando cada perfil. Proveedores y salones los buscás por rubro, zona y capacidad. LABURO no elige, no contrata ni intermedia.",
  },
  {
    n: "PASO 03",
    titulo: "Cerrás directo",
    texto:
      "Cada persona que elegiste recibe la oferta con pago y horarios y la acepta desde el teléfono. Al proveedor y al salón les consultás por formulario y te contestan por mail, y todo queda registrado en tu cuenta.",
  },
];

/**
 * El numero del pool SE ACTUALIZA SOLO (Franco, 6/8).
 *
 * Estaba escrito a mano y ya habia quedado corto por mas de 300 una vez. La RPC
 * `staff_app_pool_publico` (0069) cuenta a los que no se dieron de baja y
 * redondea hacia abajo a la centena: no se publica el padron exacto, y un numero
 * redondo envejece mejor que uno que cambia cada vez que entra alguien.
 *
 * Si la consulta falla, cae en el ultimo numero conocido en vez de romper la
 * landing o mostrar un "+0", que seria peor que un numero viejo.
 */
const POOL_FALLBACK = 1000;

async function poolPublico(): Promise<number> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("staff_app_pool_publico");
    if (error) console.error(`[landing] no se pudo leer el pool: ${error.message}`);
    const n = Number(data);
    return Number.isFinite(n) && n > 0 ? n : POOL_FALLBACK;
  } catch (e) {
    // Al compilar, Next avisa que leer cookies vuelve la página dinámica: no es una falla.
    if ((e as { digest?: string })?.digest !== "DYNAMIC_SERVER_USAGE") {
      console.error(`[landing] no se pudo leer el pool: ${(e as Error).message}`);
    }
    return POOL_FALLBACK;
  }
}

const CIFRAS = [
  { valor: "", label: "Postulantes con perfil en el pool" },
  { valor: "+100", label: "Eventos operados" },
  { valor: "+150.000", label: "Asistentes" },
  { valor: "6", label: "Países" },
];

export default async function LandingPage() {
  const pool = await poolPublico();
  const cifras = CIFRAS.map((c) =>
    c.valor === "" ? { ...c, valor: `+${pool.toLocaleString("es-AR")}` } : c,
  );
  return (
    <div className="min-h-dvh bg-black text-[#f5f5f5] selection:bg-[#0047ff] selection:text-white">
      {/* Header minimalista, mismo patron que la landing anterior.
       *
       * EL BOTON PRIMARIO ES COMERCIAL, NO EL LOGIN (diagnostico de conversion
       * 2026-07-30, L3): antes el unico boton del header era "Ingresar" -> /login,
       * y /login usa shouldCreateUser:false (login-form.tsx), asi que el productor
       * nuevo que ponia su mail ahi NUNCA recibia el link y se quedaba esperando.
       * En movil ese boton era uno de los dos elementos que entran arriba del
       * pliegue: el lugar mas caro de la pantalla para la accion menos rentable.
       * Ahora el relleno se lo lleva el CTA comercial (que desde el 7/9 va
       * derecho a /registrar-productora, no al formulario) y "Ingresar" baja a
       * link de texto.
       *
       * EL CTA YA NO DICE "NECESITO STAFF" (7/8, cierre del pedido de Franco
       * "el landing ya no es staff real"). El titulo y la metadata ya se habian
       * abierto a los cuatro lados, pero los DOS botones primarios (este y el
       * del hero) seguian pidiendo staff: el que llega buscando salon o
       * proveedor leia arriba que esto no era para el. Dice "Armo un evento",
       * que es el denominador comun de los cuatro pools y lleva al mismo lado. */}
      <header className="fixed top-0 inset-x-0 z-50 mix-blend-difference">
        <div className={`${WRAP} py-6 md:py-8 flex items-center justify-between gap-4`}>
          {/* 18px en movil: con "Necesito staff" + "Ingresar" al lado, el
           * wordmark a 26px desbordaba el ancho de 390px. El header padre tiene
           * mix-blend-difference y el blend sigue funcionando sobre la imagen. */}
          <LaburoWordmark className="h-[18px] md:h-[26px] w-auto" priority />
          <div className="flex items-center gap-3 md:gap-8 shrink-0">
            <Link
              href="/entrar"
              className="label-tech text-[10px] md:text-[11px] tracking-[0.1em] md:tracking-[0.2em] text-white/70 hover:text-[#0047ff] transition-colors duration-300"
            >
              Ingresar
            </Link>
            {/* Bolsa de trabajo pública (0111, 14/11). Solo desde sm: en 390px no entra al lado de los otros dos. */}
            <Link
              href="/empleos"
              className="hidden sm:inline label-tech text-[10px] md:text-[11px] tracking-[0.1em] md:tracking-[0.2em] text-white/70 hover:text-[#0047ff] transition-colors duration-300"
            >
              Bolsa de trabajo
            </Link>
            {/* ⚠️ VA AL REGISTRO, NO AL FORMULARIO (7/9/2026, lo marcó Franco:
              * "si toco armo un evento me lleva al contacto, no deberia llevarme
              * ahi"). Tenía razón, y el motivo es de fecha: el formulario se puso
              * cuando el login estaba gateado por membresía y un productor nuevo
              * no podía ni dejar sus datos. Eso dejó de ser cierto el 2/8, con el
              * alta abierta ("se anota y opera"), y esa página se llama
              * literalmente "Creá tu cuenta y armá tu evento". El botón quedó
              * apuntando a un callejón un mes de más: el formulario tenía CERO
              * consultas en todo ese tiempo. El formulario no se saca, baja a
              * segunda vía para el que prefiere que lo contacten. */}
            <Link
              href="/registrar-productora"
              className="max-[359px]:hidden label-tech text-[10px] md:text-[11px] tracking-[0.08em] md:tracking-[0.2em] whitespace-nowrap bg-white text-black px-4 md:px-7 py-3 hover:bg-[#0047ff] hover:text-white transition-colors duration-300"
            >
              Armo un evento
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* ── Hero ──
         *
         * MOVIL: contenido arrancando arriba, no abajo (diagnostico de conversion
         * 2026-07-30, L6). Antes era `justify-end pt-40`: 160px de aire muerto
         * arriba MAS el anclaje al piso, y los dos CTA quedaban tapados por la
         * barra de Safari en un iPhone 13 (el area visible real ronda los 664px,
         * no los 844 del viewport). Con `justify-start pt-28` el boton primario
         * queda entero arriba del pliegue. En md+ se mantiene el hero monumental
         * anclado al piso, que ahi entra sin problema. */}
        <section className="min-h-dvh flex flex-col justify-start md:justify-end pb-20 md:pb-28 pt-28 md:pt-40 relative overflow-hidden">
          {/* Grilla estructural de fondo (patron de /login) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none hidden md:grid grid-cols-12 gap-8 px-20 opacity-[0.05]"
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="border-r border-[#565656] h-full" />
            ))}
          </div>

          <div className={`${WRAP} relative z-10`}>
            {/* Los tres bloques del hero van con visibleDeArranque: sin JS, el
             * resto de la landing se cae pero el hero (titulo, cifra del pool,
             * parrafo y los dos CTA) se sirve visible. */}
            <Reveal visibleDeArranque>

              {/* `whitespace-nowrap` en cada linea NO es decorativo: sin eso "TU
               * EVENTO." se parte en dos renglones en escritorio y el hero pasa
               * a ocupar TRES lineas de texto monumental, que es lo que Franco
               * marco ("esto esta gigante").
               *
               * El tope bajo de 180px a 116px: a 180 el titulo se comia la
               * pantalla entera y empujaba abajo del pliegue la cifra del pool,
               * la bajada y los dos botones, que es donde esta la conversion.
               *
               * ⚠️ EL NOWRAP ESTABA CORTANDO EL TITULO Y NADIE LO VEIA (7/8).
               * Medido: "TU EVENTO." se pasaba del ancho util 73px a 360, 43px a
               * 390, 19px a 414 y 21px a 768. Se comia la "O." final. Los
               * chequeos de desborde daban 0 igual porque la <section> tiene
               * `overflow-hidden`: el titulo no empujaba la pagina, se recortaba
               * en silencio. Medir `scrollWidth` NO alcanza para esto; hay que
               * medir el Range del texto contra el borde del contenedor.
               *
               * Dos causas y dos arreglos:
               * 1. En movil no hay ancho posible para una sola linea sin bajar la
               *    tipografia a 32px, que la deja mas chica que la cifra del pool
               *    (48px) y rompe la jerarquia. Ahi el titulo ENVUELVE
               *    (`whitespace-normal`) y el nowrap arranca recien en md, que es
               *    donde el hero monumental de dos lineas tiene sentido.
               * 2. El escalado bajo de 8.5vw a 8vw por el salto de padding: WRAP
               *    pasa de px-6 (24px) a md:px-20 (80px) justo en 768, o sea que
               *    el ancho util CAE 112px en el mismo breakpoint donde el nowrap
               *    se prende. A 8.5vw no entraba; a 8vw sobran 17px.
               *
               * EL RENGLÓN CHICO VA ADENTRO DEL H1 (16/11). «Tu evento. Entero.»
               * solo no le dice a Google de qué es el sitio. El renglón azul de
               * arriba ya existía (decía «Staff, proveedores y salones»): ahora
               * dice lo que se busca y es parte del h1. El título grande no
               * cambia de tamaño ni de lugar: sus clases pasaron al <span>. */}
              <h1>
                <span className="label-tech text-[11px] tracking-[0.3em] text-[#0047ff] block">
                  Staff y trabajo en eventos en toda Argentina // por SOMOS DER
                </span>
                <span className="block font-[family-name:var(--font-syne)] font-extrabold uppercase tracking-tighter leading-[0.88] text-[clamp(40px,8vw,116px)] mt-6">
                  <span className="block whitespace-normal">
                    Personal para
                  </span>
                  <span className="block whitespace-normal text-transparent [-webkit-text-stroke:1.5px_#f5f5f5]">
                    eventos.
                  </span>
                </span>
              </h1>
            </Reveal>

            {/* 6+6 y no 5+7 (7/8): con 5 columnas de 12, y con `gap-8` comiendo
             * 352px de los 608 utiles, a 768px la celda de la cifra quedaba en
             * 235px y "+1.000" mide 262 a 7vw. Se cortaba el "0" final. Con 6 la
             * cifra entra en los tres anchos md sin tocarle el tamaño, y el
             * parrafo (que ya tiene max-w-[560px] y a 768 igual envuelve) no
             * pierde nada. De lg en adelante manda `lg:col-start-7`, o sea que
             * el reparto de escritorio no cambio. */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mt-10 md:mt-20 md:items-end">
              <Reveal visibleDeArranque delay={0.1} className="md:col-span-6">
                <p className="font-[family-name:var(--font-syne)] font-extrabold text-[clamp(48px,7vw,88px)] leading-none text-[#0047ff]">
                  +{pool.toLocaleString("es-AR")}
                </p>
                <p className="label-tech text-[11px] tracking-[0.25em] text-[#8a8a8a] mt-3">
                  Postulantes con perfil y CV en el pool
                </p>
              </Reveal>
              <Reveal
                visibleDeArranque
                delay={0.2}
                className="md:col-span-6 lg:col-start-7 lg:col-span-6"
              >
                <p className="text-[18px] md:text-[21px] leading-[1.6] text-[#8a8a8a] max-w-[560px]">
                  Publicás una búsqueda por cada puesto que te falta, se postula
                  la gente del pool, que tiene su perfil y su CV cargados, y vos
                  elegís. A los proveedores y salones del directorio les escribís
                  directo. Si buscás trabajo en eventos, te sumás y te avisamos
                  cuando aparece una búsqueda que te sirve.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 mt-10">
                  <Link
                    href="/registrar-productora"
                    className="inline-flex items-center justify-center bg-[#f5f5f5] text-black px-10 py-5 font-[family-name:var(--font-syne)] font-bold text-[13px] uppercase tracking-widest hover:bg-[#0047ff] hover:text-white transition-colors duration-300"
                  >
                    Armo un evento
                  </Link>
                  <Link
                    href="/sumate"
                    className="inline-flex items-center justify-center border border-[#f5f5f5] text-[#f5f5f5] px-10 py-5 font-[family-name:var(--font-syne)] font-bold text-[13px] uppercase tracking-widest hover:border-[#0047ff] hover:text-[#0047ff] transition-colors duration-300"
                  >
                    Quiero trabajar
                  </Link>
                </div>
                <Link
                  href="/empleos"
                  className="inline-block mt-6 text-[15px] text-[#f5f5f5] underline underline-offset-4 hover:text-[#0047ff] transition-colors duration-300"
                >
                  Ver la bolsa de trabajo: búsquedas abiertas y publicación gratis
                </Link>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── Fotos: gente trabajando en eventos de SOMOS DER ── */}
        <section aria-label="Fotos de eventos" className="border-t border-[#1a1a1a]">
          <div className="grid grid-cols-2 lg:grid-cols-4">
            {FOTOS.map((f) => (
              <figure key={f.src} className="relative aspect-[4/5] overflow-hidden border-r border-b border-[#1a1a1a]">
                <Image
                  src={f.src}
                  alt={f.alt}
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-4 pb-3 pt-10 label-tech text-[10px] tracking-[0.2em] text-[#f5f5f5]">
                  {f.pie}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* ── Qué hay en LABURO: las cuatro búsquedas, con enlaces a su página ── */}
        <section id="que-hay" aria-label="Qué hay en LABURO" className="border-t border-[#1a1a1a]">
          <div className={`${WRAP} py-16 md:py-24`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-14">
              {QUE_HAY.map((q, i) => (
                <Reveal key={q.titulo} delay={i * 0.08}>
                  <h2 className="font-[family-name:var(--font-syne)] text-[22px] md:text-[24px] font-bold uppercase tracking-tight leading-[1.1]">
                    {q.titulo}
                  </h2>
                  <p className="text-[15px] md:text-[16px] leading-[1.7] text-[#8a8a8a] mt-4">
                    {q.texto}
                  </p>
                  <ul className="mt-6 flex flex-col gap-3">
                    {q.enlaces.map((e) => (
                      <li key={e.href}>
                        <Link
                          href={e.href}
                          className="text-[15px] text-[#f5f5f5] underline underline-offset-4 decoration-[#565656] hover:text-[#0047ff] hover:decoration-[#0047ff] transition-colors duration-300"
                        >
                          {e.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Cómo funciona ── */}
        <section id="como-funciona" className="border-t border-[#1a1a1a]">
          <div className={`${WRAP} py-24 md:py-36`}>
            <Reveal>
              <Eyebrow>01 // Cómo funciona</Eyebrow>
              <h2 className="font-[family-name:var(--font-syne)] font-bold uppercase tracking-tighter text-[clamp(40px,8vw,96px)] leading-none mt-4">
                El proceso.
              </h2>
            </Reveal>
            {/* Las tres columnas arrancan en lg, no en md (7/8). En md el ancho
             * util es 608px (WRAP pasa a px-20 justo ahi), o sea ~123px de texto
             * por columna descontando el pr-10/pl-10: los parrafos quedaban en
             * una cinta de tres palabras por renglon y "CERRÁS DIRECTO" se salia
             * de su columna 31px, pisando el margen. En la tablet van apilados y
             * a ancho completo, que es como se leen. */}
            <div className="grid grid-cols-1 lg:grid-cols-3 mt-16 md:mt-24">
              {PASOS.map((p, i) => (
                <Reveal
                  key={p.n}
                  delay={i * 0.12}
                  className={`border-t border-[#1a1a1a] py-12 md:py-16 lg:pr-10 ${
                    i > 0 ? "lg:border-l lg:pl-10" : ""
                  }`}
                >
                  <span className="font-[family-name:var(--font-syne)] text-[13px] font-bold text-[#0047ff] block mb-6">
                    {p.n}
                  </span>
                  <h3 className="font-[family-name:var(--font-syne)] text-[26px] md:text-[30px] font-bold uppercase tracking-tight mb-5">
                    {p.titulo}
                  </h3>
                  <p className="text-[16px] md:text-[17px] leading-[1.7] text-[#8a8a8a]">
                    {p.texto}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Respaldo / prueba social ── */}
        <section id="respaldo" className="border-t border-[#1a1a1a] bg-[#050505]">
          <div className={`${WRAP} py-24 md:py-36`}>
            <Reveal>
              <Eyebrow>02 // Respaldo</Eyebrow>
              <h2 className="font-[family-name:var(--font-syne)] font-bold uppercase tracking-tighter text-[clamp(40px,8vw,96px)] leading-none mt-4">
                Lo usamos
                <br />
                en SOMOS DER.
              </h2>
              {/* Decia "el mismo pool y el mismo sistema que usamos para armar
                * el staff": el respaldo se apoyaba en uno solo de los cuatro
                * pools. Ahora nombra los tres que se buscan (gente, servicios y
                * lugar), que es lo que promete el titulo. */}
              <p className="text-[17px] md:text-[19px] leading-[1.7] text-[#8a8a8a] max-w-[620px] mt-8">
                LABURO nace adentro de SOMOS DER, productora de eventos. Es el
                mismo sistema que usamos para conseguir el personal, los
                proveedores y el lugar de nuestros propios eventos.
              </p>
            </Reveal>
            {/* La cifra mas larga ("+150.000") dimensiona a todas.
             *
             * ⚠️ EL CLAMP ANTERIOR NO ESTABA CALCULADO, SE PASABA (7/8). Medido
             * contra el ancho util de la celda: "+150.000" se salia 46px a 360,
             * 31px a 390, 49px a 1024 y 25px a 1440. En el telefono se metia
             * ADENTRO de la celda de al lado y se leia "+150.0006", pegado al 6
             * de "6 paises". No lo cazaba ningun chequeo de desborde porque el
             * texto se pasa de SU celda pero no empuja la pagina.
             *
             * Tres cambios, en este orden de importancia:
             * 1. En telefono va a UNA columna (antes dos): con dos, el ancho util
             *    por celda es 108px y "+150.000" necesita 154px a la tipografia
             *    mas chica que mantiene la jerarquia contra el label. No habia
             *    tamaño posible; habia que darle la fila entera.
             * 2. El escalado bajo de 2.8vw a 2.1vw, que es lo que entra en la
             *    celda cuando son CUATRO columnas (el caso apretado es 1024, no
             *    el ancho maximo), y el tope de 44 a 36 por la misma razon.
             * 3. Los bordes dejan de calcularse con el indice (`i % 2`, `i >= 2`)
             *    y pasan a ser `border-b border-r` en cada celda sobre un
             *    contenedor `border-t border-l`. La cuenta con el indice estaba
             *    atada a que fueran 2 o 4 columnas: con la fila unica del
             *    telefono quedaba mal, y ademas se rompia sola si algun dia se
             *    suma o se saca una cifra. Asi dibuja bien con 1, 2 o 4. */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#1a1a1a] mt-16 md:mt-24">
              {cifras.map((c, i) => (
                <Reveal
                  key={c.label}
                  delay={i * 0.1}
                  className="p-6 md:p-8 lg:p-6 border-b border-r border-[#1a1a1a]"
                >
                  <p className="font-[family-name:var(--font-syne)] font-extrabold text-[clamp(22px,2.1vw,36px)] leading-none whitespace-nowrap">
                    {c.valor}
                  </p>
                  <p className="label-tech text-[10px] tracking-[0.2em] text-[#8a8a8a] mt-4">
                    {c.label}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Tres caminos ──
         *
         * Paso de dos a tres el 5/8, cuando se construyo el alta abierta de
         * proveedores. Hasta entonces Proveedores vivia SOLO como un link chico
         * en el pie, a proposito: el directorio estaba vacio (un unico perfil de
         * prueba, despublicado) y mandar trafico desde el lugar mas caro de la
         * landing a un empty state quema a la primera persona que entra.
         *
         * Lo que cambio no es el criterio, es el hecho: ahora el proveedor se
         * anota solo desde /registrar-proveedor, asi que esta tarjeta ya no
         * apunta a una vidriera vacia, apunta a la puerta que la llena. */}
        <section id="caminos" className="border-t border-[#1a1a1a]">
          <div className={`${WRAP} py-24 md:py-36`}>
            <Reveal>
              <Eyebrow>03 // Para quién es</Eyebrow>
              <h2 className="font-[family-name:var(--font-syne)] font-bold uppercase tracking-tighter text-[clamp(40px,8vw,96px)] leading-none mt-4">
                Quién usa
                <br />
                LABURO.
              </h2>
            </Reveal>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[#1a1a1a] border border-[#1a1a1a] mt-16 md:mt-24">
              <Reveal className="bg-black p-8 md:p-9 lg:p-12 flex flex-col gap-6">
                <span className="label-tech text-[11px] tracking-[0.25em] text-[#8a8a8a]">
                  Armás eventos
                </span>
                <h3 className="font-[family-name:var(--font-syne)] text-[28px] lg:text-[34px] font-bold uppercase tracking-tight leading-[1.05]">
                  Necesitás staff
                </h3>
                <p className="text-[16px] md:text-[17px] leading-[1.7] text-[#8a8a8a]">
                  Sirve igual para productoras, agencias, marcas y empresas, y
                  podés crear tu cuenta para probarlo. Cargás tu evento con los roles que te
                  faltan y publicás la búsqueda. La gente del pool que hace ese
                  trabajo se postula, vos elegís a quién llamar y cada persona
                  acepta la oferta desde el teléfono.
                </p>
                {/* PRIMERO ENTRAR, DESPUES LA CONSULTA (decision de Franco,
                 * 6/8): "una productora tiene que poder entrar gratis para
                 * probar el servicio, tenemos que dejar abierto".
                 *
                 * El alta abierta existe desde el 2/8 y FUNCIONA (verificado:
                 * la productora que se registro sola el 3/8 entro), pero la
                 * landing nunca se actualizo y seguia mandando a todo el mundo
                 * al formulario de consulta, o sea a esperar que Franco
                 * escriba. El formulario NO se saca: queda como la salida para
                 * la que prefiere hablar antes de crear una cuenta. */}
                <div className="mt-auto flex flex-col items-start gap-4">
                  <Link
                    href="/registrarme"
                    className="self-start inline-flex items-center justify-center bg-[#f5f5f5] text-black px-9 py-4 font-[family-name:var(--font-syne)] font-bold text-[12px] uppercase tracking-widest hover:bg-[#0047ff] hover:text-white transition-colors duration-300"
                  >
                    Crear mi cuenta gratis
                  </Link>
                  <a
                    href="#productores"
                    className="label-tech text-[11px] tracking-[0.2em] text-[#8a8a8a] hover:text-[#0047ff] transition-colors duration-300"
                  >
                    Prefiero que me escriban
                  </a>
                  {/* Enlace interno a la página por público (28/10): le da a Google
                   * el camino desde la página más fuerte del sitio. */}
                  <Link
                    href="/para/staff-para-eventos-productoras-y-agencias"
                    className="label-tech text-[11px] tracking-[0.2em] text-[#8a8a8a] hover:text-[#0047ff] transition-colors duration-300"
                  >
                    Cómo se arma el staff
                  </Link>
                </div>
              </Reveal>
              <Reveal
                delay={0.12}
                className="bg-black p-8 md:p-9 lg:p-12 flex flex-col gap-6"
              >
                <span className="label-tech text-[11px] tracking-[0.25em] text-[#8a8a8a]">
                  Staff
                </span>
                <h3 className="font-[family-name:var(--font-syne)] text-[28px] lg:text-[34px] font-bold uppercase tracking-tight leading-[1.05]">
                  Trabajás en eventos
                </h3>
                <p className="text-[16px] md:text-[17px] leading-[1.7] text-[#8a8a8a]">
                  Cargá tu perfil una sola vez y postulate a las búsquedas de
                  tus roles y tu zona. Si te eligen, te llega la oferta con el
                  pago y las fechas, y al aceptarla desde el teléfono quedás
                  confirmado/a para ese evento.
                </p>
                <Link
                  href="/sumate"
                  className="mt-auto self-start inline-flex items-center justify-center border border-[#f5f5f5] text-[#f5f5f5] px-9 py-4 font-[family-name:var(--font-syne)] font-bold text-[12px] uppercase tracking-widest hover:border-[#0047ff] hover:text-[#0047ff] transition-colors duration-300"
                >
                  Sumate al pool
                </Link>
                <Link
                  href="/para/trabajo-en-eventos-buenos-aires"
                  className="label-tech text-[11px] tracking-[0.2em] text-[#8a8a8a] hover:text-[#0047ff] transition-colors duration-300"
                >
                  Cómo es trabajar en eventos
                </Link>
              </Reveal>
              <Reveal delay={0.24} className="bg-black p-8 md:p-9 lg:p-12 flex flex-col gap-6">
                <span className="label-tech text-[11px] tracking-[0.25em] text-[#8a8a8a]">
                  Proveedores
                </span>
                <h3 className="font-[family-name:var(--font-syne)] text-[28px] lg:text-[34px] font-bold uppercase tracking-tight leading-[1.05]">
                  Prestás un servicio
                </h3>
                <p className="text-[16px] md:text-[17px] leading-[1.7] text-[#8a8a8a]">
                  Si hacés sonido, catering, seguridad, estructuras u otro
                  servicio para eventos, publicá lo que hacés y en qué zonas
                  trabajás. Quien está armando un evento te encuentra en el
                  directorio y te pide el presupuesto directo.
                </p>
                <Link
                  href="/registrar-proveedor"
                  className="mt-auto self-start inline-flex items-center justify-center border border-[#f5f5f5] text-[#f5f5f5] px-9 py-4 font-[family-name:var(--font-syne)] font-bold text-[12px] uppercase tracking-widest hover:border-[#0047ff] hover:text-[#0047ff] transition-colors duration-300"
                >
                  Publicar mis servicios
                </Link>
                <Link
                  href="/para/proveedores-para-eventos-publicar-servicio"
                  className="label-tech text-[11px] tracking-[0.2em] text-[#8a8a8a] hover:text-[#0047ff] transition-colors duration-300"
                >
                  Cómo funciona para proveedores
                </Link>
              </Reveal>

              <Reveal delay={0.32} className="bg-black p-8 md:p-9 lg:p-12 flex flex-col gap-6">
                <span className="label-tech text-[11px] tracking-[0.25em] text-[#8a8a8a]">
                  Salones
                </span>
                <h3 className="font-[family-name:var(--font-syne)] text-[28px] lg:text-[34px] font-bold uppercase tracking-tight leading-[1.05]">
                  Tenés un espacio
                </h3>
                <p className="text-[16px] md:text-[17px] leading-[1.7] text-[#8a8a8a]">
                  Si tenés un salón, un quincho, un galpón o una terraza que se
                  alquila para eventos, publicalo con cuánta gente entra y dónde
                  queda. Te encuentra quien busca lugar para su fiesta y te
                  consulta la fecha directo.
                </p>
                <Link
                  href="/registrar-salon"
                  className="mt-auto self-start inline-flex items-center justify-center border border-[#f5f5f5] text-[#f5f5f5] px-9 py-4 font-[family-name:var(--font-syne)] font-bold text-[12px] uppercase tracking-widest hover:border-[#0047ff] hover:text-[#0047ff] transition-colors duration-300"
                >
                  Publicar mi salón
                </Link>
                <Link
                  href="/para/publicar-salon-para-eventos"
                  className="label-tech text-[11px] tracking-[0.2em] text-[#8a8a8a] hover:text-[#0047ff] transition-colors duration-300"
                >
                  Cómo funciona para salones
                </Link>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── Formulario de productores ── */}
        <section id="productores" className="border-t border-[#1a1a1a] bg-[#050505] scroll-mt-16">
          <div className={`${WRAP} py-24 md:py-36`}>
            {/* Se parte en dos recien en lg (7/8). Con `md:grid-cols-12 gap-12`
             * los 11 gaps de 48px se comian 528 de los 608px utiles de la
             * tablet: a la columna del titulo le quedaban 225px y "necesitás."
             * mide 253 a 6vw, asi que la palabra se cortaba. Y el formulario, en
             * la mitad de una tablet, entraba en dos columnas de campos
             * angostisimas. Apilado se lee y se completa mejor.
             *
             * El escalado del titulo tambien baja de 6vw a 5vw: el ancho
             * apretado de verdad es 1024, no el maximo. */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <Reveal className="lg:col-span-5">
                <Eyebrow>04 // Tu consulta</Eyebrow>
                <h2 className="font-[family-name:var(--font-syne)] font-bold uppercase tracking-tighter text-[clamp(36px,5vw,72px)] leading-[0.95] mt-4">
                  Contanos qué necesitás.
                </h2>
                <p className="text-[16px] md:text-[17px] leading-[1.7] text-[#8a8a8a] mt-6 max-w-[420px]">
                  Si preferís que lo veamos juntos, dejá tu consulta y te
                  escribimos por mail para coordinar.
                </p>
                {/* ⚠️ EL COMENTARIO DE ACÁ DECÍA QUE LOS DOS CTA DEL HERO APUNTAN
                 * A ESTA SECCIÓN. Dejó de ser cierto el 7/9/2026: ahora van
                 * derecho a /registrar-productora, así que esta sección pasó a
                 * ser la SEGUNDA vía, para el que prefiere que lo contacten
                 * antes de crear nada. La salida de self-service se queda igual
                 * (es la misma decisión del 6/8, elegir qué se registra), pero
                 * ya no es el paracaídas del que aterrizó acá sin querer. */}
                <div className="mt-8 pt-8 border-t border-[#1a1a1a] max-w-[420px]">
                  <p className="text-[15px] leading-[1.7] text-[#cfc4c5]">
                    ¿Preferís probarlo vos? Creá tu cuenta y entrá ahora. Usar
                    LABURO es gratis.
                  </p>
                  <Link
                    href="/registrarme"
                    className="mt-4 inline-flex items-center justify-center border border-[#f5f5f5] text-[#f5f5f5] px-8 py-4 font-[family-name:var(--font-syne)] font-bold text-[12px] uppercase tracking-widest hover:border-[#0047ff] hover:text-[#0047ff] transition-colors duration-300"
                  >
                    Crear mi cuenta gratis
                  </Link>
                </div>
                <div className="mt-8 pt-8 border-t border-[#1a1a1a] max-w-[420px]">
                  <p className="text-[15px] leading-[1.7] text-[#8a8a8a]">
                    ¿Es para ya? Escribinos directo:
                  </p>
                  <WhatsAppLink
                    size={17}
                    className="mt-3 text-[13px] tracking-[0.14em] text-[#25D366] hover:opacity-70"
                  >
                    11 7154-0675
                  </WhatsAppLink>
                </div>
              </Reveal>
              <Reveal delay={0.15} className="lg:col-span-7">
                <LeadForm />
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-[#1a1a1a]">
        <div
          className={`${WRAP} py-14 flex flex-col md:flex-row justify-between items-start md:items-center gap-8`}
        >
          {/* items-start es obligatorio: en una columna flex el align-items por
           * defecto es stretch, y el wordmark (que no tiene ancho fijo) se
           * estiraba al ancho de la línea de copyright de abajo. Se dibujaba a
           * 474x22 cuando por proporción le tocaban 123x22. */}
          <div className="flex flex-col items-start gap-3">
            <LaburoWordmark className="h-[22px] w-auto" />
            <span className="label-tech text-[10px] tracking-[0.25em] text-[#8a8a8a]">
              © 2026 LABURO · SOMOS DER. Todos los derechos reservados.
            </span>
            <span className="label-tech text-[10px] tracking-[0.25em] text-[#8a8a8a]">
              Desarrollo:{" "}
              <a href="https://hito.agency" className="hover:text-[#0047ff] transition-colors">
                hito.agency
              </a>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-10 gap-y-3">
            <WhatsAppLink className="text-[11px] tracking-[0.25em] text-[#8a8a8a] hover:text-[#25D366]">
              WhatsApp
            </WhatsAppLink>
            {/* Proveedores y Salones SALIERON del pie el 6/8 (Franco: "sacalo de
             * abajo del footer"). Ya no hacen falta: desde que son dos de los
             * cuatro caminos de la seccion de arriba, el pie los repetia. */}
            {/* Entrada discreta al blog: no compite con los dos CTA de arriba. */}
            <Link
              href="/blog"
              className="label-tech text-[11px] tracking-[0.25em] text-[#8a8a8a] hover:text-[#0047ff] transition-colors"
            >
              Blog
            </Link>
            {/* El directorio público de proveedores (31/10): la home no enlazaba
                ninguna página de la vidriera, y es la más fuerte para buscadores.
                Salones y pedidos de precio no: con la lista vacía son noindex. */}
            <Link
              href="/servicios"
              className="label-tech text-[11px] tracking-[0.25em] text-[#8a8a8a] hover:text-[#0047ff] transition-colors"
            >
              Proveedores
            </Link>
            <Link
              href="/empleos"
              className="label-tech text-[11px] tracking-[0.25em] text-[#8a8a8a] hover:text-[#0047ff] transition-colors"
            >
              Bolsa de trabajo
            </Link>
            {/* Las páginas por público (28/10): entrada discreta, como el blog. */}
            <Link
              href="/para"
              className="label-tech text-[11px] tracking-[0.25em] text-[#8a8a8a] hover:text-[#0047ff] transition-colors"
            >
              Para quién es
            </Link>
            <a
              href="https://www.somosder.ar"
              target="_blank"
              rel="noopener"
              className="label-tech text-[11px] tracking-[0.25em] text-[#8a8a8a] hover:text-[#0047ff] transition-colors"
            >
              Producción de eventos · SOMOS DER
            </a>
            {/* Los otros productos de SOMOS DER (30/10): acreditación y entradas. */}
            <a
              href="https://pase.somosder.ar"
              target="_blank"
              rel="noopener"
              className="label-tech text-[11px] tracking-[0.25em] text-[#8a8a8a] hover:text-[#0047ff] transition-colors"
            >
              Acreditaciones para eventos · PASE
            </a>
            <a
              href="https://www.entratickets.com"
              target="_blank"
              rel="noopener"
              className="label-tech text-[11px] tracking-[0.25em] text-[#8a8a8a] hover:text-[#0047ff] transition-colors"
            >
              Ticketera para vender entradas · ENTRÁ
            </a>
            <a
              href="https://hito.agency"
              target="_blank"
              rel="noopener"
              className="label-tech text-[11px] tracking-[0.25em] text-[#8a8a8a] hover:text-[#0047ff] transition-colors"
            >
              Consultoría y web para negocios de eventos · HITO
            </a>
            <Link
              href="/sumate"
              className="label-tech text-[11px] tracking-[0.25em] text-[#8a8a8a] hover:text-[#0047ff] transition-colors"
            >
              Sumate al pool
            </Link>
            <Link
              href="/entrar"
              className="label-tech text-[11px] tracking-[0.25em] text-[#8a8a8a] hover:text-[#0047ff] transition-colors"
            >
              Ingresar
            </Link>
          </div>
        </div>
      </footer>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_SCHEMA) }}
      />
    </div>
  );
}

/**
 * Datos estructurados de la home (28/10). Antes no tenía ninguno. El @id de
 * SOMOS DER es el mismo que usa somosder-web, para que Google y las IA entiendan
 * que LABURO es de la productora y no un sitio suelto. Solo datos que la página
 * ya muestra.
 */
const HOME_SCHEMA = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://laburo.somosder.ar/#website",
    url: "https://laburo.somosder.ar",
    name: "LABURO",
    inLanguage: "es-AR",
    publisher: { "@id": "https://laburo.somosder.ar/#organization" },
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://laburo.somosder.ar/#organization",
    name: "LABURO",
    url: "https://laburo.somosder.ar",
    logo: "https://laburo.somosder.ar/laburo-120.png",
    description:
      "Plataforma de SOMOS DER para armar eventos: staff eventual con perfil y CV, proveedores de todos los rubros y salones por capacidad.",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: "+54 9 11 7154-0675",
      areaServed: "AR",
      availableLanguage: "es",
    },
    parentOrganization: {
      "@type": "Organization",
      "@id": "https://www.somosder.ar/#organization",
      name: "SOMOS DER",
      url: "https://www.somosder.ar",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LABURO",
    url: "https://laburo.somosder.ar",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description:
      "Staff, proveedores y salones para eventos en un solo lugar. Publicás la búsqueda de tu evento, se postula la gente del pool y cada persona recibe la oferta con pago y horarios y la acepta desde el teléfono.",
    publisher: { "@id": "https://laburo.somosder.ar/#organization" },
  },
];
