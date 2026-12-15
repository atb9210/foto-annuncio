// Dati dell'oggetto in due gruppi: da confermare (giallo) e confermato (blu). Il giallo vuol dire solo questo.
import { Icona } from "@/frontend/components/comuni/Icona";
import type { Contesto } from "@/frontend/lib/use-annuncio";
import { VOCI } from "@/frontend/lib/voci";
import { aggiornaAnnuncio, type Oggetto } from "@/lib/contratto";
import Domande from "./Domande";
import RigaVoce from "./RigaVoce";

export default function DatiOggetto(p: Contesto) {
  const { a, fai, occupato } = p;
  const o = a.oggetto!;
  const salva = (oggetto: Oggetto) => fai(() => aggiornaAnnuncio({ annuncioId: a.id, oggetto }));
  const gruppo = (fatte: boolean) => VOCI.filter((v) => o[v.chiave].confermato === fatte);
  const righe = (fatte: boolean) => gruppo(fatte).map((v) => <RigaVoce key={v.chiave} o={o} {...v} occupato={occupato} salva={salva} />);
  const da = gruppo(false).length;
  const fatte = gruppo(true).length;
  return (
    <>
      {da > 0 && (
        <section>
          <h2 className="rounded-lg bg-giallo px-3 py-2.5 font-bold">Da confermare ({da})</h2>
          <p className="mt-2 text-sm text-tenue">Solo ciò che confermi entra nei testi.</p>
          <ul>{righe(false)}</ul>
        </section>
      )}
      <Domande {...p} />
      {da === 0 && <p className="flex items-center gap-2 font-semibold text-marca"><Icona nome="spunta" />Hai confermato tutto.</p>}
      {fatte > 0 && (
        <section className="mt-6">
          <h2 className="flex items-center gap-2 text-lg font-bold">Confermato ({fatte})<Icona nome="spunta" className="size-6 text-marca" /></h2>
          <ul>{righe(true)}</ul>
        </section>
      )}
    </>
  );
}
