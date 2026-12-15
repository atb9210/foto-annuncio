// Passo «Controlla i dati»: foto a sinistra sul computer, poi i dati, il prezzo, le note e il pulsante dei testi.
import { useState } from "react";
import type { Contesto } from "@/frontend/lib/use-annuncio";
import BarraTesti from "./BarraTesti";
import DatiOggetto from "./DatiOggetto";
import FotoAnnuncio from "./FotoAnnuncio";
import NoteDati from "./NoteDati";
import Prezzo from "./Prezzo";
import StatoElimina from "./StatoElimina";

export default function DatiAnnuncio(p: Contesto & { vaiAiTesti: () => void }) {
  const [noteAperte, setNoteAperte] = useState(false);
  return (
    <div className="lg:grid lg:grid-cols-[17rem_1fr] lg:gap-8">
      <div className="mb-6 lg:mb-0"><FotoAnnuncio {...p} /></div>
      <div className="min-w-0">
        <DatiOggetto {...p} />
        <div className="mt-6 space-y-5"><Prezzo key={p.a.prezzoCent} {...p} /><NoteDati {...p} onBozza={setNoteAperte} /></div>
        <StatoElimina {...p} />
        <BarraTesti {...p} noteAperte={noteAperte} />
      </div>
    </div>
  );
}
