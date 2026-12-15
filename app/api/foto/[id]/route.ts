import { rispondi } from "@/lib/risposta";
import { scaricaFoto } from "@/modules/foto/rotte";
import type { Taglia } from "@/modules/foto/tipi";

type Contesto = { params: Promise<{ id: string }> };

export async function GET(richiesta: Request, { params }: Contesto) {
  const taglia = new URL(richiesta.url).searchParams.get("taglia") as Taglia; // la controlla Zod
  const r = await scaricaFoto({ fotoId: (await params).id, taglia });
  if (!r.ok) return rispondi(r);
  return new Response(new Uint8Array(r.dati), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=3600" },
  });
}
