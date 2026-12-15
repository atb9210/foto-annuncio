// Demo pubblica: un utente usa e getta per ogni visitatore, così nessuno vede le foto degli altri.
import "server-only";
import { and, count, gt, like, lt } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user } from "@/modules/accessi/schema";
import { semina } from "./semina";

const GIORNO = 24 * 60 * 60 * 1000;
const MASSIMO_AL_GIORNO = 100;
const DOMINIO = "demo.invalid"; // dominio riservato: non può esistere davvero
const diProva = like(user.email, `%@${DOMINIO}`);
const ieri = () => new Date(Date.now() - GIORNO);

/** Crea l'utente con i dati finti e restituisce la risposta con i cookie; null se per oggi sono troppi. */
export const entra = async (intestazioni: Headers) => {
  const [oggi] = await db.select({ quanti: count() }).from(user).where(and(diProva, gt(user.createdAt, ieri())));
  if (oggi!.quanti >= MASSIMO_AL_GIORNO) return null;

  const email = `${crypto.randomUUID()}@${DOMINIO}`;
  const password = crypto.randomUUID(); // non la conosce nessuno: si entra una volta sola
  const { internalAdapter, password: cifra } = await auth.$context;
  const u = await internalAdapter.createUser({ name: "Visitatore", email, emailVerified: true }, { method: "email-password" });
  await internalAdapter.linkAccount({
    userId: u.id, accountId: u.id, providerId: "credential", password: await cifra.hash(password),
  });
  await semina(u.id);
  return auth.api.signInEmail({ body: { email, password }, headers: intestazioni, asResponse: true });
};

/** Elimina gli utenti di prova più vecchi di un giorno, con annunci, foto e sessioni. */
export const pulisci = async () =>
  (await db.delete(user).where(and(diProva, lt(user.createdAt, ieri()))).returning({ id: user.id })).length;
