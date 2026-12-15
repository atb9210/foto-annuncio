import { env } from "@/lib/env";
import { rispondi } from "@/lib/risposta";
import { caricaFoto } from "@/modules/foto/rotte";

const ORIGINE = new URL(env.BETTER_AUTH_URL).origin;

// Il browser manda sempre Origin con POST: se manca o è di un altro sito non si carica niente.
export async function POST(richiesta: Request) {
  if (richiesta.headers.get("origin") !== ORIGINE) return rispondi({ ok: false, errore: "non_autorizzato" });
  const annuncioId = new URL(richiesta.url).searchParams.get("annuncioId") ?? "";
  return rispondi(await caricaFoto(richiesta)({ annuncioId }));
}
