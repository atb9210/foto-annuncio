// Elenco degli annunci, dal più recente: caricamento, vuoto, errore e righe.
"use client";
import { useCallback, useEffect, useState } from "react";
import { Attesa } from "@/frontend/components/comuni/Attesa";
import { Avviso } from "@/frontend/components/comuni/Avviso";
import { esito } from "@/frontend/lib/use-azione";
import { elencoAnnunci, type Riga } from "@/lib/contratto";
import ElencoVuoto from "./ElencoVuoto";
import PulsanteNuovo from "./PulsanteNuovo";
import RigaAnnuncio from "./RigaAnnuncio";

export default function ElencoAnnunci() {
  const [righe, setRighe] = useState<Riga[]>();
  const [errore, setErrore] = useState("");

  const leggi = useCallback(async () => {
    const r = await elencoAnnunci({}).catch(() => null);
    if (r?.ok) { setRighe(r.dati); setErrore(""); } else setErrore(r ? (esito(r) ?? "") : "Connessione assente: riprova tra poco.");
  }, []);
  useEffect(() => { void leggi(); }, [leggi]);

  if (!righe && !errore) return <Attesa testo="Carico gli annunci…" />;
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-5 md:px-8">
      {errore && (
        <div className="mb-4 space-y-2"><Avviso testo={errore} />
          <button onClick={() => void leggi()} className="pulsante">Riprova</button></div>
      )}
      {righe?.length === 0 && <ElencoVuoto />}
      {!!righe?.length && <ul className="space-y-3">{righe.map((r) => <RigaAnnuncio key={r.id} r={r} />)}</ul>}
      <div className="sticky bottom-0 mt-auto bg-fondo pt-4 pb-1 md:static md:mt-5 md:bg-transparent md:pt-0 md:pb-0"><PulsanteNuovo /></div>
    </div>
  );
}
