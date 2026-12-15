/** Centesimi → «45 €» o «45,50 €». */
export const euro = (cent: number) =>
  `${(cent / 100).toLocaleString("it-IT", { minimumFractionDigits: cent % 100 ? 2 : 0 })} €`;

/** Testo scritto a mano → centesimi interi. null = vuoto, undefined = non valido. */
export const centesimi = (testo: string): number | null | undefined => {
  const t = testo.replace(/[€\s]/g, "").replace(",", ".");
  if (!t) return null;
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(t)) return undefined;
  return Math.round(Number(t) * 100);
};

/** Centesimi → testo per il campo («45,5»), senza simbolo. */
export const perCampo = (cent: number | null) => (cent === null ? "" : String(cent / 100).replace(".", ","));
