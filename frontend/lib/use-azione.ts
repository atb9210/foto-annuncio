import type { Errore, Risultato } from "@/lib/contratto";
import { useRef, useState } from "react";

const AVVISI: Record<Errore, string> = {
  non_autorizzato: "Sessione scaduta: accedi di nuovo.",
  dati_non_validi: "Dati non validi: controlla e riprova.",
  non_trovato: "Questo annuncio non esiste più.",
  foto_non_valida: "Foto non valida: servono JPEG, PNG o WebP, fino a 10 MB.",
  troppe_foto: "Ci sono già 8 foto: toglierne una per aggiungerne altre.",
  limite_raggiunto: "Hai finito gli annunci di questo mese. Vedi il Profilo.",
  gia_in_corso: "L'AI sta ancora lavorando su questo annuncio: aspetta e riprova.",
  troppe_richieste: "Troppi tentativi falliti: riprova tra un po'.",
  servizio_non_disponibile: "Il servizio non ha risposto. Non hai perso niente: riprova.",
};

/** Da Risultato a testo d'errore (null se è andato bene). Sessione scaduta: torna all'accesso. */
export const esito = (r: Risultato<unknown>) => {
  if (r.ok) return null;
  if (r.errore === "non_autorizzato") location.assign("/accedi");
  return AVVISI[r.errore];
};

/** Un'azione alla volta: blocca il doppio tocco, tiene l'attesa e l'errore (anche rete assente). */
export function useAzione() {
  const [occupato, setOccupato] = useState(false);
  const [errore, setErrore] = useState("");
  const blocco = useRef(false); // subito, prima del nuovo disegno

  /** `f` restituisce il testo d'errore o null. Risponde true se è andata bene. */
  const esegui = async (f: () => Promise<string | null>) => {
    if (blocco.current) return false;
    blocco.current = true;
    setOccupato(true);
    setErrore("");
    const e = await f().catch(() => "Connessione assente: riprova tra poco.");
    setErrore(e ?? "");
    blocco.current = false;
    setOccupato(false);
    return !e;
  };

  return { occupato, errore, setErrore, esegui };
}
