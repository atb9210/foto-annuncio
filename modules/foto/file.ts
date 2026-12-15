// File delle foto: il nome nasce da un id casuale creato qui, mai da testo dell'utente.
import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { env } from "@/lib/env";
import { TAGLIE, type Taglia } from "./tipi";

const percorso = (id: string, taglia: Taglia) => join(env.CARTELLA_FOTO, `${id}-${taglia}.jpg`);

export const leggiFile = (id: string, taglia: Taglia) => readFile(percorso(id, taglia));

export const eliminaFile = async (ids: string[]) => {
  await Promise.all(ids.flatMap((id) => TAGLIE.map((t) => rm(percorso(id, t), { force: true }))));
};

// shortcut: se il processo muore tra file e riga resta un file orfano, aggiungere una pulizia se capita
export const scriviFile = async (id: string, file: Record<Taglia, Buffer>) => {
  await mkdir(env.CARTELLA_FOTO, { recursive: true, mode: 0o700 });
  // Uno alla volta: in caso di errore nessuna scrittura resta in corso mentre si cancella.
  for (const t of TAGLIE) await writeFile(percorso(id, t), file[t], { mode: 0o600, flag: "wx" });
};
