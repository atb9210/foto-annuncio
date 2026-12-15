// Testi: un sito alla volta, con Copia, correzione, «Scarica foto», stato e riscrittura.
import { useState } from "react";
import { Avviso } from "@/frontend/components/comuni/Avviso";
import { Icona } from "@/frontend/components/comuni/Icona";
import { scaricaTutte } from "@/frontend/lib/copia";
import { urlFoto } from "@/frontend/lib/foto";
import { euro } from "@/frontend/lib/prezzo";
import type { Contesto } from "@/frontend/lib/use-annuncio";
import { fuoriDaiTesti } from "@/frontend/lib/voci";
import { LIMITI, salvaTesto, type Sito } from "@/lib/contratto";
import RiscriviTesti from "./RiscriviTesti";
import Schede from "./Schede";
import StatoElimina from "./StatoElimina";
import TestoSito from "./TestoSito";

const SITI = [{ id: "ebay", testo: "eBay" }, { id: "subito", testo: "Subito" }, { id: "vinted", testo: "Vinted" }];

export default function TestiAnnuncio(p: Contesto) {
  const { a, fai, occupato } = p;
  const [sito, setSito] = useState<Sito>("ebay");
  const t = a.testi.find((x) => x.sito === sito);
  const fuori = a.oggetto ? fuoriDaiTesti(a.oggetto).map((v) => v.etichetta.toLowerCase()) : [];
  const salva = (campo: "titolo" | "descrizione") => (v: string) =>
    fai(() => salvaTesto({ annuncioId: a.id, sito, titolo: t!.titolo, descrizione: t!.descrizione, [campo]: v }));
  return (
    <div className="space-y-4">
      <Schede nome="Sito" tenue voci={SITI} attiva={sito} onScelta={(s) => setSito(s as Sito)} />
      {t && (
        <>
          <TestoSito key={`${sito}-t-${t.titolo}`} nome="Titolo" valore={t.titolo} max={LIMITI[sito].titolo} occupato={occupato} onSalva={salva("titolo")} />
          <TestoSito key={`${sito}-d-${t.descrizione}`} nome="Descrizione" valore={t.descrizione} max={LIMITI[sito].descrizione} righe={8}
            occupato={occupato} onSalva={salva("descrizione")} />
        </>
      )}
      {a.prezzoCent !== null && <p className="text-sm text-tenue">Prezzo da inserire sul sito: <b className="text-inchiostro tabular-nums">{euro(a.prezzoCent)}</b></p>}
      {fuori.length > 0 && <Avviso tono="nota" testo={`Non sono nei testi, perché non confermati: ${fuori.join(", ")}.`} />}
      <button className="pulsante pulsante-pieno w-full text-base" disabled={!a.foto.length}
        onClick={() => void scaricaTutte((i) => urlFoto(a.foto[i]!.id, "grande"), a.foto.length)}>
        <Icona nome="scarica" />Scarica foto ({a.foto.length})
      </button>
      <RiscriviTesti {...p} onFatto={() => setSito("ebay")} />
      <StatoElimina {...p} />
    </div>
  );
}
