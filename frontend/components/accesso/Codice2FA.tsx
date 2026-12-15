// Accesso, passo 2: codice a 6 cifre dell'app dei codici. Serve anche per attivare il 2FA.
"use client";
import { useRef, useState, type FormEvent } from "react";
import { erroreAccesso } from "@/frontend/lib/errore-accesso";
import { useAzione } from "@/frontend/lib/use-azione";
import { authClient } from "@/lib/auth-client";

type Props = { onIndietro: () => void; onRecupero?: () => void; onFatto?: () => void };

export default function Codice2FA({ onIndietro, onRecupero, onFatto }: Props) {
  const [cifre, setCifre] = useState<string[]>(["", "", "", "", "", ""]);
  const { occupato, errore, setErrore, esegui } = useAzione();
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  function cambia(i: number, v: string) {
    const tutte = v.replace(/\D/g, "");
    if (tutte.length >= 6) { setCifre([...tutte.slice(0, 6)]); refs.current[5]?.focus(); return; } // incollato o compilato dal telefono
    const d = tutte.slice(-1);
    setCifre((c) => c.map((x, j) => (j === i ? d : x)));
    if (d && i < 5) refs.current[i + 1]?.focus();
  }

  function conferma(e: FormEvent) {
    e.preventDefault();
    const code = cifre.join("");
    if (code.length < 6) { setErrore("Inserisci tutte le 6 cifre."); return; }
    void esegui(async () => {
      const { error } = await authClient.twoFactor.verifyTotp({ code });
      if (error) return erroreAccesso(error.status, "Codice non corretto.");
      if (onFatto) onFatto(); else location.assign("/annunci");
      return null;
    });
  }

  return (
    <form onSubmit={conferma} method="post">
      <p className="text-sm text-tenue">Scrivi le 6 cifre che vedi nella tua app dei codici.</p>
      <div className="mt-3 flex justify-between gap-2">
        {cifre.map((c, i) => (
          <input key={i} ref={(el) => { refs.current[i] = el; }} value={c} onChange={(e) => cambia(i, e.target.value)}
            onFocus={(e) => e.target.select()} onKeyDown={(e) => { if (e.key === "Backspace" && !c) refs.current[i - 1]?.focus(); }}
            inputMode="numeric" autoComplete={i ? "off" : "one-time-code"} aria-label={`Cifra ${i + 1}`}
            className="campo h-12 min-w-0 px-0 text-center text-lg font-semibold tabular-nums" />
        ))}
      </div>
      {errore && <p role="alert" className="mt-3 text-sm text-pericolo">{errore}</p>}
      <button disabled={occupato}
        className="pulsante pulsante-pieno mt-5 w-full">{occupato ? "Controllo…" : "Conferma codice"}</button>
      {onRecupero && <button type="button" onClick={onRecupero}
        className="mt-2 w-full text-sm text-marca underline underline-offset-4">Usa un codice di recupero</button>}
      <button type="button" onClick={onIndietro} className="pulsante mt-2 w-full">{onFatto ? "Annulla" : "Torna indietro"}</button>
    </form>
  );
}
