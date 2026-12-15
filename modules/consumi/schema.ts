import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "@/modules/accessi/schema";

// Una riga per ogni chiamata all'AI. Nessun contenuto e nessun legame con l'annuncio.
export const consumo = sqliteTable(
  "consumo",
  {
    id: text("id").primaryKey(),
    utenteId: text("utente_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    mese: text("mese").notNull(),
    // 1 se scala dal limite mensile, 0 se è una riscrittura compresa.
    unita: integer("unita").notNull(),
    esito: text("esito", { enum: ["in_corso", "riuscito", "fallito"] }).notNull(),
    tokenIngresso: integer("token_ingresso").notNull().default(0),
    tokenUscita: integer("token_uscita").notNull().default(0),
    creatoIl: integer("creato_il", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [index("consumo_utente_mese_idx").on(t.utenteId, t.mese)],
);
