// Annunci finti, dal più vecchio al più recente. Le foto sono in dati-finti/.
import type { Condizione, Oggetto, StatoAnnuncio } from "@/modules/annunci/tipi";

type Finto = { stato: StatoAnnuncio; note: string; prezzoCent: number | null; foto: string[]; oggetto: Oggetto; testi: boolean };

const si = <T>(valore: T) => ({ valore, confermato: true });
const forse = <T>(valore: T) => ({ valore, confermato: false });
const base = (tipo: string, colore: string, condizione: Condizione): Oggetto => ({
  tipo: si(tipo), marca: si(null), modello: si(null), colore: si(colore), misure: si(null),
  condizione: si(condizione), difetti: si([]), incluso: si([]), domande: [],
});

export const FINTI: Finto[] = [
  { stato: "pubblicato", note: "Ritiro a mano.", prezzoCent: 6000, foto: ["bicicletta"], testi: true,
    oggetto: { ...base("Bicicletta da bambino", "Rosso", "usato"), misure: si("16 pollici") } },
  { stato: "pronto", note: "", prezzoCent: 3000, foto: ["lampada"], testi: true,
    oggetto: base("Lampada da tavolo", "Ottone", "buono") },
  { stato: "pronto", note: "", prezzoCent: 2500, foto: ["giacca"], testi: true,
    oggetto: { ...base("Giacca di jeans", "Blu", "buono"), misure: si("Taglia M") } },
  { stato: "bozza", note: "Funziona, manca il caricatore.", prezzoCent: null, testi: false,
    foto: ["fotocamera-1", "fotocamera-2", "fotocamera-3", "fotocamera-4"],
    oggetto: { ...base("Macchina fotografica compatta", "Nero e argento", "buono"),
      marca: forse("Lumix"), condizione: forse("buono"), difetti: forse(["Graffio sul retro"]),
      incluso: si(["Laccetto da polso"]), domande: ["La batteria tiene la carica?"] } },
];
