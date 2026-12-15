// In fondo ai dati: un solo pulsante pieno. Senza il tipo di oggetto confermato i testi non si scrivono, e lo dice.
import { fuoriDaiTesti } from "@/frontend/lib/voci";
import type { Contesto } from "@/frontend/lib/use-annuncio";
import { scriviTesti } from "@/lib/contratto";
import RiscriviTesti from "./RiscriviTesti";

export default function BarraTesti(p: Contesto & { vaiAiTesti: () => void; noteAperte: boolean }) {
  const { a, fai, vaiAiTesti, noteAperte } = p;
  const occupato = p.occupato || noteAperte;
  const o = a.oggetto!;
  const pronto = o.tipo.confermato && !!o.tipo.valore;
  const fuori = fuoriDaiTesti(o).length;
  const scrivi = () => void fai(() => scriviTesti({ annuncioId: a.id }), "Scrivo i testi per eBay, Subito e Vinted…").then((ok) => ok && vaiAiTesti());
  return (
    <div className="sticky bottom-0 -mx-4 space-y-2 border-t bg-white px-4 py-3 md:-mx-8 md:px-8">
      {a.testi.length > 0
        ? <><button className="pulsante pulsante-pieno w-full text-base" onClick={vaiAiTesti}>Vai ai testi</button><RiscriviTesti {...p} occupato={occupato} onFatto={vaiAiTesti} /></>
        : <button className="pulsante pulsante-pieno w-full text-base" disabled={occupato || !pronto} onClick={scrivi}>Scrivi i testi</button>}
      {noteAperte && <p className="text-center text-sm">Prima salva le note che hai scritto.</p>}
      {!pronto && <p className="text-center text-sm">Prima conferma che oggetto è.</p>}
      {pronto && fuori > 0 && <p className="text-center text-sm text-tenue">{fuori} {fuori === 1 ? "voce da confermare resta fuori" : "voci da confermare restano fuori"}</p>}
    </div>
  );
}
