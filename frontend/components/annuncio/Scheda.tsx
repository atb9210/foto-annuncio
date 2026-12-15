// Annuncio aperto: senza dati si parte dalle foto; poi due schede, Dati e Testi.
import { useEffect, useState } from "react";
import { Avviso } from "@/frontend/components/comuni/Avviso";
import { Corpo } from "@/frontend/components/comuni/Corpo";
import { Intestazione } from "@/frontend/components/comuni/Intestazione";
import type { Contesto } from "@/frontend/lib/use-annuncio";
import AttesaAI from "./AttesaAI";
import DatiAnnuncio from "./DatiAnnuncio";
import PrimoPasso from "./PrimoPasso";
import Schede from "./Schede";
import TestiAnnuncio from "./TestiAnnuncio";

export default function Scheda(p: Contesto) {
  const [scheda, setScheda] = useState(p.a.testi.length ? "testi" : "dati");
  // Cambiando passo si riparte dall'alto: il contenuto scorre dentro <main>.
  useEffect(() => { document.querySelector("main")?.scrollTo(0, 0); }, [scheda, !!p.a.oggetto]);
  const titolo = p.a.oggetto?.tipo.valore ?? "Nuovo annuncio";
  return (
    <>
      <Intestazione titolo={titolo} indietro="/annunci" largo={scheda === "dati" && !!p.a.oggetto} />
      <Corpo largo={scheda === "dati"}>
        <div className="space-y-4">
          {p.a.oggetto && (
            <Schede nome="Passo" attiva={scheda} onScelta={setScheda}
              voci={[{ id: "dati", testo: "Dati" }, { id: "testi", testo: "Testi", disabled: !p.a.testi.length }]} />
          )}
          {p.attesa && <AttesaAI testo={p.attesa} />}
          <div className="sticky top-18 z-10 empty:hidden"><Avviso testo={p.errore} /></div>
          {!p.a.oggetto && <PrimoPasso {...p} />}
          {p.a.oggetto && scheda === "dati" && <DatiAnnuncio {...p} vaiAiTesti={() => setScheda("testi")} />}
          {p.a.oggetto && scheda === "testi" && <TestiAnnuncio {...p} />}
        </div>
      </Corpo>
    </>
  );
}
