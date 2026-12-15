import "server-only";
import type { z } from "zod";
import { registra } from "./registro";
import { ErroreApp, type Errore, type Risultato } from "./risultato";
import { utente } from "./sessione";

const no = (errore: Errore) => ({ ok: false, errore }) as const;

// Ogni controller passa da qui: prima la sessione, poi l'input, poi la logica.
// La logica riceve sempre l'utente: ogni query deve filtrare con il suo id.
export const azione =
  <S extends z.ZodType, T>(schema: S, esegui: (dati: z.output<S>, utenteId: string) => Promise<T>) =>
  async (input: z.input<S>): Promise<Risultato<T>> => {
    try {
      const chi = await utente();
      if (!chi) return no("non_autorizzato");
      const letto = schema.safeParse(input);
      if (!letto.success) return no("dati_non_validi");
      return { ok: true, dati: await esegui(letto.data, chi.id) };
    } catch (e) {
      if (e instanceof ErroreApp) return no(e.codice);
      registra(e);
      return no("servizio_non_disponibile");
    }
  };
