import { beforeEach, expect, test, vi } from "vitest";
import {
  aggiornaAnnuncio, elencoAnnunci, eliminaAnnuncio, leggiAnnuncio, LIMITI, salvaTesto,
} from "@/lib/contratto";
import { db } from "@/lib/db";
import { foto } from "@/modules/foto/schema";
import { conFoto, daCapo, dati, file, nuovo, oggetto } from "@/test/aiuti";
import { testo } from "./schema";

vi.mock("@/lib/sessione", () => ({ utente: vi.fn() }));
beforeEach(daCapo);

const nonValido = { ok: false, errore: "dati_non_validi" };

test("si modifica solo ciò che si manda", async () => {
  const { id: annuncioId } = await nuovo("  funziona ");
  dati(await aggiornaAnnuncio({ annuncioId, prezzoCent: 4500, oggetto: oggetto() }));
  const a = dati(await aggiornaAnnuncio({ annuncioId, stato: "pronto" }));
  expect(a).toMatchObject({ note: "funziona", prezzoCent: 4500, stato: "pronto", oggetto: oggetto() });
  expect(dati(await aggiornaAnnuncio({ annuncioId, prezzoCent: null })).prezzoCent).toBeNull();
});

test("valori non ammessi", async () => {
  const { id: annuncioId } = await nuovo();
  expect(await aggiornaAnnuncio({ annuncioId, prezzoCent: 1.5 })).toEqual(nonValido);
  expect(await aggiornaAnnuncio({ annuncioId, stato: "venduto" as never })).toEqual(nonValido);
  expect(await aggiornaAnnuncio({ annuncioId, oggetto: { tipo: "x" } as never })).toEqual(nonValido);
  expect(await leggiAnnuncio({ annuncioId: { $ne: 1 } as never })).toEqual(nonValido);
});

test("i campi interni e il proprietario non si cambiano dall'esterno", async () => {
  const { id: annuncioId } = await nuovo();
  const a = dati(await aggiornaAnnuncio({ annuncioId, utenteId: "bruno", scrittureRimaste: 99 } as never));
  expect(Object.keys(a).sort()).toEqual(
    ["aggiornatoIl", "foto", "id", "note", "oggetto", "prezzoCent", "stato", "testi"]);
  expect(await leggiAnnuncio({ annuncioId })).toMatchObject({ ok: true });
});

test("il testo rispetta i limiti del suo sito e si sovrascrive", async () => {
  const { id: annuncioId } = await nuovo();
  const titolo = "t".repeat(LIMITI.subito.titolo + 1);
  expect(await salvaTesto({ annuncioId, sito: "subito", titolo, descrizione: "" })).toEqual(nonValido);
  dati(await salvaTesto({ annuncioId, sito: "ebay", titolo, descrizione: "uno" }));
  const a = dati(await salvaTesto({ annuncioId, sito: "ebay", titolo: "due", descrizione: "due" }));
  expect(a.testi).toEqual([{ sito: "ebay", titolo: "due", descrizione: "due" }]);
});

test("elenco dal più recente, per stato, con titolo e copertina", async () => {
  const primo = await nuovo();
  const secondo = await nuovo();
  const f = await conFoto(primo);
  await new Promise((r) => setTimeout(r, 5));
  dati(await aggiornaAnnuncio({ annuncioId: primo.id, stato: "pronto", oggetto: oggetto() }));
  const righe = dati(await elencoAnnunci({}));
  expect(righe.map((r) => [r.id, r.titolo, r.copertina]))
    .toEqual([[primo.id, "Trapano", f.id], [secondo.id, null, null]]);
  dati(await salvaTesto({ annuncioId: primo.id, sito: "vinted", titolo: "Bel trapano", descrizione: "" }));
  expect(dati(await elencoAnnunci({ stato: "pronto" })).map((r) => r.titolo)).toEqual(["Bel trapano"]);
});

test("eliminare toglie testi, righe delle foto e file, solo di quell'annuncio", async () => {
  const [via, resta] = [await nuovo(), await nuovo()];
  await conFoto(via);
  const f = await conFoto(resta);
  dati(await salvaTesto({ annuncioId: via.id, sito: "ebay", titolo: "x", descrizione: "x" }));
  expect(await eliminaAnnuncio({ annuncioId: via.id })).toEqual({ ok: true, dati: null });
  expect(await db.select().from(testo)).toEqual([]);
  expect((await db.select().from(foto)).map((r) => r.id)).toEqual([f.id]);
  expect(file().sort()).toEqual([`${f.id}-grande.jpg`, `${f.id}-piccola.jpg`]);
});
