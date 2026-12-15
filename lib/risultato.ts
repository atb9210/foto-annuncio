export type Errore =
  | "non_autorizzato"
  | "dati_non_validi"
  | "non_trovato"
  | "foto_non_valida"
  | "troppe_foto"
  | "limite_raggiunto"
  | "gia_in_corso"
  | "troppe_richieste"
  | "servizio_non_disponibile";

export type Risultato<T> = { ok: true; dati: T } | { ok: false; errore: Errore };

export class ErroreApp extends Error {
  constructor(readonly codice: Errore) {
    super(codice);
  }
}
