// Il prezzo lo mette l'utente: l'AI non conosce il mercato. Facoltativo.
import { useState } from "react";
import { centesimi, perCampo } from "@/frontend/lib/prezzo";
import type { Contesto } from "@/frontend/lib/use-annuncio";
import { aggiornaAnnuncio } from "@/lib/contratto";

export default function Prezzo({ a, fai, occupato }: Contesto) {
  const [v, setV] = useState(perCampo(a.prezzoCent));
  const cent = centesimi(v);
  const cambiato = cent !== undefined && cent !== a.prezzoCent;
  return (
    <div>
      <label htmlFor="prezzo" className="block text-sm font-semibold">Prezzo in euro <span className="font-normal text-tenue">(facoltativo)</span></label>
      <div className="mt-1.5 flex gap-2">
        <input id="prezzo" value={v} onChange={(e) => setV(e.target.value)} inputMode="decimal" placeholder="Es.: 45"
          aria-invalid={cent === undefined} className="campo" />
        <button className="pulsante" disabled={occupato || !cambiato}
          onClick={() => void fai(() => aggiornaAnnuncio({ annuncioId: a.id, prezzoCent: cent as number | null }))}>Salva</button>
      </div>
      <p className={`mt-1 text-sm ${cent === undefined ? "text-pericolo" : "text-tenue"}`}>
        {cent === undefined ? "Scrivi solo cifre, per esempio 45 o 45,50." : "Lo decidi tu: l'app non suggerisce prezzi."}
      </p>
    </div>
  );
}
