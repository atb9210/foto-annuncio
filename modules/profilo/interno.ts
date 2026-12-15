// Funzioni per gli altri moduli: mai nel contratto.
import "server-only";
import { leggi } from "./query";
import { LIMITE_INIZIALE } from "./schema";

export const preferenze = async (utenteId: string) => {
  const p = await leggi(utenteId);
  return { stile: p?.stile ?? "", limite: p?.limiteMese ?? LIMITE_INIZIALE };
};
