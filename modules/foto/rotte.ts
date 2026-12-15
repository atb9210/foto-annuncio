// Logica delle rotte /api/foto: trasportano file, quindi non sono nel contratto.
import "server-only";
import { azione } from "@/lib/azione";
import { ErroreApp } from "@/lib/risultato";
import { trovaAnnuncio } from "@/modules/annunci/interno";
import { idAnnuncio } from "@/modules/annunci/validazione";
import { prepara } from "./immagine";
import { leggiCorpo } from "./lettura";
import { esiste, inserisci, leggiFile } from "./query";
import type { Foto } from "./tipi";
import { fotoETaglia, MASSIMO_FOTO } from "./validazione";

const controllaPosto = async (utenteId: string, annuncioId: string) => {
  const { foto } = await trovaAnnuncio(utenteId, annuncioId);
  if (foto.length >= MASSIMO_FOTO) throw new ErroreApp("troppe_foto");
};

export const caricaFoto = (richiesta: Request) =>
  azione(idAnnuncio, async ({ annuncioId }, utenteId): Promise<Foto> => {
    await controllaPosto(utenteId, annuncioId); // prima di leggere 10 MB per niente
    const { file, larghezza, altezza } = await prepara(await leggiCorpo(richiesta));
    const id = crypto.randomUUID();
    const riga = await inserisci(utenteId, annuncioId, { id, larghezza, altezza, file });
    if (riga) return { id, ordine: riga.ordine, larghezza, altezza };
    await controllaPosto(utenteId, annuncioId);
    throw new ErroreApp("troppe_foto");
  });

export const scaricaFoto = azione(fotoETaglia, async ({ fotoId, taglia }, utenteId) => {
  if (!(await esiste(utenteId, fotoId))) throw new ErroreApp("non_trovato");
  const file = await leggiFile(fotoId, taglia);
  if (!file) throw new ErroreApp("non_trovato");
  return file;
});
