import { describe, expect, it, test } from "vitest";
import { conferma, fuoriDaiTesti, OGGETTO_VUOTO, perModifica, righe, testoVoce } from "./voci";

const o = { ...OGGETTO_VUOTO, marca: { valore: "Bosch", confermato: false }, difetti: { valore: ["Graffio"], confermato: false } };

describe("voci", () => {
  it("conferma tiene il valore o ne mette uno nuovo", () => {
    expect(conferma(o, "marca").marca).toEqual({ valore: "Bosch", confermato: true });
    expect(conferma(o, "marca", "Makita").marca.valore).toBe("Makita");
    expect(conferma(o, "modello", null).modello).toEqual({ valore: null, confermato: true });
  });
  it("le voci non confermate con un valore restano fuori dai testi", () => {
    expect(fuoriDaiTesti(o).map((v) => v.chiave)).toEqual(["marca", "difetti"]);
    expect(fuoriDaiTesti(conferma(o, "marca")).map((v) => v.chiave)).toEqual(["difetti"]);
  });
  it("mostra elenchi e condizione", () => {
    expect(testoVoce(o, "difetti")).toBe("Graffio");
    expect(testoVoce({ ...o, condizione: { valore: "come_nuovo", confermato: true } }, "condizione")).toBe("Come nuovo");
    expect(testoVoce(OGGETTO_VUOTO, "marca")).toBe("");
  });
  it("righe: toglie le vuote e arriva a 20", () => {
    expect(righe(" a \n\n b ")).toEqual(["a", "b"]);
    expect(righe(Array.from({ length: 30 }, (_, i) => `v${i}`).join("\n"))).toHaveLength(20);
  });
});

test("correggere senza cambiare niente restituisce lo stesso valore", () => {
  const o = { ...OGGETTO_VUOTO,
    condizione: { valore: "buono" as const, confermato: false },
    difetti: { valore: ["Graffio sul retro, vicino al tasto", "Manca un piedino"], confermato: false } };
  expect(perModifica(o, "condizione")).toBe("buono");
  expect(righe(perModifica(o, "difetti"))).toEqual(o.difetti.valore);
  expect(perModifica(o, "marca")).toBe("");
});
