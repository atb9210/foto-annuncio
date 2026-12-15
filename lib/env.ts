import "server-only";
import { z } from "zod";

// Su Vercel ogni anteprima ha il suo indirizzo: vale quello se non se ne indica un altro.
const indirizzo = process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`;
const siNo = z.enum(["0", "1", ""]).default("0").transform((v) => v === "1");

// Se manca una chiave l'app non parte: meglio fermarsi che girare senza protezioni.
export const env = z
  .object({
    DATABASE_URL: z.string().regex(/^(file:\/|libsql:\/\/)/),
    DATABASE_AUTH_TOKEN: z.string().min(1).optional(),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    AI_MODELLO: z.string().min(1).default("claude-opus-5-5"),
    AI_SIMULATA: siNo,
    ANTHROPIC_API_KEY: z.string().default(""),
    // Demo pubblica: ogni visitatore riceve un utente di prova. Solo con l'AI simulata.
    DEMO: siNo,
    CRON_SECRET: z.string().min(32).optional(),
  })
  .refine((e) => e.AI_SIMULATA || e.ANTHROPIC_API_KEY, "Manca ANTHROPIC_API_KEY oppure AI_SIMULATA=1")
  .refine((e) => e.DATABASE_URL.startsWith("file:") || e.DATABASE_AUTH_TOKEN, "Manca DATABASE_AUTH_TOKEN")
  .refine((e) => !e.DEMO || e.AI_SIMULATA, "La demo vuole AI_SIMULATA=1")
  .parse({ ...process.env, BETTER_AUTH_URL: process.env.BETTER_AUTH_URL || indirizzo });
