// Accesso senza telefono: uno dei codici di recupero salvati all'attivazione.
"use client";
import { useState, type FormEvent } from "react";
import { erroreAccesso } from "@/frontend/lib/errore-accesso";
import { useAzione } from "@/frontend/lib/use-azione";
import { authClient } from "@/lib/auth-client";

export default function CodiceRecupero({ onIndietro }: { onIndietro: () => void }) {
  const [codice, setCodice] = useState("");
  const { occupato, errore, esegui } = useAzione();

  function conferma(e: FormEvent) {
    e.preventDefault();
    void esegui(async () => {
      const { error } = await authClient.twoFactor.verifyBackupCode({ code: codice.trim() });
      if (error) return erroreAccesso(error.status, "Codice non corretto.");
      location.assign("/annunci");
      return null;
    });
  }

  return (
    <form onSubmit={conferma} method="post">
      <label className="block text-sm font-semibold" htmlFor="recupero">Codice di recupero</label>
      <input id="recupero" value={codice} onChange={(e) => setCodice(e.target.value)} autoComplete="off" autoFocus required
        className="campo mt-1.5" />
      {errore && <p role="alert" className="mt-3 text-sm text-pericolo">{errore}</p>}
      <button disabled={occupato}
        className="pulsante pulsante-pieno mt-5 w-full">{occupato ? "Controllo…" : "Entra"}</button>
      <button type="button" onClick={onIndietro} className="pulsante mt-2 w-full">Torna indietro</button>
    </form>
  );
}
