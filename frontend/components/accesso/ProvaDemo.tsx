// Solo nella demo: entra con un utente di prova, senza registrarsi.
"use client";
import { useAzione } from "@/frontend/lib/use-azione";

export default function ProvaDemo() {
  const { occupato, errore, esegui } = useAzione();
  const entra = () => esegui(async () => {
    const r = await fetch("/api/demo", { method: "POST" });
    if (r.status === 429) return "Oggi la demo ha raggiunto il numero massimo di visitatori: riprova domani.";
    if (!r.ok) return "La demo non ha risposto: riprova tra poco.";
    location.assign("/annunci");
    return null;
  });
  return (
    <div>
      <button onClick={() => void entra()} disabled={occupato}
        className="pulsante pulsante-pieno w-full">{occupato ? "Preparo i dati di esempio…" : "Prova la demo"}</button>
      {errore && <p role="alert" className="mt-3 text-sm text-pericolo">{errore}</p>}
      <p className="mt-3 text-sm text-tenue">
        Entri con un utente di prova, solo tuo, che si cancella entro due giorni. L'AI è simulata: riconosce sempre la stessa
        macchina fotografica, qualunque foto carichi.
      </p>
    </div>
  );
}
