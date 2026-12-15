import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "@/modules/accessi/schema";

// Analisi al mese per un utente nuovo. Il PIANO non fissa il numero: da decidere con i piani a pagamento.
export const LIMITE_INIZIALE = 30;

// La riga nasce al primo salvataggio: prima valgono i valori iniziali.
export const profilo = sqliteTable("profilo", {
  utenteId: text("utente_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  stile: text("stile").notNull().default(""),
  limiteMese: integer("limite_mese").notNull().default(LIMITE_INIZIALE),
});
