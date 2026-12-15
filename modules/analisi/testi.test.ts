import { beforeEach, expect, test, vi } from "vitest";
import { aggiornaAnnuncio, analizzaFoto, leggiAnnuncio, leggiProfilo, LIMITI, scriviTesti } from "@/lib/contratto";
import { daCapo, dati, entra, oggetto, pronto } from "@/test/aiuti";
import { chiedi } from "./ai";

vi.mock("@/lib/sessione", () => ({ utente: vi.fn() }));
vi.mock("./ai", { spy: true });
beforeEach(async () => {
  await daCapo();
  vi.mocked(chiedi).mockClear();
});

const usate = async () => dati(await leggiProfilo()).usate;
const niente = { dati: null, tokenIngresso: 5, tokenUscita: 5 };
const si = (valore: string) => ({ valore, confermato: true });

test("ai testi arrivano solo i dati confermati, mai il prezzo, e i limiti sono rispettati", async () => {
  const a = await pronto("con custodia");
  const marca = { valore: "Inventata", confermato: false };
  dati(await aggiornaAnnuncio({ ...a, prezzoCent: 98765, oggetto: oggetto({ marca, colore: si("Verde") }) }));
  const lungo = { titolo: "parola ".repeat(40), descrizione: "parola ".repeat(2000) };
  vi.mocked(chiedi).mockResolvedValueOnce(
    { dati: { ebay: lungo, subito: lungo, vinted: lungo }, tokenIngresso: 1, tokenUscita: 1 } as never);
  const { testi } = dati(await scriviTesti(a));
  for (const t of testi) {
    expect(t.titolo.length).toBeLessThanOrEqual(LIMITI[t.sito].titolo);
    expect(t.descrizione.length).toBeLessThanOrEqual(LIMITI[t.sito].descrizione);
    expect(t.titolo.endsWith("parola")).toBe(true);
  }
  expect(testi).toHaveLength(3);
  const inviato = vi.mocked(chiedi).mock.calls[0]![0].dati;
  expect(inviato).toMatchObject({ note: "con custodia", datiConfermati: { tipo: "Trapano", colore: "Verde" } });
  expect(JSON.stringify(inviato)).not.toMatch(/Inventata|98765/);
});

test("un'unità comprende analisi, testi e 3 riscritture, poi ne parte un'altra", async () => {
  const a = await pronto();
  const { oggetto: o } = dati(await analizzaFoto(a));
  dati(await aggiornaAnnuncio({ ...a, oggetto: { ...o!, tipo: si("Trapano") } }));
  const conti = [];
  for (let i = 0; i < 9; i++) {
    if (i === 2) { // una riscrittura fallita non si perde
      vi.mocked(chiedi).mockResolvedValueOnce(niente);
      expect(await scriviTesti(a)).toMatchObject({ errore: "servizio_non_disponibile" });
    }
    dati(await scriviTesti(a));
    conti.push(await usate());
  }
  expect(conti).toEqual([1, 1, 1, 1, 2, 2, 2, 2, 3]);
  entra("bruno");
  expect(await usate()).toBe(0);
  entra("anna");
  expect(dati(await leggiAnnuncio(a)).testi.map((t) => t.sito)).toEqual(["ebay", "subito", "vinted"]);
});
