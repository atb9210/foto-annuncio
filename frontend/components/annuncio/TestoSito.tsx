// Un testo (titolo o descrizione) di un sito: Copia, e Modifica con il conto dei caratteri del sito.
import { useState } from "react";
import { Icona } from "@/frontend/components/comuni/Icona";
import { copia } from "@/frontend/lib/copia";

type Props = { nome: string; valore: string; max: number; righe?: number; occupato: boolean; onSalva: (v: string) => Promise<boolean> };

export default function TestoSito({ nome, valore, max, righe = 2, occupato, onSalva }: Props) {
  const [bozza, setBozza] = useState<string>();
  const [copiato, setCopiato] = useState(false);
  const id = `t-${nome}`;
  const dopo = bozza ?? valore;
  return (
    <section className="rounded-xl border bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 id={id} className="text-sm font-semibold text-tenue">{nome}</h2>
        <span className={`text-sm tabular-nums ${dopo.length > max ? "font-semibold text-pericolo" : "text-tenue"}`}>{dopo.length} / {max}</span>
      </div>
      {bozza === undefined
        ? <p className="mt-2 whitespace-pre-wrap wrap-anywhere">{valore}</p>
        : <textarea aria-labelledby={id} value={bozza} onChange={(e) => setBozza(e.target.value)} rows={righe + 3} className="campo mt-2" />}
      <div className="mt-3 flex flex-wrap gap-2">
        {bozza === undefined ? (
          <>
            <button className="pulsante pulsante-giusto" onClick={async () => { setCopiato(await copia(valore)); setTimeout(() => setCopiato(false), 2000); }}>
              <Icona nome={copiato ? "spunta" : "copia"} />{copiato ? "Copiato" : "Copia"}
            </button>
            <button className="pulsante" onClick={() => setBozza(valore)}><Icona nome="matita" />Modifica</button>
          </>
        ) : (
          <>
            <button className="pulsante pulsante-giusto" disabled={occupato || !bozza.trim() || bozza.length > max}
              onClick={async () => (await onSalva(bozza)) && setBozza(undefined)}>Salva</button>
            <button className="pulsante" onClick={() => setBozza(undefined)}>Annulla</button>
          </>
        )}
      </div>
    </section>
  );
}
