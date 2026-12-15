// 2FA facoltativa: si attiva con la password, poi la chiave, i codici di recupero e il primo codice.
"use client";
import { useState, type FormEvent } from "react";
import Codice2FA from "@/frontend/components/accesso/Codice2FA";
import { Avviso } from "@/frontend/components/comuni/Avviso";
import { erroreAccesso } from "@/frontend/lib/errore-accesso";
import { useAzione } from "@/frontend/lib/use-azione";
import { authClient } from "@/lib/auth-client";

const blocco = "mt-2 block rounded-lg bg-fondo p-3 text-sm leading-6 wrap-anywhere";

export default function Codice2FAProfilo({ attiva, onFinito }: { attiva: boolean; onFinito: () => void }) {
  const [aperta, setAperta] = useState(false);
  const [password, setPassword] = useState("");
  const [dati, setDati] = useState<{ totpURI: string; backupCodes: string[] }>();
  const { occupato, errore, esegui } = useAzione();
  const chiudi = () => { setAperta(false); setDati(undefined); setPassword(""); };

  const invia = (e: FormEvent) => {
    e.preventDefault();
    void esegui(async () => {
      if (attiva) {
        const { error } = await authClient.twoFactor.disable({ password });
        if (error) return erroreAccesso(error.status, "Password non corretta.");
        chiudi(); onFinito(); return null;
      }
      const { data, error } = await authClient.twoFactor.enable({ password });
      if (error) return erroreAccesso(error.status, "Password non corretta.");
      if (!("totpURI" in data)) return "Non riuscito, riprova.";
      setDati(data); return null;
    });
  };

  if (!aperta) return <button className="pulsante" onClick={() => setAperta(true)}>{attiva ? "Disattiva" : "Attiva"}</button>;
  if (dati) return (
    <div className="mt-3 w-full">
      <p className="text-sm">1. <a href={dati.totpURI} className="font-semibold text-marca underline underline-offset-4">Apri la tua app dei codici</a> oppure inserisci questa chiave:</p>
      <code className={blocco}>{new URL(dati.totpURI).searchParams.get("secret")}</code>
      <p className="mt-4 text-sm">2. Salva questi codici di recupero: servono se perdi il telefono.</p>
      <code className={`${blocco} mb-4`}>{dati.backupCodes.join("  ")}</code>
      <Codice2FA onIndietro={chiudi} onFatto={() => { chiudi(); onFinito(); }} />
    </div>
  );
  return (
    <form onSubmit={invia} className="mt-3 w-full space-y-3">
      <label htmlFor="pw2fa" className="block text-sm font-semibold">La tua password</label>
      <input id="pw2fa" type="password" autoComplete="current-password" required value={password}
        onChange={(e) => setPassword(e.target.value)} className="campo" />
      <Avviso testo={errore} />
      <div className="flex gap-2">
        <button disabled={occupato} className="pulsante pulsante-giusto">{attiva ? "Disattiva la 2FA" : "Continua"}</button>
        <button type="button" onClick={chiudi} className="pulsante">Annulla</button>
      </div>
    </form>
  );
}
