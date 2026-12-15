import "server-only";
import { and, count, eq, gt, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { consumo } from "./schema";

const ORA = 60 * 60 * 1000;
// Un'unità prenotata da un processo morto torna libera dopo questo tempo, più lungo di una chiamata.
const SCADENZA = 5 * 60 * 1000;

const meseDi = (data: Date) =>
  data.toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" }).slice(0, 7);

const usateNelMese = (utenteId: string) => sql`(select count(*) from consumo
  where utente_id = ${utenteId} and mese = ${meseDi(new Date())} and unita = 1
    and (esito = 'riuscito' or (esito = 'in_corso' and creato_il > ${Date.now() - SCADENZA})))`;

// Conta e inserisce in una sola istruzione: due richieste insieme non superano il limite.
export const prenota = async (utenteId: string, unita: 0 | 1, limite: number) => {
  const id = crypto.randomUUID();
  const righe = await db.all(sql`
    insert into consumo (id, utente_id, mese, unita, esito, creato_il)
    select ${id}, ${utenteId}, ${meseDi(new Date())}, ${unita}, 'in_corso', ${Date.now()}
    where ${unita} = 0 or ${usateNelMese(utenteId)} < ${limite}
    returning id`);
  return righe.length ? id : null;
};

type Token = { tokenIngresso: number; tokenUscita: number };

export const chiudi = (id: string, esito: "riuscito" | "fallito", token: Token) =>
  db.update(consumo).set({ esito, ...token }).where(eq(consumo.id, id));

export const usate = async (utenteId: string) =>
  (await db.get<{ n: number }>(sql`select ${usateNelMese(utenteId)} as n`)).n;

export const fallitiNellUltimaOra = async (utenteId: string) =>
  (await db.select({ n: count() }).from(consumo).where(and(
    eq(consumo.utenteId, utenteId), eq(consumo.esito, "fallito"), gt(consumo.creatoIl, new Date(Date.now() - ORA)),
  )))[0]!.n;
