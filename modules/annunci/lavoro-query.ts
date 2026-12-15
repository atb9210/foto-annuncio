// Un solo lavoro dell'AI alla volta per annuncio.
import "server-only";
import { and, eq, isNull, lt, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { suo, type RigaAnnuncio } from "./query";
import { annuncio } from "./schema";

// Più lungo del tempo massimo di una chiamata all'AI: se il processo muore, dopo si può riprovare.
export const SCADENZA_LAVORO = 5 * 60 * 1000;

const libero = () =>
  or(isNull(annuncio.lavoro), lt(annuncio.lavoroDal, new Date(Date.now() - SCADENZA_LAVORO)));

type Valori = Partial<Pick<RigaAnnuncio, "stato" | "note" | "oggetto" | "prezzoCent">>;

export const aggiorna = async (utenteId: string, id: string, valori: Valori, soloSeLibero: boolean) =>
  (await db.update(annuncio).set({ ...valori, aggiornatoIl: new Date() })
    .where(and(suo(utenteId, id), soloSeLibero ? libero() : undefined)).returning())[0];

export const prendi = async (utenteId: string, id: string, lavoro: string) =>
  (await db.update(annuncio).set({ lavoro, lavoroDal: new Date() })
    .where(and(suo(utenteId, id), libero())).returning())[0];

export const lascia = (lavoro: string) =>
  db.update(annuncio).set({ lavoro: null, lavoroDal: null }).where(eq(annuncio.lavoro, lavoro));

type Esito = Partial<Pick<RigaAnnuncio, "oggetto" | "scrittureRimaste">>;

// Scrive solo chi ha ancora il lavoro: un risultato arrivato tardi non copre quello nuovo.
export const concludi = async (lavoro: string, valori: Esito) =>
  (await db.update(annuncio).set({ ...valori, aggiornatoIl: new Date() })
    .where(eq(annuncio.lavoro, lavoro)).returning({ id: annuncio.id })).length > 0;
