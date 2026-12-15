// Stile dei testi: scritto a parole tue, vale per tutti gli annunci.
import { useState } from "react";
import { Avviso } from "@/frontend/components/comuni/Avviso";
import { esito, useAzione } from "@/frontend/lib/use-azione";
import { salvaProfilo } from "@/lib/contratto";

export default function StileTesti({ stile, onSalvato }: { stile: string; onSalvato: () => void }) {
  const [v, setV] = useState(stile);
  const [fatto, setFatto] = useState(false);
  const { occupato, errore, esegui } = useAzione();
  const salva = () => esegui(async () => {
    const r = await salvaProfilo({ stile: v.trim() });
    if (r.ok) { setFatto(true); onSalvato(); }
    return esito(r);
  });
  return (
    <section className="rounded-xl border bg-white p-4">
      <label htmlFor="stile" className="block font-bold">Stile dei testi</label>
      <p className="mt-1 text-sm text-tenue">Come vuoi che l'AI scriva. Vale per tutti gli annunci.</p>
      <textarea id="stile" value={v} maxLength={500} rows={4} onChange={(e) => { setV(e.target.value); setFatto(false); }}
        placeholder="Es.: frasi brevi, tono cordiale, niente punti esclamativi" className="campo mt-3" />
      <div className="mt-1 text-right text-sm tabular-nums text-tenue">{v.length} / 500</div>
      <Avviso testo={errore} />
      <button className="pulsante pulsante-giusto mt-2" disabled={occupato || v.trim() === stile} onClick={() => void salva()}>
        {fatto ? "Salvato" : "Salva stile"}
      </button>
    </section>
  );
}
