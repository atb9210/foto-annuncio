import "server-only";
import { z } from "zod";

// Se manca una chiave l'app non parte: meglio fermarsi che girare senza protezioni.
export const env = z
  .object({
    DATABASE_URL: z.string().startsWith("file:/"),
    CARTELLA_FOTO: z.string().startsWith("/"),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    AI_MODELLO: z.string().min(1).default("claude-opus-5-5"),
    AI_SIMULATA: z.enum(["0", "1", ""]).default("0").transform((v) => v === "1"),
    ANTHROPIC_API_KEY: z.string().default(""),
  })
  .refine((e) => e.AI_SIMULATA || e.ANTHROPIC_API_KEY, "Manca ANTHROPIC_API_KEY oppure AI_SIMULATA=1")
  .parse(process.env);
