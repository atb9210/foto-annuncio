import sharp from "sharp";
import { vi } from "vitest";
import { POST } from "@/app/api/foto/route";
import type { Annuncio, Campo, Foto, Oggetto, Risultato } from "@/lib/contratto";
import { creaAnnuncio } from "@/lib/contratto";
import { db } from "@/lib/db";
import { utente } from "@/lib/sessione";
import { user } from "@/modules/accessi/schema";
import { fotoFile } from "@/modules/foto/schema";

export const ORIGINE = "http://localhost:3110";

export const entra = (id: string | null) =>
  vi.mocked(utente).mockResolvedValue((id && { id }) as never);

// Due utenti nuovi, nessun annuncio e nessuna foto: il resto sparisce in cascata con gli utenti.
export const daCapo = async () => {
  await db.delete(user);
  const date = { createdAt: new Date(), updatedAt: new Date() };
  await db.insert(user).values(["anna", "bruno"].map((id) => ({ id, name: id, email: `${id}@prova.it`, ...date })));
  entra("anna");
};

export const dati = <T>(r: Risultato<T>) => {
  if (!r.ok) throw new Error(r.errore);
  return r.dati;
};

export const nuovo = async (note = "") => dati(await creaAnnuncio({ note }));

// Foto 60×40 scattata in verticale (orientamento 6) e con la posizione GPS.
export const scatto = () =>
  sharp({ create: { width: 60, height: 40, channels: 3, background: "#c33" } })
    .withExif({ IFD0: { Make: "Segreta" }, IFD3: { GPSLatitudeRef: "N", GPSLatitude: "45/1 26/1 0/1" } })
    .withMetadata({ orientation: 6 }).jpeg().toBuffer();

export const carica = (annuncioId: string, corpo: BodyInit, origin: string | null = ORIGINE) =>
  POST(new Request(`${ORIGINE}/api/foto?annuncioId=${annuncioId}`, {
    method: "POST", body: corpo, headers: origin ? { origin } : {}, duplex: "half",
  } as RequestInit));

export const conFoto = async (a: Annuncio): Promise<Foto> =>
  dati(await (await carica(a.id, new Uint8Array(await scatto()))).json());

// Annuncio con una foto, da analizzare.
export const pronto = async (note = "") => {
  const a = await nuovo(note);
  await conFoto(a);
  return { annuncioId: a.id };
};

// I file salvati, per esempio «<id>-grande».
export const file = async () =>
  (await db.select({ id: fotoFile.fotoId, taglia: fotoFile.taglia }).from(fotoFile))
    .map((f) => `${f.id}-${f.taglia}`).sort();

const campo = (valore: string | null, confermato = false): Campo => ({ valore, confermato });

export const oggetto = (cambi: Partial<Oggetto> = {}): Oggetto => ({
  tipo: campo("Trapano", true), marca: campo(null), modello: campo(null), colore: campo(null), misure: campo(null),
  condizione: { valore: null, confermato: false }, difetti: { valore: [], confermato: false },
  incluso: { valore: [], confermato: false }, domande: [], ...cambi,
});
