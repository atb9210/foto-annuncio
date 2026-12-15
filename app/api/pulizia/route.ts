import { env } from "@/lib/env";
import { pulisci } from "@/modules/demo/visitatore";

// Ogni notte, solo nella demo: via gli utenti di prova del giorno prima.
export async function GET(richiesta: Request) {
  const chiave = env.CRON_SECRET && `Bearer ${env.CRON_SECRET}`;
  if (!env.DEMO || !chiave || richiesta.headers.get("authorization") !== chiave)
    return new Response(null, { status: 404 });
  return Response.json({ eliminati: await pulisci() });
}
