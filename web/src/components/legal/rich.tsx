import { Fragment, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import type { StaticPathname } from "@/i18n/routing";
import { siteConfig } from "@/lib/site-config";
import { LEGAL_DOCS, type LegalDocPublico } from "@/lib/legal";

/**
 * Datos de la empresa que se pueden citar en los textos legales con {clave}.
 * null = no confirmado: se muestra la marca "Pendiente" visible.
 * Las claves de POR_CONFIRMAR tienen valor provisional: se muestra el valor y la marca "por confirmar".
 * Cuando RPTV confirme un dato, quítalo de POR_CONFIRMAR (y ponlo en site-config si era null).
 */
const DATOS: Record<string, string | null> = {
  legalName: siteConfig.legalName,
  nit: siteConfig.nit,
  address: siteConfig.address,
  city: siteConfig.city,
  email: siteConfig.email,
  privacyEmail: siteConfig.privacyEmail,
  phone: siteConfig.phone,
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://rafaelpovedatv.com").replace(/^https?:\/\//, ""),
};
const POR_CONFIRMAR = new Set(["legalName", "email", "privacyEmail"]);

export type RichLabels = { pending: string; toConfirm: string; fields: Record<string, string>; docs: Record<string, string> };

const TOKEN = /\{(\w+)(?::([\w-]+))?\}/g;

function Pendiente({ children }: { children: ReactNode }) {
  return (
    <span className="mx-0.5 inline-flex items-baseline gap-1 rounded-xs bg-estado-alerta-fondo px-1.5 py-px text-[0.9em] font-semibold text-estado-alerta print:border print:border-current">
      {children}
    </span>
  );
}

/**
 * Texto con marcadores: {legalName}, {nit}... (datos de empresa) y {doc:cookies} (enlace a otro documento legal).
 * Los textos llegan con t.raw(), así que no pasan por ICU.
 */
export function Rich({ text, labels }: { text: string; labels: RichLabels }) {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(TOKEN)) {
    const [whole, key, arg] = m;
    out.push(text.slice(last, m.index));
    last = (m.index ?? 0) + whole.length;
    i += 1;
    if (key === "doc" && arg && (LEGAL_DOCS as readonly string[]).includes(arg)) {
      out.push(
        <Link key={i} href={`/legal/${arg as LegalDocPublico}` as StaticPathname} className="text-enlace underline decoration-1 underline-offset-4 hover:decoration-2">
          {labels.docs[arg]}
        </Link>,
      );
    } else if (key in DATOS) {
      const value = DATOS[key];
      if (value == null) {
        out.push(<Pendiente key={i}>{`${labels.pending}: ${labels.fields[key] ?? key}`}</Pendiente>);
      } else {
        const isMail = value.includes("@");
        out.push(
          <Fragment key={i}>
            {isMail ? (
              <a href={`mailto:${value}`} className="text-enlace underline decoration-1 underline-offset-4 hover:decoration-2">
                {value}
              </a>
            ) : (
              <strong className="font-semibold">{value}</strong>
            )}
            {POR_CONFIRMAR.has(key) && <Pendiente>{labels.toConfirm}</Pendiente>}
          </Fragment>,
        );
      }
    } else {
      out.push(whole);
    }
  }
  out.push(text.slice(last));
  return <>{out}</>;
}
