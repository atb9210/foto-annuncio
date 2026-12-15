// Risposte finte per AI_SIMULATA=1: si sviluppa, si prova e si mostra la demo senza chiave e senza spesa.
// L'oggetto è sempre lo stesso, qualunque foto si carichi. I testi usano i dati confermati davvero.
import type { z } from "zod";
import { LIMITI } from "@/modules/annunci/limiti";
import { SITI, type Condizione, type Oggetto } from "@/modules/annunci/tipi";
import { rispostaAnalisi, type RispostaAnalisi, type RispostaTesti } from "./risposte";
import { accorcia, separa } from "./unisci";

const ANALISI: RispostaAnalisi = {
  tipo: "Macchina fotografica compatta",
  marca: "Lumix",
  modello: null,
  colore: "Nero e argento",
  misure: null,
  condizione: "buono",
  difetti: ["Graffio sul retro"],
  incluso: ["Laccetto da polso"],
  domande: ["La batteria tiene la carica?", "Il caricatore è compreso?"],
};

const CONDIZIONE: Record<Condizione, string> = {
  nuovo: "Nuovo.", come_nuovo: "Come nuovo.", buono: "Usato, in buone condizioni.", usato: "Usato.", da_riparare: "Da riparare.",
};

type Dati = Partial<{ [K in keyof Omit<Oggetto, "domande">]: Oggetto[K]["valore"] }>;

const scrivi = (d: Dati, note: string): RispostaTesti => {
  const nome = [d.tipo ?? "Oggetto", d.marca, d.modello].filter(Boolean).join(" ");
  const titolo = [nome, d.misure, d.colore?.toLowerCase()].filter(Boolean).join(", ");
  const descrizione = [
    `${titolo}.`, d.condizione && CONDIZIONE[d.condizione], note,
    d.difetti?.length && `\nDifetti: ${d.difetti.join(", ").toLowerCase()}.`,
    d.incluso?.length && `Incluso: ${d.incluso.join(", ").toLowerCase()}.`,
  ].filter(Boolean).join("\n");
  const per = (sito: (typeof SITI)[number]) => ({
    titolo: accorcia(titolo, LIMITI[sito].titolo), descrizione: accorcia(descrizione, LIMITI[sito].descrizione),
  });
  return { ebay: per("ebay"), subito: per("subito"), vinted: per("vinted") };
};

export const simulaTesti = (oggetto: Oggetto, note: string) => scrivi(separa(oggetto).datiConfermati, note);

export const simula = async (schema: z.ZodType, dati: object = {}): Promise<unknown> => {
  if (schema === rispostaAnalisi) return ANALISI;
  const { datiConfermati = {}, note = "" } = dati as { datiConfermati?: Dati; note?: string };
  return scrivi(datiConfermati, note);
};
