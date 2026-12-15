import "server-only";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { foto } from "@/modules/foto/schema";
import { annuncio, testo } from "./schema";
import type { StatoAnnuncio, Testo } from "./tipi";

export type RigaAnnuncio = typeof annuncio.$inferSelect;

// Ogni query su un annuncio passa da qui: l'id da solo non basta mai.
export const suo = (utenteId: string, id: string) =>
  and(eq(annuncio.id, id), eq(annuncio.utenteId, utenteId));

// Nomi scritti per esteso: con ${annuncio.id} Drizzle scrive solo "id", che qui indica la riga interna.
const titolo = sql<string | null>`(select t.titolo from testo t
  where t.annuncio_id = annuncio.id and t.titolo <> '' order by t.sito limit 1)`;
const copertina = sql<string | null>`(select f.id from foto f
  where f.annuncio_id = annuncio.id order by f.ordine, f.creato_il, f.id limit 1)`;

// shortcut: al massimo 200 annunci, aggiungere le pagine quando un utente ci arriva
export const elenco = (utenteId: string, stato?: StatoAnnuncio) =>
  db.select({ annuncio, titolo, copertina }).from(annuncio)
    .where(and(eq(annuncio.utenteId, utenteId), stato && eq(annuncio.stato, stato)))
    .orderBy(desc(annuncio.aggiornatoIl), desc(annuncio.id))
    .limit(200);

export const perId = async (utenteId: string, id: string) =>
  (await db.select().from(annuncio).where(suo(utenteId, id)))[0];

export const testiDi = (annuncioId: string) =>
  db.select({ sito: testo.sito, titolo: testo.titolo, descrizione: testo.descrizione })
    .from(testo).where(eq(testo.annuncioId, annuncioId)).orderBy(asc(testo.sito));

export const crea = async (utenteId: string, note: string) =>
  (await db.insert(annuncio).values({ utenteId, note }).returning())[0]!;

// Da chiamare solo dopo aver verificato il proprietario dell'annuncio.
export const scriviTesto = (annuncioId: string, t: Testo) =>
  db.insert(testo).values({ annuncioId, ...t }).onConflictDoUpdate({
    target: [testo.annuncioId, testo.sito],
    set: { titolo: t.titolo, descrizione: t.descrizione },
  });

// Insieme: gli id servono per cancellare i file, righe e testi spariscono in cascata.
export const elimina = async (utenteId: string, id: string) => {
  const [righe, eliminati] = await db.batch([
    db.select({ id: foto.id }).from(foto)
      .innerJoin(annuncio, eq(annuncio.id, foto.annuncioId)).where(suo(utenteId, id)),
    db.delete(annuncio).where(suo(utenteId, id)).returning({ id: annuncio.id }),
  ]);
  return eliminati.length ? righe.map((f) => f.id) : null;
};
