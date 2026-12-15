// Risposte finte fisse per AI_SIMULATA=1: si sviluppa e si prova senza chiave e senza spesa.
import type { z } from "zod";
import { rispostaAnalisi, type RispostaAnalisi, type RispostaTesti } from "./risposte";

const ANALISI: RispostaAnalisi = {
  tipo: "Trapano avvitatore",
  marca: "Bosch",
  modello: null,
  colore: "Verde",
  misure: null,
  condizione: "usato",
  difetti: ["Graffi sull'impugnatura"],
  incluso: ["Una batteria"],
  domande: ["Qual è il modello scritto sull'etichetta?", "Il caricatore è compreso?"],
};

const testo = { titolo: "Trapano avvitatore usato", descrizione: "Testo di prova.\nTrapano avvitatore usato." };
const TESTI: RispostaTesti = { ebay: testo, subito: testo, vinted: testo };

export const simula = async (schema: z.ZodType): Promise<unknown> =>
  schema === rispostaAnalisi ? ANALISI : TESTI;
