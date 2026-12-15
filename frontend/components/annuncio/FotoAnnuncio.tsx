// Foto dell'annuncio: si toccano per spostarle o eliminarle (con conferma). La prima è la copertina.
import { useState } from "react";
import { Icona } from "@/frontend/components/comuni/Icona";
import { MASSIMO, urlFoto } from "@/frontend/lib/foto";
import type { Contesto } from "@/frontend/lib/use-annuncio";
import { eliminaFoto, ordinaFoto } from "@/lib/contratto";
import ScegliFoto from "./ScegliFoto";

export default function FotoAnnuncio({ a, fai, occupato, aggiungiFoto, setErrore }: Contesto) {
  const [scelta, setScelta] = useState<number>();
  const [chiedi, setChiedi] = useState(false);
  const f = scelta === undefined ? undefined : a.foto[scelta];

  const sposta = (verso: -1 | 1) => {
    if (scelta === undefined) return;
    const ids = a.foto.map((x) => x.id);
    [ids[scelta], ids[scelta + verso]] = [ids[scelta + verso]!, ids[scelta]!];
    void fai(() => ordinaFoto({ annuncioId: a.id, fotoIds: ids })).then((ok) => ok && setScelta(scelta + verso));
  };
  const togli = () => f && void fai(() => eliminaFoto({ fotoId: f.id })).then(() => { setChiedi(false); setScelta(undefined); });

  return (
    <section aria-label="Foto" className="space-y-3">
      <ul className="flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-2 lg:overflow-visible">
        {a.foto.map((x, i) => (
          <li key={x.id} className="shrink-0 lg:shrink">
            <button onClick={() => { setScelta(scelta === i ? undefined : i); setChiedi(false); }} aria-pressed={scelta === i}
              aria-label={`Foto ${i + 1}${i ? "" : ", copertina"}`}
              className={`relative block size-22 overflow-hidden rounded-lg p-0 lg:size-auto lg:aspect-square lg:w-full ${scelta === i ? "ring-2 ring-marca ring-offset-2" : ""}`}>
              <img src={urlFoto(x.id, "piccola")} alt="" className="size-full bg-fondo object-cover" />
              {i === 0 && <span className="absolute bottom-0 inset-x-0 bg-inchiostro/80 py-0.5 text-center text-xs text-white">Copertina</span>}
            </button>
          </li>
        ))}
      </ul>
      <p className="text-sm text-tenue">{a.foto.length} foto su {MASSIMO}</p>
      {f && scelta !== undefined && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-white p-2">
          <button className="pulsante" disabled={occupato || scelta === 0} onClick={() => sposta(-1)}><Icona nome="sinistra" />Prima</button>
          <button className="pulsante" disabled={occupato || scelta === a.foto.length - 1} onClick={() => sposta(1)}>Dopo<Icona nome="destra" /></button>
          {chiedi
            ? <button className="pulsante border-pericolo text-pericolo" disabled={occupato} onClick={togli}>Sì, elimina la foto</button>
            : <button className="pulsante text-pericolo" disabled={occupato} onClick={() => setChiedi(true)}><Icona nome="cestino" />Elimina</button>}
        </div>
      )}
      <ScegliFoto posti={MASSIMO - a.foto.length} disabled={occupato} onErrore={setErrore}
        onScelte={(file) => file.length && void aggiungiFoto(file)} />
    </section>
  );
}
