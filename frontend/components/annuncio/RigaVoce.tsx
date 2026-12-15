// Una voce dell'oggetto. Da confermare: «Giusto» (un tocco) o «Correggi». Confermata: si tocca per correggerla.
import { useState } from "react";
import { Icona } from "@/frontend/components/comuni/Icona";
import { conferma, perModifica, testoVoce, type Chiave, type Forma } from "@/frontend/lib/voci";
import type { Oggetto } from "@/lib/contratto";
import ModificaVoce from "./ModificaVoce";

type Props = { o: Oggetto; chiave: Chiave; etichetta: string; forma: Forma; occupato: boolean; salva: (o: Oggetto) => Promise<boolean> };

export default function RigaVoce({ o, chiave, etichetta, forma, occupato, salva }: Props) {
  const [modifica, setModifica] = useState(false);
  const fatta = o[chiave].confermato;
  const testo = testoVoce(o, chiave);
  const vuota = testo === "";
  const assente = forma === "elenco" ? "Nessuno" : fatta ? "Non indicato" : "Non rilevato";
  const valore = (
    <>
      <span className="block text-sm text-tenue">{etichetta}</span>
      <span className={`block font-semibold wrap-anywhere ${vuota ? "text-tenue" : ""} ${fatta ? "" : "underline decoration-giallo decoration-4 underline-offset-4"}`}>
        {vuota ? assente : testo}
      </span>
    </>
  );
  // Se il salvataggio fallisce il campo resta aperto con ciò che hai scritto.
  const fine = async (v: unknown) => { if (await salva(conferma(o, chiave, v))) setModifica(false); };
  return (
    <li className="border-b py-3 last:border-0">
      {fatta && !modifica ? (
        <button onClick={() => setModifica(true)} aria-label={`Correggi ${etichetta}`} className="flex w-full items-center gap-3 p-0 text-left">
          <span className="min-w-0 flex-1">{valore}</span>
          <Icona nome="spunta" className="size-6 text-marca" />
        </button>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="min-w-0 basis-40 flex-1">{valore}
            {chiave === "difetti" && !vuota && !fatta && <span className="block text-sm text-tenue">Se non confermi, non va nell'annuncio</span>}
          </div>
          {!modifica && (
            <div className="flex gap-2">
              {vuota && forma !== "elenco"
                ? <button className="pulsante pulsante-giusto" disabled={occupato} onClick={() => void fine(null)}>Non lo so</button>
                : <button className="pulsante pulsante-giusto" disabled={occupato} onClick={() => void fine(undefined)}>Giusto</button>}
              <button className="pulsante" disabled={occupato} onClick={() => setModifica(true)}>{vuota && forma !== "elenco" ? "Scrivi" : "Correggi"}</button>
            </div>
          )}
        </div>
      )}
      {modifica && <ModificaVoce forma={forma} etichetta={etichetta} iniziale={perModifica(o, chiave)} occupato={occupato}
        onSalva={(v) => void fine(v)} onAnnulla={() => setModifica(false)} />}
    </li>
  );
}
