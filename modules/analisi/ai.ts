// Unico file che chiama l'AI. Nessuno strumento: può solo restituire testo nella forma chiesta.
import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";
import { env } from "@/lib/env";
import { registra } from "@/lib/registro";
import { simula } from "./simulata";

// Compreso un secondo tentativo. Deve restare sotto la scadenza di lavori e prenotazioni (5 minuti).
const TEMPO_MASSIMO = 2 * 60 * 1000;

type Domanda<S extends z.ZodType> = { istruzioni: string; schema: S; dati: object; immagini?: string[] };

const immagine = (data: string) =>
  ({ type: "image", source: { type: "base64", media_type: "image/jpeg", data } }) as const;

const leggi = <S extends z.ZodType>(schema: S, testo: string): z.output<S> | null => {
  try {
    return schema.safeParse(JSON.parse(testo)).data ?? null;
  } catch {
    return null;
  }
};

const chiama = <S extends z.ZodType>({ istruzioni, schema, dati, immagini = [] }: Domanda<S>) =>
  new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 1 }).messages.create({
    model: env.AI_MODELLO,
    max_tokens: 8000,
    system: istruzioni,
    output_config: { effort: "low", format: zodOutputFormat(schema) },
    messages: [{
      role: "user",
      content: [...immagini.map(immagine), { type: "text", text: JSON.stringify(dati) }],
    }],
  }, { signal: AbortSignal.timeout(TEMPO_MASSIMO) });

// dati: null = nessuna risposta utile (rifiuto, risposta tagliata, forma sbagliata, servizio fermo).
export const chiedi = async <S extends z.ZodType>(domanda: Domanda<S>) => {
  if (env.AI_SIMULATA) {
    return { dati: domanda.schema.parse(await simula(domanda.schema, domanda.dati)), tokenIngresso: 0, tokenUscita: 0 };
  }
  try {
    const r = await chiama(domanda);
    const testo = r.content.flatMap((b) => (b.type === "text" ? b.text : [])).join("");
    return {
      dati: r.stop_reason === "end_turn" ? leggi(domanda.schema, testo) : null,
      tokenIngresso: r.usage.input_tokens,
      tokenUscita: r.usage.output_tokens,
    };
  } catch (e) {
    registra(e);
    return { dati: null, tokenIngresso: 0, tokenUscita: 0 };
  }
};
