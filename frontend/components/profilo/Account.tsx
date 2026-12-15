// Account: nome, email, codice 2FA (facoltativo) ed uscita.
"use client";
import { Icona } from "@/frontend/components/comuni/Icona";
import { authClient } from "@/lib/auth-client";
import Codice2FAProfilo from "./Codice2FAProfilo";

export default function Account() {
  const { data, refetch } = authClient.useSession();
  const u = data?.user;
  const diProva = u?.email.endsWith("@demo.invalid"); // demo pubblica: nessuna password, quindi niente 2FA
  return (
    <>
      <section className="rounded-xl border bg-white p-4">
        <h2 className="font-bold">Account</h2>
        <p className="mt-2 font-semibold wrap-anywhere">{u?.name ?? "…"}</p>
        <p className="text-sm text-tenue wrap-anywhere">{diProva ? "Utente di prova: si cancella entro due giorni." : u?.email}</p>
        {!diProva && <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-4">
          <div>
            <p className="font-semibold">Codice 2FA</p>
            <p className="text-sm text-tenue">{u?.twoFactorEnabled ? "Attivo" : "Non attivo: facoltativo, ma protegge l'account."}</p>
          </div>
          {u && <Codice2FAProfilo attiva={!!u.twoFactorEnabled} onFinito={() => void refetch()} />}
        </div>}
      </section>
      <p className="px-1 text-sm text-tenue">Le foto vengono inviate al fornitore dell'AI per riconoscere l'oggetto.</p>
      <button className="pulsante w-full text-pericolo" onClick={async () => { await authClient.signOut(); location.assign("/accedi"); }}>
        <Icona nome="esci" />Esci
      </button>
    </>
  );
}
