// Forma delle risposte chieste all'AI. Le lunghezze si sistemano dopo: un testo lungo non è un errore.
import { z } from "zod";
import { CONDIZIONI } from "@/modules/annunci/tipi";

const campo = z.string().nullable();
const testo = z.object({ titolo: z.string().trim().min(1), descrizione: z.string().trim().min(1) });

export const rispostaAnalisi = z.object({
  tipo: campo,
  marca: campo,
  modello: campo,
  colore: campo,
  misure: campo,
  condizione: z.enum(CONDIZIONI).nullable(),
  difetti: z.array(z.string()),
  incluso: z.array(z.string()),
  domande: z.array(z.string()),
});
export const rispostaTesti = z.object({ ebay: testo, subito: testo, vinted: testo });

export type RispostaAnalisi = z.output<typeof rispostaAnalisi>;
export type RispostaTesti = z.output<typeof rispostaTesti>;
