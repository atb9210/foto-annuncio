import { blob, index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { annuncio } from "@/modules/annunci/schema";
import { TAGLIE } from "./tipi";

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

// Il JPEG, separato dalla riga: gli elenchi non lo leggono mai. Sparisce insieme alla foto.
// shortcut: foto nel database, passare a un archivio di file quando supera qualche GB
export const fotoFile = sqliteTable(
  "foto_file",
  {
    fotoId: text("foto_id").notNull().references(() => foto.id, { onDelete: "cascade" }),
    taglia: text("taglia", { enum: TAGLIE }).notNull(),
    dati: blob("dati", { mode: "buffer" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.fotoId, t.taglia] })],
);
