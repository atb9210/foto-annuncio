// Profilo: annunci rimasti, stile dei testi, account e uscita.
"use client";
import { useCallback, useEffect, useState } from "react";
import { Attesa } from "@/frontend/components/comuni/Attesa";
import { Avviso } from "@/frontend/components/comuni/Avviso";
import { esito } from "@/frontend/lib/use-azione";
import { leggiProfilo, type Profilo as DatiProfilo } from "@/lib/contratto";
import Account from "./Account";
import QuotaMese from "./QuotaMese";
import StileTesti from "./StileTesti";

export default function Profilo() {
  const [p, setP] = useState<DatiProfilo>();
  const [errore, setErrore] = useState("");
  const leggi = useCallback(async () => {
    const r = await leggiProfilo().catch(() => null);
    if (r?.ok) { setP(r.dati); setErrore(""); } else setErrore(r ? (esito(r) ?? "") : "Connessione assente: riprova tra poco.");
  }, []);
  useEffect(() => { void leggi(); }, [leggi]);

  if (!p && !errore) return <Attesa testo="Carico il profilo…" />;
  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-5 md:px-8">
      <Avviso testo={errore} />
      {errore && <button className="pulsante" onClick={() => void leggi()}>Riprova</button>}
      {p && <><QuotaMese p={p} /><StileTesti stile={p.stile} onSalvato={() => void leggi()} /></>}
      <Account />
    </div>
  );
}
