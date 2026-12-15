import type { elenco } from "./query";
import type { Riga } from "./tipi";

// Senza testi scritti il titolo in elenco è l'oggetto riconosciuto.
export const versoRiga = ({ annuncio: a, titolo, copertina }: Awaited<ReturnType<typeof elenco>>[number]): Riga => ({
  id: a.id,
  stato: a.stato,
  titolo: titolo
    ?? ([a.oggetto?.tipo, a.oggetto?.marca, a.oggetto?.modello].flatMap((c) => c?.valore ?? []).join(" ") || null),
  prezzoCent: a.prezzoCent,
  copertina,
  aggiornatoIl: a.aggiornatoIl.toISOString(),
});
