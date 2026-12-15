"use server";
import { azione } from "@/lib/azione";
import { ErroreApp } from "@/lib/risultato";
import { conLavoro, salvaOggetto, salvaTesti, trovaAnnuncio } from "@/modules/annunci/interno";
import { LIMITI } from "@/modules/annunci/limiti";
import { SITI } from "@/modules/annunci/tipi";
import { idAnnuncio } from "@/modules/annunci/validazione";
import { conConsumo } from "@/modules/consumi/interno";
import { fotoPerAi } from "@/modules/foto/interno";
import { preferenze } from "@/modules/profilo/interno";
import { chiedi } from "./ai";
import { ANALISI, TESTI } from "./istruzioni";
import { rispostaAnalisi, rispostaTesti } from "./risposte";
import { accorcia, separa, unisci } from "./unisci";

// Un'unità comprende l'analisi, la prima scrittura dei testi e 3 riscritture.
const RISCRITTURE = 3;

export const analizzaFoto = azione(idAnnuncio, async ({ annuncioId }, utenteId) => {
  await conLavoro(utenteId, annuncioId, async ({ note, oggetto }, lavoro) => {
    const immagini = await fotoPerAi(annuncioId);
    if (!immagini.length) throw new ErroreApp("dati_non_validi");
    const { limite } = await preferenze(utenteId);
    const dati = { note, datiConfermati: separa(oggetto).datiConfermati };
    await conConsumo({ utenteId, unita: 1, limite }, async () => {
      const risposta = await chiedi({ istruzioni: ANALISI, schema: rispostaAnalisi, dati, immagini });
      if (risposta.dati) await salvaOggetto(lavoro, unisci(oggetto, risposta.dati), 1 + RISCRITTURE);
      return risposta;
    });
  });
  return trovaAnnuncio(utenteId, annuncioId);
});

// Senza sapere con certezza che oggetto è non si scrive niente.
export const scriviTesti = azione(idAnnuncio, async ({ annuncioId }, utenteId) => {
  await conLavoro(utenteId, annuncioId, async ({ note, oggetto, scrittureRimaste }, lavoro) => {
    if (!oggetto?.tipo.valore || !oggetto.tipo.confermato) throw new ErroreApp("dati_non_validi");
    const { limite, stile } = await preferenze(utenteId);
    const dati = { note, stile, ...separa(oggetto) };
    const compresa = scrittureRimaste > 0;
    const rimaste = compresa ? scrittureRimaste - 1 : RISCRITTURE;
    await conConsumo({ utenteId, unita: compresa ? 0 : 1, limite }, async () => {
      const risposta = await chiedi({ istruzioni: TESTI, schema: rispostaTesti, dati });
      const { dati: scritti } = risposta;
      if (scritti) {
        await salvaTesti(lavoro, annuncioId, SITI.map((sito) => ({
          sito,
          titolo: accorcia(scritti[sito].titolo, LIMITI[sito].titolo),
          descrizione: accorcia(scritti[sito].descrizione, LIMITI[sito].descrizione),
        })), rimaste);
      }
      return risposta;
    });
  });
  return trovaAnnuncio(utenteId, annuncioId);
});
