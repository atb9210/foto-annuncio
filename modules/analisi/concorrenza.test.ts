import { beforeEach, expect, test, vi } from "vitest";
import { aggiornaAnnuncio, analizzaFoto, leggiProfilo, salvaTesto, scriviTesti } from "@/lib/contratto";
import { db } from "@/lib/db";
import { annuncio } from "@/modules/annunci/schema";
import { consumo } from "@/modules/consumi/schema";
import { profilo } from "@/modules/profilo/schema";
import { daCapo, dati, oggetto, pronto } from "@/test/aiuti";
import { chiedi } from "./ai";

vi.mock("@/lib/sessione", () => ({ utente: vi.fn() }));
vi.mock("./ai", { spy: true });
beforeEach(async () => {
  await daCapo();
  vi.mocked(chiedi).mockClear();
});

const limite = (limiteMese: number) => db.insert(profilo).values({ utenteId: "anna", limiteMese });
const usate = async () => dati(await leggiProfilo()).usate;
const errori = (esiti: { ok: boolean; errore?: string }[]) => esiti.map((e) => e.errore ?? "ok").sort();
const seiMinutiFa = () => new Date(Date.now() - 6 * 60 * 1000);
const occupato = { ok: false, errore: "gia_in_corso" };

test("richieste contemporanee su annunci diversi non superano il limite", async () => {
  await limite(2);
  const annunci = await Promise.all(Array.from({ length: 6 }, pronto));
  const esiti = await Promise.all(annunci.map((a) => analizzaFoto(a)));
  expect(errori(esiti)).toEqual([...Array(4).fill("limite_raggiunto"), "ok", "ok"]);
  expect([await usate(), vi.mocked(chiedi).mock.calls.length]).toEqual([2, 2]);
});

test("un solo lavoro alla volta per annuncio, e intanto i dati non si modificano", async () => {
  const a = await pronto();
  expect(errori(await Promise.all([1, 2, 3, 4].map(() => analizzaFoto(a))))).toEqual([
    ...Array(3).fill("gia_in_corso"), "ok"]);
  expect(await usate()).toBe(1);
  await db.update(annuncio).set({ lavoro: "altro", lavoroDal: new Date() });
  expect(await aggiornaAnnuncio({ ...a, oggetto: oggetto() })).toEqual(occupato);
  expect(await salvaTesto({ ...a, sito: "ebay", titolo: "x", descrizione: "x" })).toEqual(occupato);
  expect(await scriviTesti(a)).toEqual(occupato);
  expect(await aggiornaAnnuncio({ ...a, note: "si può" })).toMatchObject({ ok: true });
});

test("se il processo muore, dopo 5 minuti lavoro e unità tornano liberi", async () => {
  await limite(1);
  const a = await pronto();
  await db.update(annuncio).set({ lavoro: "morto", lavoroDal: seiMinutiFa() });
  const riga = { id: "c", utenteId: "anna", mese: "", unita: 1, esito: "in_corso" as const, creatoIl: new Date() };
  await db.insert(consumo).values({ ...riga, mese: new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" }).slice(0, 7) });
  expect(await analizzaFoto(a)).toEqual({ ok: false, errore: "limite_raggiunto" });
  await db.update(consumo).set({ creatoIl: seiMinutiFa() });
  expect(await analizzaFoto(a)).toMatchObject({ ok: true });
});
