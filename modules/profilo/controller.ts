"use server";
import { azione } from "@/lib/azione";
import { usate } from "@/modules/consumi/interno";
import { preferenze } from "./interno";
import { salva } from "./query";
import type { Profilo } from "./tipi";
import { nessunInput, salvataggio } from "./validazione";

const componi = async (utenteId: string): Promise<Profilo> =>
  ({ ...(await preferenze(utenteId)), usate: await usate(utenteId) });

export const leggiProfilo = azione(nessunInput, (_, utenteId) => componi(utenteId));

export const salvaProfilo = azione(salvataggio, async ({ stile }, utenteId) => {
  await salva(utenteId, stile);
  return componi(utenteId);
});
