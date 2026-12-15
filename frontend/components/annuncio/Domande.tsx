// «Cosa manca»: ogni risposta si aggiunge alle note («domanda: risposta») e la domanda sparisce.
import { useState } from "react";
import { aggiornaAnnuncio } from "@/lib/contratto";
import type { Contesto } from "@/frontend/lib/use-annuncio";

function Domanda({ q, a, fai, occupato, setErrore }: Contesto & { q: string }) {
  const [r, setR] = useState("");
  const togli = (note: string) => fai(() => aggiornaAnnuncio({
    annuncioId: a.id, note, oggetto: { ...a.oggetto!, domande: a.oggetto!.domande.filter((d) => d !== q) },
  }));
  const rispondi = () => {
    const note = `${a.note}${a.note ? "\n" : ""}${q.replace(/[?\s]+$/, "")}: ${r.trim()}`;
    if (note.length > 2000) return setErrore("Le note sono piene: accorcia quelle che hai scritto.");
    void togli(note);
  };
  return (
    <li className="rounded-xl border bg-white p-3">
      <label htmlFor={`d-${q}`} className="block font-semibold">{q}</label>
      <input id={`d-${q}`} value={r} onChange={(e) => setR(e.target.value)} maxLength={200} className="campo mt-2" />
      <div className="mt-2 flex gap-2">
        <button className="pulsante pulsante-giusto" disabled={occupato || !r.trim()} onClick={rispondi}>Rispondi</button>
        <button className="pulsante" disabled={occupato} onClick={() => void togli(a.note)}>Non lo so</button>
      </div>
    </li>
  );
}

export default function Domande(p: Contesto) {
  const domande = p.a.oggetto?.domande ?? [];
  if (!domande.length) return null;
  return (
    <section className="mt-6">
      <h2 className="text-lg font-bold">Cosa manca ({domande.length})</h2>
      <ul className="mt-2 space-y-3">{domande.map((q) => <Domanda key={q} q={q} {...p} />)}</ul>
    </section>
  );
}
