import { Icona } from "./Icona";

/** Errore o avvertenza: testo in una riga con icona, annunciato dai lettori di schermo. */
export const Avviso = ({ testo, tono = "errore" }: { testo: string; tono?: "errore" | "nota" }) =>
  testo ? (
    <p role="alert" className={`flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm ${tono === "errore"
      ? "bg-pericolo-tenue text-pericolo" : "bg-giallo-tenue text-inchiostro"}`}>
      <Icona nome="attenzione" className="mt-0.5 size-4" /><span>{testo}</span>
    </p>
  ) : null;
