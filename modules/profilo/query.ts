import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { profilo } from "./schema";

export const leggi = async (utenteId: string) =>
  (await db.select().from(profilo).where(eq(profilo.utenteId, utenteId)))[0];

export const salva = (utenteId: string, stile: string) =>
  db.insert(profilo).values({ utenteId, stile })
    .onConflictDoUpdate({ target: profilo.utenteId, set: { stile } });
