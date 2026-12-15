// Ogni funzione e ogni rotta: senza sessione «non_autorizzato», con i dati di un altro «non_trovato».
import { beforeEach, expect, test, vi } from "vitest";
import { GET } from "@/app/api/foto/[id]/route";
import * as contratto from "@/lib/contratto";
import { carica, conFoto, daCapo, dati, entra, file, nuovo, oggetto, ORIGINE, scatto } from "./aiuti";

vi.mock("@/lib/sessione", () => ({ utente: vi.fn() }));
beforeEach(daCapo);

const scarica = async (id: string, taglia = "piccola") =>
  GET(new Request(`${ORIGINE}/api/foto/${id}?taglia=${taglia}`), { params: Promise.resolve({ id }) });

// Le funzioni che lavorano su un annuncio o una foto, una voce per ciascuna.
const suDati = (annuncioId: string, fotoId: string) => ({
  leggiAnnuncio: () => contratto.leggiAnnuncio({ annuncioId }),
  aggiornaAnnuncio: () => contratto.aggiornaAnnuncio({ annuncioId, note: "rubato", oggetto: oggetto() }),
  eliminaAnnuncio: () => contratto.eliminaAnnuncio({ annuncioId }),
  ordinaFoto: () => contratto.ordinaFoto({ annuncioId, fotoIds: [fotoId] }),
  eliminaFoto: () => contratto.eliminaFoto({ fotoId }),
  analizzaFoto: () => contratto.analizzaFoto({ annuncioId }),
  scriviTesti: () => contratto.scriviTesti({ annuncioId }),
  salvaTesto: () => contratto.salvaTesto({ annuncioId, sito: "ebay", titolo: "x", descrizione: "x" }),
  rottaCarica: async () => (await carica(annuncioId, new Uint8Array(await scatto()))).json(),
  rottaScarica: async () => (await scarica(fotoId)).json(),
});
const senzaId = {
  elencoAnnunci: () => contratto.elencoAnnunci({}),
  creaAnnuncio: () => contratto.creaAnnuncio({ note: "" }),
  leggiProfilo: () => contratto.leggiProfilo(),
  salvaProfilo: () => contratto.salvaProfilo({ stile: "x" }),
};

const preparaAnna = async () => {
  const a = await nuovo("di Anna");
  const f = await conFoto(a);
  dati(await contratto.aggiornaAnnuncio({ annuncioId: a.id, oggetto: oggetto() }));
  return { id: a.id, fotoId: f.id };
};

test("l'elenco delle prove comprende tutte le funzioni del contratto", () => {
  const funzioni = Object.entries(contratto).filter(([, v]) => typeof v === "function").map(([n]) => n);
  const provate = Object.keys({ ...suDati("", ""), ...senzaId }).filter((n) => !n.startsWith("rotta"));
  expect(provate.sort()).toEqual(funzioni.sort());
});

test.each([["un altro utente", "bruno", "non_trovato"], ["nessuno", null, "non_autorizzato"]])(
  "con %s nessuna funzione tocca i dati di Anna", async (_, chi, errore) => {
    const { id, fotoId } = await preparaAnna();
    const prima = [await contratto.leggiAnnuncio({ annuncioId: id }), await file()];
    entra(chi);
    const prove = { ...suDati(id, fotoId), ...(chi ? {} : senzaId) };
    for (const [nome, prova] of Object.entries(prove)) {
      expect([nome, await prova()]).toEqual([nome, { ok: false, errore }]);
    }
    entra("anna");
    expect([await contratto.leggiAnnuncio({ annuncioId: id }), await file()]).toEqual(prima);
  });

test("foto di un altro dentro un annuncio proprio", async () => {
  const { fotoId } = await preparaAnna();
  entra("bruno");
  const suo = await nuovo();
  const sua = await conFoto(suo);
  for (const fotoIds of [[fotoId], [sua.id, fotoId]]) {
    expect(await contratto.ordinaFoto({ annuncioId: suo.id, fotoIds })).toEqual({ ok: false, errore: "non_trovato" });
  }
});

test("elenco, copertina e profilo mostrano solo i propri dati", async () => {
  const { fotoId } = await preparaAnna();
  dati(await contratto.analizzaFoto({ annuncioId: dati(await contratto.elencoAnnunci({}))[0]!.id }));
  dati(await contratto.salvaProfilo({ stile: "allegro" }));
  expect(dati(await contratto.elencoAnnunci({}))[0]?.copertina).toBe(fotoId);
  entra("bruno");
  expect(dati(await contratto.elencoAnnunci({}))).toEqual([]);
  expect(dati(await contratto.leggiProfilo())).toEqual({ stile: "", usate: 0, limite: 30 });
});
