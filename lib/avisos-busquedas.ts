import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { siteUrl } from "@/lib/site";

/**
 * AVISOS DE BÚSQUEDAS NUEVAS (0116, tablero m7019).
 *
 * Cada vez que una productora publica una búsqueda, LABURO le manda un mail a
 * las personas del pool que ACEPTARON recibir avisos y que encajan por oficio y
 * zona. Acá viven el arranque, el token del link para apagar los avisos y los
 * headers de baja del mail.
 *
 * EL LINK APAGA SOLO LOS AVISOS, NO LA FICHA. La baja del pool (lib/baja.ts)
 * saca a la persona de todo; quien se cansa de los avisos no necesariamente se
 * quiere ir. Por eso es un token aparte, con otro prefijo: un link de avisos no
 * sirve para dar de baja la ficha ni al revés.
 */

/**
 * Antes de este momento la tanda no manda nada (pedido de la central: arranca
 * el miércoles 9/12/2026 a las 10:30 de Argentina). Además, solo se avisan las
 * búsquedas publicadas DESDE este momento: las anteriores no generan mails.
 */
export const AVISOS_ARRANQUE = new Date("2026-12-09T10:30:00-03:00");

/** Ficha de prueba de DER (alias de Franco, no es una persona real del pool). */
export const FICHA_DE_PRUEBA = "936aa334-4142-41ad-a723-46babd6059e4";

const PREFIX = "avisos:v1:";

function secret(): string {
  return process.env.BAJA_SECRET?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";
}

export function avisosReady(): boolean {
  return secret().length > 16;
}

export function avisosToken(profileId: string): string {
  return createHmac("sha256", secret()).update(PREFIX + profileId).digest("hex").slice(0, 32);
}

export function avisosTokenOk(profileId: string, token: string | null | undefined): boolean {
  if (!avisosReady() || !profileId || !token) return false;
  const expected = Buffer.from(avisosToken(profileId), "utf8");
  const got = Buffer.from(String(token), "utf8");
  if (expected.length !== got.length) return false;
  return timingSafeEqual(expected, got);
}

/** La página donde se apagan (o se vuelven a prender) los avisos. GET no cambia nada. */
export function avisosUrl(profileId: string): string {
  return `${siteUrl("/avisos")}?p=${encodeURIComponent(profileId)}&t=${avisosToken(profileId)}`;
}

/** List-Unsubscribe con one-click (RFC 8058): el botón de baja del propio Gmail apaga los avisos. */
export function avisosHeaders(profileId: string): Record<string, string> | undefined {
  if (!avisosReady() || !profileId) return undefined;
  const oneClick = `${siteUrl("/api/avisos")}?p=${encodeURIComponent(profileId)}&t=${avisosToken(profileId)}`;
  return {
    "List-Unsubscribe": `<${oneClick}>, <${avisosUrl(profileId)}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}
