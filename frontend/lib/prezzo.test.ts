import { describe, expect, it } from "vitest";
import { centesimi, euro, perCampo } from "./prezzo";

describe("prezzo", () => {
  it("legge cifre con virgola o punto", () => {
    expect(centesimi("45")).toBe(4500);
    expect(centesimi("45,5 €")).toBe(4550);
    expect(centesimi("0.99")).toBe(99);
  });
  it("vuoto è null, il resto non valido è undefined", () => {
    expect(centesimi("  ")).toBeNull();
    expect(centesimi("abc")).toBeUndefined();
    expect(centesimi("-5")).toBeUndefined();
    expect(centesimi("1,234")).toBeUndefined();
  });
  it("mostra e rimostra", () => {
    expect(euro(4500)).toBe("45 €");
    expect(euro(4550)).toBe("45,50 €");
    expect(perCampo(4550)).toBe("45,5");
    expect(perCampo(null)).toBe("");
  });
});
