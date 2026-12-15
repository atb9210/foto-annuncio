import { eq } from "drizzle-orm";
import { beforeEach, expect, test, vi } from "vitest";
import { analizzaFoto, eliminaAnnuncio, leggiProfilo } from "@/lib/contratto";
import { db } from "@/lib/db";
import { consumo } from "@/modules/consumi/schema";
import { profilo } from "@/modules/profilo/schema";
import { daCapo, dati, pronto } from "@/test/aiuti";
import { chiedi } from "./ai";

vi.mock("@/lib/sessione", () => ({ utente: vi.fn() }));
vi.mock("./ai", { spy: true });
beforeEach(async () => {
  await daCapo();
  vi.mocked(chiedi).mockClear();
});

const limite = (limiteMese: number) => db.insert(profilo).values({ utenteId: "anna", limiteMese });
const usate = async () => dati(await leggiProfilo()).usate;

test("un fallimento restituisce l'unità e libera l'annuncio; troppi fallimenti fanno aspettare", async () => {
  await limite(1);
  const a = await pronto();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(chiedi).mockRejectedValueOnce(new Error("rotto"));
  expect(await analizzaFoto(a)).toEqual({ ok: false, errore: "servizio_non_disponibile" });
  for (let i = 0; i < 9; i++) {
    vi.mocked(chiedi).mockResolvedValueOnce({ dati: null, tokenIngresso: 7, tokenUscita: 3 });
    expect(await analizzaFoto(a)).toEqual({ ok: false, errore: "servizio_non_disponibile" });
  }
  expect(await usate()).toBe(0);
  expect(await analizzaFoto(a)).toEqual({ ok: false, errore: "troppe_richieste" });
  await db.update(consumo).set({ creatoIl: new Date(Date.now() - 2 * 60 * 60 * 1000) });
  expect(await analizzaFoto(a)).toMatchObject({ ok: true });
});

test("annuncio eliminato mentre l'AI lavora: la spesa resta contata", async () => {
  const a = await pronto();
  vi.mocked(chiedi).mockImplementationOnce(async (d) => {
    dati(await eliminaAnnuncio(a));
    const { simula } = await import("./simulata");
    return { dati: await simula(d.schema), tokenIngresso: 9, tokenUscita: 9 } as never;
  });
  expect(await analizzaFoto(a)).toEqual({ ok: false, errore: "non_trovato" });
  expect(await db.select().from(consumo).where(eq(consumo.esito, "riuscito"))).toHaveLength(1);
});
