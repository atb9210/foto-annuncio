import { z } from "zod";
import { LIMITI } from "./limiti";
import { CONDIZIONI, SITI, STATI } from "./tipi";

export const LUNGHEZZA = 200;
export const VOCI = 20;

export const idAnnuncio = z.object({ annuncioId: z.string().min(1).max(64) });

const note = z.string().trim().max(2000);
const voce = z.string().trim().min(1).max(LUNGHEZZA);
const dato = <T extends z.ZodType>(valore: T) => z.object({ valore, confermato: z.boolean() });
const campo = dato(voce.nullable());
const elenco = dato(z.array(voce).max(VOCI));

export const oggetto = z.object({
  tipo: campo,
  marca: campo,
  modello: campo,
  colore: campo,
  misure: campo,
  condizione: dato(z.enum(CONDIZIONI).nullable()),
  difetti: elenco,
  incluso: elenco,
  domande: z.array(voce).max(VOCI),
});

export const filtro = z.object({ stato: z.enum(STATI).optional() });
export const creazione = z.object({ note });

export const modifica = idAnnuncio.extend({
  note: note.optional(),
  oggetto: oggetto.optional(),
  prezzoCent: z.number().int().min(0).max(100_000_000).nullable().optional(),
  stato: z.enum(STATI).optional(),
});

export const testoSito = idAnnuncio
  .extend({ sito: z.enum(SITI), titolo: z.string().trim(), descrizione: z.string().trim() })
  .refine((t) => t.titolo.length <= LIMITI[t.sito].titolo && t.descrizione.length <= LIMITI[t.sito].descrizione);
