// Carica gli annunci finti per un utente. Sostituisce solo i suoi finti, quelli con id «finto-».
import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { and, eq, like } from "drizzle-orm";
import { db } from "@/lib/db";
import { simulaTesti } from "@/modules/analisi/interno";
import { annuncio, testo } from "@/modules/annunci/schema";
import { SITI } from "@/modules/annunci/tipi";
import { salvaFoto } from "@/modules/foto/interno";
import { FINTI } from "./finti";

export const semina = async (utenteId: string) => {
  await db.delete(annuncio).where(and(eq(annuncio.utenteId, utenteId), like(annuncio.id, "finto-%")));
  const adesso = Date.now();
  await Promise.all(FINTI.map(async ({ foto, testi, ...valori }, i) => {
    const id = `finto-${i}-${utenteId}`;
    const aggiornatoIl = new Date(adesso - (FINTI.length - i) * 60 * 60 * 1000);
    await db.insert(annuncio).values({ id, utenteId, ...valori, scrittureRimaste: 4, aggiornatoIl });
    for (const nome of foto) {
      await salvaFoto(utenteId, id, await readFile(join(process.cwd(), "dati-finti", `${nome}.jpg`)));
    }
    if (!testi) return;
    const scritti = simulaTesti(valori.oggetto, valori.note);
    await db.insert(testo).values(SITI.map((sito) => ({ annuncioId: id, sito, ...scritti[sito] })));
  }));
  return FINTI.length;
};
