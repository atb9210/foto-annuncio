import "server-only";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { annuncio } from "@/modules/annunci/schema";
import { foto, fotoFile } from "./schema";
import type { Taglia } from "./tipi";
import { MASSIMO_FOTO } from "./validazione";

const campi = { id: foto.id, ordine: foto.ordine, larghezza: foto.larghezza, altezza: foto.altezza };

const annunciDi = (utenteId: string) =>
  db.select({ id: annuncio.id }).from(annuncio).where(eq(annuncio.utenteId, utenteId));

const sua = (utenteId: string, id: string) =>
  and(eq(foto.id, id), inArray(foto.annuncioId, annunciDi(utenteId)));

// Da chiamare solo dopo aver verificato il proprietario dell'annuncio.
export const elenco = (annuncioId: string) =>
  db.select(campi).from(foto).where(eq(foto.annuncioId, annuncioId))
    .orderBy(asc(foto.ordine), asc(foto.creatoIl), asc(foto.id));

export const esiste = async (utenteId: string, id: string) =>
  (await db.select({ id: foto.id }).from(foto).where(sua(utenteId, id))).length > 0;

type Nuova = { id: string; larghezza: number; altezza: number; file: Record<Taglia, Buffer> };

// Nella demo chiunque può caricare: un tetto per tutti insieme protegge lo spazio del database.
const MASSIMO_DEMO = 500;

// Proprietario e numero massimo si controllano nella stessa istruzione che inserisce:
// due caricamenti insieme non superano il limite e un annuncio appena eliminato non riceve foto.
// Riga e file si salvano insieme o per niente.
export const inserisci = async (utenteId: string, annuncioId: string, f: Nuova) => {
  const salvaFile = (taglia: Taglia) => db.run(sql`
    insert into foto_file (foto_id, taglia, dati)
    select id, ${taglia}, ${f.file[taglia]} from foto where id = ${f.id}`);
  const [righe] = await db.batch([
    db.all<{ ordine: number }>(sql`
      insert into foto (id, annuncio_id, ordine, larghezza, altezza, creato_il)
      select ${f.id}, a.id, (select coalesce(max(ordine) + 1, 0) from foto where annuncio_id = a.id),
        ${f.larghezza}, ${f.altezza}, ${Date.now()}
      from annuncio a
      where a.id = ${annuncioId} and a.utente_id = ${utenteId}
        and (select count(*) from foto where annuncio_id = a.id) < ${MASSIMO_FOTO}
        and (${env.DEMO ? 1 : 0} = 0 or (select count(*) from foto) < ${MASSIMO_DEMO})
      returning ordine`),
    salvaFile("piccola"),
    salvaFile("grande"),
  ]);
  return righe[0];
};

export const leggiFile = async (id: string, taglia: Taglia) =>
  (await db.select({ dati: fotoFile.dati }).from(fotoFile)
    .where(and(eq(fotoFile.fotoId, id), eq(fotoFile.taglia, taglia))))[0]?.dati;

// Una sola istruzione: l'ordine cambia per tutte le foto o per nessuna.
export const riordina = (annuncioId: string, ids: string[]) =>
  db.update(foto)
    .set({ ordine: sql`case ${foto.id} ${sql.join(ids.map((id, i) => sql`when ${id} then ${i}`), sql` `)} end` })
    .where(and(eq(foto.annuncioId, annuncioId), inArray(foto.id, ids)));

export const elimina = async (utenteId: string, id: string) =>
  (await db.delete(foto).where(sua(utenteId, id)).returning({ annuncioId: foto.annuncioId }))[0];
