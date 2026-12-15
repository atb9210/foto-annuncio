// Pagina di un annuncio: carica i dati e gestisce assente / errore di rete.
"use client";
import Link from "next/link";
import { Attesa } from "@/frontend/components/comuni/Attesa";
import { Avviso } from "@/frontend/components/comuni/Avviso";
import { Intestazione } from "@/frontend/components/comuni/Intestazione";
import { useAnnuncio } from "@/frontend/lib/use-annuncio";
import Scheda from "./Scheda";

export default function Annuncio({ id }: { id: string }) {
  const { a, stato, carica, ...resto } = useAnnuncio(id);
  if (a) return <Scheda a={a} {...resto} />;
  return (
    <>
      <Intestazione titolo="Annuncio" indietro="/annunci" />
      {stato === "carica" && <Attesa testo="Carico l'annuncio…" />}
      {stato !== "carica" && (
        <div className="mx-auto w-full max-w-3xl space-y-3 px-4 py-5 md:px-8">
          <Avviso testo={stato === "assente" ? "Questo annuncio non esiste più." : "Non riesco a caricare l'annuncio: controlla la connessione."} />
          {stato === "rete" ? <button className="pulsante" onClick={() => void carica()}>Riprova</button>
            : <Link href="/annunci" className="pulsante">Torna agli annunci</Link>}
        </div>
      )}
    </>
  );
}
