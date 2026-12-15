import { beforeEach, expect, test, vi } from "vitest";
import { aggiornaAnnuncio, analizzaFoto, leggiProfilo, scriviTesti } from "@/lib/contratto";
import { daCapo, dati, nuovo, pronto } from "@/test/aiuti";
import { chiedi } from "./ai";

vi.mock("@/lib/sessione", () => ({ utente: vi.fn() }));
vi.mock("./ai", { spy: true });
beforeEach(async () => {
  await daCapo();
  vi.mocked(chiedi).mockClear();
});

const usate = async () => dati(await leggiProfilo()).usate;
const si = (valore: string) => ({ valore, confermato: true });

test("i campi dedotti nascono da confermare, quelli confermati restano", async () => {
  const a = await pronto();
  const primo = dati(await analizzaFoto(a)).oggetto!;
  const { domande, ...campi } = primo;
  expect(domande.length).toBeGreaterThan(0);
  expect(Object.values(campi).every((c) => !c.confermato)).toBe(true);
  const difetti = { valore: [], confermato: true };
  dati(await aggiornaAnnuncio({ ...a, oggetto: { ...primo, marca: si("Makita"), difetti } }));
  const secondo = dati(await analizzaFoto(a)).oggetto!;
  expect([secondo.marca, secondo.difetti, secondo.tipo.confermato]).toEqual([si("Makita"), difetti, false]);
  expect(vi.mocked(chiedi).mock.calls[1]![0].dati).toMatchObject({ datiConfermati: { marca: "Makita", difetti: [] } });
});

test("senza foto o senza oggetto confermato non si spende niente", async () => {
  const no = { ok: false, errore: "dati_non_validi" };
  expect(await analizzaFoto({ annuncioId: (await nuovo()).id })).toEqual(no);
  const a = await pronto();
  expect(await scriviTesti(a)).toEqual(no);
  dati(await analizzaFoto(a));
  expect(await scriviTesti(a)).toEqual(no);
  expect([vi.mocked(chiedi).mock.calls.length, await usate()]).toEqual([1, 1]);
});
