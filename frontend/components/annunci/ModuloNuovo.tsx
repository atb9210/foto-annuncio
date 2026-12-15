// Nuovo annuncio: da 1 a 8 foto e, se vuoi, due righe di note. Poi si apre l'annuncio.
"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Note from "@/frontend/components/annuncio/Note";
import ScegliFoto from "@/frontend/components/annuncio/ScegliFoto";
import { Avviso } from "@/frontend/components/comuni/Avviso";
import { Icona } from "@/frontend/components/comuni/Icona";
import { carica, MASSIMO } from "@/frontend/lib/foto";
import { esito, useAzione } from "@/frontend/lib/use-azione";
import { creaAnnuncio } from "@/lib/contratto";

type Scelta = { file: File; url: string };

export default function ModuloNuovo() {
  const [scelte, setScelte] = useState<Scelta[]>([]);
  const [note, setNote] = useState("");
  const [avviso, setAvviso] = useState("");
  const [passo, setPasso] = useState("");
  const [aperto, setAperto] = useState("");
  const { occupato, errore, esegui } = useAzione();
  useEffect(() => () => scelte.forEach((s) => URL.revokeObjectURL(s.url)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const crea = () => esegui(async () => {
    const r = await creaAnnuncio({ note: note.trim() });
    if (!r.ok) return esito(r);
    const mancanti: string[] = [];
    for (const [i, s] of scelte.entries()) {
      setPasso(`Carico la foto ${i + 1} di ${scelte.length}…`);
      const e = await carica(r.dati.id, s.file);
      if (e) mancanti.push(e);
    }
    setAperto(r.dati.id);
    if (!mancanti.length) { location.assign(`/annunci/${r.dati.id}`); return null; }
    return mancanti.join(" ");
  });

  return (
    <div className="space-y-5">
      <p className="text-sm text-tenue">Da 1 a {MASSIMO} foto dell'oggetto: la prima è la copertina.</p>
      {scelte.length > 0 && (
        <ul className="grid grid-cols-4 gap-2">
          {scelte.map((s, i) => (
            <li key={s.url}>
              <img src={s.url} alt={`Foto ${i + 1}`} className="aspect-square w-full rounded-lg bg-fondo object-cover" />
              <button type="button" aria-label={`Togli la foto ${i + 1}`} disabled={occupato}
                onClick={() => setScelte((x) => x.filter((y) => y !== s))}
                className="mt-1 flex w-full items-center justify-center gap-1 rounded-lg text-sm font-semibold text-pericolo hover:bg-pericolo-tenue">
                <Icona nome="chiudi" className="size-4" />Togli
              </button>
            </li>
          ))}
        </ul>
      )}
      <ScegliFoto posti={MASSIMO - scelte.length} disabled={occupato} onErrore={setAvviso}
        onScelte={(f) => setScelte((x) => [...x, ...f.map((file) => ({ file, url: URL.createObjectURL(file) }))])} />
      <Avviso testo={avviso} tono="nota" />
      <Note valore={note} onCambia={setNote} disabled={occupato} />
      <Avviso testo={errore} />
      {aperto && errore && <Link href={`/annunci/${aperto}`} className="pulsante pulsante-giusto w-full">Apri l'annuncio comunque</Link>}
      <button onClick={() => void crea()} disabled={occupato || !!aperto || !scelte.length} className="pulsante pulsante-pieno w-full text-base">
        {occupato ? passo || "Creo l'annuncio…" : "Continua"}
      </button>
    </div>
  );
}
