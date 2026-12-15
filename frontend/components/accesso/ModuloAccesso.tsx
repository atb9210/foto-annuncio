// Accesso, passo 1: email + password. Se il 2FA è attivo chiede poi il codice.
"use client";
import { useState, type FormEvent } from "react";
import { erroreAccesso } from "@/frontend/lib/errore-accesso";
import { useAzione } from "@/frontend/lib/use-azione";
import { authClient } from "@/lib/auth-client";

export default function ModuloAccesso({ onCodice }: { onCodice: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { occupato, errore, esegui } = useAzione();

  function invia(e: FormEvent) {
    e.preventDefault();
    void esegui(async () => {
      const { data, error } = await authClient.signIn.email({ email: email.trim(), password });
      if (error) return erroreAccesso(error.status, "Email o password non corrette.");
      if (data && "twoFactorRedirect" in data) onCodice(); else location.assign("/annunci");
      return null;
    });
  }

  return (
    <form onSubmit={invia} method="post">
      <label className="block text-sm font-semibold" htmlFor="email">Email</label>
      <input id="email" name="email" type="email" autoComplete="username" required
        value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@esempio.it"
        className="campo mt-1.5" />
      <label className="mt-4 block text-sm font-semibold" htmlFor="password">Password</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required
        value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
        className="campo mt-1.5" />
      {errore && <p role="alert" className="mt-3 text-sm text-pericolo">{errore}</p>}
      <button disabled={occupato}
        className="pulsante pulsante-pieno mt-5 w-full">{occupato ? "Controllo…" : "Continua"}</button>
    </form>
  );
}
