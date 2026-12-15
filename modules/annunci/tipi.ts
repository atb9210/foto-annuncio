import type { Foto } from "@/modules/foto/tipi";

// In ordine alfabetico: l'elenco mostra il titolo del primo sito che ne ha uno.
export const SITI = ["ebay", "subito", "vinted"] as const;
export const STATI = ["bozza", "pronto", "pubblicato"] as const;
export const CONDIZIONI = ["nuovo", "come_nuovo", "buono", "usato", "da_riparare"] as const;

export type Sito = (typeof SITI)[number];
export type StatoAnnuncio = (typeof STATI)[number];
export type Condizione = (typeof CONDIZIONI)[number];

// confermato: false = dedotto dall'AI, da far controllare all'utente.
type Dato<T> = { valore: T; confermato: boolean };
export type Campo = Dato<string | null>;

export type Oggetto = {
  tipo: Campo;
  marca: Campo;
  modello: Campo;
  colore: Campo;
  misure: Campo;
  condizione: Dato<Condizione | null>;
  difetti: Dato<string[]>;
  incluso: Dato<string[]>;
  domande: string[];
};

export type Testo = { sito: Sito; titolo: string; descrizione: string };

export type Annuncio = {
  id: string;
  stato: StatoAnnuncio;
  note: string;
  oggetto: Oggetto | null;
  prezzoCent: number | null;
  foto: Foto[];
  testi: Testo[];
  aggiornatoIl: string;
};

export type Riga = {
  id: string;
  stato: StatoAnnuncio;
  titolo: string | null;
  prezzoCent: number | null;
  copertina: string | null;
  aggiornatoIl: string;
};
