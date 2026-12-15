"use client";
import { useCallback, useEffect, useState } from "react";
import { leggiAnnuncio, type Annuncio, type Risultato } from "@/lib/contratto";
import { carica as caricaFoto } from "./foto";
import { esito, useAzione } from "./use-azione";

/** Legge un annuncio e offre `fai` per ogni modifica: una alla volta, con l'esito sullo schermo. */
export function useAnnuncio(annuncioId: string) {
  const [a, setA] = useState<Annuncio>();
  const [stato, setStato] = useState<"carica" | "ok" | "assente" | "rete">("carica");
  const [attesa, setAttesa] = useState("");
  const { occupato, errore, esegui, setErrore } = useAzione();

  const carica = useCallback(async () => {
    const r = await leggiAnnuncio({ annuncioId }).catch(() => null);
    if (r?.ok) { setA(r.dati); setStato("ok"); return; }
    if (r) esito(r);
    setStato(!r || r.errore !== "non_trovato" ? "rete" : "assente");
  }, [annuncioId]);

  useEffect(() => { void carica(); }, [carica]);

  /** `cosa`: testo d'attesa per le chiamate lunghe all'AI. */
  const fai = (f: () => Promise<Risultato<Annuncio>>, cosa = "") =>
    esegui(async () => {
      setAttesa(cosa);
      const r = await f().finally(() => setAttesa(""));
      if (r.ok) setA(r.dati);
      return esito(r);
    });

  /** Carica le foto una alla volta, poi rilegge l'annuncio. */
  const aggiungiFoto = (file: File[]) =>
    esegui(async () => {
      const guasti: string[] = [];
      for (const [i, f] of file.entries()) {
        setAttesa(`Carico la foto ${i + 1} di ${file.length}…`);
        const e = await caricaFoto(annuncioId, f);
        if (e) guasti.push(e);
      }
      setAttesa("");
      await carica();
      return guasti.join(" ") || null;
    });

  return { a, stato, occupato, attesa, errore, setErrore, fai, carica, aggiungiFoto };
}

/** Quello che serve ai pezzi della pagina per leggere e modificare l'annuncio. */
export type Contesto = Omit<ReturnType<typeof useAnnuncio>, "a" | "stato" | "carica"> & { a: Annuncio };
