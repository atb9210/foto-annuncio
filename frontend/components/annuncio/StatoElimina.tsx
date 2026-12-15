// Stato dell'annuncio (lo cambia solo l'utente) ed eliminazione, in fondo, con conferma.
import { useState } from "react";
import { NOMI_STATO } from "@/frontend/components/comuni/EtichettaStato";
import type { Contesto } from "@/frontend/lib/use-annuncio";
import { aggiornaAnnuncio, eliminaAnnuncio, type StatoAnnuncio } from "@/lib/contratto";
import { esito } from "@/frontend/lib/use-azione";
import Schede from "./Schede";

export default function StatoElimina({ a, fai, occupato, setErrore }: Contesto) {
  const [chiedi, setChiedi] = useState(false);
  const elimina = async () => {
    const r = await eliminaAnnuncio({ annuncioId: a.id }).catch(() => null);
    if (r?.ok) location.assign("/annunci"); else setErrore(r ? (esito(r) ?? "") : "Connessione assente: riprova tra poco.");
  };
  return (
    <section className="mt-8 space-y-4 border-t pt-5">
      <div>
        <h2 className="mb-2 text-sm font-semibold">Stato dell'annuncio</h2>
        <Schede nome="Stato" tenue radio attiva={a.stato} voci={(Object.keys(NOMI_STATO) as StatoAnnuncio[]).map((id) => ({ id, testo: NOMI_STATO[id], disabled: occupato }))}
          onScelta={(stato) => void fai(() => aggiornaAnnuncio({ annuncioId: a.id, stato: stato as StatoAnnuncio }))} />
      </div>
      {chiedi ? (
        <div className="space-y-3 rounded-xl border border-pericolo p-3">
          <p className="text-sm">Elimino l'annuncio con foto e testi? Non si può annullare.</p>
          <div className="flex gap-2">
            <button className="pulsante border-pericolo bg-pericolo text-white hover:bg-pericolo" onClick={() => void elimina()}>Sì, elimina</button>
            <button className="pulsante" onClick={() => setChiedi(false)}>Annulla</button>
          </div>
        </div>
      ) : <button className="w-full text-sm font-semibold text-pericolo underline underline-offset-4" onClick={() => setChiedi(true)}>Elimina annuncio</button>}
    </section>
  );
}
