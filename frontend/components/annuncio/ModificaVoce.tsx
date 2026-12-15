// Campo per correggere una voce. Salvare vuol dire anche confermare.
import { useState } from "react";
import { CONDIZIONI_TESTO, righe, type Forma } from "@/frontend/lib/voci";
import type { Condizione } from "@/lib/contratto";

type Props = { forma: Forma; etichetta: string; iniziale: string; occupato: boolean;
  onSalva: (valore: string | Condizione | string[] | null) => void; onAnnulla: () => void };

export default function ModificaVoce({ forma, etichetta, iniziale, occupato, onSalva, onAnnulla }: Props) {
  const [v, setV] = useState(iniziale);
  const valore = () => (forma === "elenco" ? righe(v).map((r) => r.slice(0, 200)) : v.trim() || null);
  const id = `voce-${etichetta}`;
  return (
    <div className="mt-3 space-y-3">
      <label htmlFor={id} className="sr-only">{etichetta}</label>
      {forma === "testo" && <input id={id} value={v} onChange={(e) => setV(e.target.value)} maxLength={200} autoFocus className="campo" />}
      {forma === "condizione" && (
        <select id={id} value={v} onChange={(e) => setV(e.target.value)} className="campo">
          <option value="">Non lo so</option>
          {Object.entries(CONDIZIONI_TESTO).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
        </select>
      )}
      {forma === "elenco" && (
        <textarea id={id} value={v} onChange={(e) => setV(e.target.value)} rows={3} autoFocus className="campo"
          placeholder="Una voce per riga. Vuoto = nessuno." />
      )}
      <div className="flex gap-2">
        <button className="pulsante pulsante-giusto" disabled={occupato} onClick={() => onSalva(valore() as never)}>Salva e conferma</button>
        <button className="pulsante" onClick={onAnnulla}>Annulla</button>
      </div>
    </div>
  );
}
