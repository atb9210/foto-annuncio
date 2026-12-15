"use server";
import { azione } from "@/lib/azione";
import { ErroreApp } from "@/lib/risultato";
import { trovaAnnuncio } from "@/modules/annunci/interno";
import { eliminaFile } from "./file";
import { elimina, riordina } from "./query";
import { idFoto, ordine } from "./validazione";

// Servono tutte le foto dell'annuncio: un id estraneo è «non_trovato», uno mancante «dati_non_validi».
export const ordinaFoto = azione(ordine, async ({ annuncioId, fotoIds }, utenteId) => {
  const { foto } = await trovaAnnuncio(utenteId, annuncioId);
  const suoi = new Set(foto.map((f) => f.id));
  if (fotoIds.some((id) => !suoi.has(id))) throw new ErroreApp("non_trovato");
  if (fotoIds.length !== suoi.size) throw new ErroreApp("dati_non_validi");
  await riordina(annuncioId, fotoIds);
  return trovaAnnuncio(utenteId, annuncioId);
});

export const eliminaFoto = azione(idFoto, async ({ fotoId }, utenteId) => {
  const eliminata = await elimina(utenteId, fotoId);
  if (!eliminata) throw new ErroreApp("non_trovato");
  await eliminaFile([fotoId]);
  return trovaAnnuncio(utenteId, eliminata.annuncioId);
});
