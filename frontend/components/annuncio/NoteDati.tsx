// Note dopo l'analisi: si salvano con il pulsante, per non perderle se tocchi altro.
import { useEffect, useRef, useState } from "react";
import type { Contesto } from "@/frontend/lib/use-annuncio";
import { aggiornaAnnuncio } from "@/lib/contratto";
import Note from "./Note";

export default function NoteDati({ a, fai, occupato, onBozza }: Contesto & { onBozza: (aperta: boolean) => void }) {
  const [n, setN] = useState(a.note);
  const prima = useRef(a.note);
  // Una risposta a «Cosa manca» allunga le note salvate: si aggiunge anche a ciò che stai scrivendo.
  useEffect(() => {
    const vecchie = prima.current;
    prima.current = a.note;
    setN((v) => (v === vecchie || v.trim() === a.note ? a.note : `${v}\n${a.note.slice(vecchie.length).trim()}`.trim()));
  }, [a.note]);
  const bozza = n.trim() !== a.note;
  useEffect(() => onBozza(bozza), [bozza, onBozza]);
  return (
    <div className="space-y-2">
      <Note valore={n} onCambia={setN} />
      <button className="pulsante" disabled={occupato || !bozza} onClick={() => void fai(() => aggiornaAnnuncio({ annuncioId: a.id, note: n.trim() }))}>Salva note</button>
    </div>
  );
}
