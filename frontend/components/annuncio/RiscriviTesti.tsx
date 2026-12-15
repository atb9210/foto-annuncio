// Scrivere di nuovo i testi sostituisce quelli dei tre siti, anche i corretti a mano: prima si chiede.
import { useState } from "react";
import type { Contesto } from "@/frontend/lib/use-annuncio";
import { scriviTesti } from "@/lib/contratto";

export default function RiscriviTesti({ a, fai, occupato, onFatto }: Contesto & { onFatto: () => void }) {
  const [chiedi, setChiedi] = useState(false);
  const vai = () => { setChiedi(false); void fai(() => scriviTesti({ annuncioId: a.id }), "Scrivo i testi per eBay, Subito e Vinted…").then((ok) => ok && onFatto()); };
  if (!chiedi) return <button className="pulsante w-full" disabled={occupato} onClick={() => setChiedi(true)}>Riscrivi i testi</button>;
  return (
    <div className="space-y-3 rounded-xl border border-bordo bg-white p-3">
      <p className="text-sm">Riscrivere sostituisce i testi di eBay, Subito e Vinted, anche quelli che hai corretto a mano. Continuare?</p>
      <div className="flex gap-2">
        <button className="pulsante pulsante-pieno" disabled={occupato} onClick={vai}>Sì, riscrivi</button>
        <button className="pulsante" onClick={() => setChiedi(false)}>Annulla</button>
      </div>
    </div>
  );
}
