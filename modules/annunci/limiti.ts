import type { Sito } from "./tipi";

// Lunghezze massime, in caratteri. Fonti controllate il 15/12/2026.
export const LIMITI: Record<Sito, { titolo: number; descrizione: number }> = {
  // UFFICIALE. Titolo: Item.Title «Max length: 80»
  // https://developer.ebay.com/Devzone/XML/docs/Reference/eBay/AddFixedPriceItem.html
  // Descrizione: product.description «Max Length: 4000» dell'Inventory API. La Trading API ne ammette 500.000.
  // https://developer.ebay.com/api-docs/sell/inventory/types/slr:Product
  ebay: { titolo: 80, descrizione: 4000 },
  // DA VERIFICARE nel modulo di Subito: nessuna fonte ufficiale, solo Aranzulla (titolo da 15 a 50, testo 2000).
  // https://www.aranzulla.it/come-mettere-un-annuncio-su-subito-it-1110410.html
  subito: { titolo: 50, descrizione: 2000 },
  // DA VERIFICARE nell'app Vinted. Titolo: solo una guida di terzi. Descrizione: nessuna fonte, valore prudente.
  // https://fripio.app/blog/titre-vinted-caracteres
  vinted: { titolo: 50, descrizione: 2000 },
};
