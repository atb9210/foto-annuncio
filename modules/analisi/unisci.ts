import { LUNGHEZZA, oggetto, VOCI } from "@/modules/annunci/validazione";
import type { Oggetto } from "@/modules/annunci/tipi";
import type { RispostaAnalisi } from "./risposte";

// Taglia all'ultima parola intera.
export const accorcia = (testo: string, massimo: number) => {
  const pulito = testo.trim();
  if (pulito.length <= massimo) return pulito;
  return pulito.slice(0, massimo + 1).replace(/\s+\S*$/, "").slice(0, massimo);
};

const voce = (testo: string | null) => (testo && accorcia(testo, LUNGHEZZA)) || null;
const voci = (testi: string[]) => testi.flatMap((t) => voce(t) ?? []).slice(0, VOCI);

type Dati = Omit<Oggetto, "domande">;
const CAMPI = ["tipo", "marca", "modello", "colore", "misure", "condizione", "difetti", "incluso"] as const;

// I campi confermati dall'utente restano suoi; tutti gli altri nascono da confermare.
export const unisci = (vecchio: Oggetto | null, r: RispostaAnalisi): Oggetto => {
  const nuovi = {
    tipo: voce(r.tipo), marca: voce(r.marca), modello: voce(r.modello), colore: voce(r.colore),
    misure: voce(r.misure), condizione: r.condizione, difetti: voci(r.difetti), incluso: voci(r.incluso),
  };
  const dati = CAMPI.map((c) => [c, vecchio?.[c].confermato ? vecchio[c] : { valore: nuovi[c], confermato: false }]);
  return oggetto.parse({ ...Object.fromEntries(dati), domande: voci(r.domande) });
};

// Ciò che l'AI può dare per certo e gli argomenti su cui deve tacere.
export const separa = (o: Dati | null) => ({
  datiConfermati: Object.fromEntries(CAMPI.flatMap((c) => (o?.[c].confermato ? [[c, o[c].valore]] : []))),
  nonConfermati: CAMPI.filter((c) => !o?.[c].confermato),
});
