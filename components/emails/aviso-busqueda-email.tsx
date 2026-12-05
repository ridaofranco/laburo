/**
 * AVISO DE UNA BÚSQUEDA NUEVA (0116, m7019).
 *
 * Le llega solo a quien aceptó recibir avisos, y solo cuando la búsqueda es de
 * su oficio y de su zona. El mail cuenta lo mínimo para decidir si abrirlo
 * (puesto, quién publica, cuándo y dónde) y lleva a la página de la búsqueda,
 * donde están el pago y las condiciones y se postula con un toque.
 *
 * No promete trabajo ni dice que la persona fue elegida: es un aviso de que se
 * publicó algo que le puede servir. Al pie, el link que apaga los avisos.
 */

import { Body, Button, Container, Heading, Html, Section, Text, Preview } from "@react-email/components";
import { Encabezado } from "./encabezado";

export interface AvisoBusquedaEmailProps {
  firstName: string;
  puesto: string;
  cupo: number;
  publica: string | null;
  evento: string | null;
  cuando: string | null;
  lugar: string | null;
  link: string;
  avisosLink?: string;
}

const SURFACE_0 = "#000000";
const SURFACE_1 = "#0A0A0A";
const BORDER = "#1A1A1A";
const ACCENT = "#0047FF";
const FG = "#F5F5F5";
const FG_MUTED = "#8A8A8A";
const FONT_STACK = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const P = { margin: "0 0 14px 0", fontSize: "15px", lineHeight: 1.65, color: FG } as const;

export function asuntoAvisoBusqueda(puesto: string, lugar: string | null): string {
  return lugar?.trim() ? `Nueva búsqueda en LABURO: ${puesto} en ${lugar.trim()}` : `Nueva búsqueda en LABURO: ${puesto}`;
}

function Dato({ k, v }: { k: string; v: string }) {
  return (
    <Text style={{ margin: "0 0 8px 0", fontSize: "15px", lineHeight: 1.6, color: FG }}>
      <span style={{ color: FG_MUTED }}>{k}: </span>
      {v}
    </Text>
  );
}

export function AvisoBusquedaEmail(p: AvisoBusquedaEmailProps) {
  const nombre = p.firstName?.trim();
  const quien = p.publica?.trim() || "Una productora";
  return (
    <Html lang="es">
      <Preview>{`${quien} publicó una búsqueda de ${p.puesto.toLowerCase()} que coincide con tu perfil.`}</Preview>
      <Body style={{ margin: 0, padding: 0, backgroundColor: SURFACE_0, color: FG, fontFamily: FONT_STACK }}>
        <Container style={{ maxWidth: "480px", margin: "0 auto", padding: "32px 20px" }}>
          <Encabezado />
          <Section style={{ backgroundColor: SURFACE_1, border: `1px solid ${BORDER}`, borderRadius: "0", padding: "28px 24px" }}>
            <Text style={{ margin: "0 0 10px 0", fontSize: "11px", letterSpacing: "0.18em", textTransform: "uppercase", color: ACCENT }}>
              Búsqueda nueva
            </Text>
            <Heading as="h1" style={{ margin: "0 0 18px 0", fontSize: "22px", lineHeight: 1.25, fontWeight: 700, color: FG }}>
              {p.puesto}
            </Heading>

            <Text style={P}>
              {nombre ? `Hola ${nombre}. ` : "Hola. "}
              {quien} publicó en LABURO una búsqueda que coincide con el oficio y la zona que
              tenés cargados en tu perfil, y por eso te avisamos.
            </Text>

            <Section style={{ margin: "6px 0 18px 0" }}>
              <Dato k="Puesto" v={p.cupo > 1 ? `${p.puesto} (${p.cupo} lugares)` : p.puesto} />
              {p.evento?.trim() ? <Dato k="Evento" v={p.evento.trim()} /> : null}
              {p.cuando ? <Dato k="Cuándo" v={p.cuando} /> : null}
              {p.lugar?.trim() ? <Dato k="Dónde" v={p.lugar.trim()} /> : null}
            </Section>

            <Text style={P}>
              En la página de la búsqueda vas a ver el pago y las condiciones. Si te interesa,
              te postulás desde ahí con tu perfil. Postularte no te compromete: la productora
              mira los perfiles y, si te elige, te manda una oferta que podés aceptar o rechazar.
            </Text>

            <Section style={{ marginTop: "22px" }}>
              <Button
                href={p.link}
                style={{ display: "inline-block", backgroundColor: ACCENT, color: "#FFFFFF", fontSize: "16px", fontWeight: 600, textDecoration: "none", padding: "14px 28px", borderRadius: "0" }}
              >
                Ver la búsqueda
              </Button>
            </Section>

            <Text style={{ margin: "18px 0 0 0", fontSize: "13px", lineHeight: 1.5, color: FG_MUTED }}>
              Si el botón no abre, copiá y pegá esta dirección en el navegador: {p.link}
            </Text>
          </Section>

          <Text style={{ margin: "10px 0 0 0", textAlign: "center", fontSize: "12px", lineHeight: 1.6, color: FG_MUTED }}>
            Recibís este mail porque aceptaste que LABURO te avise de las búsquedas nuevas.
            {p.avisosLink ? (
              <>
                {" "}Si no querés recibir más avisos, podés{" "}
                <a href={p.avisosLink} style={{ color: FG_MUTED, textDecoration: "underline" }}>
                  apagarlos desde acá
                </a>
                . Tu perfil queda como está.
              </>
            ) : null}
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
