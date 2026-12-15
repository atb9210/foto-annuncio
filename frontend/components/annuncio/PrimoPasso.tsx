// Prima dell'analisi: foto, note e l'avviso sulla privacy. In alternativa i dati si scrivono a mano.
import { useState } from "react";
import { aggiornaAnnuncio, analizzaFoto } from "@/lib/contratto";
import type { Contesto } from "@/frontend/lib/use-annuncio";
import { OGGETTO_VUOTO } from "@/frontend/lib/voci";
import FotoAnnuncio from "./FotoAnnuncio";
import Note from "./Note";

export default function PrimoPasso(p: Contesto) {
  const { a, fai, occupato } = p;
  const [note, setNote] = useState(a.note);
  const analizza = () => void fai(async () => {
    const r = note.trim() === a.note ? null : await aggiornaAnnuncio({ annuncioId: a.id, note: note.trim() });
    return r && !r.ok ? r : analizzaFoto({ annuncioId: a.id });
  }, "Guardo le foto e preparo i dati…");
  const amano = () => void fai(() => aggiornaAnnuncio({ annuncioId: a.id, note: note.trim(), oggetto: OGGETTO_VUOTO }));
  return (
    <div className="space-y-5">
      <FotoAnnuncio {...p} />
      <Note valore={note} onCambia={setNote} disabled={occupato} />
      <p className="rounded-lg border bg-white p-3 text-sm text-tenue">
        Le foto vengono inviate al fornitore dell'AI per riconoscere l'oggetto.
      </p>
      <div className="space-y-2">
        <button className="pulsante pulsante-pieno w-full text-base" disabled={occupato || !a.foto.length} onClick={analizza}>Analizza le foto</button>
        <button className="pulsante w-full" disabled={occupato} onClick={amano}>Preferisco scrivere i dati a mano</button>
      </div>
    </div>
  );
}
