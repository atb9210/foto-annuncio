// Annunci finti per un utente esistente: npm run db:semina -- email
// Sostituisce solo i propri annunci finti, quelli con id «finto-».
import { and, eq, like } from "drizzle-orm";
import sharp from "sharp";
import { db } from "@/lib/db";
import { user } from "@/modules/accessi/schema";
import { SITI, type Oggetto, type StatoAnnuncio } from "@/modules/annunci/tipi";
import { elimina, scriviTesto } from "@/modules/annunci/query";
import { annuncio } from "@/modules/annunci/schema";
import { eliminaFile, scriviFile } from "@/modules/foto/file";
import { prepara } from "@/modules/foto/immagine";
import { inserisci } from "@/modules/foto/query";

type Finto = { stato: StatoAnnuncio; note: string; prezzoCent: number | null; colori: string[]; nome: string | null };
const FINTI: Finto[] = [
  { stato: "bozza", note: "Funziona, manca il caricatore.", prezzoCent: null, colori: ["#356", "#467"], nome: null },
  { stato: "pronto", note: "", prezzoCent: 4500, colori: ["#653", "#764", "#875"], nome: "Lampada da tavolo" },
  { stato: "pubblicato", note: "Ritiro a mano.", prezzoCent: 12000, colori: ["#363"], nome: "Bicicletta da bambino" },
];

const campo = (valore: string | null) => ({ valore, confermato: valore !== null });
const oggetto = (nome: string): Oggetto => ({
  tipo: campo(nome), marca: campo(null), modello: campo(null), colore: campo(null), misure: campo(null),
  condizione: { valore: "usato", confermato: false }, difetti: { valore: ["Piccoli graffi"], confermato: false },
  incluso: { valore: [], confermato: false }, domande: ["Quanto è grande?"],
});

const email = process.argv[2] ?? "";
const [chi] = await db.select({ id: user.id }).from(user).where(eq(user.email, email));
if (!chi) {
  console.error("Utente non trovato. Uso: npm run db:semina -- email");
  process.exit(1);
}

const vecchi = await db.select({ id: annuncio.id }).from(annuncio)
  .where(and(eq(annuncio.utenteId, chi.id), like(annuncio.id, "finto-%")));
for (const { id } of vecchi) await eliminaFile((await elimina(chi.id, id)) ?? []);

for (const [i, { colori, nome, ...valori }] of FINTI.entries()) {
  const id = `finto-${i}-${chi.id}`;
  await db.insert(annuncio).values({ id, utenteId: chi.id, ...valori, oggetto: nome ? oggetto(nome) : null });
  for (const background of colori) {
    const originale = await sharp({ create: { width: 1200, height: 900, channels: 3, background } }).png().toBuffer();
    const { file, ...misure } = await prepara(originale);
    const fotoId = crypto.randomUUID();
    await scriviFile(fotoId, file);
    await inserisci(chi.id, id, { id: fotoId, ...misure });
  }
  if (nome) for (const sito of SITI) await scriviTesto(id, { sito, titolo: nome, descrizione: `${nome}, testo finto.` });
}
console.log(`Caricati ${FINTI.length} annunci finti.`);
