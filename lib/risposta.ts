import type { Errore, Risultato } from "./risultato";

const STATO: Record<Errore, number> = {
  non_autorizzato: 401,
  dati_non_validi: 400,
  non_trovato: 404,
  foto_non_valida: 422,
  troppe_foto: 409,
  limite_raggiunto: 429,
  gia_in_corso: 409,
  troppe_richieste: 429,
  servizio_non_disponibile: 500,
};

export const rispondi = (r: Risultato<unknown>) =>
  Response.json(r, {
    status: r.ok ? 200 : STATO[r.errore],
    headers: { "Cache-Control": "no-store" },
  });
