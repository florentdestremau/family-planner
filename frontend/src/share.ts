import type { Stay } from "./api";
import { rangeLabel } from "./lib";

/** Ce qu'on envoie à la feuille de partage du système. */
export interface SharePayload {
  title: string;
  text: string;
  url: string;
}

export type ShareResult = "shared" | "cancelled" | "manual";

/** Lien famille d'un séjour, avec un message prêt à envoyer. */
export function staySharePayload(
  stay: Pick<Stay, "slug" | "name" | "start_date" | "end_date">,
  origin: string,
): SharePayload {
  return {
    title: stay.name,
    text: `${stay.name} — ${rangeLabel(stay.start_date, stay.end_date)}. Retrouve le programme, les repas, les chambres et les présences.`,
    url: `${origin}/s/${stay.slug}`,
  };
}

/**
 * Ouvre la feuille de partage native, ou demande l'affichage manuel du lien (navigateur sans partage,
 * ou échec de la feuille). « cancelled » : la personne a fermé la feuille, on ne dit rien.
 */
export async function shareOrCopy(payload: SharePayload): Promise<ShareResult> {
  if (typeof navigator.share !== "function") return "manual";
  try {
    await navigator.share(payload);
    return "shared";
  } catch (error) {
    return isAbort(error) ? "cancelled" : "manual";
  }
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}
