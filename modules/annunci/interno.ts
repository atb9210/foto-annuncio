// Funzioni per gli altri moduli: mai nel contratto.
import "server-only";
import { ErroreApp } from "@/lib/risultato";
import { fotoDi } from "@/modules/foto/interno";
import { concludi, lascia, prendi } from "./lavoro-query";
import { perId, scriviTesto, testiDi, type RigaAnnuncio } from "./query";
import type { Annuncio, Oggetto, Testo } from "./tipi";

export const trovaAnnuncio = async (utenteId: string, id: string): Promise<Annuncio> => {
  const a = await perId(utenteId, id);
  if (!a) throw new ErroreApp("non_trovato");
  const [foto, testi] = await Promise.all([fotoDi(id), testiDi(id)]);
  return {
    id, stato: a.stato, note: a.note, oggetto: a.oggetto, prezzoCent: a.prezzoCent,
    foto, testi, aggiornatoIl: a.aggiornatoIl.toISOString(),
  };
};

// Chi non trova l'annuncio libero deve sapere perché: non è suo oppure è occupato.
export const occupatoOAssente = async (utenteId: string, id: string) =>
  new ErroreApp((await perId(utenteId, id)) ? "gia_in_corso" : "non_trovato");

export const conLavoro = async <T>(
  utenteId: string, id: string, esegui: (a: RigaAnnuncio, lavoro: string) => Promise<T>,
) => {
  const lavoro = crypto.randomUUID();
  const a = await prendi(utenteId, id, lavoro);
  if (!a) throw await occupatoOAssente(utenteId, id);
  try {
    return await esegui(a, lavoro);
  } finally {
    await lascia(lavoro);
  }
};

export const salvaOggetto = (lavoro: string, oggetto: Oggetto, scrittureRimaste: number) =>
  concludi(lavoro, { oggetto, scrittureRimaste });

export const salvaTesti = async (lavoro: string, id: string, testi: Testo[], scrittureRimaste: number) => {
  if (!(await concludi(lavoro, { scrittureRimaste }))) return;
  for (const t of testi) await scriviTesto(id, t);
};
