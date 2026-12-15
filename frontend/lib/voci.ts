import type { Condizione, Oggetto } from "@/lib/contratto";

export type Chiave = "tipo" | "marca" | "modello" | "colore" | "misure" | "condizione" | "difetti" | "incluso";
export type Forma = "testo" | "condizione" | "elenco";

export const VOCI: { chiave: Chiave; etichetta: string; forma: Forma }[] = [
  { chiave: "tipo", etichetta: "Oggetto", forma: "testo" },
  { chiave: "marca", etichetta: "Marca", forma: "testo" },
  { chiave: "modello", etichetta: "Modello", forma: "testo" },
  { chiave: "colore", etichetta: "Colore", forma: "testo" },
  { chiave: "misure", etichetta: "Misure", forma: "testo" },
  { chiave: "condizione", etichetta: "Condizione", forma: "condizione" },
  { chiave: "difetti", etichetta: "Difetti", forma: "elenco" },
  { chiave: "incluso", etichetta: "Cosa è incluso", forma: "elenco" },
];

export const CONDIZIONI_TESTO: Record<Condizione, string> = {
  nuovo: "Nuovo", come_nuovo: "Come nuovo", buono: "Usato, buono", usato: "Usato", da_riparare: "Da riparare",
};

/** Oggetto vuoto per chi compila a mano: tutto da confermare. */
export const OGGETTO_VUOTO: Oggetto = {
  tipo: { valore: null, confermato: false }, marca: { valore: null, confermato: false },
  modello: { valore: null, confermato: false }, colore: { valore: null, confermato: false },
  misure: { valore: null, confermato: false }, condizione: { valore: null, confermato: false },
  difetti: { valore: [], confermato: false }, incluso: { valore: [], confermato: false }, domande: [],
};

/** Valore da mostrare; stringa vuota se la voce non ha nulla. */
export const testoVoce = (o: Oggetto, k: Chiave) => {
  const v = o[k].valore;
  if (Array.isArray(v)) return v.join(", ");
  return k === "condizione" && v ? CONDIZIONI_TESTO[v as Condizione] : (v ?? "");
};

/** Valore per il campo di modifica: una voce per riga negli elenchi, la chiave (non l'etichetta) per la condizione. */
export const perModifica = (o: Oggetto, k: Chiave) => {
  const v = o[k].valore;
  return Array.isArray(v) ? v.join("\n") : (v ?? "");
};

/** Segna la voce come confermata, con un nuovo valore se arriva. */
export const conferma = (o: Oggetto, k: Chiave, valore?: unknown): Oggetto =>
  ({ ...o, [k]: { valore: valore === undefined ? o[k].valore : valore, confermato: true } });

/** Da testo su più righe a elenco: righe vuote tolte, massimo 20 voci come nel backend. */
export const righe = (t: string) => t.split("\n").map((r) => r.trim()).filter(Boolean).slice(0, 20);

/** Voci non confermate che hanno un valore: restano fuori dai testi. */
export const fuoriDaiTesti = (o: Oggetto) => VOCI.filter((v) => !o[v.chiave].confermato && testoVoce(o, v.chiave));
