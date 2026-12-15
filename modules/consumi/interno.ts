// Funzioni per gli altri moduli: mai nel contratto.
import "server-only";
import { ErroreApp } from "@/lib/risultato";
import { chiudi, fallitiNellUltimaOra, prenota } from "./query";

export { usate } from "./query";

// Un tentativo fallito non scala il limite ma può costare: oltre questo numero si aspetta.
const MASSIMO_FALLITI = 10;

type Risposta = { dati: unknown; tokenIngresso: number; tokenUscita: number };
type Spesa = { utenteId: string; unita: 0 | 1; limite: number };

// Prenota prima di spendere. Con un errore o senza una risposta utile (dati null) l'unità torna all'utente.
export const conConsumo = async ({ utenteId, unita, limite }: Spesa, chiama: () => Promise<Risposta>) => {
  if ((await fallitiNellUltimaOra(utenteId)) >= MASSIMO_FALLITI) throw new ErroreApp("troppe_richieste");
  const id = await prenota(utenteId, unita, limite);
  if (!id) throw new ErroreApp("limite_raggiunto");
  let risposta: Risposta = { dati: null, tokenIngresso: 0, tokenUscita: 0 };
  try {
    risposta = await chiama();
  } finally {
    const { dati, ...token } = risposta;
    await chiudi(id, dati === null ? "fallito" : "riuscito", token);
  }
  if (risposta.dati === null) throw new ErroreApp("servizio_non_disponibile");
};
