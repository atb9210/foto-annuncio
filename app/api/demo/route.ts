import { env } from "@/lib/env";
import { registra } from "@/lib/registro";
import { entra } from "@/modules/demo/visitatore";

// Solo nella demo e solo dalle nostre pagine: crea un utente di prova e lo fa entrare.
export async function POST(richiesta: Request) {
  if (!env.DEMO || richiesta.headers.get("origin") !== new URL(env.BETTER_AUTH_URL).origin)
    return new Response(null, { status: 404 });
  try {
    return (await entra(richiesta.headers)) ?? new Response(null, { status: 429 });
  } catch (e) {
    registra(e);
    return new Response(null, { status: 500 });
  }
}
