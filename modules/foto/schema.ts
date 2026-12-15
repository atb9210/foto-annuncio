import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { annuncio } from "@/modules/annunci/schema";

export const foto = sqliteTable(
  "foto",
  {
    id: text("id").primaryKey(),
    annuncioId: text("annuncio_id").notNull().references(() => annuncio.id, { onDelete: "cascade" }),
    ordine: integer("ordine").notNull(),
    larghezza: integer("larghezza").notNull(),
    altezza: integer("altezza").notNull(),
    creatoIl: integer("creato_il", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [index("foto_annuncio_ordine_idx").on(t.annuncioId, t.ordine)],
);
