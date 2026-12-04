import { NextResponse } from "next/server";
import { orgActual } from "@/lib/org";
import { createClient } from "@/lib/supabase/server";

/**
 * Callback de OAuth / magic link. El ÚNICO lugar donde se decide identidad.
 *
 * Lo comparten las tres puertas (/entrar, y los viejos /login y /acceso-staff,
 * que quedan andando). Después de canjear el code por sesión, rutea:
 *
 *   productora → /dashboard      (staff_app_provision_member / orgActual)
 *   staff      → /panel-staff    (staff_app_my_staff_profile)
 *   proveedor  → /mi-proveedor   (staff_app_vincular_proveedor)   ← nuevo 5/8
 *
 * ⚠️ REGLA DURA, ya rompió LABURO tres veces: toda pantalla compartida por dos
 * actores sale por acá, NUNCA a un panel escrito a mano. Un `/panel-staff` o un
 * `/dashboard` hardcodeado en un formulario se saltea este ruteo, y la persona
 * termina en la pantalla del otro actor leyendo "esta cuenta no tiene acceso".
 *
 * ── EL HINT `como` (5/8) ────────────────────────────────────────────────────
 * `/entrar` pregunta primero qué sos y lo pasa acá. Sirve SOLO para desempatar
 * a quien tiene más de un perfil: si el hint no matchea nada real, se ignora y
 * se usa el orden natural. NUNCA da acceso a nada, porque cada rama igual
 * verifica contra la base. Es una preferencia, no un permiso.
 *
 * ── POR QUÉ EL PROVEEDOR VA ÚLTIMO EN EL ORDEN NATURAL ──────────────────────
 * Porque `vincular_proveedor` ESCRIBE (estampa `user_id` la primera vez); las
 * otras dos ramas solo leen. Yendo último, alguien que es productora y además
 * proveedora entra a su panel de productora sin que el login le toque un perfil
 * que no venía a usar. Si quiere el otro, lo elige en la puerta.
 *
 * ── DOS FORMATOS DE LINK, PORQUE HAY DOS GENERACIONES DE MAILS (2/9) ────────
 * `token_hash` → lo genera `admin.generateLink` y viaja adentro de NUESTRO mail
 *                (lib/auth-link.ts). Se canjea con `verifyOtp` desde cualquier
 *                navegador.
 * `code`       → lo ponía el mail de Supabase. Es PKCE: solo se puede canjear
 *                en el MISMO navegador que lo pidió, porque ahí quedó guardado
 *                el `code_verifier`. Abierto desde el visor interno de Gmail,
 *                que es otro navegador, fallaba SIEMPRE y la persona veía "ese
 *                link ya se usó o venció" con un link perfectamente válido.
 *
 * ⚠️ El `code` NO se saca y no se va a sacar: hay mails viejos circulando en
 * casillas reales y tienen que seguir andando. Se aceptan los dos a propósito,
 * igual que en /definir-contrasena/confirmar.
 *
 * NO se accede al schema staff_app por PostgREST (PGRST106): todo por RPC/vistas.
 */

/**
 * Las bases. Cualquier otra cosa que llegue en `como` se ignora.
 *
 * `salon` es un hint más y va a la MISMA rama que `proveedor` (6/8): desde la
 * migración 0066, `staff_app_vincular_proveedor` ata las fichas de los dos tipos
 * y `/mi-proveedor` muestra las dos. Se acepta como valor propio y no se lo hace
 * pasar por "proveedor" porque la puerta le pregunta a la persona qué es, y
 * mandarle un hint que no dijo sería mentirle al único lugar donde se decide
 * identidad.
 */
type Como = "productora" | "staff" | "proveedor" | "salon";

function comoValido(v: string | null): Como | null {
  return v === "productora" || v === "staff" || v === "proveedor" || v === "salon"
    ? v
    : null;
}

/**
 * El `type` del link también es entrada no confiable, igual que el `como`: viene
 * de la URL y lo puede escribir cualquiera. Se valida contra las tres formas que
 * puede tomar un link de acceso y cae a `recovery`, que es lo que genera
 * lib/auth-link.ts hoy.
 *
 * ⚠️ `recovery` es el default y NO es un descuido: `generateLink` con
 * `type:'magiclink'` CREA la cuenta si el mail no la tiene, así que las puertas
 * usan `recovery`, que no crea nada. El razonamiento completo está en
 * lib/auth-link.ts. Acá se aceptan igual los tres, porque un link de los otros
 * dos tipos puede llegar de un mail viejo y tiene que seguir entrando.
 *
 * Verificado corriéndolo el 2/9: `verifyOtp` acepta "magiclink", "email" y
 * "recovery" (de ahí que /dev-login use "email" sobre un token de magiclink y
 * funcione), y con cualquiera de los tres queda una sesión completa.
 */
type TipoDeLink = "magiclink" | "email" | "recovery";

function tipoValido(v: string | null): TipoDeLink {
  return v === "magiclink" || v === "email" || v === "recovery" ? v : "recovery";
}

/**
 * ── EL LINK DEL MAIL YA NO SE GASTA AL ABRIRLO (4/12/2026) ──
 * Hotmail, Outlook y varios antivirus abren los links de cada mail para
 * revisarlos, y el `token_hash` sirve una sola vez. El GET con `token_hash`
 * manda a /abrir-link, que muestra un botón; el canje se hace en el POST de ese
 * botón. El resto (code de OAuth y entrada con contraseña) sigue igual por GET.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  if (tokenHash) {
    const destino = new URL(`${origin}/abrir-link`);
    destino.searchParams.set("token_hash", tokenHash);
    const type = searchParams.get("type");
    if (type) destino.searchParams.set("type", tipoValido(type));
    const como = comoValido(searchParams.get("como"));
    if (como) destino.searchParams.set("como", como);
    return NextResponse.redirect(destino);
  }
  return resolver(origin, { tokenHash: null, type: null, code: searchParams.get("code"), como: comoValido(searchParams.get("como")) }, 307);
}

/** El botón de /abrir-link: acá sí se canjea el link. 303 para que el navegador siga con GET. */
export async function POST(request: Request) {
  const { origin } = new URL(request.url);
  let tokenHash: string | null = null;
  let type: string | null = null;
  let como: string | null = null;
  try {
    const form = await request.formData();
    tokenHash = String(form.get("token_hash") ?? "") || null;
    type = String(form.get("type") ?? "") || null;
    como = String(form.get("como") ?? "") || null;
  } catch {
    tokenHash = null;
  }
  if (!tokenHash) return NextResponse.redirect(`${origin}/entrar?motivo=link_vencido`, 303);
  return resolver(origin, { tokenHash, type, code: null, como: comoValido(como) }, 303);
}

async function resolver(
  origin: string,
  p: { tokenHash: string | null; type: string | null; code: string | null; como: Como | null },
  status: 303 | 307,
) {
  const { tokenHash, code, como } = p;
  const ir = (ruta: string) => NextResponse.redirect(`${origin}${ruta}`, status);

  const supabase = await createClient();

  if (tokenHash) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: tipoValido(p.type),
    });
    // Mismo destino que el `code`: el canje falla casi siempre por lo mismo (el
    // link ya se usó o venció) y esa pantalla ya sabe explicarlo.
    if (error) return ir("/entrar?motivo=link_vencido");
    // ⚠️ Y NO se redirige a ningún panel acá. Sigue de largo al ruteo por
    // identidad de abajo, que es la regla dura del encabezado: saltearlo es el
    // bug que ya rompió LABURO tres veces.
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    // 1/8: antes rebotaba a /login MUDO. El canje falla casi siempre por lo
    // mismo (el link ya se usó o venció) y no decírselo a la persona es lo que
    // convierte un caso normal en "no me deja entrar".
    if (error) return ir("/entrar?motivo=link_vencido");
  } else {
    // Sin `code` pero con sesión: es alguien que acaba de entrar con MAIL Y
    // CONTRASEÑA (26/7). Ahí la sesión ya la creó signInWithPassword y no hay
    // nada que canjear, pero el ruteo por identidad de abajo sigue haciendo
    // falta, porque es el que sabe a dónde mandarlo. Sin esta rama, entrar con
    // contraseña terminaba SIEMPRE en /login.
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return ir("/entrar?motivo=sin_sesion");
  }

  // Si alguna lectura falla (la base caída o lenta), la persona NO es "sin
  // perfil": mandarla a registrarse le hacía crear una ficha duplicada (31/10).
  let fallo = false;
  function anotar(rama: string, error: { message: string } | null) {
    if (!error) return;
    fallo = true;
    console.error(`[auth/callback] no se pudo leer ${rama}: ${error.message}`);
  }

  /** ¿Es productora? True si quedó (o ya era) miembro de una organización. */
  async function esProductora(): Promise<boolean> {
    const membership = await supabase.rpc("staff_app_provision_member");
    anotar("productora", membership.error);
    if (membership.data) return true;
    // ⚠️ NO leer staff_app_my_membership con .maybeSingle() acá: PostgREST tira
    // PGRST116 apenas el usuario pertenece a más de una organización, y ahí el
    // login del productor se cae con un error crudo en vez de entrar.
    // orgActual() pide las orgs ordenadas y se queda con la primera.
    return !!(await orgActual());
  }

  async function esStaff(): Promise<boolean> {
    const { data, error } = await supabase.rpc("staff_app_my_staff_profile");
    anotar("staff", error);
    return !!data;
  }

  /** Vincula la cuenta con su perfil de proveedor por mail (idempotente, 0045). */
  async function esProveedor(): Promise<boolean> {
    const { data, error } = await supabase.rpc("staff_app_vincular_proveedor");
    anotar("proveedor", error);
    return !!(data as { ok?: boolean } | null)?.ok;
  }

  // 1. Lo que la persona eligió en la puerta, si existe de verdad.
  if (como === "productora" && (await esProductora())) {
    return ir("/dashboard");
  }
  if (como === "staff" && (await esStaff())) {
    return ir("/panel-staff");
  }
  if ((como === "proveedor" || como === "salon") && (await esProveedor())) {
    return ir("/mi-proveedor");
  }

  // 2. Orden natural. Es exactamente el que corría antes del hint, con el
  // proveedor sumado al final.
  if (await esProductora()) return ir("/dashboard");
  if (await esStaff()) return ir("/panel-staff");
  if (await esProveedor()) return ir("/mi-proveedor");

  // 3. Algo no se pudo leer: no sabemos quién es, así que no se lo manda a
  // registrarse. La sesión queda abierta y "Probá de nuevo" entra directo.
  if (fallo) return ir("/entrar?motivo=falla");

  // 4. La sesión es válida pero este mail no está en ninguna de las tres bases.
  // No es un error de contraseña, y decirle "no tenés acceso" no le sirve de
  // nada: lo que necesita es registrarse, así que se lo manda a elegir dónde.
  return ir("/entrar?motivo=sin_perfil");
}
