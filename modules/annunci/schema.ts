import { index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "@/modules/accessi/schema";
import { SITI, STATI, type Oggetto } from "./tipi";

const data = (nome: string) => integer(nome, { mode: "timestamp_ms" });

export const annuncio = sqliteTable(
  "annuncio",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    utenteId: text("utente_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    stato: text("stato", { enum: STATI }).notNull().default("bozza"),
    note: text("note").notNull().default(""),
    oggetto: text("oggetto", { mode: "json" }).$type<Oggetto>(),
    prezzoCent: integer("prezzo_cent"),
    // Quante volte si possono ancora scrivere i testi con l'unità già pagata.
    scrittureRimaste: integer("scritture_rimaste").notNull().default(0),
    // Lavoro dell'AI in corso: chi lo ha preso e quando.
    lavoro: text("lavoro"),
    lavoroDal: data("lavoro_dal"),
    creatoIl: data("creato_il").notNull().$defaultFn(() => new Date()),
    aggiornatoIl: data("aggiornato_il").notNull().$defaultFn(() => new Date()),
  },
  (t) => [index("annuncio_utente_data_idx").on(t.utenteId, t.aggiornatoIl)],
);

export const testo = sqliteTable(
  "testo",
  {
    annuncioId: text("annuncio_id").notNull().references(() => annuncio.id, { onDelete: "cascade" }),
    sito: text("sito", { enum: SITI }).notNull(),
    titolo: text("titolo").notNull(),
    descrizione: text("descrizione").notNull(),
  },
  (t) => [primaryKey({ columns: [t.annuncioId, t.sito] })],
);
