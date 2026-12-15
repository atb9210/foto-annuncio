// Indice per il frontend: le pagine usano solo quello che c'è qui, più le rotte /api/foto.
export {
  aggiornaAnnuncio, creaAnnuncio, elencoAnnunci, eliminaAnnuncio, leggiAnnuncio, salvaTesto,
} from "@/modules/annunci/controller";
export { analizzaFoto, scriviTesti } from "@/modules/analisi/controller";
export { eliminaFoto, ordinaFoto } from "@/modules/foto/controller";
export { leggiProfilo, salvaProfilo } from "@/modules/profilo/controller";

export { LIMITI } from "@/modules/annunci/limiti";
export type {
  Annuncio, Campo, Condizione, Oggetto, Riga, Sito, StatoAnnuncio, Testo,
} from "@/modules/annunci/tipi";
export type { Foto, Taglia } from "@/modules/foto/tipi";
export type { Profilo } from "@/modules/profilo/tipi";
export type { Errore, Risultato } from "./risultato";
