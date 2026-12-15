/** Errore di Better Auth in parole semplici; senza stato la rete non ha risposto. */
export const erroreAccesso = (stato: number | undefined, testo: string) =>
  stato === 429 ? "Troppi tentativi: aspetta un minuto e riprova."
    : stato ? testo : "Connessione assente: riprova tra poco.";
