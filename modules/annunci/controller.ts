"use server";
import { azione } from "@/lib/azione";
import { ErroreApp } from "@/lib/risultato";
import { eliminaFile } from "@/modules/foto/interno";
import { versoRiga } from "./converti";
import { occupatoOAssente, trovaAnnuncio } from "./interno";
import { aggiorna } from "./lavoro-query";
import { crea, elenco, elimina, scriviTesto } from "./query";
import { creazione, filtro, idAnnuncio, modifica, testoSito } from "./validazione";

export const elencoAnnunci = azione(filtro, async ({ stato }, utenteId) =>
  (await elenco(utenteId, stato)).map(versoRiga));

export const leggiAnnuncio = azione(idAnnuncio, ({ annuncioId }, utenteId) =>
  trovaAnnuncio(utenteId, annuncioId));

export const creaAnnuncio = azione(creazione, async ({ note }, utenteId) =>
  trovaAnnuncio(utenteId, (await crea(utenteId, note)).id));

// Durante un lavoro dell'AI i dati dell'oggetto non si toccano: una delle due modifiche andrebbe persa.
export const aggiornaAnnuncio = azione(modifica, async ({ annuncioId, ...valori }, utenteId) => {
  const fatto = await aggiorna(utenteId, annuncioId, valori, valori.oggetto !== undefined);
  if (!fatto) throw await occupatoOAssente(utenteId, annuncioId);
  return trovaAnnuncio(utenteId, annuncioId);
});

export const eliminaAnnuncio = azione(idAnnuncio, async ({ annuncioId }, utenteId) => {
  const fotoIds = await elimina(utenteId, annuncioId);
  if (!fotoIds) throw new ErroreApp("non_trovato");
  await eliminaFile(fotoIds);
  return null;
});

export const salvaTesto = azione(testoSito, async ({ annuncioId, ...testo }, utenteId) => {
  const suoELibero = await aggiorna(utenteId, annuncioId, {}, true);
  if (!suoELibero) throw await occupatoOAssente(utenteId, annuncioId);
  await scriviTesto(annuncioId, testo);
  return trovaAnnuncio(utenteId, annuncioId);
});
